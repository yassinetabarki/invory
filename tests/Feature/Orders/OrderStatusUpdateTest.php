<?php

use App\Enums\OrderProgress;
use App\Enums\OrderStatus;
use App\Models\Order;
use App\Models\OrderLine;
use App\Models\Workshop;
use App\Services\Workshops\CurrentWorkshop;
use Illuminate\Support\Facades\DB;
use Illuminate\Testing\TestResponse;

use function Pest\Laravel\actingAs;

/*
|--------------------------------------------------------------------------
| Change the order status in one request (INV-32-d, AC-2 and AC-6)
|--------------------------------------------------------------------------
|
| `PATCH orders/{order}/status` saves one of the thirteen fixed words and answers `{order_status, order_status_label}`. It is a label
| only: no stock, line, unit, note, sale or tracker figure moves, and it never blocks another order action. Last write wins, with no
| history. Another workshop's or a deleted order is a 404 through route-model binding and the policy, never a 403.
*/

beforeEach(fn () => $this->user = prepareDemo($this));

/** Change the status of an order as the signed-in user. */
function changeOrderStatus(Order $order, mixed $status): TestResponse
{
    return actingAs(test()->user)->patchJson(route('orders.status.update', $order), ['order_status' => $status]);
}

it('saves and answers each of the thirteen statuses with its exact key and label (AC-1, AC-2)', function (string $key, string $label) {
    $order = bookOrder();

    changeOrderStatus($order, $key)
        ->assertOk()
        ->assertExactJson(['order_status' => $key, 'order_status_label' => $label]);

    $this->assertDatabaseHas('orders', ['id' => $order->id, 'order_status' => $key]);

    expect($order->refresh()->order_status)->toBe(OrderStatus::from($key));
})->with([
    'Confirmé' => ['confirme', 'Confirmé'],
    'Nrp' => ['nrp', 'Nrp'],
    'Réalisation' => ['realisation', 'Réalisation'],
    'Pickup' => ['pickup', 'Pickup'],
    'En cours de livraison' => ['en_cours_de_livraison', 'En cours de livraison'],
    'Annuler' => ['annuler', 'Annuler'],
    'Échange' => ['echange', 'Échange'],
    'En attente' => ['en_attente', 'En attente'],
    'Numéro incorrecte' => ['numero_incorrecte', 'Numéro incorrecte'],
    'Reportée' => ['reportee', 'Reportée'],
    'Achat tissu' => ['achat_tissu', 'Achat tissu'],
    'Disponible en stock' => ['disponible_en_stock', 'Disponible en stock'],
    'Remboursement' => ['remboursement', 'Remboursement'],
]);

it('refuses a missing, empty or unknown status and keeps the saved word (AC-2)', function (array $payload) {
    $order = bookOrder();

    actingAs($this->user)->patchJson(route('orders.status.update', $order), $payload)
        ->assertUnprocessable()
        ->assertJsonValidationErrors('order_status');

    expect($order->refresh()->order_status)->toBe(OrderStatus::Confirme);
})->with([
    'missing' => [[]],
    'empty' => [['order_status' => '']],
    'null' => [['order_status' => null]],
    'unknown' => [['order_status' => 'not_a_status']],
    'uppercase key' => [['order_status' => 'CONFIRME']],
]);

it('sends a guest to sign in', function () {
    $order = bookOrder();

    $this->patch(route('orders.status.update', $order), ['order_status' => OrderStatus::Confirme->value])
        ->assertRedirect(route('login'));

    expect(DB::table('orders')->where('id', $order->id)->value('order_status'))->toBe(OrderStatus::Confirme->value);
});

it('answers 404 for another workshop\'s order, never 403 (ADR-0013)', function () {
    $foreign = CurrentWorkshop::run(Workshop::factory()->create(), fn (): Order => Order::factory()->create(['order_status' => OrderStatus::Realisation]));

    actingAs($this->user)->patchJson(route('orders.status.update', $foreign), ['order_status' => OrderStatus::Annuler->value])
        ->assertNotFound();

    expect(DB::table('orders')->where('id', $foreign->id)->value('order_status'))->toBe(OrderStatus::Realisation->value);
});

it('answers 404 for a deleted order, never 403 (AC-2)', function () {
    $order = bookOrder();
    $order->delete();

    actingAs($this->user)->patchJson(route('orders.status.update', $order), ['order_status' => OrderStatus::Annuler->value])
        ->assertNotFound();

    expect(DB::table('orders')->where('id', $order->id)->value('order_status'))->toBe(OrderStatus::Confirme->value);
});

it('is a label only: no line, unit, stock, sale, note or tracker figure moves (AC-6)', function () {
    $order = bookSizedOrder(['S' => 10, 'M' => 20], ['M' => [2, 0]]);
    setFinishedStock(demoProduct('PRD-JKT-001'), ['White' => [0, 4, 0, 0, 0, 0, 0]]);

    $figures = figuresOrdersLeaveAlone();
    $note = $order->note;
    $lines = OrderLine::query()->where('order_id', $order->id)->orderBy('id')->get()->toArray();
    $tracker = loadedPageProp(actingAs($this->user)->get(route('orders.show', $order))->assertOk(), 'tracker');

    changeOrderStatus($order, OrderStatus::Remboursement->value)->assertOk();

    expect($order->refresh()->note)->toBe($note)
        ->and(OrderLine::query()->where('order_id', $order->id)->orderBy('id')->get()->toArray())->toBe($lines)
        ->and(figuresOrdersLeaveAlone())->toBe($figures)
        ->and(loadedPageProp(actingAs($this->user)->get(route('orders.show', $order))->assertOk(), 'tracker'))->toBe($tracker);
});

it('is last-write-wins: a second change overwrites the first (AC-2)', function () {
    $order = bookOrder();

    changeOrderStatus($order, OrderStatus::Annuler->value)->assertOk();
    changeOrderStatus($order, OrderStatus::Pickup->value)
        ->assertOk()
        ->assertExactJson(['order_status' => 'pickup', 'order_status_label' => 'Pickup']);

    expect($order->refresh()->order_status)->toBe(OrderStatus::Pickup);
    $this->assertDatabaseHas('orders', ['id' => $order->id, 'order_status' => 'pickup']);
});

it('never blocks Edit, Delete, Mark delivered or Cancel units, in Annuler and Remboursement (AC-6)', function () {
    $actions = [
        'Edit' => function (Order $order, OrderStatus $status): void {
            actingAs(test()->user)
                ->put(route('orders.update', $order), validOrderPayload(['order_status' => $status->value]))
                ->assertRedirect(route('orders.show', $order))
                ->assertSessionHasNoErrors();
        },
        'Delete' => function (Order $order, OrderStatus $status): void {
            actingAs(test()->user)->from(route('orders.index'))
                ->delete(route('orders.destroy', $order))
                ->assertRedirect(route('orders.index'))
                ->assertSessionHasNoErrors();
        },
        'Mark delivered' => function (Order $order, OrderStatus $status): void {
            actingAs(test()->user)
                ->post(route('orders.lines.deliveries.store', [$order, $order->lines()->firstOrFail()]), ['cells' => orderUnits(pid(1), ['S' => '1'])])
                ->assertRedirect(route('orders.show', $order))
                ->assertSessionHasNoErrors();
        },
        'Cancel units' => function (Order $order, OrderStatus $status): void {
            actingAs(test()->user)
                ->post(route('orders.lines.cancellations.store', [$order, $order->lines()->firstOrFail()]), ['cells' => orderUnits(pid(1), ['S' => '1'])])
                ->assertRedirect(route('orders.show', $order))
                ->assertSessionHasNoErrors();
        },
    ];

    foreach ([OrderStatus::Annuler, OrderStatus::Remboursement] as $status) {
        foreach ($actions as $action) {
            $order = bookSizedOrder();
            setFinishedStock(demoProduct('PRD-JKT-001'), ['White' => [0, 5, 0, 0, 0, 0, 0]]);

            changeOrderStatus($order, $status->value)->assertOk();
            $action($order, $status);
        }
    }
});

it('keeps the word of a delivered or cancelled order until someone changes it (AC-4, AC-6)', function () {
    $delivered = bookDeliveredOrder(['order_status' => OrderStatus::Realisation]);
    $cancelled = bookOrderWithCounts([[10, 0, 10]]);
    $cancelled->update(['order_status' => OrderStatus::Annuler]);

    actingAs($this->user)->get(route('orders.show', $delivered))->assertOk();
    actingAs($this->user)->get(route('orders.index'))->assertOk();
    actingAs($this->user)->get(route('orders.show', $cancelled))->assertOk();

    $delivered->load('lines');
    $cancelled->load('lines');

    expect($delivered->progress())->toBe(OrderProgress::Delivered)
        ->and($cancelled->progress())->toBe(OrderProgress::Cancelled)
        ->and($delivered->refresh()->order_status)->toBe(OrderStatus::Realisation)
        ->and($cancelled->refresh()->order_status)->toBe(OrderStatus::Annuler);

    changeOrderStatus($delivered, OrderStatus::Pickup->value)
        ->assertOk()
        ->assertExactJson(['order_status' => 'pickup', 'order_status_label' => 'Pickup']);

    expect($delivered->refresh()->order_status)->toBe(OrderStatus::Pickup);
});
