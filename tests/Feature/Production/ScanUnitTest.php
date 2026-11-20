<?php

use App\Enums\ProductionBatchMoveKind;
use App\Enums\ProductionBatchStatus;
use App\Enums\ProductionUnitStatus;
use App\Models\Material;
use App\Models\ProductionBatch;
use App\Models\ProductionBatchMove;
use App\Models\ProductionCounter;
use App\Models\ProductionPhase;
use App\Models\ProductionUnit;
use App\Models\ProductRestock;
use App\Models\Workshop;
use App\Services\Workshops\CurrentWorkshop;
use Inertia\Testing\AssertableInertia;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\post;

/*
|--------------------------------------------------------------------------
| Moving or stocking one unit (INV-17-i, AC-4, AC-6, AC-7, AC-8, AC-9)
|--------------------------------------------------------------------------
|
| `POST scan/units/{unit}` moves exactly the unit the confirm showed one step on (INV-31's join rule decides where it lands), or puts it
| in stock as a restock of 1 unit at the last phase. The card's B-0147: Indigo S, coded units, in Sewing; phases Sewing and Finishing (the
| last); the next free batch number is B-0155.
*/

beforeEach(function () {
    $this->user = prepareDemo($this);
    ['jacket' => $this->jacket] = restockCatalogue();
    $this->sewing = ProductionPhase::factory()->create(['name' => 'Sewing', 'position' => 1]);
    $this->finishing = ProductionPhase::factory()->create(['name' => 'Finishing', 'position' => 2]);
    $this->phases = ['sewing' => $this->sewing->id, 'finishing' => $this->finishing->id];
    setShelf($this->jacket, ['Indigo' => ['S' => 0]]);

    CurrentWorkshop::run($this->user->workshop_id, fn () => ProductionCounter::lock()->forceFill(['last_batch_number' => 154])->save());
});

/**
 * An Indigo S batch of the Denim Jacket in a step; `$coded` are the numbers of its coded units; `$parent` makes it a split of that batch
 * (so of its start).
 *
 * @param  list<int>  $coded
 */
function sunBatch(object $test, int $number, int $units, string $step, array $coded, ?ProductionBatch $parent = null): ProductionBatch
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

/** The unit "B-0147-03" asks for: what the lookup shows now (or `$override`), posted as the confirm's button; `$meanwhile` runs between. */
function sunScan(object $test, string $entry, array $override = [], ?Closure $meanwhile = null)
{
    $confirm = actingAs($test->user)->getJson(route('scan.lookup', ['q' => $entry]))->assertOk()->json('confirm');
    $meanwhile?->__invoke($test);

    return actingAs($test->user)->post(route('scan.units.store', $confirm['unit']['id']), array_merge([
        'from' => $confirm['from'], 'to' => $confirm['to'], 'fast' => false,
    ], $override));
}

/** The batch that holds each unit number now, "B-0155", with " in stock" for a unit put in stock. */
function sunState(): array
{
    $labels = ProductionBatch::query()->pluck('number', 'id')->map(fn (int $number): string => ProductionBatch::labelOf($number))->all();

    return ProductionUnit::query()->orderBy('number')->get()
        ->mapWithKeys(fn (ProductionUnit $unit): array => [$unit->number => $labels[$unit->production_batch_id].($unit->status === ProductionUnitStatus::InStock ? ' in stock' : '')])
        ->all();
}

function sunUnit(int $startNumber, int $number): ProductionUnit
{
    return ProductionUnit::query()->where('start_id', ProductionBatch::query()->where('number', $startNumber)->value('id'))->where('number', $number)->sole();
}

it('moves one unit alone, and the next ones join it; nothing else changes (AC-4)', function () {
    $b147 = sunBatch($this, 147, 10, 'sewing', range(1, 10));
    $materials = Material::query()->orderBy('id')->pluck('quantity_on_hand', 'id')->all();
    $shelf = shelfByColour($this->jacket);

    sunScan($this, 'B-0147-03')
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('scan.index'))
        ->assertInertiaFlash('toast', ['type' => 'success', 'message' => '1 unit of Denim Jacket · Indigo S moved to Finishing.']);

    $b155 = ProductionBatch::query()->where('number', 155)->sole();

    expect([$b155->units, $b155->phase_id, $b155->split_from_id, $b155->phase_since->toDateString()])->toBe([1, $this->finishing->id, $b147->id, today()->toDateString()])
        ->and($b147->fresh()->units)->toBe(9)
        ->and(sunState())->toMatchArray([3 => 'B-0155', 1 => 'B-0147', 10 => 'B-0147']);

    // The next two join B-0155, which keeps its number and its toast stays the plain sentence.
    foreach (['B-0147-06', 'B-0147-09'] as $code) {
        sunScan($this, $code)->assertSessionHasNoErrors()
            ->assertInertiaFlash('toast', ['type' => 'success', 'message' => '1 unit of Denim Jacket · Indigo S moved to Finishing.']);
    }

    expect([$b147->fresh()->units, $b155->fresh()->units, ProductionBatch::query()->count()])->toBe([7, 3, 2])
        ->and(array_keys(array_filter(sunState(), fn (string $held): bool => $held === 'B-0155')))->toBe([3, 6, 9])
        ->and(Material::query()->orderBy('id')->pluck('quantity_on_hand', 'id')->all())->toBe($materials)
        ->and(shelfByColour($this->jacket))->toBe($shelf)
        ->and(ProductRestock::query()->count())->toBe(0);

    // Each entry names its unit, and was scanned by this member.
    $entries = ProductionBatchMove::query()->whereNotNull('production_unit_id')->orderBy('id')->get();

    expect($entries->pluck('production_unit_id')->all())->toBe([sunUnit(147, 3)->id, sunUnit(147, 6)->id, sunUnit(147, 9)->id])
        ->and($entries->pluck('production_batch_id')->unique()->all())->toBe([$b155->id])
        ->and($entries->map(fn (ProductionBatchMove $m): array => [$m->kind, $m->units, $m->scanned, $m->user_id, $m->from_label, $m->to_label])->unique()->all())
        ->toBe([[ProductionBatchMoveKind::Forward, 1, true, $this->user->id, 'Sewing', 'Finishing']]);
});

it('moves the last unit of a batch with the batch, or joins it to its start in the step (AC-4)', function (bool $target, array $batch) {
    $b147 = sunBatch($this, 147, 1, 'sewing', [4]);
    $b155 = $target ? sunBatch($this, 155, 3, 'finishing', [], $b147) : null;

    sunScan($this, 'B-0147-04', ['fast' => true])->assertSessionHasNoErrors()
        ->assertInertiaFlash('scan_result', [
            'subject' => 'unit', 'kind' => 'moved', 'code' => 'B-0147-04', 'title' => 'B-0147-04 moved to Finishing',
            'line' => '1 unit · Denim Jacket · Indigo · S · '.$batch['line'],
            'phase' => $this->finishing->id, 'restock_id' => null, 'at' => now()->toIso8601String(),
        ]);

    expect(ProductionBatch::query()->count())->toBe($target ? 2 : 1)
        ->and(sunUnit(147, 4)->production_batch_id)->toBe($target ? $b155->id : $b147->id)
        ->and($b147->fresh()->status)->toBe($batch['status'])
        ->and($b147->fresh()->phase_id)->toBe($target ? null : $this->finishing->id)
        ->and($b155?->fresh()->units)->toBe($target ? 4 : null);
})->with([
    'nothing of its start in Finishing' => [false, ['line' => 'batch B-0147 (now 1 unit)', 'status' => ProductionBatchStatus::InProduction]],
    'B-0155 of its start is in Finishing' => [true, ['line' => 'joined batch B-0155 (now 4 units)', 'status' => ProductionBatchStatus::Joined]],
]);

it('puts one unit in stock as a restock of 1 unit, undone alone, and each unit is its own restock (AC-7)', function () {
    $b147 = sunBatch($this, 147, 7, 'sewing', [1, 2, 4, 5, 7, 8, 10]);
    $b155 = sunBatch($this, 155, 3, 'finishing', [3, 6, 9], $b147);
    $materials = Material::query()->orderBy('id')->pluck('quantity_on_hand', 'id')->all();

    sunScan($this, 'B-0147-03')
        ->assertSessionHasNoErrors()
        ->assertInertiaFlash('toast', ['type' => 'success', 'message' => '1 unit of Denim Jacket · Indigo S put in stock.']);

    $restock = ProductRestock::query()->sole();
    $unit = sunUnit(147, 3);

    expect(shelfByColour($this->jacket)['Indigo']['S'])->toBe(1)
        ->and([$restock->units, $restock->reference, $restock->note, $restock->user_id, $restock->restocked_on->toDateString()])
        ->toBe([1, 'B-0155', 'From production', $this->user->id, today()->toDateString()])
        ->and($b155->fresh()->units)->toBe(2)
        ->and([$unit->status, $unit->product_restock_id, $unit->production_batch_id])->toBe([ProductionUnitStatus::InStock, $restock->id, $b155->id])
        ->and(ProductionBatchMove::query()->where('production_unit_id', $unit->id)->sole()->kind)->toBe(ProductionBatchMoveKind::Stock)
        ->and(Material::query()->orderBy('id')->pluck('quantity_on_hand', 'id')->all())->toBe($materials);

    // Undo restock takes the unit off the shelf; it stays in stock and does not come back to Progress.
    actingAs($this->user)->post(route('restocks.undo', $restock))->assertSessionHasNoErrors();

    expect(shelfByColour($this->jacket)['Indigo']['S'] ?? 0)->toBe(0)
        ->and($unit->fresh()->status)->toBe(ProductionUnitStatus::InStock)
        ->and($b155->fresh()->units)->toBe(2);

    sunScan($this, 'B-0147-06')->assertSessionHasNoErrors();

    expect(ProductRestock::query()->count())->toBe(2)
        ->and(ProductRestock::query()->whereNull('undone_at')->sole()->units)->toBe(1)
        ->and(shelfByColour($this->jacket)['Indigo']['S'])->toBe(1);
});

it('moves nothing and says why (AC-6, AC-8, AC-9)', function (Closure $arrange, ?Closure $meanwhile, array $sent, string $key, string $message) {
    $entry = $arrange($this);
    $message = strtr($message, ['{user}' => $this->user->name, '{today}' => today()->format('j M Y')]);
    $snapshot = fn (): array => [
        ProductionBatch::query()->orderBy('id')->get(['id', 'units', 'phase_id', 'status'])->toArray(),
        ProductionUnit::query()->orderBy('id')->get(['id', 'production_batch_id', 'status'])->toArray(),
        ProductionBatchMove::query()->count(),
        ProductRestock::query()->count(),
    ];

    $confirm = actingAs($this->user)->getJson(route('scan.lookup', ['q' => $entry]))->assertOk()->json('confirm');
    $meanwhile?->__invoke($this);
    $before = $snapshot();

    actingAs($this->user)->post(route('scan.units.store', $confirm['unit']['id']), array_merge([
        'from' => $confirm['from'], 'to' => $confirm['to'], 'fast' => false,
    ], $sent))->assertSessionHasErrors([$key => $message]);

    expect($snapshot())->toBe($before);
})->with([
    'moved since' => [
        function (object $test): string {
            sunBatch($test, 147, 4, 'sewing', [1, 2, 3, 4]);

            return 'B-0147-04';
        },
        fn (object $test) => actingAs($test->user)->post(route('progress.batches.moves.store', ProductionBatch::query()->where('number', 147)->sole()), [
            'from_phase' => $test->sewing->id, 'to_phase' => $test->finishing->id, 'units' => 4,
        ])->assertSessionHasNoErrors(),
        [], 'moved', 'B-0147-04 has moved since you scanned it: it is now in Finishing. Scan it again to move it on.',
    ],
    'phases changed' => [
        function (object $test): string {
            sunBatch($test, 147, 4, 'finishing', [1, 2, 3, 4]);

            return 'B-0147-04';
        },
        fn () => ProductionPhase::factory()->create(['name' => 'Quality check', 'position' => 3]),
        [], 'phases', 'The phases have changed since you scanned. B-0147-04 now goes to Quality check.',
    ],
    'product deleted at the last phase' => [
        function (object $test): string {
            sunBatch($test, 147, 4, 'finishing', [1, 2, 3, 4]);

            return 'B-0147-03';
        },
        fn (object $test) => $test->jacket->delete(),
        [], 'moved', 'Denim Jacket was deleted, so B-0147-03 can\'t be put in stock.',
    ],
    'already in stock' => [
        function (object $test): string {
            sunBatch($test, 147, 2, 'finishing', [3, 5]);

            return 'B-0147-03';
        },
        fn (object $test) => actingAs($test->user)->post(route('progress.batches.stock', ProductionBatch::query()->where('number', 147)->sole()), [
            'from_phase' => $test->finishing->id, 'units' => 1,
        ])->assertSessionHasNoErrors(),
        [], 'moved', 'B-0147-03 was put in stock on {today}. Nothing left to do.',
    ],
    'fast, and the unit moved 12 seconds ago' => [
        function (object $test): string {
            sunBatch($test, 147, 4, 'sewing', [1, 2, 3, 4]);
            sunScan($test, 'B-0147-04')->assertSessionHasNoErrors();
            $test->travel(12)->seconds();

            return 'B-0147-04';
        },
        null,
        ['fast' => true], 'recent', 'B-0147-04 moved to Finishing 12 seconds ago ({user}). Scanning again moves it on to Put in stock.',
    ],
]);

it('moves a unit at once in fast mode when it did not move in the last 2 minutes, with the result card\'s data (AC-8)', function () {
    sunBatch($this, 147, 4, 'sewing', [1, 2, 3, 4]);

    sunScan($this, 'B-0147-04', ['fast' => true])->assertSessionHasNoErrors()
        ->assertInertiaFlash('scan_result', [
            'subject' => 'unit', 'kind' => 'moved', 'code' => 'B-0147-04', 'title' => 'B-0147-04 moved to Finishing',
            'line' => '1 unit · Denim Jacket · Indigo · S · new batch B-0155, split from B-0147',
            'phase' => $this->finishing->id, 'restock_id' => null, 'at' => now()->toIso8601String(),
        ]);

    $this->travel(2)->minutes();

    sunScan($this, 'B-0147-04', ['fast' => true])->assertSessionHasNoErrors()
        ->assertInertiaFlash('scan_result', [
            'subject' => 'unit', 'kind' => 'stocked', 'code' => 'B-0147-04', 'title' => 'B-0147-04 put in stock',
            'line' => '1 unit · Denim Jacket · Indigo · S · Indigo S goes from 0 to 1',
            'phase' => null, 'restock_id' => ProductRestock::query()->sole()->id, 'at' => now()->toIso8601String(),
        ]);
});

it('keeps the scan routes behind sign-in and the workshop (ADR-0013)', function () {
    $theirs = CurrentWorkshop::run(Workshop::factory()->create(), fn (): ProductionUnit => ProductionUnit::factory()->create());
    $body = ['from' => 'cutting', 'to' => 'stock', 'fast' => false];

    post(route('scan.units.store', $theirs), $body)->assertRedirect(route('login'));
    actingAs($this->user)->post(route('scan.units.store', $theirs), $body)->assertNotFound();
});

it('lists the day\'s scans with their units and, for a unit, its code, newest first (AC-4)', function () {
    sunBatch($this, 147, 4, 'sewing', [1, 2, 3, 4]);

    $this->travelTo(now()->setTime(9, 0));
    sunScan($this, 'B-0147-02')->assertSessionHasNoErrors();
    $this->travelTo(now()->setTime(9, 5));
    sunScan($this, 'B-0147-03')->assertSessionHasNoErrors();
    $this->travelTo(now()->setTime(9, 10));
    $confirm = actingAs($this->user)->getJson(route('scan.lookup', ['q' => 'B-0155']))->assertOk()->json('confirm');
    actingAs($this->user)->post(route('scan.batches.store', $confirm['batch_id']), ['from' => $confirm['from'], 'to' => $confirm['to'], 'units' => $confirm['units'], 'fast' => false])
        ->assertSessionHasNoErrors();

    actingAs($this->user)->get(route('scan.index'))->assertOk()->assertInertia(fn (AssertableInertia $page) => $page
        ->missing('scans_today')
        ->loadDeferredProps(fn (AssertableInertia $deferred) => $deferred->where('scans_today', [
            'count' => 3,
            'lines' => [
                ['number' => 'B-0155', 'product' => 'Denim Jacket', 'to' => 'Put in stock', 'units' => 2, 'at' => now()->toIso8601String()],
                ['number' => 'B-0147-03', 'product' => 'Denim Jacket', 'to' => 'Finishing', 'units' => 1, 'at' => now()->subMinutes(5)->toIso8601String()],
                ['number' => 'B-0147-02', 'product' => 'Denim Jacket', 'to' => 'Finishing', 'units' => 1, 'at' => now()->subMinutes(10)->toIso8601String()],
            ],
        ])));
});
