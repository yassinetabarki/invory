<?php

use App\Enums\ProductionBatchStatus;
use App\Models\Material;
use App\Models\ProductionBatch;
use App\Models\ProductionCounter;
use App\Models\ProductionPhase;
use App\Services\Production\JoinTarget;
use App\Services\Workshops\CurrentWorkshop;
use Carbon\CarbonImmutable;

use function Pest\Laravel\actingAs;

/*
|--------------------------------------------------------------------------
| Every move joins its start's batch (INV-31-b, AC-1 and AC-2, ADR-0030)
|--------------------------------------------------------------------------
|
| Units moved into a step where a batch of their start already is are added to it; only when there is none do they move or split as
| before. A batch that gave all its units is `joined` and its ticket names the batch that holds them. The card's batches on 6 Nov
| 2026, phases Sewing and Finishing: B-0147 Indigo S 10 and B-0149 Indigo M 6 in Sewing, B-0153 Indigo M 3 in Finishing (split from
| B-0149); the next free number is B-0155.
*/

beforeEach(function () {
    $this->user = prepareDemo($this);
    ['jacket' => $this->jacket] = restockCatalogue();
    $this->travelTo(CarbonImmutable::parse('2026-11-06 12:00:00'));

    $this->sewing = ProductionPhase::factory()->create(['name' => 'Sewing', 'position' => 1]);
    $this->finishing = ProductionPhase::factory()->create(['name' => 'Finishing', 'position' => 2]);
    $this->phases = ['cutting' => null, 'sewing' => $this->sewing->id, 'finishing' => $this->finishing->id];

    $this->batches = [];
    $this->batches['B-0147'] = joinBatch($this, 147, 'S', 10, 'sewing', '2026-11-03');
    $this->batches['B-0149'] = joinBatch($this, 149, 'M', 6, 'sewing', '2026-11-04');
    $this->batches['B-0153'] = joinBatch($this, 153, 'M', 3, 'finishing', '2026-11-04', $this->batches['B-0149']);

    CurrentWorkshop::run($this->user->workshop_id, fn () => ProductionCounter::lock()->forceFill(['last_batch_number' => 154])->save());
});

/**
 * One Indigo batch of the Denim Jacket in a step ('cutting', 'sewing' or 'finishing'). `$parent` makes it a split of that batch, so it
 * is of the parent's start; without one it is a start of its own.
 */
function joinBatch(object $test, int $number, string $size, int $units, string $step, string $since, ?ProductionBatch $parent = null): ProductionBatch
{
    return ProductionBatch::factory()->create([
        'number' => $number, 'product_id' => $test->jacket->id, 'colour_id' => demoColour('IND')->id,
        'size_id' => array_key_first(sizeIds([$size => 0])), 'units' => $units, 'phase_id' => $test->phases[$step],
        'phase_since' => $since, 'started_on' => '2026-11-04',
        'split_from_id' => $parent?->id, 'start_id' => $parent?->start_id,
    ]);
}

function joinMove(object $test, ProductionBatch $batch, string $from, string $to, int $units)
{
    return actingAs($test->user)->post(route('progress.batches.moves.store', $batch), [
        'from_phase' => $test->phases[$from] ?? $from, 'to_phase' => $test->phases[$to] ?? $to, 'units' => $units,
    ]);
}

/** Presses the Scan confirm's button for what a lookup of the batch shows now. */
function joinScan(object $test, ProductionBatch $batch)
{
    $confirm = actingAs($test->user)->getJson(route('scan.lookup', ['q' => $batch->label]))->assertOk()->json('confirm');

    return actingAs($test->user)->post(route('scan.batches.store', $batch), ['from' => $confirm['from'], 'to' => $confirm['to'], 'units' => $confirm['units'], 'fast' => false]);
}

/** Where a batch is now: its units and 'cutting', 'sewing', 'finishing' or 'joined'. */
function joinWhere(object $test, string $number): array
{
    $batch = ProductionBatch::query()->where('number', (int) substr($number, 2))->firstOrFail();

    return [$batch->units, $batch->status === ProductionBatchStatus::Joined ? 'joined' : (array_search($batch->phase_id, $test->phases, true) ?: 'cutting')];
}

it('joins the batch of the same start already in the step, or splits or moves as before (AC-1)', function (
    string $number, string $from, string $to, int $units, bool $siblings, string $message, ?string $ticket, string $holder, array $expected,
) {
    if ($siblings) {
        // B-0147 was split twice before this change: B-0155 and B-0156 already sit together in Finishing.
        joinBatch($this, 155, 'S', 3, 'finishing', '2026-11-05', $this->batches['B-0147']);
        joinBatch($this, 156, 'S', 2, 'finishing', '2026-11-05', $this->batches['B-0147']);
        CurrentWorkshop::run($this->user->workshop_id, fn () => ProductionCounter::lock()->forceFill(['last_batch_number' => 156])->save());
    }

    $count = ProductionBatch::query()->count();
    $response = joinMove($this, $this->batches[$number], $from, $to, $units)->assertSessionHasNoErrors();

    if ($ticket === null) {
        $response->assertInertiaFlash('toast', ['type' => 'success', 'message' => $message])->assertInertiaFlashMissing('toast.action');
    } else {
        $response->assertInertiaFlash('toast', [
            'type' => 'success', 'message' => $message,
            'action' => ['label' => "Print ticket {$ticket}", 'href' => route('progress.tickets', ['batches' => [ProductionBatch::query()->where('number', (int) substr($ticket, 2))->value('id')]], false), 'new_tab' => true],
        ]);
    }

    $holding = ProductionBatch::query()->where('number', (int) substr($holder, 2))->firstOrFail();

    expect(array_map(fn (string $n): array => joinWhere($this, $n), array_keys($expected)))->toBe(array_values($expected))
        ->and(ProductionBatch::query()->count())->toBe($count + ($ticket === null ? 0 : 1))
        // The history entry sits on the batch that holds the units now.
        ->and($holding->moves()->latest('id')->first()->units)->toBe($units)
        ->and($holding->moves()->latest('id')->first()->to_label)->toBe(ucfirst($to));
})->with([
    '2 of B-0149 join B-0153 (5 after, 4 stay)' => [
        'B-0149', 'sewing', 'finishing', 2, false,
        '2 units of Denim Jacket · Indigo M moved to Finishing and joined batch B-0153.', null, 'B-0153',
        ['B-0149' => [4, 'sewing'], 'B-0153' => [5, 'finishing']],
    ],
    'all 6 of B-0149 join B-0153, which holds 9' => [
        'B-0149', 'sewing', 'finishing', 6, false,
        '6 units of Denim Jacket · Indigo M moved to Finishing and joined batch B-0153.', null, 'B-0153',
        ['B-0149' => [6, 'joined'], 'B-0153' => [9, 'finishing']],
    ],
    '1 of B-0153 back to Sewing joins B-0149 (7)' => [
        'B-0153', 'finishing', 'sewing', 1, false,
        '1 unit of Denim Jacket · Indigo M moved to Sewing and joined batch B-0149.', null, 'B-0149',
        ['B-0149' => [7, 'sewing'], 'B-0153' => [2, 'finishing']],
    ],
    '3 of B-0147 with nothing of its start in Finishing split into B-0155' => [
        'B-0147', 'sewing', 'finishing', 3, false,
        '3 units of Denim Jacket · Indigo S moved to Finishing. Batch B-0147 was split: the units moved are on B-0155.', 'B-0155', 'B-0155',
        ['B-0147' => [7, 'sewing'], 'B-0155' => [3, 'finishing']],
    ],
    'two old siblings side by side: 2 more join B-0155, the lower number' => [
        'B-0147', 'sewing', 'finishing', 2, true,
        '2 units of Denim Jacket · Indigo S moved to Finishing and joined batch B-0155.', null, 'B-0155',
        ['B-0147' => [8, 'sewing'], 'B-0155' => [5, 'finishing'], 'B-0156' => [2, 'finishing']],
    ],
    'a whole batch with no sibling there moves and keeps its number' => [
        'B-0147', 'sewing', 'finishing', 10, false,
        '10 units of Denim Jacket · Indigo S moved to Finishing.', null, 'B-0147',
        ['B-0147' => [10, 'finishing']],
    ],
]);

it('does not join a piece of another start: a batch moves or splits beside it as before (AC-4)', function () {
    $piece = ProductionBatch::factory()->piece()->create([
        'number' => 7, 'product_id' => $this->jacket->id, 'colour_id' => demoColour('IND')->id,
        'size_id' => array_key_first(sizeIds(['M' => 0])), 'phase_id' => $this->finishing->id, 'phase_since' => '2026-11-05',
    ]);

    // A piece's start is itself, and it is read as a piece where its start is mapped.
    expect(JoinTarget::inSteps([(int) $piece->start_id]))
        ->toBe([$piece->start_id => [$this->finishing->id => ['number' => 'P-0007', 'units' => 1]]]);

    $count = ProductionBatch::query()->count();
    joinMove($this, $this->batches['B-0147'], 'sewing', 'finishing', 3)->assertSessionHasNoErrors();

    // Its own start has nothing in Finishing: it splits into B-0155, as before the pieces existed.
    $split = ProductionBatch::query()->where('number', 155)->sole();

    expect([$split->units, $split->phase_id])->toBe([3, $this->finishing->id])
        ->and(ProductionBatch::query()->count())->toBe($count + 1)
        ->and([$piece->fresh()->units, $piece->fresh()->phase_id, $piece->fresh()->label])->toBe([1, $this->finishing->id, 'P-0007'])
        ->and($this->batches['B-0147']->fresh()->units)->toBe(7);
});

it('moves a piece whole and keeps P-0007, leaving a batch of another start unchanged (AC-4)', function () {
    $piece = ProductionBatch::factory()->piece()->create([
        'number' => 7, 'product_id' => $this->jacket->id, 'colour_id' => demoColour('IND')->id,
        'size_id' => array_key_first(sizeIds(['M' => 0])), 'phase_id' => $this->sewing->id, 'phase_since' => '2026-11-05',
    ]);

    joinMove($this, $piece, 'sewing', 'finishing', 1)->assertSessionHasNoErrors();

    $moved = $piece->fresh();
    $batch = $this->batches['B-0153']->fresh();
    $other = $this->batches['B-0149']->fresh();

    expect([$moved->label, $moved->number, $moved->units, $moved->phase_id])->toBe(['P-0007', 7, 1, $this->finishing->id])
        ->and([$batch->units, $batch->phase_id])->toBe([3, $this->finishing->id])
        ->and([$other->units, $other->phase_id])->toBe([6, $this->sewing->id])
        ->and(ProductionBatch::query()->where('split_from_id', $piece->id)->exists())->toBeFalse();
});

it('counts a joined batch once on Progress: All phases shows B-0149 and B-0153 as one start\'s 9 units in 2 batches (AC-1)', function () {
    joinMove($this, $this->batches['B-0149'], 'sewing', 'finishing', 2)->assertSessionHasNoErrors();

    $card = loadedPageProps(actingAs($this->user)->get(route('progress.index'))->assertOk())['products']['data'][0];
    $row = collect($card['rows'])->first(fn (array $row): bool => $row['colour']['name'] === 'Indigo' && ($row['size']['label'] ?? null) === 'M');

    expect($card['batches'])->toBe(3)
        ->and($card['units'])->toBe(19)
        ->and([$row['by_phase'], $row['in_production']])->toBe([[0, 4, 5], 9]);
});

it('joins by a ticket scan, and the ticket of a joined batch says where its units went, down a chain, then to the shelf (AC-2)', function () {
    // B-0154 (2, In cutting) joins B-0149 (Sewing), which joins B-0153 (Finishing): a chain of two joins, all of one start.
    $cutting = joinBatch($this, 154, 'M', 2, 'cutting', '2026-11-05', $this->batches['B-0149']);
    CurrentWorkshop::run($this->user->workshop_id, fn () => ProductionCounter::lock()->forceFill(['last_batch_number' => 154])->save());
    $scan = fn (ProductionBatch $batch) => joinScan($this, $batch);
    $lookup = fn (string $q): ?string => actingAs($this->user)->getJson(route('scan.lookup', ['q' => $q]))->assertOk()->json('refusal');

    // The confirm of B-0154 stays open on a phone while someone else moves it.
    $stale = ['from' => 'cutting', 'to' => $this->sewing->id, 'units' => 2, 'fast' => false];

    $scan($cutting)->assertSessionHasNoErrors()
        ->assertInertiaFlash('toast.message', '2 units of Denim Jacket · Indigo M moved to Sewing and joined batch B-0149.');
    expect(joinWhere($this, 'B-0149'))->toBe([8, 'sewing'])
        ->and($lookup($cutting->label))->toBe('B-0154 has no units left: they joined batch B-0149. Scan the ticket of B-0149 instead.')
        ->and($lookup(route('scan.ticket', $cutting->fresh()->ticket_code)))->toBe($lookup($cutting->label));

    actingAs($this->user)->post(route('scan.batches.store', $cutting), $stale)
        ->assertSessionHasErrors(['moved' => 'B-0154 has no units left: they joined batch B-0149. Scan the ticket of B-0149 instead.']);

    $scan($this->batches['B-0149'])->assertSessionHasNoErrors();
    expect(joinWhere($this, 'B-0153'))->toBe([11, 'finishing'])
        ->and($lookup('B-0154'))->toBe('B-0154 has no units left: they joined batch B-0153. Scan the ticket of B-0153 instead.')
        ->and($lookup('B-0149'))->toBe('B-0149 has no units left: they joined batch B-0153. Scan the ticket of B-0153 instead.');

    actingAs($this->user)->post(route('progress.batches.stock', $this->batches['B-0153']), ['from_phase' => $this->finishing->id, 'units' => 11])
        ->assertSessionHasNoErrors();
    expect($lookup('B-0154'))->toBe('B-0154 was put in stock on 6 Nov 2026. Nothing left to do.')
        ->and($lookup('B-0149'))->toBe('B-0149 was put in stock on 6 Nov 2026. Nothing left to do.');
});

it('gives back the materials of every unit a batch holds after units joined it In cutting (AC-1)', function () {
    $stock = fn (): array => Material::query()->orderBy('id')->pluck('quantity_on_hand')->all();
    $before = $stock();

    actingAs($this->user)->post(route('progress.batches.store'), [
        'product_id' => $this->jacket->id,
        'units' => restockLine($this->jacket, ['Indigo' => ['M' => 4]])['units'],
    ])->assertSessionHasNoErrors();
    $start = ProductionBatch::query()->where('number', 155)->sole();

    // 3 units go to Sewing as a batch of their own, then come back In cutting, where they join the first.
    joinMove($this, $start, 'cutting', 'sewing', 3)->assertSessionHasNoErrors();
    $split = ProductionBatch::query()->where('split_from_id', $start->id)->sole();
    joinMove($this, $split, 'sewing', 'cutting', 3)->assertSessionHasNoErrors();

    expect(joinWhere($this, $start->label))->toBe([4, 'cutting'])
        ->and(joinWhere($this, $split->label))->toBe([3, 'joined']);

    actingAs($this->user)->post(route('progress.batches.undo', $start))->assertSessionHasNoErrors();

    expect($stock())->toBe($before)
        ->and($start->cut()->sole()->units_returned)->toBe(4);
});
