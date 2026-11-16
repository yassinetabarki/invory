<?php

use App\Enums\ProductionBatchMoveKind;
use App\Enums\ProductionBatchStatus;
use App\Enums\ProductionUnitStatus;
use App\Models\ProductionBatch;
use App\Models\ProductionBatchMove;
use App\Models\ProductionPhase;
use App\Models\ProductionUnit;
use App\Models\Workshop;
use App\Services\Workshops\CurrentWorkshop;
use Inertia\Testing\AssertableInertia;

use function Pest\Laravel\actingAs;

/*
|--------------------------------------------------------------------------
| What a unit scan or a ticket finds (INV-17-h, AC-2, AC-4, AC-6, AC-9)
|--------------------------------------------------------------------------
|
| `GET scan/lookup?q=` reads a unit link, a typed unit ("B-0147-03") or a batch and answers with a confirm or the reason nothing can
| move. The card's B-0147: Indigo S, 4 units in Sewing (units 1 to 4 coded), phases Sewing and Finishing, the next free number B-0155.
*/

beforeEach(function () {
    $example = progressExample($this);
    $this->user = $example['user'];
    $this->sewing = $example['sewing'];
    $this->finishing = $example['finishing'];
    $this->batches = $example['batches'];
    $this->b147 = $example['batches']['B-0147'];
    $this->units = [];

    foreach ([1, 2, 3, 4] as $number) {
        $this->units[$number] = ProductionUnit::factory()->create(['production_batch_id' => $this->b147->id, 'number' => $number]);
    }
});

function sulLookup(object $test, string $q)
{
    return actingAs($test->user)->getJson(route('scan.lookup', ['q' => $q]))->assertOk();
}

/** A batch of the B-0147 start (a split of it) in a phase of the test, holding `$units`. */
function sulSibling(object $test, int $number, int $units, ?ProductionPhase $phase): ProductionBatch
{
    $b = $test->b147;

    return ProductionBatch::factory()->create([
        'number' => $number, 'product_id' => $b->product_id, 'colour_id' => $b->colour_id, 'size_id' => $b->size_id, 'units' => $units,
        'phase_id' => $phase?->id, 'phase_since' => '2026-10-30', 'started_on' => '2026-10-23',
        'production_cut_id' => $b->production_cut_id, 'start_id' => $b->start_id, 'split_from_id' => $b->id,
    ]);
}

it('reads a unit however it is typed or linked, and a batch as before (AC-4)', function (string $entry, string $found, string $kind) {
    if ($entry === '@unit-link') {
        $entry = 'https://elsewhere.example'.route('scan.unit', $this->units[3]->code, false);
    }

    $result = sulLookup($this, $entry);

    match ($kind) {
        'unit' => expect($result->json('confirm.kind'))->toBe('unit')->and($result->json('confirm.unit.code'))->toBe($found),
        'batch' => expect($result->json('confirm.kind'))->toBe('batch')->and($result->json('confirm.number'))->toBe($found),
        default => expect($result->json('confirm'))->toBeNull()->and($result->json('refusal'))->toBe($found),
    };
})->with([
    'B-0147-03' => ['B-0147-03', 'B-0147-03', 'unit'],
    'b-0147-3' => ['b-0147-3', 'B-0147-03', 'unit'],
    'B147-3' => [' B147-3 ', 'B-0147-03', 'unit'],
    '147-3' => ['147-3', 'B-0147-03', 'unit'],
    'its link' => ['@unit-link', 'B-0147-03', 'unit'],
    'B-0147' => ['B-0147', 'B-0147', 'batch'],
    'b-0147' => ['b-0147', 'B-0147', 'batch'],
    'B147' => ['B147', 'B-0147', 'batch'],
    '0147' => ['0147', 'B-0147', 'batch'],
    '147' => ['147', 'B-0147', 'batch'],
    'a dash and nothing' => ['B-0147-', 'A batch number looks like B-0142 and a unit number like B-0142-03. Check what you typed.', 'refusal'],
    'letters as the unit' => ['147-x', 'A batch number looks like B-0142 and a unit number like B-0142-03. Check what you typed.', 'refusal'],
    'a foreign link' => ['https://example.com/scan/u/'.str_repeat('x', 24).'/more', 'This code isn\'t a ticket or a unit label of your workshop. Check the paper, or type its number.', 'refusal'],
    'a unit link nobody made' => ['https://invory.test/scan/u/'.str_repeat('x', 24), 'This code isn\'t a ticket or a unit label of your workshop. Check the paper, or type its number.', 'refusal'],
]);

it('says why a unit has nothing to move, word for word (AC-9)', function (Closure $arrange, string $typed, string $refusal) {
    $arrange($this);

    sulLookup($this, $typed)->assertExactJson(['confirm' => null, 'refusal' => $refusal]);
})->with([
    'a batch that does not exist' => [fn () => null, 'B-0999-01', 'No batch B-0999 in your workshop. Check the number on the ticket.'],
    'a unit that does not exist' => [fn () => null, 'B-0147-12', 'B-0147 has no unit 12. Check the number on the label.'],
    'a batch that is not a start' => [fn (object $t) => sulSibling($t, 155, 2, $t->finishing), 'B-0155-03', 'B-0155 has no unit 3. Check the number on the label.'],
    'a unit in stock' => [
        fn (object $t) => $t->units[3]->forceFill(['status' => ProductionUnitStatus::InStock, 'finished_at' => '2026-11-06 10:00:00'])->save(),
        'B-0147-03', 'B-0147-03 was put in stock on 6 Nov 2026. Nothing left to do.',
    ],
    'a unit of an undone batch' => [
        function (object $t) {
            $undone = $t->batches['B-0150'];
            ProductionUnit::factory()->create(['production_batch_id' => $undone->id, 'number' => 1]);
            ProductionUnit::factory()->create(['production_batch_id' => $undone->id, 'number' => 2]);
            $undone->forceFill(['status' => ProductionBatchStatus::Undone, 'undone_at' => '2026-11-06 09:00:00'])->save();
        },
        'B-0150-02', 'B-0150-02 was undone on 6 Nov 2026: its materials went back to stock. Nothing to move.',
    ],
    'a product deleted at the last phase' => [
        function (object $t) {
            ProductionUnit::factory()->create(['production_batch_id' => $t->batches['B-0148']->id, 'number' => 1]);
            $t->b147->product->delete();
        },
        'B-0148-01', 'Denim Jacket was deleted, so B-0148-01 can\'t be put in stock.',
    ],
]);

it('never finds another workshop\'s unit, by link or by number, and never says it exists (AC-9)', function () {
    $theirs = CurrentWorkshop::run(Workshop::factory()->create(), function (): ProductionUnit {
        $batch = ProductionBatch::factory()->create(['number' => 160]);

        return ProductionUnit::factory()->create(['production_batch_id' => $batch->id, 'number' => 1]);
    });

    sulLookup($this, route('scan.unit', $theirs->code))
        ->assertExactJson(['confirm' => null, 'refusal' => 'This code isn\'t a ticket or a unit label of your workshop. Check the paper, or type its number.']);
    sulLookup($this, 'B-0160-01')
        ->assertExactJson(['confirm' => null, 'refusal' => 'No batch B-0160 in your workshop. Check the number on the ticket.']);
    actingAs($this->user)->get(route('scan.unit', $theirs->code))->assertOk()->assertInertia(fn (AssertableInertia $page) => $page
        ->where('confirm', null)
        ->where('refusal', 'This code isn\'t a ticket or a unit label of your workshop. Check the paper, or type its number.'));
});

it('shows the confirm of one unit, and a ticket\'s line about the units of its start already ahead (AC-4, AC-6)', function () {
    $path = fn (array $states) => array_map(
        fn (string $name, string $state): array => ['name' => $name, 'state' => $state],
        ['In cutting', 'Sewing', 'Finishing', 'Put in stock'],
        $states,
    );
    $unit = fn (int $n) => sulLookup($this, "B-0147-0{$n}")->json('confirm');

    // 1. Nothing of its start in Finishing: the unit goes as a batch of its own. The exact shape of the contract.
    sulLookup($this, 'B-0147-03')->assertExactJson(['confirm' => [
        'kind' => 'unit', 'unit' => ['id' => $this->units[3]->id, 'code' => 'B-0147-03'], 'batch_id' => $this->b147->id, 'number' => 'B-0147', 'units' => 1,
        'product' => 'Denim Jacket', 'variant' => 'Indigo · S', 'started_on' => '2026-10-23', 'path' => $path(['done', 'now', 'next', 'later']),
        'from' => $this->sewing->id, 'to' => $this->finishing->id, 'to_name' => 'Finishing', 'shelf' => null, 'warning' => null,
        'note' => 'B-0147 keeps 3 units. This unit goes to Finishing as a batch of its own.',
    ], 'refusal' => null]);
    expect(sulLookup($this, 'B-0147')->json('confirm.note'))->toBeNull();

    // 2. B-0155 holds 3 units of the start in Finishing: the unit joins it, and so would the ticket's 4 units.
    $b155 = sulSibling($this, 155, 3, $this->finishing);
    expect($unit(3)['note'])->toBe('B-0147 keeps 3 units. This unit joins B-0155, already in Finishing (3 units, 4 after).')
        ->and(sulLookup($this, 'B-0147')->json('confirm'))->toMatchArray([
            'kind' => 'batch', 'unit' => null, 'units' => 4,
            'note' => '3 units of this start are already ahead (B-0155). These 4 units join them in Finishing.',
        ]);

    // 3. The batch's last unit, with and without a batch to join (the batch keeps its number and moves on).
    $this->b147->forceFill(['units' => 1])->save();
    expect($unit(3)['note'])->toBe('This unit joins B-0155, already in Finishing (3 units, 4 after). B-0147 then leaves Progress.');
    $b155->forceFill(['phase_id' => $this->sewing->id])->save();
    expect($unit(3)['note'])->toBe('This was B-0147\'s last unit: B-0147 moves on to Finishing.');
    $this->b147->forceFill(['units' => 4])->save();

    // 4. At the last phase: the shelf now and after, and no note. B-0148 (Indigo M, Finishing) is its own start.
    $unit148 = ProductionUnit::factory()->create(['production_batch_id' => $this->batches['B-0148']->id, 'number' => 1]);
    sulLookup($this, 'B-0148-01')->assertExactJson(['confirm' => [
        'kind' => 'unit', 'unit' => ['id' => $unit148->id, 'code' => 'B-0148-01'], 'batch_id' => $this->batches['B-0148']->id, 'number' => 'B-0148', 'units' => 1,
        'product' => 'Denim Jacket', 'variant' => 'Indigo · M', 'started_on' => '2026-10-23', 'path' => $path(['done', 'done', 'now', 'next']),
        'from' => $this->finishing->id, 'to' => 'stock', 'to_name' => 'Put in stock', 'shelf' => ['now' => 0, 'after' => 1], 'warning' => null, 'note' => null,
    ], 'refusal' => null]);

    // 5. A unit moved 12 seconds ago asks again, with the warning.
    (new ProductionBatchMove(['production_batch_id' => $this->b147->id, 'kind' => ProductionBatchMoveKind::Forward, 'units' => 1, 'from_label' => 'In cutting', 'to_label' => 'Sewing']))
        ->forceFill(['workshop_id' => $this->b147->workshop_id, 'production_unit_id' => $this->units[3]->id, 'user_id' => $this->user->id])->save();
    $this->travel(12)->seconds();
    expect($unit(3)['warning'])->toBe("B-0147-03 moved to Sewing 12 seconds ago ({$this->user->name}). Scanning again moves it on to Finishing.")
        ->and($unit(2)['warning'])->toBeNull();

    // 6. A ticket with units ahead in another step, then also put in stock, then also in its own next step.
    $quality = ProductionPhase::factory()->create(['name' => 'Quality check', 'position' => 3]);
    $b155->forceFill(['phase_id' => $quality->id])->save();
    $ticket = fn () => sulLookup($this, 'B-0147')->json('confirm.note');
    expect($ticket())->toBe('3 units of this start are already ahead (B-0155).');

    (new ProductionBatchMove(['production_batch_id' => $b155->id, 'kind' => ProductionBatchMoveKind::Stock, 'units' => 2, 'to_label' => 'Put in stock']))
        ->forceFill(['workshop_id' => $b155->workshop_id])->save();
    expect($ticket())->toBe('5 units of this start are already ahead (3 in B-0155, 2 put in stock).');

    sulSibling($this, 156, 2, $this->finishing);
    expect($ticket())->toBe('7 units of this start are already ahead (2 in B-0156, 3 in B-0155, 2 put in stock). These 4 units join them in Finishing.');

    // 7. The unit's own link opens the Scan page with its confirm.
    actingAs($this->user)->get(route('scan.unit', $this->units[3]->code))->assertOk()->assertInertia(fn (AssertableInertia $page) => $page
        ->component('scan/index')
        ->where('refusal', null)
        ->where('confirm.kind', 'unit')
        ->where('confirm.unit.code', 'B-0147-03'));
});
