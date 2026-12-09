<?php

use App\Actions\Production\MoveBatch;
use App\Enums\ProductionBatchStatus;
use App\Models\ProductionBatch;
use App\Models\ProductionBatchMove;
use App\Models\ProductionPhase;
use App\Models\ProductionUnit;
use App\Models\ProductRestock;
use App\Models\User;
use App\Models\Workshop;
use App\Services\Workshops\CurrentWorkshop;
use Inertia\Testing\AssertableInertia;

use function Pest\Laravel\actingAs;

/*
|--------------------------------------------------------------------------
| Scan a ticket (INV-15-c, AC-3 to AC-6)
|--------------------------------------------------------------------------
|
| `GET scan/lookup?q=` reads a typed number or a scanned ticket link and answers with the batch's confirm or the reason nothing can
| move; `POST scan/batches/{batch}` moves the whole batch on, or puts it in stock at the last phase, after checking nothing changed since
| the confirm; `GET scan` and `GET scan/t/{code}` render the page. The card's batches, on 30 Oct 2026, phases Sewing and Finishing.
*/

beforeEach(function () {
    $example = progressExample($this);
    $this->user = $example['user'];
    $this->jacket = $example['jacket'];
    $this->sewing = $example['sewing'];
    $this->finishing = $example['finishing'];
    $this->batches = $example['batches'];
});

function scanLookup(object $test, string $q)
{
    return actingAs($test->user)->getJson(route('scan.lookup', ['q' => $q]))->assertOk();
}

/** POST the confirm's button for what a lookup of the batch shows now (or with `$override`). */
function scanBatch(object $test, ProductionBatch $batch, array $override = [])
{
    $confirm = scanLookup($test, $batch->label)->json('confirm');

    return actingAs($test->user)->post(route('scan.batches.store', $batch), array_merge([
        'from' => $confirm['from'], 'to' => $confirm['to'], 'units' => $confirm['units'], 'fast' => false,
    ], $override));
}

/**
 * The card's B-0147 (Indigo S, in Sewing) with `$units` and, when `$ahead` is more than 0, B-0155 of its start in Finishing holding
 * `$ahead`; the Indigo S shelf at 0. Returns B-0155 when asked for, else B-0147.
 */
function scanTicketPair(object $test, int $units, int $ahead, bool $returnAhead = false): ProductionBatch
{
    $parent = $test->batches['B-0147'];
    $parent->forceFill(['units' => $units])->save();
    setShelf($test->jacket, ['Indigo' => ['S' => 0]]);

    if ($ahead === 0) {
        return $parent;
    }

    $holder = ProductionBatch::factory()->create([
        'number' => 155, 'product_id' => $parent->product_id, 'colour_id' => $parent->colour_id, 'size_id' => $parent->size_id, 'units' => $ahead,
        'phase_id' => $test->finishing->id, 'phase_since' => '2026-10-29', 'started_on' => '2026-10-23', 'split_from_id' => $parent->id, 'start_id' => $parent->start_id,
    ]);

    return $returnAhead ? $holder : $parent;
}

it('finds B-0147 however its number is typed, and from its ticket link on any host (AC-3, AC-5)', function (string $typed) {
    expect(scanLookup($this, $typed)->json('confirm.number'))->toBe('B-0147');
})->with(['B-0147', 'b-0147', 'B147', '147', '0147', ' B-0147 ', 'b0147']);

it('never finds a piece by its number: 0007 is the batch, P-0007 is not a number and it has no ticket (AC-3, AC-4)', function () {
    // The piece is created first, so a lookup without the kind filter would find it before the batch of the same number.
    $piece = ProductionBatch::factory()->piece()->create([
        'number' => 7, 'product_id' => $this->jacket->id, 'colour_id' => demoColour('IND')->id,
        'size_id' => array_key_first(sizeIds(['S' => 0])), 'units' => 1, 'phase_id' => $this->sewing->id,
    ]);
    $batch = ProductionBatch::factory()->create([
        'number' => 7, 'product_id' => $this->jacket->id, 'colour_id' => demoColour('IND')->id,
        'size_id' => array_key_first(sizeIds(['S' => 0])), 'units' => 3, 'phase_id' => $this->sewing->id,
    ]);

    $confirm = scanLookup($this, '0007')->json('confirm');

    expect([$confirm['number'], $confirm['batch_id'], $confirm['units']])->toBe(['B-0007', $batch->id, 3])
        // The unit-number lookup reads the same number: 0007 is the batch's start, never the piece's.
        ->and(scanLookup($this, '0007-01')->json('refusal'))->toBe('B-0007 has no unit 1. Check the number on the label.')
        // "P-0007" is neither a batch nor a unit number, and the piece has no ticket code to scan.
        ->and(scanLookup($this, 'P-0007')->json('refusal'))->toBe('A batch number looks like B-0142 and a unit number like B-0142-03. Check what you typed.')
        ->and(scanLookup($this, 'https://elsewhere.example/scan/t/'.str_repeat('x', ProductionBatch::TICKET_CODE_LENGTH))->json('refusal'))
        ->toBe('This code isn\'t a ticket or a unit label of your workshop. Check the paper, or type its number.')
        ->and($piece->fresh()->ticket_code)->toBeNull();
});

it('finds a batch from the link in its QR code, scanned from any host', function () {
    $code = $this->batches['B-0147']->fresh()->ticket_code;

    expect(scanLookup($this, "https://elsewhere.example/scan/t/{$code}")->json('confirm.number'))->toBe('B-0147')
        ->and(scanLookup($this, route('scan.ticket', $code))->json('confirm.number'))->toBe('B-0147');
});

it('shows the confirm of the next phase: B-0147 in Sewing goes to Finishing (AC-4)', function () {
    scanLookup($this, 'B-0147')->assertExactJson([
        'confirm' => [
            'kind' => 'batch',
            'unit' => null,
            'note' => null,
            'batch_id' => $this->batches['B-0147']->id,
            'number' => 'B-0147',
            'units' => 4,
            'product' => 'Denim Jacket',
            'variant' => 'Indigo · S',
            'started_on' => '2026-10-23',
            'path' => [
                ['name' => 'In cutting', 'state' => 'done'],
                ['name' => 'Sewing', 'state' => 'now'],
                ['name' => 'Finishing', 'state' => 'next'],
                ['name' => 'Put in stock', 'state' => 'later'],
            ],
            'from' => $this->sewing->id,
            'to' => $this->finishing->id,
            'to_name' => 'Finishing',
            'shelf' => null,
            'warning' => null,
        ],
        'refusal' => null,
    ]);

    expect(scanLookup($this, 'B-0150')->json('confirm'))->toMatchArray(['from' => 'cutting', 'to' => $this->sewing->id, 'to_name' => 'Sewing']);
});

it('offers Put in stock at the last phase, with the shelf now and after (AC-4)', function () {
    expect(scanLookup($this, 'B-0148')->json('confirm'))->toMatchArray([
        'from' => $this->finishing->id, 'to' => 'stock', 'to_name' => 'Put in stock', 'shelf' => ['now' => 0, 'after' => 4],
    ]);
});

it('says why nothing can move (AC-6)', function (Closure $arrange, string $typed, string $refusal) {
    $arrange($this);

    scanLookup($this, $typed)->assertExactJson(['confirm' => null, 'refusal' => $refusal]);
})->with([
    'already in stock' => [
        fn (object $test) => ProductionBatch::factory()->create([
            'number' => 139, 'product_id' => $test->jacket->id, 'status' => ProductionBatchStatus::InStock, 'finished_at' => '2026-10-28 15:00:00',
        ]),
        'B-0139', 'B-0139 was put in stock on 28 Oct 2026. Nothing left to do.',
    ],
    'undone' => [
        fn (object $test) => $test->batches['B-0150']->forceFill(['status' => ProductionBatchStatus::Undone, 'undone_at' => now()])->save(),
        'B-0150', 'B-0150 was undone on 30 Oct 2026: its materials went back to stock. Nothing to move.',
    ],
    'an unknown number' => [fn () => null, 'B-0999', 'No batch B-0999 in your workshop. Check the number on the ticket.'],
    'not a batch number' => [fn () => null, 'hello', 'A batch number looks like B-0142 and a unit number like B-0142-03. Check what you typed.'],
    'letters in the number' => [fn () => null, 'B-01a7', 'A batch number looks like B-0142 and a unit number like B-0142-03. Check what you typed.'],
    'a link that isn\'t a ticket' => [fn () => null, 'https://invory.test/scan/t/'.str_repeat('x', 32), 'This code isn\'t a ticket or a unit label of your workshop. Check the paper, or type its number.'],
    'a ticket link cut short' => [fn () => null, 'https://invory.test/scan/t/abc', 'This code isn\'t a ticket or a unit label of your workshop. Check the paper, or type its number.'],
    'another QR code' => [fn () => null, 'https://example.com/menu', 'This code isn\'t a ticket or a unit label of your workshop. Check the paper, or type its number.'],
    'a deleted product at the last phase' => [
        fn (object $test) => $test->jacket->delete(),
        'B-0148', 'Denim Jacket was deleted, so B-0148 can\'t be put in stock.',
    ],
]);

it('still moves a deleted product\'s batch between phases', function () {
    $this->jacket->delete();

    expect(scanLookup($this, 'B-0147')->json('confirm.to_name'))->toBe('Finishing');
    scanBatch($this, $this->batches['B-0147'])->assertSessionHasNoErrors();
    expect($this->batches['B-0147']->fresh()->phase_id)->toBe($this->finishing->id);
});

it('never finds another workshop\'s batch, by code or by number, and never says it exists (AC-6)', function () {
    $theirs = CurrentWorkshop::run(Workshop::factory()->create(), fn (): ProductionBatch => ProductionBatch::factory()->create(['number' => 160]));

    scanLookup($this, route('scan.ticket', $theirs->ticket_code))
        ->assertExactJson(['confirm' => null, 'refusal' => 'This code isn\'t a ticket or a unit label of your workshop. Check the paper, or type its number.']);
    scanLookup($this, 'B-0160')
        ->assertExactJson(['confirm' => null, 'refusal' => 'No batch B-0160 in your workshop. Check the number on the ticket.']);

    actingAs($this->user)->post(route('scan.batches.store', $theirs), ['from' => 'cutting', 'to' => 'stock', 'units' => 1, 'fast' => false])->assertNotFound();
    actingAs($this->user)->get(route('scan.ticket', $theirs->ticket_code))->assertOk()->assertInertia(fn (AssertableInertia $page) => $page
        ->where('confirm', null)
        ->where('refusal', 'This code isn\'t a ticket or a unit label of your workshop. Check the paper, or type its number.'));
});

it('moves the whole batch to the next phase and goes back to the Scan page (AC-4)', function () {
    scanBatch($this, $this->batches['B-0147'])
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('scan.index'))
        ->assertInertiaFlash('toast', ['type' => 'success', 'message' => '4 units of Denim Jacket · Indigo S moved to Finishing.']);

    $b147 = $this->batches['B-0147']->fresh();
    $move = $b147->moves()->latest('id')->first();

    expect([$b147->number, $b147->units, $b147->phase_id, $b147->phase_since->toDateString()])->toBe([147, 4, $this->finishing->id, '2026-10-30'])
        ->and([$move->from_label, $move->to_label, $move->units, $move->scanned, $move->user_id])->toBe(['Sewing', 'Finishing', 4, true, $this->user->id])
        ->and(ProductionBatch::query()->where('split_from_id', $b147->id)->exists())->toBeFalse();

    scanBatch($this, $this->batches['B-0150'])->assertSessionHasNoErrors();
    expect($this->batches['B-0150']->fresh()->phase_id)->toBe($this->sewing->id);
});

it('puts the batch in stock at the last phase, as Progress does (AC-4)', function () {
    scanBatch($this, $this->batches['B-0148'])
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('scan.index'))
        ->assertInertiaFlash('toast', ['type' => 'success', 'message' => '4 units of Denim Jacket · Indigo M put in stock.']);

    $restock = ProductRestock::query()->sole();
    $b148 = $this->batches['B-0148']->fresh();

    expect(shelfByColour($this->jacket)['Indigo']['M'])->toBe(4)
        ->and([$restock->reference, $restock->note, $restock->units])->toBe(['B-0148', 'From production', 4])
        ->and($b148->status)->toBe(ProductionBatchStatus::InStock)
        ->and($b148->moves()->latest('id')->first()->scanned)->toBeTrue();
});

it('puts a batch in stock straight from In cutting when the workshop has no phase of its own (AC-4)', function () {
    ProductionBatch::query()->whereNotNull('phase_id')->get()->each(fn (ProductionBatch $batch) => $batch->forceFill(['phase_id' => null])->save());
    ProductionPhase::query()->delete();

    expect(scanLookup($this, 'B-0150')->json('confirm'))->toMatchArray(['from' => 'cutting', 'to' => 'stock', 'to_name' => 'Put in stock']);
    scanBatch($this, $this->batches['B-0150'])->assertSessionHasNoErrors();
    expect($this->batches['B-0150']->fresh()->status)->toBe(ProductionBatchStatus::InStock);
});

it('moves nothing when the batch changed since the confirm, or in fast mode just moved (AC-6, INV-34 AC-4)', function (Closure $meanwhile, string $batch, array $sent, string $key, string $message) {
    $confirm = scanLookup($this, $batch)->json('confirm');
    $meanwhile($this);
    $before = ProductionBatch::query()->orderBy('id')->get(['id', 'units', 'phase_id', 'status'])->toArray();
    $moves = ProductionBatchMove::query()->count();

    actingAs($this->user)->post(route('scan.batches.store', $this->batches[$batch]), array_merge([
        'from' => $confirm['from'], 'to' => $confirm['to'], 'units' => $confirm['units'], 'fast' => false,
    ], array_map(fn (mixed $value): mixed => $value === 'finishing' ? $this->finishing->id : $value, $sent)))->assertSessionHasErrors([$key => strtr($message, ['{user}' => $this->user->name])]);

    expect(ProductionBatch::query()->orderBy('id')->get(['id', 'units', 'phase_id', 'status'])->toArray())->toBe($before)
        ->and(ProductionBatchMove::query()->count())->toBe($moves);
})->with([
    'moved on meanwhile' => [
        fn (object $test) => actingAs($test->user)->post(route('progress.batches.moves.store', $test->batches['B-0147']), [
            'from_phase' => $test->sewing->id, 'to_phase' => $test->finishing->id, 'units' => 4,
        ]),
        'B-0147', [], 'moved', 'B-0147 has moved since you scanned it: it is now in Finishing. Scan it again to move it on.',
    ],
    'part put in stock meanwhile' => [
        fn (object $test) => actingAs($test->user)->post(route('progress.batches.stock', $test->batches['B-0148']), ['from_phase' => $test->finishing->id, 'units' => 1]),
        'B-0148', [], 'moved', 'B-0148 has changed since you scanned it: it now holds 3 units. Scan it again to move them on.',
    ],
    'a phase added after its phase' => [
        fn () => ProductionPhase::factory()->create(['name' => 'Quality check', 'position' => 3]),
        'B-0148', [], 'phases', 'The phases have changed since you scanned. B-0148 now goes to Quality check.',
    ],
    'its product deleted' => [
        fn (object $test) => $test->jacket->delete(),
        'B-0148', [], 'moved', 'Denim Jacket was deleted, so B-0148 can\'t be put in stock.',
    ],
    'put in stock meanwhile' => [
        fn (object $test) => actingAs($test->user)->post(route('progress.batches.stock', $test->batches['B-0148']), ['from_phase' => $test->finishing->id, 'units' => 4]),
        'B-0148', [], 'moved', 'B-0148 was put in stock on 30 Oct 2026. Nothing left to do.',
    ],
    'a move back asked for' => [
        fn () => null,
        'B-0147', ['to' => 'cutting'], 'phases', 'The phases have changed since you scanned. B-0147 now goes to Finishing.',
    ],
    'fast, and it moved itself 12 seconds ago' => [
        function (object $test) {
            scanBatch($test, $test->batches['B-0147'])->assertSessionHasNoErrors();
            $test->travel(12)->seconds();
        },
        'B-0147', ['from' => 'finishing', 'to' => 'stock', 'fast' => true],
        'recent', 'B-0147 moved to Finishing 12 seconds ago ({user}). Scanning again moves it on to Put in stock.',
    ],
    'fast, and units joined it meanwhile' => [
        fn (object $test) => $test->batches['B-0147']->forceFill(['units' => 6])->save(),
        'B-0147', ['fast' => true], 'moved', 'B-0147 has changed since you scanned it: it now holds 6 units. Scan it again to move them on.',
    ],
]);

it('still moves a batch that moved 12 seconds ago when the confirm was pressed, fast off (INV-34 AC-4)', function () {
    scanBatch($this, $this->batches['B-0147'])->assertSessionHasNoErrors();
    $this->travel(12)->seconds();

    scanBatch($this, $this->batches['B-0147'])
        ->assertSessionHasNoErrors()
        ->assertInertiaFlash('toast', ['type' => 'success', 'message' => '4 units of Denim Jacket · Indigo S put in stock.']);

    expect($this->batches['B-0147']->fresh()->status)->toBe(ProductionBatchStatus::InStock);
});

it('moves a ticket at once in fast mode and answers with the result card, not a toast (INV-34 AC-3)', function (Closure $arrange, Closure $expected, Closure $effects) {
    $batch = $arrange($this);

    $response = scanBatch($this, $batch, ['fast' => true]);
    $card = $expected($this);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('scan.index'))
        ->assertInertiaFlashMissing('toast')
        ->assertInertiaFlash('scan_result', [
            'subject' => 'batch', 'kind' => $card['kind'], 'code' => $batch->label, 'title' => $card['title'], 'line' => $card['line'],
            'phase' => $card['phase'], 'restock_id' => $card['restock_id'], 'at' => now()->toIso8601String(),
        ]);

    $effects($this, $batch->fresh());
})->with([
    'B-0147 (7 units) joins B-0155 (3) in Finishing' => [
        fn (object $test) => scanTicketPair($test, 7, 3),
        fn (object $test) => [
            'kind' => 'moved', 'title' => 'B-0147 moved to Finishing',
            'line' => '7 units · Denim Jacket · Indigo · S · joined batch B-0155 (now 10 units)',
            'phase' => $test->finishing->id, 'restock_id' => null,
        ],
        function (object $test, ProductionBatch $batch) {
            expect($batch->status)->toBe(ProductionBatchStatus::Joined)
                ->and(ProductionBatch::query()->where('number', 155)->value('units'))->toBe(10)
                ->and(ProductRestock::query()->count())->toBe(0);
        },
    ],
    'a batch of 1 unit' => [
        fn (object $test) => scanTicketPair($test, 1, 3),
        fn (object $test) => [
            'kind' => 'moved', 'title' => 'B-0147 moved to Finishing',
            'line' => '1 unit · Denim Jacket · Indigo · S · joined batch B-0155 (now 4 units)',
            'phase' => $test->finishing->id, 'restock_id' => null,
        ],
        fn (object $test, ProductionBatch $batch) => expect(ProductionBatch::query()->where('number', 155)->value('units'))->toBe(4),
    ],
    'B-0147 (7 units) moves on alone' => [
        fn (object $test) => scanTicketPair($test, 7, 0),
        fn (object $test) => [
            'kind' => 'moved', 'title' => 'B-0147 moved to Finishing',
            'line' => '7 units · Denim Jacket · Indigo · S',
            'phase' => $test->finishing->id, 'restock_id' => null,
        ],
        fn (object $test, ProductionBatch $batch) => expect([$batch->phase_id, $batch->units])->toBe([$test->finishing->id, 7]),
    ],
    'B-0155 (10 units) put in stock at the last phase' => [
        fn (object $test) => scanTicketPair($test, 4, 10, returnAhead: true),
        fn (object $test) => [
            'kind' => 'stocked', 'title' => 'B-0155 put in stock',
            'line' => '10 units · Denim Jacket · Indigo · S · Indigo S goes from 0 to 10',
            'phase' => null, 'restock_id' => ProductRestock::query()->sole()->id,
        ],
        function (object $test, ProductionBatch $batch) {
            $restock = ProductRestock::query()->sole();

            expect([$restock->units, $restock->reference, $restock->note])->toBe([10, 'B-0155', 'From production'])
                ->and(shelfByColour($test->jacket)['Indigo']['S'])->toBe(10)
                ->and($batch->status)->toBe(ProductionBatchStatus::InStock);
        },
    ],
    'B-0155 scanned straight after B-0147 joined it' => [
        function (object $test) {
            $holder = scanTicketPair($test, 7, 3, returnAhead: true);
            scanBatch($test, $test->batches['B-0147'], ['fast' => true])->assertSessionHasNoErrors();

            return $holder;
        },
        fn (object $test) => [
            'kind' => 'stocked', 'title' => 'B-0155 put in stock',
            'line' => '10 units · Denim Jacket · Indigo · S · Indigo S goes from 0 to 10',
            'phase' => null, 'restock_id' => ProductRestock::query()->sole()->id,
        ],
        fn (object $test, ProductionBatch $batch) => expect([$batch->status, ProductRestock::query()->sole()->units])->toBe([ProductionBatchStatus::InStock, 10]),
    ],
]);

it('tells the Scan page which code a link opened, also when it can\'t move (INV-34 AC-5)', function (Closure $link, ?string $scanned, bool $refusal) {
    actingAs($this->user)->get($link($this))->assertOk()->assertInertia(fn (AssertableInertia $page) => $page
        ->component('scan/index')
        ->where('scanned', $scanned)
        ->where('refusal', fn (?string $sentence): bool => ($sentence !== null) === $refusal));
})->with([
    'a unit link' => [
        fn (object $test) => route('scan.unit', ProductionUnit::factory()->create(['production_batch_id' => $test->batches['B-0147']->id, 'number' => 4])->code),
        'B-0147-04', false,
    ],
    'a ticket link' => [fn (object $test) => route('scan.ticket', $test->batches['B-0147']->ticket_code), 'B-0147', false],
    'a ticket link of a batch put in stock' => [
        function (object $test) {
            $test->batches['B-0148']->forceFill(['status' => ProductionBatchStatus::InStock, 'finished_at' => now()])->save();

            return route('scan.ticket', $test->batches['B-0148']->ticket_code);
        },
        'B-0148', true,
    ],
    'a code no batch holds' => [fn () => route('scan.ticket', str_repeat('x', 32)), null, true],
    'the Scan page itself' => [fn () => route('scan.index'), null, false],
]);

it('warns when the batch moved less than 2 minutes ago, naming who moved it (AC-6)', function () {
    scanBatch($this, $this->batches['B-0147'])->assertSessionHasNoErrors();

    $this->travel(12)->seconds();
    expect(scanLookup($this, 'B-0147')->json('confirm.warning'))
        ->toBe("B-0147 moved to Finishing 12 seconds ago ({$this->user->name}). Scanning again moves it on to Put in stock.");

    $this->travel(107)->seconds();
    expect(scanLookup($this, 'B-0147')->json('confirm.warning'))
        ->toBe("B-0147 moved to Finishing 1 minute ago ({$this->user->name}). Scanning again moves it on to Put in stock.");

    $this->travel(2)->seconds();
    expect(scanLookup($this, 'B-0147')->json('confirm.warning'))->toBeNull();
});

it('warns on a ticket only when that batch itself changed step less than 2 minutes ago (INV-34-a, AC-4)', function (Closure $arrange, int $seconds, string $ticket, ?string $warning) {
    $arrange($this);
    $this->travel($seconds)->seconds();

    expect(scanLookup($this, $ticket)->json('confirm.warning'))
        ->toBe($warning === null ? null : str_replace(':user', $this->user->name, $warning));
})->with([
    'B-0147 moved itself 12 seconds ago' => [
        fn (object $test) => scanBatch($test, $test->batches['B-0147'])->assertSessionHasNoErrors(),
        12, 'B-0147', 'B-0147 moved to Finishing 12 seconds ago (:user). Scanning again moves it on to Put in stock.',
    ],
    'B-0155 only received units of B-0147 by a join 12 seconds ago' => [
        function (object $test) {
            $parent = $test->batches['B-0147'];
            ProductionBatch::factory()->create([
                'number' => 155, 'product_id' => $parent->product_id, 'colour_id' => $parent->colour_id, 'size_id' => $parent->size_id, 'units' => 3,
                'phase_id' => $test->finishing->id, 'phase_since' => '2026-10-29', 'started_on' => '2026-10-23', 'split_from_id' => $parent->id, 'start_id' => $parent->start_id,
            ]);
            actingAs($test->user)->post(route('progress.batches.moves.store', $parent), [
                'from_phase' => $test->sewing->id, 'to_phase' => $test->finishing->id, 'units' => 2,
            ])->assertSessionHasNoErrors();
        },
        12, 'B-0155', null,
    ],
    'B-0147 moved 2 minutes and 1 second ago' => [
        fn (object $test) => scanBatch($test, $test->batches['B-0147'])->assertSessionHasNoErrors(),
        121, 'B-0147', null,
    ],
    'a unit scanned out of B-0147 12 seconds ago' => [
        function (object $test) {
            $unit = ProductionUnit::factory()->create(['production_batch_id' => $test->batches['B-0147']->id, 'number' => 1]);
            CurrentWorkshop::run($test->user->workshop_id, fn () => app(MoveBatch::class)->handle($test->batches['B-0147'], $test->sewing->id, $test->finishing->id, 1, $test->user, true, $unit));
        },
        12, 'B-0147', null,
    ],
]);

it('lists this member\'s scans of today, newest first (AC-3)', function () {
    $this->travelTo(now()->setTime(9, 0));
    scanBatch($this, $this->batches['B-0150'])->assertSessionHasNoErrors();
    $this->travelTo(now()->setTime(9, 5));
    scanBatch($this, $this->batches['B-0148'])->assertSessionHasNoErrors();

    // Not listed: a move from Progress, someone else's scan, and yesterday's scan.
    actingAs($this->user)->post(route('progress.batches.moves.store', $this->batches['B-0146']), [
        'from_phase' => $this->sewing->id, 'to_phase' => $this->finishing->id, 'units' => 5,
    ])->assertSessionHasNoErrors();
    $other = User::factory()->create(['workshop_id' => $this->user->workshop_id]);
    actingAs($other)->post(route('scan.batches.store', $this->batches['B-0149']), ['from' => $this->sewing->id, 'to' => $this->finishing->id, 'units' => 6, 'fast' => false])
        ->assertSessionHasNoErrors();
    ProductionBatchMove::query()->where('scanned', true)->where('user_id', $this->user->id)->oldest('id')->first()
        ->forceFill(['created_at' => now()->subDay()])->save();
    scanBatch($this, $this->batches['B-0147'])->assertSessionHasNoErrors();

    actingAs($this->user)->get(route('scan.index'))->assertOk()->assertInertia(fn (AssertableInertia $page) => $page
        ->component('scan/index')
        ->where('confirm', null)
        ->where('refusal', null)
        ->missing('scans_today')
        ->loadDeferredProps(fn (AssertableInertia $deferred) => $deferred->where('scans_today', [
            'count' => 2,
            'lines' => [
                ['number' => 'B-0147', 'product' => 'Denim Jacket', 'to' => 'Finishing', 'units' => 4, 'at' => now()->toIso8601String()],
                ['number' => 'B-0148', 'product' => 'Denim Jacket', 'to' => 'Put in stock', 'units' => 4, 'at' => now()->toIso8601String()],
            ],
        ])));
});

it('opens the Scan page with the ticket\'s confirm from its QR link (AC-5)', function () {
    $code = $this->batches['B-0147']->fresh()->ticket_code;

    actingAs($this->user)->get(route('scan.ticket', $code))->assertOk()->assertInertia(fn (AssertableInertia $page) => $page
        ->component('scan/index')
        ->where('confirm.number', 'B-0147')
        ->where('confirm.to_name', 'Finishing')
        ->where('refusal', null));
});

it('sends a guest to sign in and straight back to the ticket (AC-5)', function () {
    $code = $this->batches['B-0147']->fresh()->ticket_code;

    $this->get(route('scan.ticket', $code))->assertRedirect(route('login'));
    $this->post(route('login.store'), ['email' => $this->user->email, 'password' => 'password'])
        ->assertRedirect(route('scan.ticket', $code));
});
