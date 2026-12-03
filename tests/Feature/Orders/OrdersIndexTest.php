<?php

use App\Enums\OrderStatus;
use App\Enums\ProductStatus;
use App\Models\Client;
use App\Models\Order;
use App\Models\OrderLine;
use Illuminate\Support\Facades\DB;
use Illuminate\Testing\TestResponse;
use Inertia\Testing\AssertableInertia as Assert;

use function Pest\Laravel\actingAs;

/*
|--------------------------------------------------------------------------
| The Orders list (S-48-b, AC-1, AC-5 and AC-7 server side)
|--------------------------------------------------------------------------
|
| The demo (`prepareDemo`, clock frozen at 2026-10-08) gives the products of the card: Denim Jacket, Denim Jeans 5-pocket. Boutique Lina's
| order is `bookOrder()`. The dates of the orders are explicit, so nothing here reads the clock.
*/

beforeEach(fn () => $this->user = prepareDemo($this));

/**
 * @param  array<string, mixed>  $query
 */
function orderList(array $query = []): TestResponse
{
    return actingAs(test()->user)->get(route('orders.index', $query));
}

it('lists an order with its lines in the order entered and the sum of their units (AC-5)', function () {
    bookOrder();

    orderList()->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('orders/index')
        ->where('filters', ['search' => null, 'status' => 'open', 'order_status' => 'all', 'client' => null, 'sort' => 'date', 'direction' => 'desc'])
        ->has('orders.data', 1)
        ->has('orders.data.0', fn (Assert $order) => $order
            ->has('id')
            ->where('client', 'Boutique Lina')
            ->where('ordered_on', '2026-10-15')
            ->where('note', 'Deliver before 30 Oct, in 2 boxes')
            ->where('units', 80)
            ->etc() // the stage counts and statuses are asserted in OrderPageTest
            ->has('lines', 2)
            ->has('lines.0', fn (Assert $line) => $line
                ->has('id')
                ->where('quantity', 50)
                ->where('product', ['id' => pid(1), 'sku' => 'PRD-JKT-001', 'name' => 'Denim Jacket', 'status' => 'active', 'deleted' => false])
                ->etc())
            ->has('lines.1', fn (Assert $line) => $line
                ->has('id')
                ->where('quantity', 30)
                ->where('product', ['id' => pid(5), 'sku' => 'PRD-JNS-005', 'name' => 'Denim Jeans 5-pocket', 'status' => 'active', 'deleted' => false])
                ->etc())));
});

it('carries the client\'s phone and source label on each list row (INV-38 AC-1, AC-3)', function () {
    $lina = demoClient('Boutique Lina');
    bookOrder(['client_id' => $lina->id, 'client' => 'Boutique Lina']);

    // A separate client with no source: its row reads null, never the other client's details.
    $noSource = Client::factory()->create(['name' => 'Atelier Noor', 'source' => null]);
    bookOrder(['client_id' => $noSource->id, 'client' => 'Atelier Noor', 'ordered_on' => '2026-10-14', 'note' => null]);

    $response = orderList(['status' => 'all']);

    expect(pageProp($response, 'orders.data.0.client_details'))
        ->toMatchArray(['id' => $lina->id, 'phone' => '71 234 567', 'source' => 'walk_in', 'source_label' => 'Walk-in / shop'])
        ->and(pageProp($response, 'orders.data.1.client_details.phone'))->toBe($noSource->phone)
        ->and(pageProp($response, 'orders.data.1.client_details.source'))->toBeNull()
        ->and(pageProp($response, 'orders.data.1.client_details.source_label'))->toBeNull();
});

it('lists the order\'s delivery fields, saved total, unpriced count and each line\'s price (INV-39 AC-2, AC-5)', function () {
    $order = bookOrder(['delivery_city' => 'Tunis', 'delivery_address' => '12 Rue de Marseille']);
    DB::table('orders')->where('id', $order->id)->update(['total_price' => '6520.0000']);
    DB::table('order_lines')->where('order_id', $order->id)->where('product_id', pid(1))->update(['unit_price' => '89.0000']);
    DB::table('order_lines')->where('order_id', $order->id)->where('product_id', pid(5))->update(['unit_price' => '69.0000']);

    orderList()->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('orders/index')
        ->has('orders.data.0', fn (Assert $order) => $order
            ->where('delivery_city', 'Tunis')
            ->where('delivery_address', '12 Rue de Marseille')
            ->where('total_price', '6520.0000')
            ->where('unpriced_lines', 0)
            ->missing('prices_saved_at') // server-only: never in the payload (AC-3)
            ->where('lines.0.unit_price', '89.0000')
            ->where('lines.1.unit_price', '69.0000')
            ->etc()));
});

it('shows the newest order date first, then the order recorded last, 25 to a page (AC-5)', function () {
    // Recorded in this order; the list reads: 7 Oct, then the two of 5 Oct (last recorded first), then 1 Oct.
    bookOrder(['client' => 'Oldest', 'ordered_on' => '2026-10-01']);
    bookOrder(['client' => 'Fifth, first recorded', 'ordered_on' => '2026-10-05']);
    bookOrder(['client' => 'Newest', 'ordered_on' => '2026-10-07']);
    bookOrder(['client' => 'Fifth, last recorded', 'ordered_on' => '2026-10-05']);
    // Fillers have no lines, so they are no open orders: the pagination is read over every order.
    Order::factory()->count(26)->create(['client' => 'Filler', 'ordered_on' => '2026-08-01']);

    $first = orderList(['status' => 'all']);

    expect(array_slice(pageProp($first, 'orders.data.*.client'), 0, 4))->toBe(['Newest', 'Fifth, last recorded', 'Fifth, first recorded', 'Oldest'])
        ->and(pageProp($first, 'orders.data'))->toHaveCount(25)
        ->and(pageProp($first, 'orders.meta.total'))->toBe(30)
        ->and(pageProp(orderList(['status' => 'all', 'page' => 2]), 'orders.data'))->toHaveCount(5)
        // The search and the status travel with the page buttons.
        ->and(pageProp(orderList(['search' => 'fil', 'status' => 'all']), 'orders.links.next'))->toContain('search=fil')->toContain('status=all');
});

it('sorts by date, newest first by default, with the id as its tie-break in both directions (INV-38 AC-4)', function () {
    bookOrder(['client' => 'Oldest', 'ordered_on' => '2026-10-01']);
    bookOrder(['client' => 'Tie first', 'ordered_on' => '2026-10-05']);
    bookOrder(['client' => 'Newest', 'ordered_on' => '2026-10-07']);
    bookOrder(['client' => 'Tie second', 'ordered_on' => '2026-10-05']);

    expect(pageProp(orderList(['status' => 'all']), 'orders.data.*.client'))
        ->toBe(['Newest', 'Tie second', 'Tie first', 'Oldest'])
        ->and(pageProp(orderList(['status' => 'all', 'sort' => 'date', 'direction' => 'desc']), 'orders.data.*.client'))
        ->toBe(['Newest', 'Tie second', 'Tie first', 'Oldest'])
        ->and(pageProp(orderList(['status' => 'all', 'sort' => 'date', 'direction' => 'asc']), 'orders.data.*.client'))
        ->toBe(['Oldest', 'Tie first', 'Tie second', 'Newest']);
});

it('sorts by the thirteen statuses, never alphabetically, newest first inside a status (INV-38 AC-4)', function () {
    // The dates are scrambled against the status order, so a date sort can never produce this order by accident.
    $days = [7, 1, 13, 2, 12, 3, 11, 4, 10, 5, 9, 6, 8];

    foreach (OrderStatus::cases() as $position => $case) {
        bookOrder([
            'client' => $case->value,
            'order_status' => $case,
            'ordered_on' => sprintf('2026-09-%02d', $days[$position]),
        ]);
    }

    // A second, newer Confirmé order: rows inside a status stay newest first in both directions.
    bookOrder(['client' => 'Newest Confirmé', 'order_status' => OrderStatus::Confirme, 'ordered_on' => '2026-10-20']);

    $asc = orderList(['status' => 'all', 'sort' => 'status', 'direction' => 'asc']);
    $desc = orderList(['status' => 'all', 'sort' => 'status', 'direction' => 'desc']);
    $ascClients = pageProp($asc, 'orders.data.*.client');
    $descClients = pageProp($desc, 'orders.data.*.client');

    expect(pageProp($asc, 'orders.data.*.order_status'))->toBe([
        'confirme', 'confirme', 'nrp', 'realisation', 'pickup', 'en_cours_de_livraison', 'annuler', 'echange', 'en_attente',
        'numero_incorrecte', 'reportee', 'achat_tissu', 'disponible_en_stock', 'remboursement',
    ])
        ->and(array_slice($ascClients, 0, 2))->toBe(['Newest Confirmé', 'confirme'])
        ->and(pageProp($desc, 'orders.data.*.order_status'))->toBe([
            'remboursement', 'disponible_en_stock', 'achat_tissu', 'reportee', 'numero_incorrecte', 'en_attente', 'echange',
            'annuler', 'en_cours_de_livraison', 'pickup', 'realisation', 'nrp', 'confirme', 'confirme',
        ])
        ->and(array_slice($descClients, -2))->toBe(['Newest Confirmé', 'confirme']);
});

it('normalises a missing or blank sort to date desc (INV-38 AC-4)', function (array $query) {
    bookOrder();
    bookOrder(['client' => 'Older', 'ordered_on' => '2026-10-01']);

    $response = orderList([...$query, 'status' => 'all']);
    $filters = ['search' => null, 'status' => 'all', 'order_status' => 'all', 'client' => null, 'sort' => 'date', 'direction' => 'desc'];

    expect(pageProp($response, 'filters'))->toBe($filters)
        ->and(pageProp($response, 'orders.data.*.client'))->toBe(['Boutique Lina', 'Older']);
})->with([
    'missing' => [[]],
    'blank' => [['sort' => '', 'direction' => '']],
]);

it('refuses a sort or direction the list does not offer (INV-38 AC-4)', function (array $query) {
    orderList($query)->assertSessionHasErrors(array_keys($query));
})->with([
    'unknown sort' => [['sort' => 'client']],
    'sort in capitals' => [['sort' => 'DATE']],
    'unknown direction' => [['direction' => 'up']],
    'direction in capitals' => [['direction' => 'DESC']],
    'a list of sorts' => [['sort' => ['date', 'status']]],
]);

it('finds an order by client, note, product name or SKU whatever the case, once however many lines match (AC-5)', function (string $term, array $clients) {
    bookOrder();
    bookOrder(['client' => 'Atelier Noor', 'note' => null], [[demoProduct('PRD-TOT-004'), 5]]);

    $response = orderList(['search' => $term]);

    expect(pageProp($response, 'orders.data.*.client'))->toBe($clients)
        ->and(pageProp($response, 'filters.search'))->toBe($term);
})->with([
    'client' => ['lina', ['Boutique Lina']],
    'product name, in capitals' => ['JEANS', ['Boutique Lina']],
    'product SKU' => ['PRD-JKT-001', ['Boutique Lina']],
    'note' => ['2 boxes', ['Boutique Lina']],
    'two lines match: one row' => ['denim', ['Boutique Lina']],
    'two orders match, newest recorded first' => ['o', ['Atelier Noor', 'Boutique Lina']],
    'nothing matches' => ['zzz', []],
]);

it('shows the counts and the status of each order on its row (INV-14 AC-5)', function () {
    bookCardOrders();

    orderList()->assertOk()->assertInertia(fn (Assert $page) => $page
        ->has('orders.data', 2)
        ->has('orders.data.0', fn (Assert $order) => $order
            ->where('client', 'Boutique Lina')
            ->where('units', 80)
            ->where('to_deliver', 70)
            ->where('delivered', 5)
            ->where('cancelled', 5)
            ->where('status', 'in_progress')
            ->where('status_label', 'In progress')
            ->etc()));
});

it('lists open, delivered, cancelled or all orders, with the search, and an order with one line delivered is still open (INV-14 AC-5)', function (array $query, array $clients) {
    bookCardOrders();
    // One line fully delivered, one not started: open, "In progress" (the scope agrees with `progress()`).
    $mixed = Order::factory()->create(['client' => 'Atelier Mix', 'ordered_on' => '2026-10-01']);
    // Nour Gharbi's two T-shirts, all cancelled.
    $gharbi = Order::factory()->create(['client' => 'Nour Gharbi', 'ordered_on' => '2026-09-20']);
    OrderLine::factory()->cancelled(2)->create(['order_id' => $gharbi->id, 'product_id' => pid(2), 'quantity' => 2, 'position' => 0]);
    OrderLine::factory()->delivered(10)->create(['order_id' => $mixed->id, 'product_id' => pid(7), 'quantity' => 10, 'position' => 0]);
    OrderLine::factory()->create(['order_id' => $mixed->id, 'product_id' => pid(3), 'quantity' => 5, 'position' => 1]);

    $response = orderList($query);
    $statuses = ['Boutique Lina' => 'in_progress', 'Concept Store Nour' => 'not_started', 'Hotel Dar Said' => 'delivered', 'Atelier Mix' => 'in_progress', 'Nour Gharbi' => 'cancelled'];

    expect(pageProp($response, 'orders.data.*.client'))->toBe($clients)
        ->and(pageProp($response, 'orders.data.*.status'))->toBe(array_map(fn (string $client): string => $statuses[$client], $clients))
        ->and(pageProp($response, 'filters'))->toBe(['search' => $query['search'] ?? null, 'status' => $query['status'] ?? 'open', 'order_status' => 'all', 'client' => null, 'sort' => 'date', 'direction' => 'desc'])
        ->and(pageProp($response, 'statuses'))->toBe([
            ['value' => 'open', 'label' => 'Open orders'],
            ['value' => 'delivered', 'label' => 'Delivered'],
            ['value' => 'cancelled', 'label' => 'Cancelled'],
            ['value' => 'all', 'label' => 'All orders'],
        ]);
})->with([
    'no status: open orders' => [[], ['Boutique Lina', 'Concept Store Nour', 'Atelier Mix']],
    'open' => [['status' => 'open'], ['Boutique Lina', 'Concept Store Nour', 'Atelier Mix']],
    'delivered' => [['status' => 'delivered'], ['Hotel Dar Said']],
    'cancelled' => [['status' => 'cancelled'], ['Nour Gharbi']],
    'all, newest first' => [['status' => 'all'], ['Boutique Lina', 'Concept Store Nour', 'Hotel Dar Said', 'Atelier Mix', 'Nour Gharbi']],
    'all with a search' => [['status' => 'all', 'search' => 'Denim'], ['Boutique Lina']],
    'delivered with a search that matches an open order' => [['status' => 'delivered', 'search' => 'Denim'], []],
]);

it('offers the thirteen order statuses and the All statuses filter, all by default (INV-32-e AC-5)', function () {
    $statuses = [
        ['value' => 'confirme', 'label' => 'Confirmé'],
        ['value' => 'nrp', 'label' => 'Nrp'],
        ['value' => 'realisation', 'label' => 'Réalisation'],
        ['value' => 'pickup', 'label' => 'Pickup'],
        ['value' => 'en_cours_de_livraison', 'label' => 'En cours de livraison'],
        ['value' => 'annuler', 'label' => 'Annuler'],
        ['value' => 'echange', 'label' => 'Échange'],
        ['value' => 'en_attente', 'label' => 'En attente'],
        ['value' => 'numero_incorrecte', 'label' => 'Numéro incorrecte'],
        ['value' => 'reportee', 'label' => 'Reportée'],
        ['value' => 'achat_tissu', 'label' => 'Achat tissu'],
        ['value' => 'disponible_en_stock', 'label' => 'Disponible en stock'],
        ['value' => 'remboursement', 'label' => 'Remboursement'],
    ];

    $response = orderList();

    expect(pageProp($response, 'filters.order_status'))->toBe('all')
        ->and(pageProp($response, 'order_statuses'))->toBe($statuses)
        ->and(pageProp($response, 'order_status_filters'))->toBe([['value' => 'all', 'label' => 'All statuses'], ...$statuses]);
});

it('filters by order status, alone and with the Delivery filter or the search, all matching (INV-32-e AC-5)', function (array $query, array $clients) {
    bookOrder(); // Boutique Lina, Confirmé, open.
    bookOrder(['client' => 'Atelier Réal', 'order_status' => OrderStatus::Realisation, 'ordered_on' => '2026-10-14', 'note' => null], [[demoProduct('PRD-TSH-002'), 12]]);
    bookOrder(['client' => 'Pickup Corner', 'order_status' => OrderStatus::Pickup, 'ordered_on' => '2026-10-13', 'note' => 'Pickup at the shop'], [[demoProduct('PRD-TOT-004'), 3]]);
    bookDeliveredOrder(['order_status' => OrderStatus::Realisation]);

    $response = orderList($query);

    expect(pageProp($response, 'orders.data.*.client'))->toBe($clients)
        ->and(pageProp($response, 'filters.order_status'))->toBe($query['order_status'] ?? 'all');
})->with([
    'no order status: every status the Delivery filter keeps' => [[], ['Boutique Lina', 'Atelier Réal', 'Pickup Corner']],
    'all is accepted' => [['order_status' => 'all'], ['Boutique Lina', 'Atelier Réal', 'Pickup Corner']],
    'confirme' => [['order_status' => 'confirme'], ['Boutique Lina']],
    'realisation, open orders only by default' => [['order_status' => 'realisation'], ['Atelier Réal']],
    'pickup' => [['order_status' => 'pickup'], ['Pickup Corner']],
    'a word no order carries' => [['order_status' => 'remboursement'], []],
    'realisation with Delivered: both must match' => [['status' => 'delivered', 'order_status' => 'realisation'], ['Hotel Dar Said']],
    'confirme with Delivered: both must match' => [['status' => 'delivered', 'order_status' => 'confirme'], []],
    'pickup with the search' => [['search' => 'Pickup', 'order_status' => 'pickup'], ['Pickup Corner']],
    'realisation with a search that matches another order' => [['search' => 'Pickup', 'order_status' => 'realisation'], []],
]);

it('filters by order status and client together, both matching (INV-32-e AC-5)', function () {
    $lina = demoClient('Boutique Lina');
    bookOrder(['client_id' => $lina->id, 'client' => $lina->name, 'order_status' => OrderStatus::Realisation]);
    bookOrder(['client_id' => $lina->id, 'client' => $lina->name, 'order_status' => OrderStatus::Pickup, 'ordered_on' => '2026-10-14', 'note' => null], [[demoProduct('PRD-TSH-002'), 4]]);

    expect(pageProp(orderList(['client' => $lina->id, 'order_status' => 'realisation']), 'orders.data.*.order_status'))->toBe(['realisation'])
        ->and(pageProp(orderList(['client' => $lina->id, 'order_status' => 'pickup']), 'orders.data.*.order_status'))->toBe(['pickup'])
        ->and(pageProp(orderList(['client' => $lina->id, 'order_status' => 'annuler']), 'orders.data'))->toBe([]);
});

it('refuses a status the list does not offer (S-50 AC-3)', function (mixed $status) {
    orderList(['status' => $status])->assertSessionHasErrors('status');
})->with([
    'unknown' => ['shipped'],
    'wrong case' => ['OPEN'],
    'a list' => [['open', 'all']],
]);

it('refuses an order status the filter does not offer (INV-32-e AC-5)', function (mixed $orderStatus) {
    orderList(['order_status' => $orderStatus])->assertSessionHasErrors('order_status');
})->with([
    'unknown' => ['shipped'],
    'wrong case' => ['CONFIRME'],
    'a list' => [['confirme']],
]);

it('keeps the name of an archived or deleted product on its lines and flags the deleted one (AC-7)', function () {
    bookOrder();
    demoProduct('PRD-JKT-001')->update(['status' => ProductStatus::Archived]);
    demoProduct('PRD-JNS-005')->delete();

    $lines = pageProp(orderList(), 'orders.data.0.lines');

    expect(array_map(fn (array $line): array => [$line['product']['name'], $line['product']['status'], $line['product']['deleted']], $lines))
        ->toBe([['Denim Jacket', 'archived', false], ['Denim Jeans 5-pocket', 'active', true]]);

    // A deleted product is still found by name and SKU.
    expect(pageProp(orderList(['search' => 'PRD-JNS-005']), 'orders.data.*.client'))->toBe(['Boutique Lina']);
});
