<?php

use App\Actions\Orders\UpdateOrder;
use App\Models\Order;
use App\Models\OrderLine;
use Illuminate\Support\Facades\DB;

use function Pest\Laravel\actingAs;

/*
|--------------------------------------------------------------------------
| The price snapshot on every order save (INV-39-b: AC-2 and AC-3, server side)
|--------------------------------------------------------------------------
|
| Rules: a line's unit price is the product's selling price at save and never changes on Edit; a saved null stays null; a new line
| takes the current price; the total is the saved unit prices × the current quantities; the marker is refreshed on every save. The
| card's example is set here (jacket TND 89.000, jeans TND 69.000): the demo jeans is 79.
*/

beforeEach(function () {
    $this->user = prepareDemo($this);
    $this->travelTo('2026-10-15 12:00:00');

    demoProduct('PRD-JKT-001')->update(['selling_price' => '89']);
    demoProduct('PRD-JNS-005')->update(['selling_price' => '69']);
});

/**
 * The card's order as New order posts it, with other lines or fields: the Denim Jacket S 10 · M 20 · L 15 · XL 5 (50) and the
 * Denim Jeans 5-pocket M 30.
 *
 * @param  list<array{0: string, 1: array<string, string>}>|null  $lines  [product SKU, size label => units]
 * @param  array<string, mixed>  $overrides
 * @return array<string, mixed>
 */
function orderSnapshotBody(?array $lines = null, array $overrides = []): array
{
    $lines ??= [
        ['PRD-JKT-001', ['S' => '10', 'M' => '20', 'L' => '15', 'XL' => '5']],
        ['PRD-JNS-005', ['M' => '30']],
    ];

    return validOrderPayload([
        'lines' => array_map(static function (array $line): array {
            $productId = demoProduct($line[0])->id;

            return ['product_id' => $productId, 'units' => orderUnits($productId, $line[1])];
        }, $lines),
        ...$overrides,
    ]);
}

it('snapshots both lines, the total and the marker on New order (AC-2)', function () {
    actingAs($this->user)->post(route('orders.store'), orderSnapshotBody())->assertSessionHasNoErrors();

    $order = Order::query()->with('lines')->firstOrFail();

    expect($order->lines->pluck('unit_price', 'product_id')->all())
        ->toBe([pid(1) => '89.0000', pid(5) => '69.0000'])
        ->and($order->total_price)->toBe('6520.0000')
        ->and($order->prices_saved_at)->not->toBeNull()
        ->and($order->prices_saved_at?->equalTo(now()))->toBeTrue();
});

it('keeps the saved prices when a product price changes later (AC-2)', function () {
    actingAs($this->user)->post(route('orders.store'), orderSnapshotBody())->assertSessionHasNoErrors();
    $order = Order::query()->firstOrFail();

    demoProduct('PRD-JKT-001')->update(['selling_price' => '120']);
    demoProduct('PRD-JNS-005')->update(['selling_price' => '99']);

    actingAs($this->user)->put(route('orders.update', $order), orderSnapshotBody())->assertSessionHasNoErrors();

    $order->refresh();

    expect($order->lines()->get()->pluck('unit_price', 'product_id')->all())
        ->toBe([pid(1) => '89.0000', pid(5) => '69.0000'])
        ->and($order->total_price)->toBe('6520.0000');
});

it('stores no price for an unpriced product and leaves it out of the total (AC-2)', function () {
    demoProduct('PRD-JNS-005')->update(['selling_price' => null]);

    actingAs($this->user)->post(route('orders.store'), orderSnapshotBody())->assertSessionHasNoErrors();
    $order = Order::query()->firstOrFail();

    expect($order->lines()->get()->pluck('unit_price', 'product_id')->all())
        ->toBe([pid(1) => '89.0000', pid(5) => null])
        ->and($order->total_price)->toBe('4450.0000');
});

it('has no total when no line has a price, and still sets the marker (AC-2)', function () {
    demoProduct('PRD-JKT-001')->update(['selling_price' => null]);
    demoProduct('PRD-JNS-005')->update(['selling_price' => null]);

    actingAs($this->user)->post(route('orders.store'), orderSnapshotBody())->assertSessionHasNoErrors();
    $order = Order::query()->firstOrFail();

    expect($order->total_price)->toBeNull()
        ->and($order->prices_saved_at)->not->toBeNull();
});

it('counts a 0.0000 price as a real price (AC-2)', function () {
    demoProduct('PRD-JKT-001')->update(['selling_price' => null]);
    demoProduct('PRD-JNS-005')->update(['selling_price' => '0']);

    actingAs($this->user)->post(route('orders.store'), orderSnapshotBody())->assertSessionHasNoErrors();
    $order = Order::query()->with('lines')->firstOrFail();

    expect($order->lines->firstWhere('product_id', pid(5))?->unit_price)->toBe('0.0000')
        ->and($order->total_price)->toBe('0.0000');
});

it('takes the current prices on an old order\'s first save and sets the marker (AC-3)', function () {
    $order = Order::factory()->create(['client' => 'Boutique Lina', 'ordered_on' => '2026-10-15']);
    OrderLine::factory()->sized(['S' => 10, 'M' => 20, 'L' => 15, 'XL' => 5])
        ->create(['order_id' => $order->id, 'product_id' => pid(1), 'position' => 0]);
    OrderLine::factory()->sized(['M' => 30])
        ->create(['order_id' => $order->id, 'product_id' => pid(5), 'position' => 1]);

    expect($order->prices_saved_at)->toBeNull()
        ->and($order->lines()->get()->pluck('unit_price')->all())->toBe([null, null]);

    actingAs($this->user)->put(route('orders.update', $order), orderSnapshotBody())->assertSessionHasNoErrors();

    $order->refresh();

    expect($order->lines()->get()->pluck('unit_price', 'product_id')->all())
        ->toBe([pid(1) => '89.0000', pid(5) => '69.0000'])
        ->and($order->total_price)->toBe('6520.0000')
        ->and($order->prices_saved_at)->not->toBeNull();
});

it('keeps a saved null after a quantity change once the product has a price (AC-3)', function () {
    demoProduct('PRD-JNS-005')->update(['selling_price' => null]);

    actingAs($this->user)->post(route('orders.store'), orderSnapshotBody())->assertSessionHasNoErrors();
    $order = Order::query()->firstOrFail();

    expect($order->lines()->get()->where('product_id', pid(5))->first()?->unit_price)->toBeNull()
        ->and($order->total_price)->toBe('4450.0000');

    demoProduct('PRD-JNS-005')->update(['selling_price' => '69']);

    actingAs($this->user)->put(route('orders.update', $order), orderSnapshotBody([
        ['PRD-JKT-001', ['S' => '10', 'M' => '20', 'L' => '15', 'XL' => '5']],
        ['PRD-JNS-005', ['M' => '40']],
    ]))->assertSessionHasNoErrors();

    $order->refresh();

    expect($order->lines()->get()->pluck('unit_price', 'product_id')->all())
        ->toBe([pid(1) => '89.0000', pid(5) => null])
        ->and($order->total_price)->toBe('4450.0000');
});

it('gives a line added on Edit the product\'s current price (AC-2)', function () {
    actingAs($this->user)->post(route('orders.store'), orderSnapshotBody())->assertSessionHasNoErrors();
    $order = Order::query()->firstOrFail();

    actingAs($this->user)->put(route('orders.update', $order), orderSnapshotBody([
        ['PRD-JKT-001', ['S' => '10', 'M' => '20', 'L' => '15', 'XL' => '5']],
        ['PRD-JNS-005', ['M' => '30']],
        ['PRD-TSH-002', ['M' => '20']],
    ]))->assertSessionHasNoErrors();

    $order->refresh();

    expect($order->lines()->get()->pluck('unit_price', 'product_id')->all())
        ->toBe([pid(1) => '89.0000', pid(5) => '69.0000', pid(2) => '24.0000'])
        ->and($order->total_price)->toBe('7000.0000');
});

it('drops a removed line from the total (AC-2)', function () {
    actingAs($this->user)->post(route('orders.store'), orderSnapshotBody())->assertSessionHasNoErrors();
    $order = Order::query()->firstOrFail();

    actingAs($this->user)->put(route('orders.update', $order), orderSnapshotBody([
        ['PRD-JKT-001', ['S' => '10', 'M' => '20', 'L' => '15', 'XL' => '5']],
    ]))->assertSessionHasNoErrors();

    $order->refresh();

    expect($order->lines()->count())->toBe(1)
        ->and($order->lines()->get()->pluck('unit_price')->all())->toBe(['89.0000'])
        ->and($order->total_price)->toBe('4450.0000');
});

it('recalculates a quantity change from the saved unit price (AC-2)', function () {
    actingAs($this->user)->post(route('orders.store'), orderSnapshotBody())->assertSessionHasNoErrors();
    $order = Order::query()->firstOrFail();

    // The product price moves; the saved line keeps 89 and the new quantity gives the amount.
    demoProduct('PRD-JKT-001')->update(['selling_price' => '120']);

    actingAs($this->user)->put(route('orders.update', $order), orderSnapshotBody([
        ['PRD-JKT-001', ['S' => '15', 'M' => '25', 'L' => '15', 'XL' => '5']],
        ['PRD-JNS-005', ['M' => '30']],
    ]))->assertSessionHasNoErrors();

    $order->refresh();

    expect($order->lines()->get()->pluck('unit_price', 'product_id')->all())
        ->toBe([pid(1) => '89.0000', pid(5) => '69.0000'])
        ->and($order->total_price)->toBe('7410.0000');
});

it('keeps the frozen prices when the locked order is newer than the route-bound one (AC-2, AC-3)', function () {
    $order = Order::factory()->create(['client' => 'Boutique Lina', 'ordered_on' => '2026-10-15']);
    $jacketLine = OrderLine::factory()->sized(['S' => 10, 'M' => 20, 'L' => 15, 'XL' => 5])
        ->create(['order_id' => $order->id, 'product_id' => pid(1), 'position' => 0]);
    $jeansLine = OrderLine::factory()->sized(['M' => 30])
        ->create(['order_id' => $order->id, 'product_id' => pid(5), 'position' => 1]);

    // The route bound the order before another save snapshotted it: its marker is still null in memory.
    $stale = Order::query()->findOrFail($order->id);
    expect($stale->prices_saved_at)->toBeNull();

    DB::table('orders')->where('id', $order->id)->update(['prices_saved_at' => now()]);
    DB::table('order_lines')->where('id', $jacketLine->id)->update(['unit_price' => '100.0000']);
    DB::table('order_lines')->where('id', $jeansLine->id)->update(['unit_price' => '50.0000']);

    app(UpdateOrder::class)->handle($stale, [
        'client_id' => $order->client_id,
        'ordered_on' => '2026-10-15',
        'note' => 'Call before delivery',
        'order_status' => 'confirme',
        'lines' => [
            ['product_id' => pid(1), 'units' => orderUnits(pid(1), ['S' => '10', 'M' => '20', 'L' => '15', 'XL' => '5'])],
            ['product_id' => pid(5), 'units' => orderUnits(pid(5), ['M' => '30'])],
        ],
    ]);

    $order->refresh();

    expect($order->lines()->get()->pluck('unit_price', 'product_id')->all())
        ->toBe([pid(1) => '100.0000', pid(5) => '50.0000'])
        ->and($order->total_price)->toBe('6500.0000')
        ->and($order->prices_saved_at)->not->toBeNull();
});

it('refreshes the marker on a save that only changes the note or the address (AC-3)', function () {
    actingAs($this->user)->post(route('orders.store'), orderSnapshotBody())->assertSessionHasNoErrors();
    $order = Order::query()->firstOrFail();
    $first = $order->prices_saved_at;

    $this->travelTo('2026-10-15 15:00:00');

    actingAs($this->user)->put(route('orders.update', $order), orderSnapshotBody(null, [
        'note' => 'Call before delivery',
        'delivery_city' => 'Tunis',
        'delivery_address' => '12 Rue de Marseille',
    ]))->assertSessionHasNoErrors();

    $order->refresh();

    expect($order->prices_saved_at?->equalTo(now()))->toBeTrue()
        ->and($order->prices_saved_at?->equalTo($first))->toBeFalse()
        ->and($order->total_price)->toBe('6520.0000')
        ->and($order->only(['delivery_city', 'delivery_address']))
        ->toBe(['delivery_city' => 'Tunis', 'delivery_address' => '12 Rue de Marseille']);
});

it('changes no stock, sale or figure, recording or editing with prices (AC-2, AC-3)', function () {
    $before = figuresOrdersLeaveAlone();

    actingAs($this->user)->post(route('orders.store'), orderSnapshotBody())->assertSessionHasNoErrors();
    $order = Order::query()->firstOrFail();

    actingAs($this->user)->put(route('orders.update', $order), orderSnapshotBody([
        ['PRD-JKT-001', ['S' => '20', 'M' => '30']],
        ['PRD-JNS-005', ['M' => '10']],
    ]))->assertSessionHasNoErrors();

    expect(figuresOrdersLeaveAlone())->toBe($before);
});
