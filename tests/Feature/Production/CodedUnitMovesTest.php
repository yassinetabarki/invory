<?php

use App\Enums\ProductionBatchStatus;
use App\Enums\ProductionUnitStatus;
use App\Models\ProductionBatch;
use App\Models\ProductionCounter;
use App\Models\ProductionPhase;
use App\Models\ProductionUnit;
use App\Models\ProductRestock;
use App\Models\Workshop;
use App\Services\Workshops\CurrentWorkshop;

use function Pest\Laravel\actingAs;

/*
|--------------------------------------------------------------------------
| Coded units follow the windows' moves (INV-17-c, AC-5, AC-3 and AC-9)
|--------------------------------------------------------------------------
|
| A move of n units takes the coded units with the lowest numbers first, then the units without a code; a batch that joins hands on all
| of its codes; Put in stock marks the lowest coded units in stock with the restock. The card's B-0147: Indigo S, 7 units in Sewing,
| 01 to 04 coded; the next free batch number is B-0155; phases Sewing and Finishing (the last).
*/

beforeEach(function () {
    $this->user = prepareDemo($this);
    ['jacket' => $this->jacket] = restockCatalogue();
    $this->sewing = ProductionPhase::factory()->create(['name' => 'Sewing', 'position' => 1]);
    $this->finishing = ProductionPhase::factory()->create(['name' => 'Finishing', 'position' => 2]);
    $this->phases = ['sewing' => $this->sewing->id, 'finishing' => $this->finishing->id];

    CurrentWorkshop::run($this->user->workshop_id, fn () => ProductionCounter::lock()->forceFill(['last_batch_number' => 154])->save());
});

/**
 * An Indigo S batch of the Denim Jacket in a step; `$coded` are the numbers of its coded units; `$parent` makes it a split of that
 * batch (so of its start).
 *
 * @param  list<int>  $coded
 */
function codedMovesBatch(object $test, int $number, int $units, string $step, array $coded, ?ProductionBatch $parent = null): ProductionBatch
{
    $batch = ProductionBatch::factory()->create([
        'number' => $number, 'product_id' => $test->jacket->id, 'colour_id' => demoColour('IND')->id,
        'size_id' => array_key_first(sizeIds(['S' => 0])), 'units' => $units, 'phase_id' => $test->phases[$step],
        'phase_since' => '2026-11-03', 'started_on' => '2026-11-03', 'split_from_id' => $parent?->id, 'start_id' => $parent?->start_id,
    ]);

    foreach ($coded as $unitNumber) {
        ProductionUnit::factory()->create(['production_batch_id' => $batch->id, 'number' => $unitNumber]);
    }

    return $batch;
}

function codedMovesMove(object $test, ProductionBatch $batch, string $from, string $to, int $units)
{
    return actingAs($test->user)->post(route('progress.batches.moves.store', $batch), [
        'from_phase' => $test->phases[$from], 'to_phase' => $test->phases[$to], 'units' => $units,
    ])->assertSessionHasNoErrors();
}

function codedMovesStock(object $test, ProductionBatch $batch, int $units)
{
    return actingAs($test->user)->post(route('progress.batches.stock', $batch), ['from_phase' => $test->phases['finishing'], 'units' => $units])
        ->assertSessionHasNoErrors();
}

/** Starts 4 Indigo M units In cutting (a batch of its own, numbered after the counter) and returns it. */
function codedMovesStart(object $test): ProductionBatch
{
    $before = ProductionBatch::query()->max('id');
    actingAs($test->user)->post(route('progress.batches.store'), [
        'product_id' => $test->jacket->id,
        'units' => restockLine($test->jacket, ['Indigo' => ['M' => 4]])['units'],
    ])->assertSessionHasNoErrors();

    return ProductionBatch::query()->where('id', '>', $before)->sole();
}

/** Each unit number → the batch holding it ("B-0155"), with " in stock" for a unit put in stock. */
function codedMovesState(): array
{
    $labels = ProductionBatch::query()->pluck('number', 'id')->map(fn (int $number): string => ProductionBatch::labelOf($number))->all();

    return ProductionUnit::query()->orderBy('number')->get()
        ->mapWithKeys(fn (ProductionUnit $unit): array => [$unit->number => $labels[$unit->production_batch_id].($unit->status === ProductionUnitStatus::InStock ? ' in stock' : '')])
        ->all();
}

/** The rules every step keeps (ADR-0031 section 2). */
function codedMovesInvariant(int $unitCount): void
{
    $coded = ProductionUnit::query()->where('status', ProductionUnitStatus::InProduction->value)->selectRaw('production_batch_id, COUNT(*) as coded')
        ->groupBy('production_batch_id')->toBase()->get()->pluck('coded', 'production_batch_id');

    foreach (ProductionBatch::query()->get() as $batch) {
        $held = (int) ($coded[$batch->id] ?? 0);

        if ($batch->status === ProductionBatchStatus::InProduction) {
            expect($held)->toBeLessThanOrEqual($batch->units, "{$batch->label} holds {$held} codes for {$batch->units} units");
        } elseif ($batch->status === ProductionBatchStatus::Joined) {
            expect($held)->toBe(0, "{$batch->label} joined another batch and kept {$held} codes");
        }
    }

    expect(ProductionUnit::query()->count())->toBe($unitCount)
        ->and(ProductionUnit::query()->whereNotIn('production_batch_id', ProductionBatch::query()->select('id'))->count())->toBe(0)
        ->and(ProductionUnit::query()->where('status', ProductionUnitStatus::InStock->value)->where(fn ($q) => $q->whereNull('product_restock_id')->orWhereNull('finished_at'))->count())->toBe(0)
        ->and(ProductionUnit::query()->where('status', ProductionUnitStatus::InProduction->value)->whereNotNull('product_restock_id')->count())->toBe(0);
}

it('takes the lowest coded units first on a move, a join and Put in stock (AC-5)', function (
    string $from, bool $target, string $action, int $units, ?string $line, array $expected,
) {
    $b147 = codedMovesBatch($this, 147, 7, $from, [1, 2, 3, 4]);

    if ($target) {
        // B-0153 of the same start is in Finishing with 3 units, one of them (number 6) coded.
        codedMovesBatch($this, 153, 3, 'finishing', [6], $b147);
    }

    $shown = actingAs($this->user)->getJson(route('progress.batches.moving', ['batch' => $b147, 'units' => $units]))->assertOk()->json('codes');

    match ($action) {
        'move' => codedMovesMove($this, $b147, 'sewing', 'finishing', $units),
        'stock' => codedMovesStock($this, $b147, $units),
    };

    $restock = ProductRestock::query()->latest('id')->first();
    $stocked = ProductionUnit::query()->where('status', ProductionUnitStatus::InStock->value)->get();

    expect($shown)->toBe($line)
        ->and(codedMovesState())->toBe($expected)
        ->and($stocked->pluck('product_restock_id')->unique()->values()->all())->toBe($action === 'stock' ? [$restock->id] : []);
    codedMovesInvariant($target ? 5 : 4);
})->with([
    '5 of 7 split off: the four codes and one unit without' => ['sewing', false, 'move', 5, 'B-0147-01 to B-0147-04, and 1 unit without a code', [1 => 'B-0155', 2 => 'B-0155', 3 => 'B-0155', 4 => 'B-0155']],
    '6 of 7 split off: the four codes and two units without' => ['sewing', false, 'move', 6, 'B-0147-01 to B-0147-04, and 2 units without a code', [1 => 'B-0155', 2 => 'B-0155', 3 => 'B-0155', 4 => 'B-0155']],
    '2 of 7 split off: only the two lowest codes' => ['sewing', false, 'move', 2, 'B-0147-01 and 02', [1 => 'B-0155', 2 => 'B-0155', 3 => 'B-0147', 4 => 'B-0147']],
    'all 7 move on with no target: nothing changes' => ['sewing', false, 'move', 7, 'B-0147-01 to B-0147-04, and 3 units without a code', [1 => 'B-0147', 2 => 'B-0147', 3 => 'B-0147', 4 => 'B-0147']],
    '3 of 7 join B-0153: the three lowest codes' => ['sewing', true, 'move', 3, 'B-0147-01 to B-0147-03', [1 => 'B-0153', 2 => 'B-0153', 3 => 'B-0153', 4 => 'B-0147', 6 => 'B-0153']],
    'all 7 join B-0153: every code goes' => ['sewing', true, 'move', 7, 'B-0147-01 to B-0147-04, and 3 units without a code', [1 => 'B-0153', 2 => 'B-0153', 3 => 'B-0153', 4 => 'B-0153', 6 => 'B-0153']],
    '3 of 7 put in stock: the three lowest codes' => ['finishing', false, 'stock', 3, 'B-0147-01 to B-0147-03', [1 => 'B-0147 in stock', 2 => 'B-0147 in stock', 3 => 'B-0147 in stock', 4 => 'B-0147']],
    'all 7 put in stock: all four codes' => ['finishing', false, 'stock', 7, 'B-0147-01 to B-0147-04, and 3 units without a code', [1 => 'B-0147 in stock', 2 => 'B-0147 in stock', 3 => 'B-0147 in stock', 4 => 'B-0147 in stock']],
]);

it('keeps coded units within their batch through every kind of move', function () {
    // B-0147: 10 units in Sewing, 01 to 06 coded.
    $b147 = codedMovesBatch($this, 147, 10, 'sewing', range(1, 6));
    $state = [];

    codedMovesMove($this, $b147, 'sewing', 'finishing', 4);                          // part forward: B-0155 splits off, units 01 to 04
    codedMovesInvariant(6);
    $b155 = ProductionBatch::query()->where('number', 155)->sole();
    $state[] = codedMovesState();

    codedMovesMove($this, $b147->fresh(), 'sewing', 'finishing', 3);                 // part forward again: joins B-0155 with 05, 06 and one unit without
    codedMovesInvariant(6);
    $state[] = codedMovesState();

    codedMovesMove($this, $b155->fresh(), 'finishing', 'sewing', 2);                 // part back: joins B-0147 with the two lowest
    codedMovesInvariant(6);
    $state[] = codedMovesState();

    codedMovesMove($this, $b147->fresh(), 'sewing', 'finishing', $b147->fresh()->units); // the whole batch joins B-0155, B-0147 leaves
    codedMovesInvariant(6);
    $state[] = codedMovesState();

    codedMovesStock($this, $b155->fresh(), 3);                                       // part put in stock
    codedMovesInvariant(6);
    $state[] = codedMovesState();

    codedMovesStock($this, $b155->fresh(), $b155->fresh()->units);                   // the rest
    codedMovesInvariant(6);
    $state[] = codedMovesState();

    // Another coded batch In cutting is undone: its codes stay on it.
    $start = codedMovesStart($this);
    ProductionUnit::factory()->create(['production_batch_id' => $start->id, 'number' => 1]);
    actingAs($this->user)->post(route('progress.batches.undo', $start))->assertSessionHasNoErrors();
    codedMovesInvariant(7);

    expect($start->fresh()->status)->toBe(ProductionBatchStatus::Undone)
        ->and($start->codedUnits()->where('status', ProductionUnitStatus::InProduction->value)->count())->toBe(1)
        ->and($state)->toBe([
            [1 => 'B-0155', 2 => 'B-0155', 3 => 'B-0155', 4 => 'B-0155', 5 => 'B-0147', 6 => 'B-0147'],
            [1 => 'B-0155', 2 => 'B-0155', 3 => 'B-0155', 4 => 'B-0155', 5 => 'B-0155', 6 => 'B-0155'],
            [1 => 'B-0147', 2 => 'B-0147', 3 => 'B-0155', 4 => 'B-0155', 5 => 'B-0155', 6 => 'B-0155'],
            [1 => 'B-0155', 2 => 'B-0155', 3 => 'B-0155', 4 => 'B-0155', 5 => 'B-0155', 6 => 'B-0155'],
            [1 => 'B-0155 in stock', 2 => 'B-0155 in stock', 3 => 'B-0155 in stock', 4 => 'B-0155', 5 => 'B-0155', 6 => 'B-0155'],
            array_fill(1, 6, 'B-0155 in stock'),
        ]);
});

it('shows the codes on the phase view, answers the moving line and counts the codes an undo stops', function () {
    $coded = codedMovesBatch($this, 147, 7, 'sewing', [1, 2, 3, 4]);
    $plain = codedMovesBatch($this, 149, 5, 'sewing', []);

    $this->getJson(route('progress.batches.moving', ['batch' => $coded->id, 'units' => 1]))->assertUnauthorized();

    $rows = data_get(loadedPageProps(actingAs($this->user)->get(route('progress.index', ['phase' => $this->sewing->id]))->assertOk()), 'phase_view.batches.data');

    expect(array_map(fn (array $row): array => [$row['number'], $row['unit_codes']], $rows))
        ->toBe([['B-0147', ['coded' => 4, 'units' => 7]], ['B-0149', null]]);

    $moving = fn (ProductionBatch $batch, mixed $units) => actingAs($this->user)->getJson(route('progress.batches.moving', ['batch' => $batch, 'units' => $units]))->assertOk()->json();

    expect($moving($coded, 5))->toBe(['codes' => 'B-0147-01 to B-0147-04, and 1 unit without a code'])
        ->and($moving($coded, 4))->toBe(['codes' => 'B-0147-01 to B-0147-04'])
        ->and($moving($plain, 3))->toBe(['codes' => null]);

    foreach ([0, 8, '2.5', 'abc', '-1', '', null] as $bad) {
        expect($moving($coded, $bad))->toBe(['codes' => null]);
    }

    $theirs = CurrentWorkshop::run(Workshop::factory()->create(), fn () => ProductionBatch::factory()->create());
    actingAs($this->user)->getJson(route('progress.batches.moving', ['batch' => $theirs->id, 'units' => 1]))->assertNotFound();

    $start = codedMovesStart($this);
    $undo = fn (ProductionBatch $batch): int => actingAs($this->user)->getJson(route('progress.batches.undo-preview', $batch))->assertOk()->json('unit_codes');
    foreach ([1, 2, 3, 4] as $number) {
        ProductionUnit::factory()->create(['production_batch_id' => $start->id, 'number' => $number]);
    }

    expect($undo($start))->toBe(4);
});
