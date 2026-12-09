<?php

use App\Actions\TvLinks\ManageTvLink;
use App\Enums\OrderStatus;
use App\Enums\ProductionBatchMoveKind;
use App\Enums\ProductionBatchMoveOutcome;
use App\Enums\ProductionBatchStatus;
use App\Enums\TvLook;
use App\Models\Client;
use App\Models\Order;
use App\Models\OrderLine;
use App\Models\Product;
use App\Models\ProductionBatch;
use App\Models\ProductionBatchMove;
use App\Models\ProductionPhase;
use App\Models\ProductRestock;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

use function Pest\Laravel\get;

/*
|--------------------------------------------------------------------------
| The live board's data (INV-40-b: AC-2, AC-4, AC-5)
|--------------------------------------------------------------------------
|
| GET tv/{token}/data on 30 Oct 2026 with INV-5's Progress example: 26 units · 7 batches · 2 products · oldest since 25 Oct. The steps
| read in path order with their batches and cards; the two-minute pills; Put in stock today counts production restocks only. The orders
| branch is the frozen empty shape in this step.
*/

beforeEach(function () {
    $example = progressExample($this);
    $this->user = $example['user'];
    $this->jacket = $example['jacket'];
    $this->sewing = $example['sewing'];
    $this->finishing = $example['finishing'];
    $this->batches = $example['batches'];
    $this->link = app(ManageTvLink::class)->create($this->user, TvLook::Dark);

    Cache::flush();
});

/** The board answer for the example link, or for another token. */
function tvBoardData(object $test, ?string $token = null): array
{
    return get(route('tv.data', $token ?? $test->link->token))->assertOk()->json();
}

/** Every key of the answer at any depth: the allow-list has no id, no phone, no price and no hand-set status. */
function tvBoardKeys(array $data): array
{
    $keys = [];

    foreach ($data as $key => $value) {
        $keys[] = (string) $key;

        if (is_array($value)) {
            $keys = [...$keys, ...tvBoardKeys($value)];
        }
    }

    return $keys;
}

/**
 * An order recorded at that instant (the board's 48-hour window reads `created_at`) with one line of the product counted by size:
 * `$sizes` is size label => quantity and `$stages` size label => [delivered, cancelled], as on `bookSizedOrder()`. Her own client
 * has that city; the order is dated `$orderedOn`.
 *
 * @param  array<string, int>  $sizes
 * @param  array<string, array{0?: int, 1?: int}>  $stages
 */
function tvBoardOrder(
    array $sizes,
    string $recordedAt,
    string $orderedOn = '2026-10-28',
    string $client = 'Amira Ben Salah',
    string $city = 'Tunis',
    array $stages = [],
    ?Product $product = null,
): Order {
    $order = Order::factory()->create(['client' => $client, 'ordered_on' => $orderedOn]);
    Client::query()->whereKey($order->client_id)->update(['city' => $city]);
    OrderLine::factory()->sized($sizes, $stages)->create([
        'order_id' => $order->id,
        'product_id' => ($product ?? demoProduct('PRD-JKT-001'))->id,
        'position' => 0,
    ]);
    $order->forceFill(['created_at' => $recordedAt])->save();

    return $order;
}

/** One batch history entry, dated in the past by its age in seconds (there is no move factory). */
function tvBoardMove(object $test, ProductionBatch $batch, ProductionBatchMoveKind $kind, ?ProductionBatchMoveOutcome $outcome, int $secondsAgo, bool $scanned = false): ProductionBatchMove
{
    $move = new ProductionBatchMove([
        'production_batch_id' => $batch->id,
        'kind' => $kind,
        'outcome' => $outcome,
        'units' => $batch->units,
        'from_label' => null,
        'to_label' => null,
        'scanned' => $scanned,
    ]);
    $move->forceFill([
        'workshop_id' => $test->user->workshop_id,
        'created_at' => now()->subSeconds($secondsAgo),
    ])->save();

    return $move;
}

/** A piece of the Denim Jacket in Indigo M, one unit, P-0007 unless given, in `$phase` since `$since` (INV-42, ADR-0034). */
function tvBoardPiece(object $test, ?ProductionPhase $phase, string $since = '2026-10-30', int $number = 7): ProductionBatch
{
    return ProductionBatch::factory()->piece()->create([
        'number' => $number,
        'product_id' => $test->jacket->id,
        'colour_id' => demoColour('IND')->id,
        'size_id' => sizeId('M', $test->jacket),
        'phase_id' => $phase?->id,
        'phase_since' => $since,
        'started_on' => '2026-10-26',
    ]);
}

it('reads the Progress totals and the steps in path order (AC-2)', function () {
    $data = tvBoardData($this);

    expect($data['production'])->toBe([
        'units' => 26,
        'batches' => 7,
        'pieces' => 0,
        'products' => 2,
        'oldest_since' => '2026-10-25',
        'put_in_stock_today' => 0,
    ])->and(array_map(
        static fn (array $step): array => [$step['ref'], $step['name'], $step['units'], $step['batches'], $step['pieces'], $step['more']],
        $data['steps'],
    ))->toBe([
        ['cutting', 'In cutting', 7, 3, 0, 0],
        [$this->sewing->id, 'Sewing', 15, 3, 0, 0],
        [$this->finishing->id, 'Finishing', 4, 1, 0, 0],
    ])->and($data['narrow'])->toBeFalse();
});

it('sends each card oldest first with its product, colour, size, units and whole days (AC-2)', function () {
    $cards = tvBoardData($this)['steps'][0]['cards'];

    expect(array_column($cards, 'number'))->toBe(['B-0150', 'B-0151', 'B-0152'])
        ->and(array_column($cards, 'units'))->toBe([4, 2, 1])
        ->and(array_column($cards, 'since_days'))->toBe([5, 1, 1])
        ->and($cards[0]['product'])->toBe(['name' => 'Denim Jacket', 'deleted' => false, 'photo_url' => null])
        ->and($cards[0]['colour'])->toBe(['name' => 'Indigo', 'swatch' => demoColour('IND')->swatch])
        ->and($cards[0]['size'])->toBe(['label' => 'M'])
        ->and($cards[0]['one_size'])->toBeFalse()
        ->and($cards[0]['piece'])->toBeFalse()
        ->and($cards[0]['just'])->toBeNull()
        ->and($cards[1]['colour']['name'])->toBe('Light wash')
        ->and($cards[1]['size']['label'])->toBe('L')
        ->and($cards[2]['size']['label'])->toBe('XL');
});

it('keeps a deleted product readable with deleted true (AC-2)', function () {
    $this->jacket->delete();

    $card = collect(tvBoardData($this)['steps'])
        ->flatMap(static fn (array $step): array => $step['cards'])
        ->firstWhere('number', 'B-0150');

    expect($card['product'])->toBe(['name' => 'Denim Jacket', 'deleted' => true, 'photo_url' => null]);
});

it('keeps an empty step as a column with zeros (AC-2, AC-6)', function () {
    $pressing = ProductionPhase::factory()->create(['name' => 'Pressing', 'position' => 3]);

    $step = collect(tvBoardData($this)['steps'])->firstWhere('name', 'Pressing');

    expect($step)->toBe(['ref' => $pressing->id, 'name' => 'Pressing', 'units' => 0, 'batches' => 0, 'pieces' => 0, 'more' => 0, 'cards' => []]);
});

it('reads zeros and a null oldest with no batch in production (AC-6)', function () {
    ProductionBatch::query()->update(['status' => ProductionBatchStatus::InStock->value]);

    $data = tvBoardData($this);

    expect($data['production'])->toBe([
        'units' => 0,
        'batches' => 0,
        'pieces' => 0,
        'products' => 0,
        'oldest_since' => null,
        'put_in_stock_today' => 0,
    ])->and(array_sum(array_column($data['steps'], 'batches')))->toBe(0)
        ->and(array_sum(array_column($data['steps'], 'pieces')))->toBe(0)
        ->and(array_sum(array_column($data['steps'], 'units')))->toBe(0);
});

it('sends 3 cards with the rest in more on a one-step board (AC-5)', function () {
    // A path with no phase: In cutting alone. Four batches stay in production (the other three are already made).
    ProductionBatch::query()->update(['phase_id' => null]);
    ProductionPhase::query()->delete();
    ProductionBatch::query()->whereIn('id', [
        $this->batches['B-0146']->id, $this->batches['B-0147']->id, $this->batches['B-0148']->id,
    ])->update(['status' => ProductionBatchStatus::InStock->value]);

    $data = tvBoardData($this);
    $cutting = $data['steps'][0];

    expect($data['steps'])->toHaveCount(1)
        ->and($data['compact'])->toBeFalse()
        ->and($data['narrow'])->toBeFalse()
        ->and($cutting['name'])->toBe('In cutting')
        ->and($cutting['batches'])->toBe(4)
        ->and($cutting['cards'])->toHaveCount(3)
        ->and($cutting['more'])->toBe(1);
});

it('sends 3 cards with the rest in more and switches to compact over five (AC-5)', function () {
    foreach (range(1, 10) as $ignored) {
        ProductionBatch::factory()->create(['product_id' => $this->jacket->id, 'phase_id' => null, 'phase_since' => '2026-10-30']);
    }

    $data = tvBoardData($this);
    $cutting = $data['steps'][0];

    expect($cutting['batches'])->toBe(13)
        ->and($cutting['more'])->toBe(10)
        ->and($cutting['cards'])->toHaveCount(3)
        ->and($data['compact'])->toBeTrue()
        ->and($data['narrow'])->toBeFalse();
});

it('sends 3 cards with the rest in more at three normal steps (AC-5)', function () {
    ProductionBatch::factory()->create(['product_id' => $this->jacket->id, 'phase_id' => null, 'phase_since' => '2026-10-30']);

    $data = tvBoardData($this);
    $cutting = $data['steps'][0];

    expect($data['steps'])->toHaveCount(3)
        ->and($data['compact'])->toBeFalse()
        ->and($cutting['batches'])->toBe(4)
        ->and($cutting['cards'])->toHaveCount(3)
        ->and($cutting['more'])->toBe(1);
});

it('sends 2 cards with the rest in more at four steps until a column is compact (AC-5)', function () {
    ProductionPhase::factory()->create(['name' => 'Pressing', 'position' => 3]);

    $data = tvBoardData($this);
    $cutting = $data['steps'][0];
    $sewing = $data['steps'][1];

    expect($data['steps'])->toHaveCount(4)
        ->and($data['compact'])->toBeFalse()
        ->and($data['narrow'])->toBeFalse()
        ->and($cutting['batches'])->toBe(3)
        ->and($cutting['cards'])->toHaveCount(2)
        ->and($cutting['more'])->toBe(1)
        ->and($sewing['name'])->toBe('Sewing')
        ->and($sewing['batches'])->toBe(3)
        ->and($sewing['cards'])->toHaveCount(2)
        ->and($sewing['more'])->toBe(1);
});

it('sends 3 cards with the rest in more at four compact steps (AC-5)', function () {
    ProductionPhase::factory()->create(['name' => 'Pressing', 'position' => 3]);

    foreach (range(1, 13) as $ignored) {
        ProductionBatch::factory()->create(['product_id' => $this->jacket->id, 'phase_id' => null, 'phase_since' => '2026-10-30']);
    }

    $data = tvBoardData($this);
    $cutting = $data['steps'][0];

    expect($data['steps'])->toHaveCount(4)
        ->and($data['compact'])->toBeTrue()
        ->and($cutting['batches'])->toBe(16)
        ->and($cutting['cards'])->toHaveCount(3)
        ->and($cutting['more'])->toBe(13);
});

it('narrows the columns at five to seven steps (AC-5)', function () {
    foreach ([[3, 'Pressing'], [4, 'Packing']] as [$position, $name]) {
        ProductionPhase::factory()->create(['name' => $name, 'position' => $position]);
    }

    $data = tvBoardData($this);

    expect($data['steps'])->toHaveCount(5)
        ->and(array_column($data['steps'], 'name'))->toBe(['In cutting', 'Sewing', 'Finishing', 'Pressing', 'Packing'])
        ->and($data['narrow'])->toBeTrue();
});

it('sends 3 cards with the rest in more at five to seven steps (AC-5)', function () {
    foreach ([[3, 'Pressing'], [4, 'Packing']] as [$position, $name]) {
        ProductionPhase::factory()->create(['name' => $name, 'position' => $position]);
    }

    foreach (range(1, 13) as $ignored) {
        ProductionBatch::factory()->create(['product_id' => $this->jacket->id, 'phase_id' => null, 'phase_since' => '2026-10-30']);
    }

    $data = tvBoardData($this);
    $cutting = $data['steps'][0];

    expect($data['steps'])->toHaveCount(5)
        ->and($data['narrow'])->toBeTrue()
        ->and($cutting['batches'])->toBe(16)
        ->and($cutting['cards'])->toHaveCount(3)
        ->and($cutting['more'])->toBe(13)
        ->and($data['compact'])->toBeTrue();
});

it('sends exactly look, production, steps, compact, narrow and orders, with the empty orders shape (AC-3 boundary)', function () {
    $data = tvBoardData($this);

    $keys = array_keys($data);
    sort($keys);

    expect($keys)->toBe(['compact', 'look', 'narrow', 'orders', 'production', 'steps'])
        ->and($data['look'])->toBe('dark')
        ->and($data['orders'])->toBe([
            'new' => ['count' => 0, 'units' => 0, 'cards' => [], 'more' => 0],
            'waiting' => ['count' => 0, 'lines' => [], 'more' => 0],
        ])
        ->and($data)->not->toHaveKeys(['clock', 'server_time', 'workshop', 'workshop_name']);
});

it('counts only the production restocks of today that are not undone (AC-4)', function () {
    $this->travelTo('2026-10-30 14:32:00');

    $move = tvBoardMove($this, $this->batches['B-0148'], ProductionBatchMoveKind::Stock, null, 3600);
    // A Put in stock from Scan writes the same move/restock pair: it counts like the one made on Progress (INV-40-a).
    $scan = tvBoardMove($this, $this->batches['B-0147'], ProductionBatchMoveKind::Stock, null, 3000, scanned: true);
    $yesterday = today()->subDay()->toDateString();

    $restock = function (int $units, ?ProductionBatchMove $from = null, array $attributes = []): ProductRestock {
        $record = ProductRestock::factory()->create([
            'workshop_id' => $this->user->workshop_id,
            'units' => $units,
            ...$attributes,
        ]);

        if ($from !== null) {
            $record->forceFill(['production_batch_move_id' => $from->id])->save();
        }

        return $record;
    };

    $restock(34, $move);
    $restock(4, $move);
    $restock(5); // manual, no move: never counts
    $restock(7, $move, ['restocked_on' => $yesterday]); // another day
    $restock(9, $move)->forceFill(['undone_at' => now()])->save(); // undone

    expect(tvBoardData($this)['production']['put_in_stock_today'])->toBe(38);

    $later = $restock(4, $scan);

    expect(tvBoardData($this)['production']['put_in_stock_today'])->toBe(42);

    $later->forceFill(['undone_at' => now()])->save();

    expect(tvBoardData($this)['production']['put_in_stock_today'])->toBe(38);
});

it('marks a whole batch moved and a new batch still In cutting for two minutes (AC-4)', function () {
    tvBoardMove($this, $this->batches['B-0146'], ProductionBatchMoveKind::Forward, ProductionBatchMoveOutcome::Moved, 90);
    // A join recorded on the same target 10 s ago must not mask the move 90 s ago (AC-4).
    tvBoardMove($this, $this->batches['B-0146'], ProductionBatchMoveKind::Forward, ProductionBatchMoveOutcome::Joined, 10);
    tvBoardMove($this, $this->batches['B-0147'], ProductionBatchMoveKind::Back, ProductionBatchMoveOutcome::Moved, 90);
    tvBoardMove($this, $this->batches['B-0148'], ProductionBatchMoveKind::Forward, ProductionBatchMoveOutcome::Split, 90);
    tvBoardMove($this, $this->batches['B-0149'], ProductionBatchMoveKind::Forward, ProductionBatchMoveOutcome::Joined, 90);
    tvBoardMove($this, $this->batches['B-0150'], ProductionBatchMoveKind::Start, null, 90);
    tvBoardMove($this, $this->batches['B-0151'], ProductionBatchMoveKind::Forward, ProductionBatchMoveOutcome::Moved, 121);
    tvBoardMove($this, $this->batches['B-0152'], ProductionBatchMoveKind::Start, null, 121);

    $just = [];

    foreach (tvBoardData($this)['steps'] as $step) {
        foreach ($step['cards'] as $card) {
            $just[$card['number']] = $card['just'];
        }
    }

    expect($just)->toBe([
        'B-0150' => 'started',
        'B-0151' => null,
        'B-0152' => null,
        'B-0146' => 'moved',
        'B-0147' => 'moved',
        'B-0149' => null,
        'B-0148' => null,
    ]);
});

it('runs the same number of queries with 7 and with 40 records, a piece included (AC-5)', function () {
    $count = function (): int {
        DB::flushQueryLog();
        DB::enableQueryLog();
        tvBoardData($this);
        $queries = DB::getQueryLog();
        DB::disableQueryLog();

        return count($queries);
    };

    $seven = $count();

    foreach (range(1, 32) as $ignored) {
        ProductionBatch::factory()->create(['product_id' => $this->jacket->id, 'phase_id' => null, 'phase_since' => '2026-10-30']);
    }

    tvBoardPiece($this, null);

    expect($count())->toBe($seven);
});

/*
|--------------------------------------------------------------------------
| A piece on the live board (INV-42-f, AC-4)
|--------------------------------------------------------------------------
|
| A piece is a record of its own, counted apart from the batches: its P number and 1 unit in its step's column, its Start pill for two
| minutes, and its share of the step's overflow and compact rules. The batch's figures above stay as they are.
*/

it('counts a piece apart from the batches, in production and in its step (AC-4)', function () {
    tvBoardPiece($this, $this->sewing);

    $data = tvBoardData($this);

    expect($data['production'])->toBe([
        'units' => 27,
        'batches' => 7,
        'pieces' => 1,
        'products' => 2,
        'oldest_since' => '2026-10-25',
        'put_in_stock_today' => 0,
    ]);

    $sewing = collect($data['steps'])->firstWhere('name', 'Sewing');

    expect([$sewing['units'], $sewing['batches'], $sewing['pieces'], $sewing['more']])->toBe([16, 3, 1, 1])
        ->and(array_column($sewing['cards'], 'number'))->toBe(['B-0146', 'B-0147', 'B-0149']);
});

it('sends a piece card with its P number, and keeps "Just started" to two minutes (AC-4)', function () {
    // The In cutting batches make room, so the two pieces' cards are the step's cards.
    ProductionBatch::query()->whereNull('phase_id')->update(['phase_id' => $this->sewing->id]);

    $ninety = tvBoardPiece($this, null, '2026-10-30', 7);
    $over = tvBoardPiece($this, null, '2026-10-30', 8);
    tvBoardMove($this, $ninety, ProductionBatchMoveKind::Start, null, 90);
    tvBoardMove($this, $over, ProductionBatchMoveKind::Start, null, 121);

    $cutting = collect(tvBoardData($this)['steps'])->firstWhere('name', 'In cutting');

    expect([$cutting['units'], $cutting['batches'], $cutting['pieces'], $cutting['more']])->toBe([2, 0, 2, 0])
        ->and(array_column($cutting['cards'], 'number'))->toBe(['P-0007', 'P-0008'])
        ->and(array_column($cutting['cards'], 'just'))->toBe(['started', null]);

    $card = $cutting['cards'][0];

    expect($card['piece'])->toBeTrue()
        ->and([$card['units'], $card['colour']['name'], $card['size']['label'], $card['one_size'], $card['since_days']])
        ->toBe([1, 'Indigo', 'M', false, 0])
        ->and($card['colour']['swatch'])->toBe(demoColour('IND')->swatch)
        ->and($card['product']['name'])->toBe('Denim Jacket');
});

it('reads a piece-only board as 1 unit in 0 batches, 1 piece, 1 product (AC-4)', function () {
    ProductionBatch::query()->update(['status' => ProductionBatchStatus::InStock->value, 'phase_id' => null]);
    tvBoardPiece($this, null);

    $data = tvBoardData($this);

    expect($data['production'])->toBe([
        'units' => 1,
        'batches' => 0,
        'pieces' => 1,
        'products' => 1,
        'oldest_since' => '2026-10-30',
        'put_in_stock_today' => 0,
    ])->and($data['steps'])->toHaveCount(3)
        ->and(array_map(static fn (array $step): array => [$step['name'], $step['units'], $step['batches'], $step['pieces'], $step['more']], $data['steps']))
        ->toBe([
            ['In cutting', 1, 0, 1, 0],
            ['Sewing', 0, 0, 0, 0],
            ['Finishing', 0, 0, 0, 0],
        ])
        ->and($data['compact'])->toBeFalse()
        ->and(array_column($data['steps'][0]['cards'], 'number'))->toBe(['P-0007']);

    $card = $data['steps'][0]['cards'][0];

    expect([$card['piece'], $card['units'], $card['just'], $card['colour']['name'], $card['size']['label'], $card['since_days']])
        ->toBe([true, 1, null, 'Indigo', 'M', 0]);
});

it('counts a piece towards a step\'s more and compact (AC-4)', function () {
    // Three batches and a piece: four records, three cards, one left out.
    tvBoardPiece($this, null);

    $data = tvBoardData($this);
    $cutting = $data['steps'][0];

    expect([$cutting['units'], $cutting['batches'], $cutting['pieces'], $cutting['more']])->toBe([8, 3, 1, 1])
        ->and($cutting['cards'])->toHaveCount(3)
        ->and($data['compact'])->toBeFalse();

    // Six records in the step: a piece counts towards the compact switch as a batch does.
    foreach (range(1, 2) as $ignored) {
        ProductionBatch::factory()->create(['product_id' => $this->jacket->id, 'phase_id' => null, 'phase_since' => '2026-10-30']);
    }

    $more = tvBoardData($this);

    expect([$more['steps'][0]['batches'], $more['steps'][0]['pieces'], $more['compact']])->toBe([5, 1, true]);
});

it('sends the piece counts in its shape, and still no id (AC-4)', function () {
    tvBoardPiece($this, null);

    $data = tvBoardData($this);
    $step = $data['steps'][0];
    $card = $step['cards'][0];

    expect(array_keys($data['production']))->toBe(['units', 'batches', 'pieces', 'products', 'oldest_since', 'put_in_stock_today'])
        ->and(array_keys($step))->toBe(['ref', 'name', 'units', 'batches', 'pieces', 'more', 'cards'])
        ->and(array_keys($card))->toBe(['number', 'piece', 'product', 'colour', 'size', 'one_size', 'units', 'since_days', 'just'])
        ->and($card['piece'])->toBeFalse()
        ->and(tvBoardKeys($data))->not->toContain('id');
});

/*
|--------------------------------------------------------------------------
| The live board's new and waiting orders (INV-40-c: AC-3, AC-5)
|--------------------------------------------------------------------------
|
| New is the open orders with nothing delivered recorded in the last 48 hours by `created_at`, newest first; Waiting is the same
| before the window, oldest first by order date. Whole units To deliver and whole days only; never the hand-set Order status.
*/

it('splits the open orders at the 48-hour window, newest first in New and oldest by date in Waiting (AC-3)', function () {
    $this->travelTo('2026-10-30 14:32:00');

    tvBoardOrder(['S' => 2], '2026-10-30 09:00:00', '2026-10-30', 'Amira Ben Salah');
    tvBoardOrder(['M' => 1, 'L' => 2], '2026-10-29 08:00:00', '2026-10-29', 'Boutique Lina');
    tvBoardOrder(['XL' => 4], '2026-10-28 14:32:00', '2026-10-27', 'Concept Store Nour'); // exactly 48 hours: still New
    tvBoardOrder(['S' => 5], '2026-10-28 14:31:59', '2026-10-20', 'Hotel Dar Said'); // one second older: Waiting
    tvBoardOrder(['M' => 3], '2026-10-20 09:00:00', '2026-10-14', 'Rania Hamdi');

    $orders = tvBoardData($this)['orders'];

    expect($orders['new']['count'])->toBe(3)
        ->and($orders['new']['units'])->toBe(9)
        ->and(array_column($orders['new']['cards'], 'client'))->toBe(['Amira Ben Salah', 'Boutique Lina', 'Concept Store Nour'])
        ->and($orders['new']['more'])->toBe(0)
        ->and($orders['waiting']['count'])->toBe(2)
        ->and(array_column($orders['waiting']['lines'], 'client'))->toBe(['Rania Hamdi', 'Hotel Dar Said'])
        ->and(array_column($orders['waiting']['lines'], 'units'))->toBe([3, 5])
        ->and($orders['waiting']['more'])->toBe(0);
});

it('leaves out any order with a delivered unit and never reads the hand-set status (AC-3)', function () {
    $this->travelTo('2026-10-30 14:32:00');

    $open = tvBoardOrder(['S' => 5], '2026-10-30 10:00:00');
    tvBoardOrder(['S' => 5], '2026-10-30 09:00:00', '2026-10-28', 'Partly cancelled', 'Tunis', ['S' => [0, 2]]);
    $served = tvBoardOrder(['M' => 4], '2026-10-30 08:00:00', '2026-10-28', 'Being served', 'Tunis', ['M' => [1, 0]]);
    tvBoardOrder(['M' => 2], '2026-10-30 07:00:00', '2026-10-28', 'All delivered', 'Tunis', ['M' => [2, 0]]);
    tvBoardOrder(['M' => 2], '2026-10-30 06:00:00', '2026-10-28', 'All cancelled', 'Tunis', ['M' => [0, 2]]);

    // The hand-set status is a label only: Annuler changes nothing, and the served order stays out whatever it says.
    $open->forceFill(['order_status' => OrderStatus::Annuler])->save();
    $served->forceFill(['order_status' => OrderStatus::Confirme])->save();

    $data = tvBoardData($this)['orders'];
    $cards = collect($data['new']['cards'])->keyBy('client');

    expect(array_keys($cards->all()))->toEqualCanonicalizing(['Amira Ben Salah', 'Partly cancelled'])
        ->and($data['new']['count'])->toBe(2)
        ->and($data['new']['units'])->toBe(8)
        ->and($cards['Partly cancelled']['units'])->toBe(3)
        ->and($data['waiting']['count'])->toBe(0)
        ->and($data['waiting']['lines'])->toBe([]);
});

it('sends three new cards and three waiting lines with their more counts, and four products per card (AC-3, AC-5)', function () {
    $this->travelTo('2026-10-30 14:32:00');

    foreach (range(1, 5) as $i) {
        tvBoardOrder(['S' => 1], '2026-10-30 0'.$i.':00:00', '2026-10-30', 'New client '.$i);
        tvBoardOrder(['S' => 1], '2026-10-20 0'.$i.':00:00', '2026-10-1'.$i, 'Waiting client '.$i);
    }

    // Six products on the newest order: four lines sent and two in more_products.
    $many = Order::factory()->create(['client' => 'Many products', 'ordered_on' => '2026-10-30']);

    foreach (range(1, 6) as $position) {
        OrderLine::factory()->sized(['S' => 1])->create([
            'order_id' => $many->id,
            'product_id' => Product::factory()->create()->id,
            'position' => $position,
        ]);
    }

    $many->forceFill(['created_at' => '2026-10-30 09:00:00'])->save();

    // A "One size" line: the Leather Tote's Camel colour, 2 units, no sizes list (the UI card's "Leather Tote · Camel 2").
    $tote = tvBoardOrder(['One size' => 2], '2026-10-30 10:00:00', '2026-10-30', 'One size client', 'Tunis', [], demoProduct('PRD-TOT-004'));
    $tote->lines()->firstOrFail()->sizes()->update(['colour_id' => demoColour('CAM')->id]);

    $orders = tvBoardData($this)['orders'];
    $card = collect($orders['new']['cards'])->firstWhere('client', 'Many products');
    $oneSize = collect($orders['new']['cards'])->firstWhere('client', 'One size client');

    expect($orders['new']['count'])->toBe(7)
        ->and($orders['new']['units'])->toBe(13) // every order of the window, not only the three cards
        ->and($orders['new']['cards'])->toHaveCount(3)
        ->and($orders['new']['more'])->toBe(4)
        ->and($card['units'])->toBe(6)
        ->and($card['products'])->toHaveCount(4)
        ->and($card['more_products'])->toBe(2)
        ->and($card['products'][0])->toMatchArray(['deleted' => false, 'one_size' => false])
        ->and($card['products'][0]['colours'][0]['sizes'])->toBe([['label' => 'S', 'units' => 1]])
        ->and($oneSize['products'])->toBe([[
            'name' => 'Leather Tote',
            'deleted' => false,
            'one_size' => true,
            'colours' => [['name' => 'Camel', 'units' => 2, 'sizes' => []]],
        ]])
        ->and($orders['waiting']['count'])->toBe(5)
        ->and($orders['waiting']['lines'])->toHaveCount(3)
        ->and($orders['waiting']['more'])->toBe(2);
});

it('compares each new card with the shelf now, for that order alone, and shows her own city (AC-3)', function () {
    $this->travelTo('2026-10-30 14:32:00');

    // The jeans' Indigo shelf is M 5 · L 2; the jacket's Black is S 1 · L 2 · XL 1 and holds no M.
    tvBoardOrder(['M' => 3], '2026-10-30 09:00:00', '2026-10-30', 'All three', 'Tunis', [], demoProduct('PRD-JNS-005'));
    tvBoardOrder(['M' => 3], '2026-10-30 08:00:00', '2026-10-30', 'All three too', 'Tunis', [], demoProduct('PRD-JNS-005'));
    $one = tvBoardOrder(['S' => 1, 'M' => 1], '2026-10-30 07:00:00', '2026-10-30', 'One of two');
    $one->forceFill(['delivery_city' => 'Sfax', 'delivery_address' => '12 Rue de la Mer'])->save();

    // A legacy order without a client record: a waiting line with no city, never a dash. PostgreSQL's orders_client_shown_check
    // (`client_id IS NOT NULL OR deleted_at IS NOT NULL`) forbids this shape, so the legacy case is SQLite-only.
    $legacyCities = [];

    if (DB::getDriverName() !== 'pgsql') {
        $legacy = Order::factory()->create(['client' => 'Legacy client', 'client_id' => null, 'ordered_on' => '2026-10-20']);
        OrderLine::factory()->sized(['S' => 1])->create(['order_id' => $legacy->id, 'product_id' => demoProduct('PRD-JKT-001')->id, 'position' => 0]);
        $legacy->forceFill(['created_at' => '2026-10-20 09:00:00'])->save();

        $legacyCities = [null];
    }

    $orders = tvBoardData($this)['orders'];
    $cards = collect($orders['new']['cards'])->keyBy('client');

    expect($cards['All three']['shelf'])->toBe(['covered' => 3, 'ordered' => 3])
        ->and($cards['All three too']['shelf'])->toBe(['covered' => 3, 'ordered' => 3])
        ->and($cards['One of two']['shelf'])->toBe(['covered' => 1, 'ordered' => 2])
        ->and($cards['One of two']['city'])->toBe('Tunis')
        ->and(array_column($orders['waiting']['lines'], 'city'))->toBe($legacyCities);

    // The shelf is read now and per order: with the jeans' M row gone, both orders holding 3 units read none.
    setShelf(demoProduct('PRD-JNS-005'), ['Indigo' => ['M' => 0]]);

    $none = collect(tvBoardData($this)['orders']['new']['cards'])->keyBy('client');

    expect($none['All three']['shelf'])->toBe(['covered' => 0, 'ordered' => 3])
        ->and($none['All three too']['shelf'])->toBe(['covered' => 0, 'ordered' => 3])
        ->and($none['One of two']['shelf'])->toBe(['covered' => 1, 'ordered' => 2]);
});

it('labels the order date, the recorded day, the waiting days and the arrival pill (AC-3)', function () {
    $this->travelTo('2026-10-30 14:32:00');

    tvBoardOrder(['S' => 1], '2026-10-30 14:31:00', '2026-10-30', 'Recorded today');
    tvBoardOrder(['S' => 1], '2026-10-29 09:05:00', '2026-10-29', 'Recorded yesterday');
    tvBoardOrder(['S' => 1], '2026-10-28 15:00:00', '2026-10-28', 'Recorded before');

    $cards = collect(tvBoardData($this)['orders']['new']['cards'])->keyBy('client');

    expect($cards['Recorded today'])->toMatchArray([
        'ordered_label' => 'today',
        'recorded_label' => 'today 14:31',
        'waiting_days' => 0,
        'just_arrived' => true,
    ])->and($cards['Recorded yesterday'])->toMatchArray([
        'ordered_label' => '29 Oct',
        'recorded_label' => 'yesterday 09:05',
        'waiting_days' => 1,
        'just_arrived' => false,
    ])->and($cards['Recorded before'])->toMatchArray([
        'ordered_label' => '28 Oct',
        'recorded_label' => '28 Oct 15:00',
        'waiting_days' => 2,
        'just_arrived' => false,
    ]);
});

it('keeps "Just arrived" through exactly two minutes and drops it one second later (AC-3)', function () {
    $this->travelTo('2026-10-30 14:32:00');

    tvBoardOrder(['S' => 1], '2026-10-30 14:30:00', '2026-10-30', 'Exactly two minutes');
    tvBoardOrder(['S' => 1], '2026-10-30 14:29:59', '2026-10-30', 'One second over');

    $cards = collect(tvBoardData($this)['orders']['new']['cards'])->keyBy('client');

    expect($cards['Exactly two minutes']['just_arrived'])->toBeTrue()
        ->and($cards['One second over']['just_arrived'])->toBeFalse();
});

it('sends no phone, note, price, delivery address, source, hand-set status, order id or client id (AC-3)', function () {
    $this->travelTo('2026-10-30 14:32:00');

    $order = tvBoardOrder(['S' => 1], '2026-10-30 10:00:00', '2026-10-28', 'Amira Ben Salah', 'Tunis');
    $order->clientRecord->update(['phone' => '22 333 444', 'source' => 'instagram']);
    $order->forceFill([
        'note' => 'Ring the bell twice',
        'total_price' => '250.0000',
        'delivery_city' => 'Sfax',
        'delivery_address' => '12 Rue de la Mer',
        'order_status' => OrderStatus::Annuler,
    ])->save();

    $data = tvBoardData($this);
    $json = json_encode($data, JSON_THROW_ON_ERROR);

    expect($json)->not->toContain('22 333 444')
        ->not->toContain('Ring the bell twice')
        ->not->toContain('250')
        ->not->toContain('Sfax')
        ->not->toContain('12 Rue de la Mer')
        ->not->toContain('instagram')
        ->not->toContain('annuler')
        ->and(tvBoardKeys($data))->not->toContain('id')
        ->not->toContain('order_id')
        ->not->toContain('client_id')
        ->not->toContain('phone')
        ->not->toContain('note')
        ->not->toContain('total_price')
        ->not->toContain('delivery_city')
        ->not->toContain('delivery_address')
        ->not->toContain('source')
        ->not->toContain('order_status');
});

it('runs the same number of queries with 3 and with 30 new and waiting orders (AC-5)', function () {
    $this->travelTo('2026-10-30 14:32:00');

    $count = function (): int {
        DB::flushQueryLog();
        DB::enableQueryLog();
        tvBoardData($this);
        $queries = DB::getQueryLog();
        DB::disableQueryLog();

        return count($queries);
    };

    foreach (range(1, 3) as $i) {
        tvBoardOrder(['S' => 1], '2026-10-30 0'.$i.':00:00', '2026-10-30', 'New client '.$i);
        tvBoardOrder(['S' => 1], now()->subDays($i)->toDateTimeString(), now()->subDays($i)->toDateString(), 'Waiting client '.$i);
    }

    $three = $count();

    foreach (range(4, 30) as $i) {
        tvBoardOrder(['S' => 1], '2026-10-30 10:00:00', '2026-10-30', 'New client '.$i);
        tvBoardOrder(['S' => 1], now()->subDays($i)->toDateTimeString(), now()->subDays($i)->toDateString(), 'Waiting client '.$i);
    }

    expect($count())->toBe($three);
});
