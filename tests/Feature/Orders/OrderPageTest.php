<?php

use App\Models\Order;
use App\Models\Size;
use Illuminate\Support\Facades\DB;
use Illuminate\Testing\TestResponse;
use Inertia\Testing\AssertableInertia as Assert;

use function Pest\Laravel\actingAs;

/*
|--------------------------------------------------------------------------
| The data of the order's own page (S-49-a: AC-1, AC-3 and the delete refusal text, server side)
|--------------------------------------------------------------------------
|
| Boutique Lina's order of the card: Denim Jacket 50, Denim Jeans 5-pocket 30. Guests, another workshop's order (404) and the leak scan
| are walked by the shared route tests; the saves and the delete redirects are in OrderWriteTest and DeleteOrderTest.
*/

beforeEach(fn () => $this->user = prepareDemo($this));

function orderPage(Order $order): TestResponse
{
    return actingAs(test()->user)->get(route('orders.show', $order));
}

it('shows Boutique Lina\'s order with its lines in the order entered, nothing started (AC-1)', function () {
    $order = bookOrder(['delivery_city' => 'Tunis', 'delivery_address' => '12 Rue de Marseille']);
    // INV-39: the payload reads the stored strings; the snapshot itself is b's and is not called here.
    DB::table('orders')->where('id', $order->id)->update(['total_price' => '6520.0000']);
    DB::table('order_lines')->where('order_id', $order->id)->where('product_id', pid(1))->update(['unit_price' => '89.0000']);
    DB::table('order_lines')->where('order_id', $order->id)->where('product_id', pid(5))->update(['unit_price' => '69.0000']);

    orderPage($order)->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('orders/show')
        ->has('order', fn (Assert $order) => $order
            ->has('id')
            ->where('client', 'Boutique Lina')
            ->where('ordered_on', '2026-10-15')
            ->where('note', 'Deliver before 30 Oct, in 2 boxes')
            // INV-39: the order's own delivery fields and saved total (AC-2, AC-5).
            ->where('delivery_city', 'Tunis')
            ->where('delivery_address', '12 Rue de Marseille')
            ->where('total_price', '6520.0000')
            ->where('unpriced_lines', 0)
            ->missing('prices_saved_at') // server-only: never in the payload (AC-3)
            ->where('units', 80)
            ->where('to_deliver', 80)
            ->where('delivered', 0)
            ->where('cancelled', 0)
            ->where('status', 'not_started')
            ->where('status_label', 'Not started')
            // INV-32-c: b's Resource contract — the hand-set word beside the automatic delivery state, which did not move.
            ->where('order_status', 'confirme')
            ->where('order_status_label', 'Confirmé')
            ->missing('delete_refusal')
            ->where('client_id', fn (int $id): bool => $id > 0)
            ->where('client_details.name', 'Boutique Lina')
            ->etc()
            ->has('lines', 2)
            ->has('lines.0', fn (Assert $line) => $line
                ->has('id')
                ->where('product', ['id' => pid(1), 'sku' => 'PRD-JKT-001', 'name' => 'Denim Jacket', 'status' => 'active', 'deleted' => false])
                ->where('quantity', 50)
                ->where('unit_price', '89.0000')
                ->where('to_deliver', 50)
                ->where('delivered', 0)
                ->where('cancelled', 0)
                // Recorded before sizes (the factory default): the Denim Jacket has several sizes, the line counts as "One size" (S-60 AC-5).
                ->where('size_mode', 'before_sizes')
                ->where('sizes', [[
                    // INV-13-a: the rows of before INV-13 hold their product's first colour.
                    'colour' => ['id' => demoColour('WHT')->id, 'code' => 'WHT', 'name' => 'White', 'swatch' => '#FFFFFF'],
                    'size' => ['id' => Size::query()->where('label', 'One size')->value('id'), 'label' => 'One size'],
                    'quantity' => 50, 'to_deliver' => 50, 'delivered' => 0, 'cancelled' => 0,
                ]])
                ->where('status', 'not_started')
                ->where('status_label', 'Not started'))
            ->has('lines.1', fn (Assert $line) => $line
                ->has('id')
                ->where('product.name', 'Denim Jeans 5-pocket')
                ->where('quantity', 30)
                ->where('unit_price', '69.0000')
                ->where('to_deliver', 30)
                ->where('delivered', 0)
                ->where('cancelled', 0)
                ->where('status', 'not_started')
                ->where('status_label', 'Not started')
                ->etc())));
});

it('sends the saved total as a string, null or zero, and the unpriced count of the loaded lines (INV-39 AC-2, AC-3)', function (array $linePrices, ?string $total, int $unpriced) {
    $order = bookOrder();

    // Seeded directly: the snapshot (b) is not involved, and the response must carry the stored strings as they are.
    foreach ($order->lines as $position => $line) {
        $line->forceFill(['unit_price' => $linePrices[$position]])->save();
    }
    $order->forceFill(['total_price' => $total])->save();

    $response = orderPage($order)->assertOk();

    expect(pageProp($response, 'order.total_price'))->toBe($total)
        ->and(pageProp($response, 'order.unpriced_lines'))->toBe($unpriced)
        ->and(pageProp($response, 'order.lines.*.unit_price'))->toBe($linePrices);
})->with([
    // One priced line, one without: the priced sum is stored, the unpriced line reads No price (AC-2).
    'one priced, one unpriced' => [['89.0000', null], '4450.0000', 1],
    'no line priced' => [[null, null], null, 2],
    // 0.0000 is a real price, not null (AC-2, AC-3).
    'a zero price' => [['0.0000', '0.0000'], '0.0000', 0],
]);

it('gives each line and the order their status from delivered and cancelled units (INV-14 AC-1)', function (array $counts, array $toDeliver, array $lineStatuses, string $orderStatus, string $label) {
    $order = bookOrderWithCounts($counts);

    $response = orderPage($order)->assertOk();

    expect(pageProp($response, 'order.lines.*.to_deliver'))->toBe($toDeliver)
        ->and(pageProp($response, 'order.lines.*.status'))->toBe($lineStatuses)
        ->and(pageProp($response, 'order.status'))->toBe($orderStatus)
        ->and(pageProp($response, 'order.status_label'))->toBe($label);
})->with([
    'nothing delivered' => [[[50, 0, 0], [30, 0, 0]], [50, 30], ['not_started', 'not_started'], 'not_started', 'Not started'],
    'cancelled units only' => [[[50, 0, 5], [30, 0, 0]], [45, 30], ['not_started', 'not_started'], 'not_started', 'Not started'],
    'some delivered, some to deliver' => [[[50, 5, 0], [30, 0, 5]], [45, 25], ['in_progress', 'not_started'], 'in_progress', 'In progress'],
    'all delivered' => [[[50, 50, 0], [30, 30, 0]], [0, 0], ['delivered', 'delivered'], 'delivered', 'Delivered'],
    'delivered and the rest cancelled' => [[[50, 45, 5], [30, 0, 30]], [0, 0], ['delivered', 'cancelled'], 'delivered', 'Delivered'],
    'all cancelled' => [[[50, 0, 50], [30, 0, 30]], [0, 0], ['cancelled', 'cancelled'], 'cancelled', 'Cancelled'],
]);
