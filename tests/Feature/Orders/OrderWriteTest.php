<?php

use App\Enums\OrderStatus;
use App\Enums\ProductStatus;
use App\Models\Client;
use App\Models\Order;
use App\Models\OrderLine;
use App\Models\Product;
use App\Models\Workshop;
use App\Services\Workshops\CurrentWorkshop;

use function Pest\Laravel\actingAs;

/*
|--------------------------------------------------------------------------
| Record and edit an order through the routes (S-48-c: AC-2, AC-3, AC-4, AC-6 and AC-7 server side)
|--------------------------------------------------------------------------
|
| Rules: the card's Validation block. The clock is frozen at 2026-10-15, the day of the card's example.
*/

beforeEach(function () {
    $this->user = prepareDemo($this);
    $this->travelTo('2026-10-15 12:00:00');
});

/**
 * A valid payload with overrides. A line is `['product' => <which>, 'quantity' => <as typed>]`, where which is `jacket` (Denim Jacket),
 * `jeans` (Denim Jeans 5-pocket), `tshirt` (Classic White T-shirt), `draft` (Canvas Chore Jacket), `tote` (Leather Tote, a "One size"
 * product), `archived` (a new archived bag), `new` (a new active bag), `foreign` (a product of another workshop), `missing` (an id
 * nobody has) or `null` (nothing chosen). Datasets are built before the app boots, so they name products instead of holding ids.
 * A line posts its quantity as `units` (INV-13): on M in the product's first colour, or on "One size" for a one-size product.
 *
 * @param  array<string, mixed>  $overrides
 * @return array<string, mixed>
 */
function orderBody(array $overrides = []): array
{
    $overrides += ['ordered_on' => '2026-10-15'];

    if (isset($overrides['lines'])) {
        $overrides['lines'] = array_map(static function (array $line): array {
            $productId = match ($line['product']) {
                null => null,
                'jacket' => pid(1),
                'tshirt' => pid(2),
                'jeans' => pid(5),
                'draft' => pid(6),
                'tote' => pid(4),
                'archived' => Product::factory()->archived()->create(['category' => 'bag'])->id,
                'new' => Product::factory()->create(['category' => 'bag'])->id,
                'foreign' => CurrentWorkshop::run(Workshop::factory()->create(), fn () => Product::factory()->create()->id),
                'missing' => NO_SUCH_ID,
            };
            // INV-13: the quantity goes on M in the product's first colour, or on "One size" for a one-size product or for a line the
            // order holds from before sizes (`'before_sizes' => true`).
            $beforeSizes = $line['before_sizes'] ?? false;
            $oneSize = $beforeSizes || in_array($line['product'], ['tote', 'archived', 'new'], true);

            return [
                'product_id' => $productId,
                'units' => orderUnits($productId, [($oneSize ? 'One size' : 'M') => $line['quantity']], list: $beforeSizes ? 'one_size' : null),
            ];
        }, $overrides['lines']);
    }

    return validOrderPayload($overrides);
}

/** Every line of the order that counts as one size ("One size" product, or recorded before sizes) holds one row equal to the line (ADR-0016). */
function expectLinesCountedAsOneSize(Order $order): void
{
    $lines = $order->lines()->with('sizes.size')->get()->where('by_size', false);

    expect($lines)->not->toBeEmpty();

    foreach ($lines as $line) {
        expect($line->by_size)->toBeFalse()
            ->and($line->sizes->map(fn ($row): array => [$row->size->label, $row->quantity, $row->delivered, $row->cancelled])->all())
            ->toBe([['One size', $line->quantity, 0, 0]]);
    }
}

/** The lines of an order as the list reads them: `50 × Denim Jacket`. */
function orderLinesAsListed(array $row): array
{
    return array_map(static fn (array $line): string => "{$line['quantity']} × {$line['product']['name']}", $row['lines']);
}

it('records Boutique Lina\'s order and lands on its page, where the list shows it first (AC-2, S-49 AC-1)', function () {
    $response = actingAs($this->user)->post(route('orders.store'), orderBody());
    $order = Order::query()->with('lines')->firstOrFail();

    $response->assertRedirect(route('orders.show', $order))
        ->assertSessionHasNoErrors()
        ->assertInertiaFlash('toast', ['type' => 'success', 'message' => 'Order recorded. Boutique Lina is now one of your clients.']);

    expect($order->only(['client', 'note', 'user_id']))
        ->toBe(['client' => 'Boutique Lina', 'note' => 'Deliver before 30 Oct, in 2 boxes', 'user_id' => $this->user->id])
        ->and($order->ordered_on->toDateString())->toBe('2026-10-15')
        ->and($order->workshop_id)->toBe($this->user->workshop_id)
        ->and($order->lines->map(fn (OrderLine $line): array => $line->only(['product_id', 'quantity', 'position', 'workshop_id']))->all())->toBe([
            ['product_id' => pid(1), 'quantity' => 50, 'position' => 0, 'workshop_id' => $order->workshop_id],
            ['product_id' => pid(5), 'quantity' => 30, 'position' => 1, 'workshop_id' => $order->workshop_id],
        ]);

    // Both lines are counted by size, and each equals the sum of its rows (sizedFigures checks it).
    expect(sizedFigures($order))->toBe([
        pid(1) => ['S' => [10, 0, 0], 'M' => [20, 0, 0], 'L' => [15, 0, 0], 'XL' => [5, 0, 0]],
        pid(5) => ['M' => [30, 0, 0]],
    ]);

    $row = pageProp(actingAs($this->user)->get(route('orders.index'))->assertOk(), 'orders.data.0');

    expect($row)->toMatchArray([
        'ordered_on' => '2026-10-15', 'client' => 'Boutique Lina', 'units' => 80, 'note' => 'Deliver before 30 Oct, in 2 boxes',
    ])->and(orderLinesAsListed($row))->toBe(['50 × Denim Jacket', '30 × Denim Jeans 5-pocket']);
});

it('saves the order status chosen on New order (AC-1, AC-3)', function () {
    actingAs($this->user)->post(route('orders.store'), orderBody(['order_status' => 'realisation']))
        ->assertSessionHasNoErrors();

    expect(Order::query()->firstOrFail()->order_status)->toBe(OrderStatus::Realisation);
});

it('fills Confirmé on New order and keeps the saved word on Edit when the status is missing or empty (AC-1, AC-3)', function () {
    // An old form (before INV-32-f) sends no status, or sends it empty: Confirmé, never none.
    $missing = orderBody();
    unset($missing['order_status']);

    actingAs($this->user)->post(route('orders.store'), $missing)->assertSessionHasNoErrors();
    expect(Order::query()->latest('id')->firstOrFail()->order_status)->toBe(OrderStatus::Confirme);

    actingAs($this->user)->post(route('orders.store'), orderBody(['order_status' => '']))->assertSessionHasNoErrors();
    expect(Order::query()->latest('id')->firstOrFail()->order_status)->toBe(OrderStatus::Confirme);

    // Edit order: a saved Réalisation survives a form that sends none, then a new word sticks.
    actingAs($this->user)->post(route('orders.store'), orderBody(['order_status' => 'realisation']))->assertSessionHasNoErrors();
    $order = Order::query()->latest('id')->firstOrFail();
    $edit = orderBody(['lines' => [['product' => 'jacket', 'quantity' => '50']]]);
    unset($edit['order_status']);

    actingAs($this->user)->put(route('orders.update', $order), $edit)->assertSessionHasNoErrors();
    expect($order->fresh()->order_status)->toBe(OrderStatus::Realisation);

    actingAs($this->user)->put(route('orders.update', $order), [...$edit, 'order_status' => ''])->assertSessionHasNoErrors();
    expect($order->fresh()->order_status)->toBe(OrderStatus::Realisation);

    actingAs($this->user)->put(route('orders.update', $order), [...$edit, 'order_status' => 'remboursement'])->assertSessionHasNoErrors();
    expect($order->fresh()->order_status)->toBe(OrderStatus::Remboursement);

    actingAs($this->user)->put(route('orders.update', $order), $edit)->assertSessionHasNoErrors();
    expect($order->fresh()->order_status)->toBe(OrderStatus::Remboursement);
});

it('refuses a mistake with the card\'s message under its field and saves nothing (AC-3, AC-4)', function (array $override, string $field, string $message) {
    actingAs($this->user)->from(route('orders.create'))->post(route('orders.store'), orderBody($override))
        ->assertRedirect(route('orders.create'))
        ->assertInertiaFlashMissing('toast');

    // 'tote cell' is the one cell of the Leather Tote: its first colour, "One size".
    $field = $field === 'tote cell' ? unitsKey(0, orderUnits(pid(4), ['One size' => 0])) : $field;

    // Only the field of the case is flagged: the first line of a repeated product stays clean.
    expect(session('errors')->keys())->toBe([$field])
        ->and(session('errors')->get($field))->toBe([$message])
        ->and(Order::query()->count())->toBe(0)
        ->and(OrderLine::query()->count())->toBe(0);
})->with([
    'phone empty' => [['client' => ['phone' => '', 'name' => 'Boutique Lina', 'city' => 'Tunis']], 'client.phone', "Enter the client's phone."],
    'phone of 7 digits' => [['client' => ['phone' => '2234567', 'name' => 'Boutique Lina', 'city' => 'Tunis']], 'client.phone', 'Enter 8 digits, such as 22 345 678, or a number abroad starting with +.'],
    'a new phone without a name' => [['client' => ['phone' => '71 234 567', 'name' => '', 'city' => 'Tunis']], 'client.name', "Enter the client's name."],
    'a name of 101 characters' => [['client' => ['phone' => '71 234 567', 'name' => str_repeat('a', 101), 'city' => 'Tunis']], 'client.name', 'Keep the name to 100 characters or fewer.'],
    'a new phone without a city' => [['client' => ['phone' => '71 234 567', 'name' => 'Boutique Lina', 'city' => '']], 'client.city', "Enter the client's city."],
    'a city of 61 characters' => [['client' => ['phone' => '71 234 567', 'name' => 'Boutique Lina', 'city' => str_repeat('a', 61)]], 'client.city', 'Keep the city to 60 characters or fewer.'],
    'another source of 41 characters' => [['client' => ['phone' => '71 234 567', 'name' => 'Boutique Lina', 'city' => 'Tunis', 'source' => 'other', 'source_other' => str_repeat('a', 41)]], 'client.source_other', 'Keep it to 40 characters or fewer.'],
    'order date empty' => [['ordered_on' => ''], 'ordered_on', 'The order date field is required.'],
    'order date tomorrow' => [['ordered_on' => '2026-10-16'], 'ordered_on', 'The order date can\'t be in the future.'],
    'a delivery City of 61 characters' => [['delivery_city' => str_repeat('a', 61)], 'delivery_city', 'City must be 60 characters or fewer.'],
    'a delivery Address 1 of 201 characters' => [['delivery_address' => str_repeat('b', 201)], 'delivery_address', 'Address 1 must be 200 characters or fewer.'],
    'an unknown order status' => [['order_status' => 'inconnu'], 'order_status', 'The selected order status is invalid.'],
    'note of 1001 characters' => [['note' => str_repeat('a', 1001)], 'note', 'The note field must not be greater than 1000 characters.'],
    'no lines' => [['lines' => []], 'lines', 'Add at least one product to this order.'],
    'a line without a product' => [['lines' => [['product' => null, 'quantity' => '5']]], 'lines.0.product_id', 'Choose a product.'],
    'quantity empty, on a "One size" product' => [['lines' => [['product' => 'tote', 'quantity' => '']]], 'lines.0.units', 'Enter at least one unit of Leather Tote, or remove it from this order.'],
    'quantity 0, on a "One size" product' => [['lines' => [['product' => 'tote', 'quantity' => '0']]], 'lines.0.units', 'Enter at least one unit of Leather Tote, or remove it from this order.'],
    'quantity 2.5, on a "One size" product' => [['lines' => [['product' => 'tote', 'quantity' => '2.5']]], 'tote cell', 'White: Enter a whole number from 0 to 1,000,000.'],
    'quantity 1,000,001, on a "One size" product' => [['lines' => [['product' => 'tote', 'quantity' => '1000001']]], 'tote cell', 'White: Enter a whole number from 0 to 1,000,000.'],
    'Denim Jacket twice, flagged on the second line' => [
        ['lines' => [['product' => 'jacket', 'quantity' => '5'], ['product' => 'jacket', 'quantity' => '7']]],
        'lines.1.product_id', 'Denim Jacket is already on this order.',
    ],
    '51 products' => [['lines' => array_fill(0, 51, ['product' => 'new', 'quantity' => '1'])], 'lines', 'An order can hold up to 50 products.'],
    'a draft product' => [['lines' => [['product' => 'draft', 'quantity' => '5']]], 'lines.0.product_id', 'Only active products can be ordered.'],
    'an archived product' => [['lines' => [['product' => 'archived', 'quantity' => '5']]], 'lines.0.product_id', 'Only active products can be ordered.'],
    'a product nobody has' => [['lines' => [['product' => 'missing', 'quantity' => '5']]], 'lines.0.product_id', 'The selected product is invalid.'],
    'another workshop\'s product, like a product nobody has' => [['lines' => [['product' => 'foreign', 'quantity' => '5']]], 'lines.0.product_id', 'The selected product is invalid.'],
]);

it('stores the delivery City and Address 1, or null when empty (AC-1)', function (array $delivery, array $stored) {
    actingAs($this->user)->post(route('orders.store'), orderBody($delivery))->assertSessionHasNoErrors();

    expect(Order::query()->firstOrFail()->only(['delivery_city', 'delivery_address']))->toBe($stored);
})->with([
    'Tunis and 12 Rue de Marseille' => [
        ['delivery_city' => 'Tunis', 'delivery_address' => '12 Rue de Marseille'],
        ['delivery_city' => 'Tunis', 'delivery_address' => '12 Rue de Marseille'],
    ],
    'empty' => [
        ['delivery_city' => '', 'delivery_address' => ''],
        ['delivery_city' => null, 'delivery_address' => null],
    ],
]);

it('accepts a City of 60 characters and an Address 1 of 200 (AC-1)', function () {
    $city = str_repeat('a', 60);
    $address = str_repeat('b', 200);

    actingAs($this->user)->post(route('orders.store'), orderBody(['delivery_city' => $city, 'delivery_address' => $address]))
        ->assertSessionHasNoErrors();

    expect(Order::query()->firstOrFail()->only(['delivery_city', 'delivery_address']))
        ->toBe(['delivery_city' => $city, 'delivery_address' => $address]);
});

it('keeps the saved City when the client changes on Edit (AC-1)', function () {
    actingAs($this->user)->post(route('orders.store'), orderBody(['delivery_city' => 'Tunis', 'delivery_address' => '12 Rue de Marseille']))
        ->assertSessionHasNoErrors();
    $order = Order::query()->firstOrFail();
    $other = Client::factory()->create(['city' => 'Sousse']);

    actingAs($this->user)->put(route('orders.update', $order), orderBody(['client_id' => $other->id]))->assertSessionHasNoErrors();

    $order->refresh();

    expect($order->client_id)->toBe($other->id)
        ->and($order->only(['delivery_city', 'delivery_address']))
        ->toBe(['delivery_city' => 'Tunis', 'delivery_address' => '12 Rue de Marseille']);
});

it('ignores price fields in the payload and keeps the snapshot (AC-2, AC-3)', function () {
    demoProduct('PRD-JNS-005')->update(['selling_price' => '69']);

    $body = orderBody(['total_price' => '1.0000', 'prices_saved_at' => '2020-01-01 00:00:00']);
    $body['lines'][0]['unit_price'] = '1.0000';
    $body['lines'][1]['unit_price'] = '2.0000';

    actingAs($this->user)->post(route('orders.store'), $body)->assertSessionHasNoErrors();
    $order = Order::query()->firstOrFail();

    expect($order->lines()->get()->pluck('unit_price', 'product_id')->all())
        ->toBe([pid(1) => '89.0000', pid(5) => '69.0000'])
        ->and($order->total_price)->toBe('6520.0000')
        ->and($order->prices_saved_at?->equalTo(now()))->toBeTrue();
});

it('changes Denim Jeans to 40, adds 20 T-shirts, keeps the Jeans line and lands on the order\'s page (AC-6, S-49 AC-1)', function () {
    $order = bookOrder();
    $jeansLine = $order->lines()->where('product_id', pid(5))->firstOrFail();

    actingAs($this->user)->put(route('orders.update', $order), orderBody(['lines' => [
        ['product' => 'jacket', 'quantity' => '50', 'before_sizes' => true], ['product' => 'jeans', 'quantity' => '40', 'before_sizes' => true],
        ['product' => 'tshirt', 'quantity' => '20'],
    ]]))->assertRedirect(route('orders.show', $order))
        ->assertSessionHasNoErrors()
        ->assertInertiaFlash('toast', ['type' => 'success', 'message' => 'Order updated.']);

    $row = pageProp(actingAs($this->user)->get(route('orders.index'))->assertOk(), 'orders.data.0');

    expect(orderLinesAsListed($row))->toBe(['50 × Denim Jacket', '40 × Denim Jeans 5-pocket', '20 × Classic White T-shirt'])
        ->and($row['units'])->toBe(110)
        ->and(Order::query()->count())->toBe(1)
        ->and($jeansLine->fresh()->only(['quantity', 'position']))->toBe(['quantity' => 40, 'position' => 1]);

    expectLinesCountedAsOneSize($order);
});

it('saves two products swapped between lines and drops a product that is no longer listed', function () {
    $order = bookOrder();
    $jacketLine = $order->lines()->where('product_id', pid(1))->firstOrFail();

    actingAs($this->user)->put(route('orders.update', $order), orderBody(['lines' => [
        ['product' => 'jeans', 'quantity' => '30', 'before_sizes' => true], ['product' => 'jacket', 'quantity' => '50', 'before_sizes' => true],
    ]]))->assertSessionHasNoErrors();

    expect($order->lines()->get()->map(fn (OrderLine $line): array => $line->only(['product_id', 'position']))->all())
        ->toBe([['product_id' => pid(5), 'position' => 0], ['product_id' => pid(1), 'position' => 1]])
        ->and($jacketLine->fresh()->position)->toBe(1);

    actingAs($this->user)->put(route('orders.update', $order), orderBody(['lines' => [['product' => 'tshirt', 'quantity' => '5']]]))
        ->assertSessionHasNoErrors();

    expect($order->lines()->get()->map(fn (OrderLine $line): array => $line->only(['product_id', 'quantity', 'position']))->all())
        ->toBe([['product_id' => pid(2), 'quantity' => 5, 'position' => 0]]);
});

it('keeps a product that is no longer active on the order that has it, and nowhere else (AC-7)', function (string $state, string $message) {
    $order = bookOrder();
    $other = bookOrder(['client' => 'Atelier Noor'], [[demoProduct('PRD-TSH-002'), 5]]);
    $jacket = demoProduct('PRD-JKT-001');

    // Both bodies are built first: a deleted product can no longer be looked up by its SKU.
    $keep = orderBody(['lines' => [['product' => 'jacket', 'quantity' => '60', 'before_sizes' => true], ['product' => 'jeans', 'quantity' => '30', 'before_sizes' => true]]]);
    $elsewhere = orderBody(['lines' => [['product' => 'tshirt', 'quantity' => '5', 'before_sizes' => true], ['product' => 'jacket', 'quantity' => '1']]]);

    match ($state) {
        'archived' => $jacket->update(['status' => ProductStatus::Archived]),
        'draft' => $jacket->update(['status' => ProductStatus::Draft]),
        'deleted' => $jacket->delete(),
    };

    actingAs($this->user)->put(route('orders.update', $order), $keep)->assertSessionHasNoErrors();

    expect($order->lines()->where('product_id', $jacket->id)->value('quantity'))->toBe(60);

    // The same product on an order it isn't on is refused (a deleted one like a product nobody has).
    actingAs($this->user)->put(route('orders.update', $other), $elsewhere)->assertSessionHasErrors(['lines.1.product_id' => $message]);

    expect($other->lines()->count())->toBe(1);
})->with([
    'archived' => ['archived', 'Only active products can be ordered.'],
    'set back to draft' => ['draft', 'Only active products can be ordered.'],
    'deleted' => ['deleted', 'The selected product is invalid.'],
]);

it('changes no stock, sale or figure, recording or editing (AC-7)', function () {
    $before = figuresOrdersLeaveAlone();

    actingAs($this->user)->post(route('orders.store'), orderBody())->assertSessionHasNoErrors();
    $order = Order::query()->firstOrFail();

    expect($before['can produce'])->toBe(112)
        ->and(figuresOrdersLeaveAlone())->toBe($before);

    actingAs($this->user)->put(route('orders.update', $order), orderBody(['lines' => [['product' => 'jacket', 'quantity' => '99']]]))
        ->assertSessionHasNoErrors();

    expect(figuresOrdersLeaveAlone())->toBe($before);
});
