<?php

use App\Actions\Materials\MaterialStockWriter;
use App\Actions\Production\StartPiece;
use App\Enums\MaterialCostMode;
use App\Enums\MaterialStockMode;
use App\Enums\ProductionBatchMoveKind;
use App\Enums\ProductionBatchStatus;
use App\Enums\ProductionItemKind;
use App\Enums\StockMovementType;
use App\Models\Material;
use App\Models\MaterialColour;
use App\Models\OrderLineSize;
use App\Models\ProductComponent;
use App\Models\ProductionBatch;
use App\Models\ProductionCounter;
use App\Models\ProductionCut;
use App\Models\ProductionCutMaterial;
use App\Models\ProductionCutVariant;
use App\Models\ProductionCutVariantMaterial;
use App\Models\StockMovement;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

use function Pest\Laravel\actingAs;

/*
|--------------------------------------------------------------------------
| Start one product takes one unit's materials (INV-42-b, AC-3 and AC-5)
|--------------------------------------------------------------------------
|
| Boutique Lina's Denim Jacket line for Indigo M: 20 to deliver, 5 on the shelf. One piece takes exactly one unit's materials of the demo
| composition — 1.98 m of Denim 12oz Indigo (1.8 m + 10 % waste), 8 buttons, 126 m of thread (120 m + 5 %) and 1 label — as one
| production cut, In cutting since the frozen demo day (2026-10-08), numbered from the piece series (P-0007 when the counter stands at 6).
*/

beforeEach(function () {
    $this->user = prepareDemo($this);
    ['jacket' => $this->jacket] = restockCatalogue();

    $this->order = bookSizedOrder(['M' => 20]);
    $this->line = $this->order->lines()->sole();
    OrderLineSize::query()->where('order_line_id', $this->line->id)->update(['colour_id' => demoColour('IND')->id]);
    setShelf($this->jacket, ['Indigo' => ['M' => 5]]);

    actingAs($this->user);
});

/** The four materials of the Denim Jacket, by SKU → stock now. */
function pieceStock(): array
{
    return Material::query()->whereIn('sku', ['MAT-DEN-012', 'MAT-BTN-017', 'MAT-THR-PES', 'MAT-LBL-WOV'])->orderBy('sku')->pluck('quantity_on_hand', 'sku')->all();
}

/** Every material's stock and every colour row, for a refusal that writes nothing. */
function pieceAllStock(): array
{
    return [
        Material::query()->orderBy('id')->pluck('quantity_on_hand', 'id')->all(),
        MaterialColour::query()->orderBy('id')->pluck('quantity_on_hand', 'id')->all(),
    ];
}

/** The workshop's production counter at a given piece number (with no batch number given yet). */
function pieceCounter(int $workshopId, int $lastPieceNumber): void
{
    ProductionCounter::query()->insert([
        'workshop_id' => $workshopId,
        'last_batch_number' => 0,
        'last_piece_number' => $lastPieceNumber,
        'created_at' => now(),
        'updated_at' => now(),
    ]);
}

it('starts P-0007 for one unit of Indigo M, taking exactly that unit\'s materials and leaving the shelf alone (AC-3, AC-5)', function () {
    pieceCounter($this->user->workshop_id, 6);
    $shelf = shelfByColour($this->jacket);
    $colourId = demoColour('IND')->id;
    $sizeId = sizeId('M', $this->jacket);
    $ids = Material::query()->whereIn('sku', ['MAT-DEN-012', 'MAT-BTN-017', 'MAT-THR-PES', 'MAT-LBL-WOV'])->pluck('id', 'sku')->all();

    $result = app(StartPiece::class)->handle($this->line, $colourId, $sizeId, $this->user);
    $piece = $result['piece'];

    // The piece: P-0007, one unit In cutting, no ticket, its own start, one unit to code when asked later.
    expect($result['variant'])->toBe('Indigo M')
        ->and($piece->label)->toBe('P-0007')
        ->and($piece->kind)->toBe(ProductionItemKind::Piece)
        ->and($piece->isPiece())->toBeTrue()
        ->and($piece->units)->toBe(1)
        ->and($piece->number)->toBe(7)
        ->and($piece->status)->toBe(ProductionBatchStatus::InProduction)
        ->and($piece->phase_id)->toBeNull()
        ->and($piece->phase_since->toDateString())->toBe('2026-10-08')
        ->and($piece->started_on->toDateString())->toBe('2026-10-08')
        ->and($piece->ticket_code)->toBeNull()
        ->and($piece->start_id)->toBe($piece->id)
        ->and($piece->last_unit_number)->toBe(0)
        ->and($piece->user_id)->toBe($this->user->id)
        ->and($piece->relationLoaded('product'))->toBeTrue()
        ->and($piece->relationLoaded('colour'))->toBeTrue()
        ->and($piece->relationLoaded('size'))->toBeTrue()
        ->and($piece->product->name)->toBe('Denim Jacket')
        ->and($piece->colour->name)->toBe('Indigo')
        ->and($piece->size->label)->toBe('M');

    // Its Start move.
    $move = $piece->moves()->sole();
    expect($move->kind)->toBe(ProductionBatchMoveKind::Start)
        ->and($move->units)->toBe(1)
        ->and($move->from_label)->toBeNull()
        ->and($move->to_label)->toBe('In cutting');

    // One cut of one unit, one colour and size row of one unit and the unit's amounts per material.
    $cut = ProductionCut::query()->sole();
    $variant = $cut->variants()->sole();
    expect($cut->units)->toBe(1)
        ->and($cut->units_returned)->toBe(0)
        ->and($cut->product_id)->toBe($this->jacket->id)
        ->and($variant->colour_id)->toBe($colourId)
        ->and($variant->size_id)->toBe($sizeId)
        ->and($variant->units)->toBe(1)
        ->and($variant->units_returned)->toBe(0)
        ->and($variant->materials()->get()->mapWithKeys(fn (ProductionCutVariantMaterial $material): array => [$material->material_id => $material->quantity_per_unit])->all())
        ->toEqual([
            $ids['MAT-DEN-012'] => '1.98000000',
            $ids['MAT-BTN-017'] => '8.00000000',
            $ids['MAT-THR-PES'] => '126.00000000',
            $ids['MAT-LBL-WOV'] => '1.00000000',
        ]);

    // One take per material, rounded once, all remembering their per-unit amounts per colour and size.
    expect($cut->materials()->get()->mapWithKeys(fn (ProductionCutMaterial $material): array => [$material->material_id => [$material->colour_id, $material->quantity_per_unit, $material->quantity_taken]])->all())
        ->toEqual([
            $ids['MAT-DEN-012'] => [null, null, '1.9800'],
            $ids['MAT-BTN-017'] => [null, null, '8.0000'],
            $ids['MAT-THR-PES'] => [null, null, '126.0000'],
            $ids['MAT-LBL-WOV'] => [null, null, '1.0000'],
        ]);

    // Four cutting entries of one unit, none tied to an order.
    $movements = StockMovement::query()->where('type', StockMovementType::Cutting)->orderBy('id')->get();
    expect($movements)->toHaveCount(4)
        ->and($movements->pluck('units')->unique()->all())->toBe([1])
        ->and($movements->pluck('product_id')->unique()->all())->toBe([$this->jacket->id])
        ->and($movements->pluck('order_id')->unique()->all())->toBe([null])
        ->and($movements->mapWithKeys(fn (StockMovement $movement): array => [$movement->material_id => [$movement->quantity, $movement->quantity_before, $movement->quantity_after]])->all())
        ->toEqual([
            $ids['MAT-DEN-012'] => ['1.9800', '250.0000', '248.0200'],
            $ids['MAT-BTN-017'] => ['8.0000', '900.0000', '892.0000'],
            $ids['MAT-THR-PES'] => ['126.0000', '20000.0000', '19874.0000'],
            $ids['MAT-LBL-WOV'] => ['1.0000', '400.0000', '399.0000'],
        ]);

    expect(pieceStock())->toBe([
        'MAT-BTN-017' => '892.0000',
        'MAT-DEN-012' => '248.0200',
        'MAT-LBL-WOV' => '399.0000',
        'MAT-THR-PES' => '19874.0000',
    ])
        ->and(shelfByColour($this->jacket))->toBe($shelf)
        ->and(ProductionCounter::query()->sole()->last_piece_number)->toBe(7)
        ->and(ProductionCounter::query()->sole()->last_batch_number)->toBe(0);
});

it('refuses with its sentence and writes nothing', function (string $case) {
    [$colourId, $sizeId] = match ($case) {
        'the pair is not on the line' => [demoColour('IND')->id, sizeId('L', $this->jacket)],
        'the pair is not on the product' => [demoColour('IND')->id, sizeId('XXL')],
        'the colour is not on the product' => [demoColour('WHT')->id, sizeId('M', $this->jacket)],
        default => [demoColour('IND')->id, sizeId('M', $this->jacket)],
    };

    $field = 'variant';
    $message = 'The shelf covers this unit now, or the order changed. Close and check the order.';

    if ($case === 'the shelf covers it') {
        setShelf($this->jacket, ['Indigo' => ['M' => 20]]);
    } elseif ($case === 'stock is short') {
        demoMaterial('MAT-BTN-017')->update(['quantity_on_hand' => '7']);
        $field = 'units';
        $message = "You can't start it now: Metal shank button 17mm runs short. Restock it first.";
    } elseif ($case === 'a per-colour stock names its colour') {
        $denim = demoMaterial('MAT-DEN-012');

        DB::transaction(function () use ($denim): void {
            $writer = app(MaterialStockWriter::class);
            $writer->switchMode($denim, MaterialStockMode::PerColour, MaterialCostMode::Same);
            $writer->addColour($denim, demoColour('IND')->id, '0.0000', null);
        });

        $field = 'units';
        $message = "You can't start it now: Denim 12oz Indigo in Indigo runs short. Restock it first.";
    } elseif ($case === 'the product was deleted') {
        $this->jacket->delete();
        $message = "Denim Jacket was deleted, so it can't be started.";
    }

    $stock = pieceAllStock();
    $shelf = shelfByColour($this->jacket);
    $batches = [ProductionBatch::query()->count(), ProductionCut::query()->count(), ProductionCutVariant::query()->count(), ProductionCutVariantMaterial::query()->count()];
    $movements = StockMovement::query()->where('type', StockMovementType::Cutting)->count();

    try {
        app(StartPiece::class)->handle($this->line, $colourId, $sizeId, $this->user);
        $this->fail('The piece was started.');
    } catch (ValidationException $refused) {
        expect($refused->errors())->toBe([$field => [$message]]);
    }

    expect([ProductionBatch::query()->count(), ProductionCut::query()->count(), ProductionCutVariant::query()->count(), ProductionCutVariantMaterial::query()->count()])->toBe($batches)
        ->and(StockMovement::query()->where('type', StockMovementType::Cutting)->count())->toBe($movements)
        ->and(pieceAllStock())->toBe($stock)
        ->and(shelfByColour($this->jacket))->toBe($shelf)
        ->and(ProductionCounter::query()->count())->toBe(0);
})->with([
    'the shelf covers it',
    'the pair is not on the line',
    'the pair is not on the product',
    'the colour is not on the product',
    'stock is short',
    'a per-colour stock names its colour',
    'the product was deleted',
]);

it('starts a piece of a product with no composition, taking nothing (AC-3)', function () {
    ProductComponent::query()->where('product_id', $this->jacket->id)->delete();
    $before = pieceStock();
    $shelf = shelfByColour($this->jacket);

    $result = app(StartPiece::class)->handle($this->line, demoColour('IND')->id, sizeId('M', $this->jacket), $this->user);

    $cut = ProductionCut::query()->sole();
    expect($result['piece']->label)->toBe('P-0001')
        ->and($result['variant'])->toBe('Indigo M')
        ->and($cut->units)->toBe(1)
        ->and($cut->materials()->count())->toBe(0)
        ->and($cut->variants()->sole()->materials()->count())->toBe(0)
        ->and(StockMovement::query()->where('type', StockMovementType::Cutting)->count())->toBe(0)
        ->and(pieceStock())->toBe($before)
        ->and(shelfByColour($this->jacket))->toBe($shelf);
});

it('rolls the cut, the takes, the movements and the counter back when the piece number is already taken (AC-3, AC-5)', function () {
    // A piece P-0001 already holds the (workshop, kind, number) key; the counter says 0, so StartPiece numbers the new piece 1 again.
    $existing = ProductionBatch::factory()->piece()->create();
    ProductionCounter::query()->update(['last_piece_number' => 0]);

    $stock = pieceAllStock();
    $shelf = shelfByColour($this->jacket);
    $batches = [ProductionBatch::query()->count(), ProductionCut::query()->count(), ProductionCutVariant::query()->count(), ProductionCutVariantMaterial::query()->count()];
    $movements = StockMovement::query()->where('type', StockMovementType::Cutting)->count();

    expect(fn () => app(StartPiece::class)->handle($this->line, demoColour('IND')->id, sizeId('M', $this->jacket), $this->user))
        ->toThrow(QueryException::class);

    expect([ProductionBatch::query()->count(), ProductionCut::query()->count(), ProductionCutVariant::query()->count(), ProductionCutVariantMaterial::query()->count()])->toBe($batches)
        ->and(ProductionBatch::query()->whereKey($existing->id)->value('number'))->toBe(1)
        ->and(StockMovement::query()->where('type', StockMovementType::Cutting)->count())->toBe($movements)
        ->and(pieceAllStock())->toBe($stock)
        ->and(shelfByColour($this->jacket))->toBe($shelf)
        ->and(ProductionCounter::query()->sole()->last_piece_number)->toBe(0)
        ->and(ProductionCounter::query()->sole()->last_batch_number)->toBe(0);
});
