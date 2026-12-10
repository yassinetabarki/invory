<?php

use App\Actions\Materials\MaterialStockWriter;
use App\Enums\MaterialCostMode;
use App\Enums\MaterialStockMode;
use App\Enums\ProductionItemKind;
use App\Enums\StockMovementType;
use App\Models\Order;
use App\Models\OrderLine;
use App\Models\OrderLineSize;
use App\Models\ProductComponent;
use App\Models\ProductionBatch;
use App\Models\ProductionCounter;
use App\Models\ProductionCut;
use App\Models\StockMovement;
use App\Models\Workshop;
use App\Services\Workshops\CurrentWorkshop;
use Illuminate\Support\Facades\DB;
use Illuminate\Testing\TestResponse;
use Inertia\Support\SessionKey;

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

/*
|--------------------------------------------------------------------------
| The Start one product window and its start (INV-42-h, AC-3, AC-5)
|--------------------------------------------------------------------------
|
| `GET orders/{order}/lines/{line}/production/piece` lists every short row of the line in its colour then size order, the first
| selected (or the pair asked), with the selected variant's one-unit materials. `POST …/production/pieces` starts one piece through
| StartPiece. Boutique Lina's card: Indigo S 10 · M 20 · L 15 · XL 5, the shelf S 2 · M 5 · L 3 · XL 1.
*/

/** The One product window of one line, as the window reads it. */
function pieceOptionsOf(object $test, Order $order, OrderLine $line, array $query = []): TestResponse
{
    return actingAs($test->user)->getJson(route('orders.lines.production.piece.show', [$order, $line, ...$query]))->assertOk();
}

/** Start one piece from the order page (the window posts from it), for the pair given. */
function startPieceOf(object $test, Order $order, OrderLine $line, array $body): TestResponse
{
    return actingAs($test->user)->from(route('orders.show', $order))->post(route('orders.lines.production.pieces.store', [$order, $line]), $body);
}

/** The workshop's production counter at a given piece number (with no batch number given yet). */
function orderPieceCounter(int $workshopId, int $lastPieceNumber): void
{
    ProductionCounter::query()->insert([
        'workshop_id' => $workshopId, 'last_batch_number' => 0, 'last_piece_number' => $lastPieceNumber,
        'created_at' => now(), 'updated_at' => now(),
    ]);
}

it('lists every short row in colour and size order, the first selected, with the 1-unit materials (AC-3, AC-5)', function () {
    $response = pieceOptionsOf($this, $this->order, $this->line)
        ->assertJsonPath('can_start', true)
        ->assertJsonPath('one_size', false)
        ->assertJsonPath('units', 1)
        ->assertJsonPath('has_composition', true)
        ->assertJsonPath('short_message', null)
        ->assertJsonPath('selected.label', 'Indigo S · 8 short')
        ->assertJsonPath('selected.short', 8)
        ->assertJsonPath('selected.colour.name', 'Indigo')
        ->assertJsonPath('selected.size.label', 'S');

    expect(collect($response->json('options'))->map(fn (array $option): array => [$option['label'], $option['short']])->all())->toBe([
        ['Indigo S · 8 short', 8],
        ['Indigo M · 15 short', 15],
        ['Indigo L · 12 short', 12],
        ['Indigo XL · 4 short', 4],
    ]);

    // "Materials for 1 unit": the composition's amounts, by material name.
    expect(collect($response->json('rows'))->map(fn (array $row): array => [$row['material']['name'], $row['quantity'], $row['in_stock'], $row['after'], $row['short_by']])->all())->toBe([
        ['Denim 12oz Indigo', '1.9800', '250.0000', '248.0200', null],
        ['Metal shank button 17mm', '8.0000', '900.0000', '892.0000', null],
        ['Polyester thread', '126.0000', '20000.0000', '19874.0000', null],
        ['Woven brand label', '1.0000', '400.0000', '399.0000', null],
    ]);
});

it('lists only the short rows when S and XL are covered, and selects the pair asked (AC-3)', function () {
    // The card's One product state: S 10 and XL 5 on the shelf cover those rows; M is short 15 and L short 12.
    setFinishedStock($this->product, ['Indigo' => [0, 10, 5, 3, 5, 0, 0]]);
    $sizes = fillIds();

    $response = pieceOptionsOf($this, $this->order, $this->line);

    expect(collect($response->json('options'))->pluck('label')->all())->toBe(['Indigo M · 15 short', 'Indigo L · 12 short'])
        ->and($response->json('selected.label'))->toBe('Indigo M · 15 short');

    $asked = pieceOptionsOf($this, $this->order, $this->line, ['colour' => demoColour('IND')->id, 'size' => $sizes['L']]);

    expect($asked->json('selected.label'))->toBe('Indigo L · 12 short')
        ->and($asked->json('selected.size.label'))->toBe('L')
        ->and(collect($asked->json('rows'))->pluck('quantity')->all())->toBe(['1.9800', '8.0000', '126.0000', '1.0000']);

    // The pair of a covered row is not a short row: the first stays selected.
    expect(pieceOptionsOf($this, $this->order, $this->line, ['colour' => demoColour('IND')->id, 'size' => $sizes['S']])->json('selected.label'))
        ->toBe('Indigo M · 15 short');
});

it('answers can_start false with no options when nothing can be made (AC-3)', function (string $case) {
    $order = $this->order;
    $line = $this->line;

    if ($case === 'nothing short') {
        setFinishedStock($this->product, ['Indigo' => [0, 10, 20, 15, 5, 0, 0]]);
    } elseif ($case === 'before sizes') {
        $order = bookOrder([], [[$this->product, 50]]);
        $line = $order->lines()->sole();
    } else {
        $this->product->delete();
    }

    pieceOptionsOf($this, $order, $line)
        ->assertJsonPath('can_start', false)
        ->assertJsonPath('options', [])
        ->assertJsonPath('selected', null)
        ->assertJsonPath('rows', [])
        ->assertJsonPath('has_composition', false)
        ->assertJsonPath('short_message', null);
})->with(['nothing short', 'before sizes', 'a deleted product']);

it('returns no material rows for a product with no composition (AC-3)', function () {
    ProductComponent::query()->where('product_id', $this->product->id)->delete();

    pieceOptionsOf($this, $this->order, $this->line)
        ->assertJsonPath('can_start', true)
        ->assertJsonPath('selected.label', 'Indigo S · 8 short')
        ->assertJsonPath('rows', [])
        ->assertJsonPath('has_composition', false)
        ->assertJsonPath('short_message', null);
});

it('names the colour of a per-colour stock in the piece\'s short sentence, and shows Short by (AC-3)', function () {
    $denim = demoMaterial('MAT-DEN-012');

    DB::transaction(function () use ($denim): void {
        $writer = app(MaterialStockWriter::class);
        $writer->switchMode($denim, MaterialStockMode::PerColour, MaterialCostMode::Same);
        $writer->addColour($denim, demoColour('IND')->id, '0.0000', null);
    });

    $response = pieceOptionsOf($this, $this->order, $this->line)
        ->assertJsonPath('short_message', "You can't start it now: Denim 12oz Indigo in Indigo runs short. Restock it first.");

    expect(collect($response->json('rows'))->firstWhere('material.name', 'Denim 12oz Indigo'))
        ->toMatchArray(['in_stock' => '0.0000', 'after' => null, 'short_by' => '1.9800'])
        ->and(collect($response->json('rows'))->whereNotNull('short_by'))->toHaveCount(1);
});

it('names a One size short row by its colour alone (AC-3)', function () {
    $tote = demoProduct('PRD-TOT-004');
    $order = bookOrder([], [[$this->product, 50], [$tote, 12]]);
    $toteLine = $order->lines()->where('product_id', $tote->id)->sole();
    OrderLineSize::query()->where('order_line_id', $toteLine->id)->update(['colour_id' => demoColour('CAM')->id]);
    setFinishedStock($tote, ['Camel' => [4]]);

    $response = pieceOptionsOf($this, $order, $toteLine)
        ->assertJsonPath('one_size', true)
        ->assertJsonPath('can_start', true)
        ->assertJsonPath('selected.label', 'Camel · 8 short')
        ->assertJsonPath('selected.size.label', 'One size');

    expect($response->json('options'))->toHaveCount(1)
        ->and($response->json('options.0.label'))->toBe('Camel · 8 short');
});

it('sends the OrderPieceStart shape with the option and material row keys (AC-3)', function () {
    $response = pieceOptionsOf($this, $this->order, $this->line);

    expect(array_keys($response->json()))->toBe(['options', 'selected', 'can_start', 'one_size', 'units', 'rows', 'has_composition', 'short_message'])
        ->and(array_keys($response->json('options.0')))->toBe(['colour', 'size', 'short', 'label'])
        ->and(array_keys($response->json('selected')))->toBe(['colour', 'size', 'short', 'label'])
        ->and(array_keys($response->json('rows.0')))->toBe(['material', 'colour', 'missing', 'quantity', 'in_stock', 'after', 'short_by', 'not_returned']);
});

it('answers 404 for another workshop\'s order, another order\'s line or a gone line, and sends a guest to sign in (AC-3)', function () {
    $foreign = CurrentWorkshop::run(Workshop::factory()->create(), fn (): OrderLine => OrderLine::factory()->create());
    $other = OrderLine::factory()->create(['order_id' => Order::factory()->create()->id]);

    actingAs($this->user)->getJson(route('orders.lines.production.piece.show', [$foreign->order_id, $foreign->id]))->assertNotFound();
    actingAs($this->user)->getJson(route('orders.lines.production.piece.show', [$this->order, $other]))->assertNotFound();
    actingAs($this->user)->getJson(route('orders.lines.production.piece.show', [$this->order, NO_SUCH_ID]))->assertNotFound();

    auth()->logout();
    $this->get(route('orders.lines.production.piece.show', [$this->order, $this->line]))->assertRedirect(route('login'));
});

it('starts P-0007 for the pair asked and flashes piece_started (AC-3, AC-5)', function () {
    orderPieceCounter($this->user->workshop_id, 6);

    startPieceOf($this, $this->order, $this->line, ['colour_id' => demoColour('IND')->id, 'size_id' => fillIds()['M']])
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('orders.show', $this->order))
        ->assertInertiaFlash('piece_started', [
            'id' => ProductionBatch::query()->sole()->id,
            'number' => 'P-0007',
            'product' => ['id' => $this->product->id, 'name' => 'Denim Jacket'],
            'variant' => 'Indigo M',
            'units' => 1,
        ]);

    $piece = ProductionBatch::query()->sole();

    expect($piece->kind)->toBe(ProductionItemKind::Piece)
        ->and($piece->label)->toBe('P-0007')
        ->and($piece->units)->toBe(1)
        ->and($piece->start_id)->toBe($piece->id);
});

it('sends the PieceStarted shape in the flash (AC-3)', function () {
    orderPieceCounter($this->user->workshop_id, 6);

    $response = startPieceOf($this, $this->order, $this->line, ['colour_id' => demoColour('IND')->id, 'size_id' => fillIds()['M']])
        ->assertSessionHasNoErrors();

    /** @var array<string, mixed> $flash */
    $flash = session(SessionKey::FLASH_DATA)['piece_started'];

    expect(array_keys($flash))->toBe(['id', 'number', 'product', 'variant', 'units'])
        ->and(array_keys($flash['product']))->toBe(['id', 'name']);
});

it('refuses a start the line or stock no longer allows, and writes nothing (AC-3)', function (string $case, string $field, string $message) {
    $colour = demoColour('IND')->id;
    $size = fillIds()['M'];

    if ($case === 'covered by a restock') {
        // The window opened on 15 short; 15 more on the shelf cover the line's 20 since.
        actingAs($this->user)->post(route('restocks.store'), restockBody([
            restockLine($this->product, ['Indigo' => ['M' => 15]]),
        ]))->assertSessionHasNoErrors();
    } elseif ($case === 'cancelled') {
        actingAs($this->user)->post(route('orders.lines.cancellations.store', [$this->order, $this->line]), ['cells' => [$colour => [$size => '20']]])
            ->assertSessionHasNoErrors();
    } elseif ($case === 'short stock') {
        demoMaterial('MAT-BTN-017')->update(['quantity_on_hand' => '7']);
    } else {
        $this->product->delete();
    }

    $batches = [ProductionBatch::query()->count(), ProductionCut::query()->count(), StockMovement::query()->where('type', StockMovementType::Cutting)->count()];

    startPieceOf($this, $this->order, $this->line, ['colour_id' => $colour, 'size_id' => $size])
        ->assertSessionHasErrors([$field => $message]);

    expect([ProductionBatch::query()->count(), ProductionCut::query()->count(), StockMovement::query()->where('type', StockMovementType::Cutting)->count()])->toBe($batches)
        ->and(ProductionCounter::query()->count())->toBe(0);
})->with([
    'covered by a restock' => ['covered by a restock', 'variant', 'The shelf covers this unit now, or the order changed. Close and check the order.'],
    'cancelled' => ['cancelled', 'variant', 'The shelf covers this unit now, or the order changed. Close and check the order.'],
    'short stock' => ['short stock', 'units', "You can't start it now: Metal shank button 17mm runs short. Restock it first."],
    'a deleted product' => ['a deleted product', 'variant', "Denim Jacket was deleted, so it can't be started."],
]);

it('refuses a start without a whole colour and size id (AC-3)', function (string $case, string $field) {
    $body = match ($case) {
        'no colour' => ['size_id' => fillIds()['M']],
        'no size' => ['colour_id' => demoColour('IND')->id],
        'a colour that is not a number' => ['colour_id' => 'red', 'size_id' => fillIds()['M']],
        'a decimal size' => ['colour_id' => demoColour('IND')->id, 'size_id' => '2.5'],
    };

    startPieceOf($this, $this->order, $this->line, $body)->assertSessionHasErrors($field);

    expect(ProductionBatch::query()->count())->toBe(0);
})->with([
    'no colour' => ['no colour', 'colour_id'],
    'no size' => ['no size', 'size_id'],
    'a colour that is not a number' => ['a colour that is not a number', 'colour_id'],
    'a decimal size' => ['a decimal size', 'size_id'],
]);

it('answers 404 for a piece start on another workshop\'s order, another order\'s line or a gone line, and sends a guest to sign in (AC-3)', function () {
    $body = ['colour_id' => demoColour('IND')->id, 'size_id' => fillIds()['M']];
    $foreign = CurrentWorkshop::run(Workshop::factory()->create(), fn (): OrderLine => OrderLine::factory()->create());
    $other = OrderLine::factory()->create(['order_id' => Order::factory()->create()->id]);

    actingAs($this->user)->post(route('orders.lines.production.pieces.store', [$foreign->order_id, $foreign->id]), $body)->assertNotFound();
    actingAs($this->user)->post(route('orders.lines.production.pieces.store', [$this->order, $other]), $body)->assertNotFound();
    actingAs($this->user)->post(route('orders.lines.production.pieces.store', [$this->order, NO_SUCH_ID]), $body)->assertNotFound();

    expect(ProductionBatch::query()->count())->toBe(0);

    auth()->logout();
    $this->post(route('orders.lines.production.pieces.store', [$this->order, $this->line]), $body)->assertRedirect(route('login'));
});
