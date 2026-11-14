<?php

use App\Models\ProductionBatch;
use App\Models\ProductionBatchMove;
use App\Models\ProductionPhase;
use App\Models\ProductRestock;
use App\Services\Production\ProductionPath;
use App\Services\Production\StartLines;
use Carbon\CarbonImmutable;

use function Pest\Laravel\actingAs;

/*
|--------------------------------------------------------------------------
| What Progress tells of a start (INV-31-c, AC-1 and AC-3, ADR-0030 section 3)
|--------------------------------------------------------------------------
|
| Each batch of the phase view carries who it was split from, its start line ("Sewing 6 · Finishing 2 · In stock 1 of 9 started") and
| the batch of its start in the next and the previous step. The starts are made by the real writers (Start batch, Move, Put in stock,
| Undo restock, Undo batch), on 6 Nov 2026 with the phases Sewing and Finishing.
*/

beforeEach(function () {
    $this->user = prepareDemo($this);
    ['jacket' => $this->jacket] = restockCatalogue();
    $this->travelTo(CarbonImmutable::parse('2026-11-06 12:00:00'));

    $this->sewing = ProductionPhase::factory()->create(['name' => 'Sewing', 'position' => 1]);
    $this->finishing = ProductionPhase::factory()->create(['name' => 'Finishing', 'position' => 2]);
});

/** Start batch for Indigo M with that many units; returns the batch it made. */
function slStart(object $test, int $units): ProductionBatch
{
    actingAs($test->user)
        ->post(route('progress.batches.store'), ['product_id' => $test->jacket->id, 'units' => restockLine($test->jacket, ['Indigo' => ['M' => $units]])['units']])
        ->assertSessionHasNoErrors();

    return ProductionBatch::query()->orderByDesc('number')->firstOrFail();
}

/** A move from one step to the next (or back); returns the batch the moved units are in (the batch itself, or the split). */
function slMove(object $test, ProductionBatch $batch, string|int $from, string|int $to, int $units): ProductionBatch
{
    actingAs($test->user)
        ->post(route('progress.batches.moves.store', $batch), ['from_phase' => $from, 'to_phase' => $to, 'units' => $units])
        ->assertSessionHasNoErrors();

    return $units === $batch->units ? $batch->refresh() : ProductionBatch::query()->orderByDesc('number')->firstOrFail();
}

function slStock(object $test, ProductionBatch $batch, int $from, int $units): void
{
    actingAs($test->user)->post(route('progress.batches.stock', $batch), ['from_phase' => $from, 'units' => $units])->assertSessionHasNoErrors();
}

/** Makes the scenario of the dataset and returns the id of its start. */
function slScenario(object $test, string $name): int
{
    $sewing = $test->sewing->id;
    $finishing = $test->finishing->id;

    if ($name === 'path order') {
        // Six phases; a start of 9 with In cutting 2, Finishing 3 and Checking 4, the batches made in the opposite order.
        foreach ([3 => 'Pressing', 4 => 'Packing', 5 => 'Labelling', 6 => 'Checking'] as $position => $phaseName) {
            $phases[$position] = ProductionPhase::factory()->create(['name' => $phaseName, 'position' => $position]);
        }

        $attributes = ['product_id' => $test->jacket->id, 'colour_id' => demoColour('IND')->id, 'size_id' => array_key_first(sizeIds(['M' => 0]))];
        $checking = ProductionBatch::factory()->create([...$attributes, 'units' => 4, 'phase_id' => $phases[6]->id]);
        $cut = ['production_cut_id' => $checking->production_cut_id, 'start_id' => $checking->id, 'split_from_id' => $checking->id];
        ProductionBatch::factory()->create([...$attributes, ...$cut, 'units' => 3, 'phase_id' => $finishing]);
        ProductionBatch::factory()->create([...$attributes, ...$cut, 'units' => 2, 'phase_id' => null]);
        (new ProductionBatchMove(['production_batch_id' => $checking->id, 'kind' => 'start', 'units' => 9, 'to_label' => 'In cutting']))
            ->forceFill(['workshop_id' => $checking->workshop_id])->save();

        return $checking->id;
    }

    $start = slStart($test, match ($name) {
        'undone' => 12,
        'spread', 'one step stock' => 10,
        default => $name === 'single' ? 10 : 9,
    });

    switch ($name) {
        case 'single':
            break;
        case 'spread':
            slMove($test, $start, 'cutting', $sewing, 10);
            slMove($test, $start, $sewing, $finishing, 3);
            break;
        case 'stock':
        case 'stock then undo restock':
            slMove($test, $start, 'cutting', $sewing, 9);
            $split = slMove($test, $start, $sewing, $finishing, 3);
            slStock($test, $split, $finishing, 1);

            if ($name === 'stock then undo restock') {
                actingAs($test->user)->post(route('restocks.undo', ProductRestock::query()->sole()))->assertSessionHasNoErrors();
            }

            break;
        case 'one step stock':
            slMove($test, $start, 'cutting', $sewing, 10);
            slMove($test, $start, $sewing, $finishing, 10);
            slStock($test, $start, $finishing, 3);
            break;
        case 'undone':
            // 10 of 12 move on (a split), the 2 left In cutting are undone, then 3 of the 10 move to Finishing.
            $moved = slMove($test, $start, 'cutting', $sewing, 10);
            actingAs($test->user)->post(route('progress.batches.undo', $start))->assertSessionHasNoErrors();
            slMove($test, $moved, $sewing, $finishing, 3);
            break;
    }

    return $start->id;
}

it('writes where a start\'s units are, steps in path order, In stock last (AC-3)', function (string $scenario, ?string $line) {
    $startId = slScenario($this, $scenario);

    expect(StartLines::for([$startId], ProductionPath::current()))->toBe([$startId => $line]);
})->with([
    'every unit in one step, none in stock: no line' => ['single', null],
    'Sewing 7, Finishing 3' => ['spread', 'Sewing 7 · Finishing 3 of 10 started'],
    '1 of the 3 in Finishing put in stock' => ['stock', 'Sewing 6 · Finishing 2 · In stock 1 of 9 started'],
    'Undo restock does not lower In stock' => ['stock then undo restock', 'Sewing 6 · Finishing 2 · In stock 1 of 9 started'],
    'one step with some in stock' => ['one step stock', 'Finishing 7 · In stock 3 of 10 started'],
    '2 units undone In cutting stay in "of 12 started"' => ['undone', 'Sewing 7 · Finishing 3 of 12 started'],
    'six phases, three far apart' => ['path order', 'In cutting 2 · Finishing 3 · Checking 4 of 9 started'],
]);

it('sends split from, the start line and the batches a move would join with each row of a phase (AC-1, AC-3)', function () {
    $start = slStart($this, 9);
    slMove($this, $start, 'cutting', $this->sewing->id, 9);
    $split = slMove($this, $start, $this->sewing->id, $this->finishing->id, 3);
    $view = fn (int $phase): array => data_get(loadedPageProps(actingAs($this->user)->get(route('progress.index', ['phase' => $phase]))->assertOk()), 'phase_view.batches.data.0');

    expect($split->split_from_id)->toBe($start->id);

    $inSewing = $view($this->sewing->id);
    expect(array_intersect_key($inSewing, array_flip(['number', 'units', 'split_from', 'start_line', 'joins'])))->toBe([
        'number' => $start->label,
        'units' => 6,
        'split_from' => null,
        'start_line' => 'Sewing 6 · Finishing 3 of 9 started',
        'joins' => ['forward' => ['number' => $split->label, 'units' => 3], 'back' => null],
    ]);

    $inFinishing = $view($this->finishing->id);
    expect(array_intersect_key($inFinishing, array_flip(['number', 'units', 'split_from', 'start_line', 'joins'])))->toBe([
        'number' => $split->label,
        'units' => 3,
        'split_from' => $start->label,
        'start_line' => 'Sewing 6 · Finishing 3 of 9 started',
        'joins' => ['forward' => null, 'back' => ['number' => $start->label, 'units' => 6]],
    ]);
});

it('keeps the phase page\'s queries flat for 25 batches from 10 starts', function () {
    $attributes = ['colour_id' => demoColour('IND')->id, 'size_id' => array_key_first(sizeIds(['M' => 0])), 'phase_id' => $this->sewing->id];
    $page = fn (): int => countQueries(fn () => loadedPageProps(actingAs($this->user)->get(route('progress.index', ['phase' => $this->sewing->id]))->assertOk()));

    // A start with a sibling in Sewing and one in Finishing.
    $make = function () use ($attributes): void {
        $start = ProductionBatch::factory()->create($attributes);
        $link = ['product_id' => $start->product_id, 'production_cut_id' => $start->production_cut_id, 'start_id' => $start->id, 'split_from_id' => $start->id];
        ProductionBatch::factory()->create([...$attributes, ...$link]);
        ProductionBatch::factory()->create([...$attributes, ...$link, 'phase_id' => $this->finishing->id]);
    };

    $make();
    $few = $page();

    foreach (range(1, 9) as $i) {
        $make();
    }
    ProductionBatch::factory()->count(5)->create($attributes);

    expect(ProductionBatch::query()->where('phase_id', $this->sewing->id)->count())->toBe(25)
        ->and($page())->toBeLessThanOrEqual($few);
});
