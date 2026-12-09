<?php

use App\Models\Order;
use App\Models\OrderLine;
use App\Models\OrderLineSize;
use App\Models\Workshop;
use App\Services\Workshops\CurrentWorkshop;
use Illuminate\Testing\TestResponse;

use function Pest\Laravel\actingAs;

/*
|--------------------------------------------------------------------------
| The Start batch window opened from an order line (INV-42-g, AC-2)
|--------------------------------------------------------------------------
|
| `GET orders/{order}/lines/{line}/production` reads the line's product fixed, its sizes and shelf now, "Can produce now" and the
| shortfall typed in the grid. Boutique Lina's card: Denim Jacket Indigo S 10 · M 20 · L 15 · XL 5, the shelf S 2 · M 5 · L 3 · XL 1.
*/

beforeEach(function () {
    $this->user = prepareDemo($this);
    $this->product = demoProduct('PRD-JKT-001');
    $this->order = bookSizedOrder();
    $this->line = $this->order->lines()->sole();
    OrderLineSize::query()->where('order_line_id', $this->line->id)->update(['colour_id' => demoColour('IND')->id]);
    setFinishedStock($this->product, ['Indigo' => [0, 2, 5, 3, 1, 0, 0]]);

    actingAs($this->user);
});

/** The fill of one line, as the window reads it. */
function fillOf(object $test, Order $order, OrderLine $line): TestResponse
{
    return actingAs($test->user)->getJson(route('orders.lines.production.show', [$order, $line]))->assertOk();
}

/** What a fill prints on the shelf of one colour, by size label. */
function fillShelf(TestResponse $response, string $colour): array
{
    $row = collect($response->json('stock.colours'))->firstWhere('colour.name', $colour);

    return collect($row['sizes'])->mapWithKeys(fn (array $size): array => [$size['size']['label'] => $size['units']])->all();
}

/** The ids of the card's sizes, by label. */
function fillIds(): array
{
    return [
        'S' => array_key_first(sizeIds(['S' => 0])),
        'M' => array_key_first(sizeIds(['M' => 0])),
        'L' => array_key_first(sizeIds(['L' => 0])),
        'XL' => array_key_first(sizeIds(['XL' => 0])),
    ];
}

it('fills the Start batch window of the card\'s line: product fixed, Can produce now 112, the shelf and the shortfall (AC-2)', function () {
    $indigo = demoColour('IND')->id;
    $sizes = fillIds();

    $fill = fillOf($this, $this->order, $this->line)
        ->assertJsonPath('product.name', 'Denim Jacket')
        ->assertJsonPath('product.sku', 'PRD-JKT-001')
        ->assertJsonPath('product.deleted', false)
        ->assertJsonPath('one_size', false)
        ->assertJsonPath('can_produce', 112)
        ->assertJsonPath('bottleneck', 'Metal shank button 17mm')
        ->assertJsonPath('total', 39)
        ->assertJsonPath('startable', true)
        ->assertJsonPath("fill.{$indigo}.{$sizes['S']}", '8')
        ->assertJsonPath("fill.{$indigo}.{$sizes['M']}", '15')
        ->assertJsonPath("fill.{$indigo}.{$sizes['L']}", '12')
        ->assertJsonPath("fill.{$indigo}.{$sizes['XL']}", '4');

    expect(fillShelf($fill, 'Indigo'))->toMatchArray(['XS' => 0, 'S' => 2, 'M' => 5, 'L' => 3, 'XL' => 1, 'XXL' => 0, 'XXXL' => 0]);

    // Every colour of the product has its field; a colour the line doesn't hold is '' everywhere.
    expect(array_keys($fill->json('fill')))->toBe($this->product->colours()->pluck('colours.id')->all())
        ->and(array_unique(array_values($fill->json('fill.'.demoColour('WHT')->id))))->toBe(['']);
});

it('sends the OrderBatchFill shape: the StartBatchLine keys plus fill, total and startable (AC-2)', function () {
    expect(array_keys(fillOf($this, $this->order, $this->line)->json()))
        ->toBe(['product', 'sizes', 'one_size', 'stock', 'can_produce', 'bottleneck', 'fill', 'total', 'startable']);
});

it('reads the line, the shelf and the capacity again each time the window opens (AC-2)', function () {
    $indigo = demoColour('IND')->id;
    $sizes = fillIds();

    // A delivery of Indigo S 2: To deliver 8, the shelf 0.
    actingAs($this->user)->post(route('orders.lines.deliveries.store', [$this->order, $this->line]), ['cells' => [$indigo => [$sizes['S'] => '2']]])
        ->assertSessionHasNoErrors();

    $fill = fillOf($this, $this->order, $this->line);

    expect(fillShelf($fill, 'Indigo')['S'])->toBe(0)
        ->and($fill->json("fill.{$indigo}.{$sizes['S']}"))->toBe('8')
        ->and($fill->json('total'))->toBe(39);

    // A cancel of Indigo L 15: nothing left to deliver there.
    actingAs($this->user)->post(route('orders.lines.cancellations.store', [$this->order, $this->line]), ['cells' => [$indigo => [$sizes['L'] => '15']]])
        ->assertSessionHasNoErrors();

    $fill = fillOf($this, $this->order, $this->line);

    expect($fill->json("fill.{$indigo}.{$sizes['L']}"))->toBe('')
        ->and($fill->json('total'))->toBe(27);

    // A restock covers the rest: nothing is short, so the window reads "Nothing to start".
    actingAs($this->user)->post(route('restocks.store'), restockBody([
        restockLine($this->product, ['Indigo' => ['S' => 8, 'M' => 15, 'XL' => 4]]),
    ]))->assertSessionHasNoErrors();

    $fill = fillOf($this, $this->order, $this->line);

    expect($fill->json('total'))->toBe(0)
        ->and($fill->json('startable'))->toBeFalse()
        ->and(array_unique(array_values($fill->json("fill.{$indigo}"))))->toBe(['']);
});

it('answers 200 with startable false for a line recorded before sizes and a deleted product, keeping its total (AC-2)', function () {
    $before = bookOrder([], [[$this->product, 50]]);
    $beforeLine = $before->lines()->sole();

    $fill = fillOf($this, $before, $beforeLine)
        ->assertJsonPath('startable', false)
        ->assertJsonPath('total', 50);

    // No product colour and size matches its "One size" row: the grid is empty and the total is the line's own.
    expect(array_unique(collect($fill->json('fill'))->flatten()->all()))->toBe(['']);

    $this->product->delete();

    fillOf($this, $this->order, $this->line)
        ->assertJsonPath('product.deleted', true)
        ->assertJsonPath('startable', false)
        ->assertJsonPath('total', 39)
        ->assertJsonPath('fill.'.demoColour('IND')->id.'.'.fillIds()['S'], '8');
});

it('fills a One size line one field per colour, and only the line\'s own product (AC-2)', function () {
    $tote = demoProduct('PRD-TOT-004');
    $order = bookOrder([], [[$this->product, 50], [$tote, 12]]);
    $toteLine = $order->lines()->where('product_id', $tote->id)->sole();
    $jacketLine = $order->lines()->where('product_id', $this->product->id)->sole();
    OrderLineSize::query()->where('order_line_id', $toteLine->id)->update(['colour_id' => demoColour('CAM')->id]);
    setFinishedStock($tote, ['Camel' => [4]]);

    $oneSize = array_key_first(sizeIds(['One size' => 0], 'one_size'));
    $fill = fillOf($this, $order, $toteLine)
        ->assertJsonPath('product.sku', 'PRD-TOT-004')
        ->assertJsonPath('one_size', true)
        ->assertJsonPath('startable', true)
        ->assertJsonPath('total', 8);

    $cells = $fill->json('fill');

    expect(array_keys($cells))->toBe($tote->colours()->pluck('colours.id')->all())
        ->and(collect($cells)->every(fn (array $bySize): bool => array_keys($bySize) === [$oneSize]))->toBeTrue()
        ->and($cells[demoColour('CAM')->id][$oneSize])->toBe('8')
        ->and(fillOf($this, $order, $jacketLine)->json('product.sku'))->toBe('PRD-JKT-001');
});

it('answers 404 for another workshop\'s order or a line of another order, and sends a guest to sign in (AC-2)', function () {
    $foreign = CurrentWorkshop::run(Workshop::factory()->create(), fn (): OrderLine => OrderLine::factory()->create());
    $other = OrderLine::factory()->create(['order_id' => Order::factory()->create()->id]);

    actingAs($this->user)->getJson(route('orders.lines.production.show', [$foreign->order_id, $foreign->id]))->assertNotFound();
    actingAs($this->user)->getJson(route('orders.lines.production.show', [$this->order, $other]))->assertNotFound();

    auth()->logout();
    $this->get(route('orders.lines.production.show', [$this->order, $this->line]))->assertRedirect(route('login'));
});
