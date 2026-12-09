<?php

use App\Enums\ProductionBatchMoveKind;
use App\Enums\ProductionBatchStatus;
use App\Models\ProductionBatch;
use App\Models\ProductionBatchMove;
use App\Models\ProductionPhase;
use App\Models\ProductionUnit;
use App\Models\Workshop;
use App\Services\Production\ProductionUnits;
use App\Services\Workshops\CurrentWorkshop;

use function Pest\Laravel\actingAs;

/*
|--------------------------------------------------------------------------
| Making unit codes (INV-17-b, AC-3)
|--------------------------------------------------------------------------
|
| `GET progress/batches/{batch}/unit-codes` writes the "Print unit codes" window's facts and blue note; `POST` the same address makes the
| codes of the units that have none (or of positions from to to, at most 100), continuing the numbering of the batch's start. Codes
| are never reused. The batches are the card's, an Indigo S Denim Jacket in Sewing.
*/

beforeEach(function () {
    $this->user = prepareDemo($this);
    ['jacket' => $this->jacket] = restockCatalogue();
    $this->sewing = ProductionPhase::factory()->create(['name' => 'Sewing', 'position' => 1]);
});

/**
 * A batch of the Denim Jacket (Indigo S) in Sewing: `$coded` are the numbers of its coded units, `$counter` where its start's numbering
 * is, `$started` the units its start began with (a Start entry), when it has one.
 *
 * @param  list<int>  $coded
 */
function unitCodesBatch(object $test, int $number, int $units, array $coded = [], int $counter = 0, ?int $started = null, array $override = []): ProductionBatch
{
    $batch = ProductionBatch::factory()->create(array_merge([
        'number' => $number, 'product_id' => $test->jacket->id, 'colour_id' => demoColour('IND')->id,
        'size_id' => array_key_first(sizeIds(['S' => 0])), 'units' => $units, 'phase_id' => $test->sewing->id,
    ], $override));

    foreach ($coded as $unitNumber) {
        ProductionUnit::factory()->create(['production_batch_id' => $batch->id, 'number' => $unitNumber]);
    }

    $batch->forceFill(['last_unit_number' => $counter])->save();

    if ($started !== null) {
        $start = new ProductionBatchMove(['production_batch_id' => $batch->id, 'kind' => ProductionBatchMoveKind::Start, 'units' => $started, 'to_label' => 'In cutting']);
        $start->forceFill(['workshop_id' => $batch->workshop_id])->save();
    }

    return $batch;
}

it('makes the codes of the units that have none and never reuses a number', function (array $case) {
    $batch = unitCodesBatch($this, 149, $case['units'], $case['coded'], $case['counter'], $case['started'] ?? null, $case['override'] ?? []);

    // Units put in stock first keep their codes but no longer count as coded in the batch (Sewing is the last phase here).
    if (isset($case['stock'])) {
        actingAs($this->user)->post(route('progress.batches.stock', $batch), ['from_phase' => $this->sewing->id, 'units' => $case['stock']])->assertSessionHasNoErrors();
    }

    $response = actingAs($this->user)->post(route('progress.batches.unit-codes.store', $batch), $case['body']);

    if (isset($case['error'])) {
        $response->assertSessionHasErrors($case['error']);
    } else {
        $response->assertSessionHasNoErrors();
    }

    $numbers = $batch->codedUnits()->orderBy('number')->pluck('number')->all();
    $units = $batch->codedUnits()->get();
    $label = $units->isEmpty() ? null : app(ProductionUnits::class)->labelOf($units->sortBy('number')->last(), app(ProductionUnits::class)->starts([$batch->id]));

    expect($numbers)->toBe($case['numbers'])
        ->and($batch->fresh()->last_unit_number)->toBe($case['counter_after'])
        ->and($label)->toBe($case['last_label'])
        ->and($units->pluck('code')->unique()->count())->toBe(count($case['numbers']))
        ->and($units->every(fn (ProductionUnit $u): bool => $u->start_id === $batch->id && $u->workshop_id === $batch->workshop_id))->toBeTrue();
})->with([
    'none coded: a 6-unit batch gets 01 to 06' => [[
        'units' => 6, 'coded' => [], 'counter' => 0, 'body' => [],
        'numbers' => [1, 2, 3, 4, 5, 6], 'counter_after' => 6, 'last_label' => 'B-0149-06',
    ]],
    'all coded: nothing is made' => [[
        'units' => 7, 'coded' => [1, 2, 4, 5, 7, 8, 10], 'counter' => 10, 'body' => [],
        'numbers' => [1, 2, 4, 5, 7, 8, 10], 'counter_after' => 10, 'last_label' => 'B-0149-10',
    ]],
    'some coded: 4 of 7 coded, the start at 10, gives 11 to 13' => [[
        'units' => 7, 'coded' => [1, 2, 3, 4], 'counter' => 10, 'body' => [],
        'numbers' => [1, 2, 3, 4, 11, 12, 13], 'counter_after' => 13, 'last_label' => 'B-0149-13',
    ]],
    'a partial Put in stock: 7 units, 4 coded, 2 put in stock, the 5 left have 2 coded and get 3 more' => [[
        'units' => 7, 'coded' => [1, 2, 3, 4], 'counter' => 10, 'stock' => 2, 'body' => [],
        'numbers' => [1, 2, 3, 4, 11, 12, 13], 'counter_after' => 13, 'last_label' => 'B-0149-13',
    ]],
    'a range 101 to 130 of 130 units, three digits as the start began with 130' => [[
        'units' => 130, 'coded' => range(1, 100), 'counter' => 100, 'started' => 130, 'body' => ['from' => 101, 'to' => 130],
        'numbers' => range(1, 130), 'counter_after' => 130, 'last_label' => 'B-0149-130',
    ]],
    'a range inside the coded units makes nothing' => [[
        'units' => 130, 'coded' => range(1, 100), 'counter' => 100, 'started' => 130, 'body' => ['from' => 11, 'to' => 20],
        'numbers' => range(1, 100), 'counter_after' => 100, 'last_label' => 'B-0149-100',
    ]],
    '101 positions are refused' => [[
        'units' => 130, 'coded' => [], 'counter' => 0, 'body' => ['from' => 1, 'to' => 101],
        'numbers' => [], 'counter_after' => 0, 'last_label' => null,
        'error' => ['range' => 'You can print up to 100 labels at a time. Choose a shorter range.'],
    ]],
    'no range on a batch over 100 units is refused' => [[
        'units' => 130, 'coded' => [], 'counter' => 0, 'body' => [],
        'numbers' => [], 'counter_after' => 0, 'last_label' => null,
        'error' => ['range' => 'You can print up to 100 labels at a time. Choose a shorter range.'],
    ]],
    'a range past the batch is refused' => [[
        'units' => 6, 'coded' => [], 'counter' => 0, 'body' => ['from' => 4, 'to' => 9],
        'numbers' => [], 'counter_after' => 0, 'last_label' => null,
        'error' => ['range' => 'You can print up to 100 labels at a time. Choose a shorter range.'],
    ]],
    'one end of a range alone is refused' => [[
        'units' => 6, 'coded' => [], 'counter' => 0, 'body' => ['from' => 2],
        'numbers' => [], 'counter_after' => 0, 'last_label' => null,
        'error' => ['range' => 'You can print up to 100 labels at a time. Choose a shorter range.'],
    ]],
    'a batch that left Progress is refused on moved' => [[
        'units' => 6, 'coded' => [], 'counter' => 0, 'body' => [], 'override' => ['status' => ProductionBatchStatus::Undone],
        'numbers' => [], 'counter_after' => 0, 'last_label' => null,
        'error' => ['moved' => 'These units have moved on since you opened this page.'],
    ]],
]);

it('writes the window\'s facts and the three blue notes, word for word', function () {
    $none = unitCodesBatch($this, 149, 6);
    $all = unitCodesBatch($this, 147, 7, [1, 2, 4, 5, 7, 8, 10], 10);
    $some = unitCodesBatch($this, 150, 7, [1, 2, 3, 4], 10);

    actingAs($this->user)->getJson(route('progress.batches.unit-codes.show', $none))->assertOk()->assertExactJson([
        'number' => 'B-0149',
        'line' => 'Denim Jacket · Indigo S · in Sewing: 6 units',
        'units' => 6,
        'coded' => 0,
        'note' => 'None of these 6 units has a code yet. Printing makes 6 codes, B-0149-01 to B-0149-06, and prints their labels. A code never changes.',
        'total' => 'Total 6 labels · Unit label A4 sheet, 24 labels (3 × 8)',
        'limit' => 100,
    ]);

    actingAs($this->user)->getJson(route('progress.batches.unit-codes.show', $all))
        ->assertJsonPath('note', 'All 7 units have a code. Printing again gives the same codes: B-0147-01, 02, 04, 05, 07, 08 and 10.')
        ->assertJsonPath('coded', 7);

    actingAs($this->user)->getJson(route('progress.batches.unit-codes.show', $some))
        ->assertJsonPath('note', '4 of these 7 units have a code. Printing makes codes for the other 3, B-0150-11 to B-0150-13, and prints all 7 labels.')
        ->assertJsonPath('coded', 4);

    // The same words for one unit, with the grammar fixed, and the batch In cutting.
    $one = unitCodesBatch($this, 151, 1, override: ['phase_id' => null]);
    actingAs($this->user)->getJson(route('progress.batches.unit-codes.show', $one))
        ->assertJsonPath('line', 'Denim Jacket · Indigo S · in cutting: 1 unit')
        ->assertJsonPath('note', 'None of these units has a code yet. Printing makes 1 code, B-0151-01, and prints its label. A code never changes.')
        ->assertJsonPath('total', 'Total 1 label · Unit label A4 sheet, 24 labels (3 × 8)');

    actingAs($this->user)->post(route('progress.batches.unit-codes.store', $one))->assertSessionHasNoErrors();
    actingAs($this->user)->getJson(route('progress.batches.unit-codes.show', $one))
        ->assertJsonPath('note', 'This unit has a code. Printing again gives the same code: B-0151-01.');
});

it('makes the codes of a range and flashes the labels to print; guests sign in; another workshop\'s batch is a 404', function () {
    $batch = unitCodesBatch($this, 149, 6);

    actingAs($this->user)->post(route('progress.batches.unit-codes.store', $batch), ['from' => 1, 'to' => 3])
        ->assertSessionHasNoErrors()
        ->assertInertiaFlash('unit_labels', ['batch' => $batch->id, 'from' => 1, 'to' => 3]);

    expect($batch->codedUnits()->pluck('number')->all())->toBe([1, 2, 3]);

    $theirs = CurrentWorkshop::run(Workshop::factory()->create(), fn () => ProductionBatch::factory()->create());
    $left = unitCodesBatch($this, 152, 2, override: ['status' => ProductionBatchStatus::Joined, 'joined_into_id' => $batch->id]);

    actingAs($this->user)->getJson(route('progress.batches.unit-codes.show', $theirs))->assertNotFound();
    actingAs($this->user)->post(route('progress.batches.unit-codes.store', $theirs))->assertNotFound();
    actingAs($this->user)->getJson(route('progress.batches.unit-codes.show', $left))->assertNotFound();
    expect(ProductionUnit::query()->count())->toBe(3);

    auth()->forgetGuards();
    $this->get(route('progress.batches.unit-codes.show', $batch))->assertRedirect(route('login'));
    $this->post(route('progress.batches.unit-codes.store', $batch))->assertRedirect(route('login'));
});

it('refuses a piece: it has no unit codes and nothing is printed (AC-3, AC-4)', function () {
    $piece = ProductionBatch::factory()->piece()->create([
        'product_id' => $this->jacket->id, 'colour_id' => demoColour('IND')->id,
        'size_id' => array_key_first(sizeIds(['S' => 0])), 'phase_id' => $this->sewing->id,
    ]);

    actingAs($this->user)->getJson(route('progress.batches.unit-codes.show', $piece))->assertNotFound();
    actingAs($this->user)->post(route('progress.batches.unit-codes.store', $piece))
        ->assertNotFound()
        ->assertInertiaFlashMissing('unit_labels');

    // A piece that left Progress is the same 404, never the "moved" refusal.
    $piece->forceFill(['status' => ProductionBatchStatus::InStock, 'finished_at' => now()])->save();
    actingAs($this->user)->post(route('progress.batches.unit-codes.store', $piece))->assertNotFound();

    expect(ProductionUnit::query()->count())->toBe(0);

    // The batch path is unchanged.
    $batch = unitCodesBatch($this, 149, 2);
    actingAs($this->user)->getJson(route('progress.batches.unit-codes.show', $batch))->assertOk();
});
