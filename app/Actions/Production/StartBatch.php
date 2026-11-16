<?php

declare(strict_types=1);

namespace App\Actions\Production;

use App\Actions\Materials\AppendStockMovement;
use App\Actions\Materials\MaterialStockWriter;
use App\Actions\Products\UpdateFinishedStock;
use App\Enums\ProductionBatchMoveKind;
use App\Enums\ProductionBatchStatus;
use App\Enums\ProductionUnitStatus;
use App\Enums\StockMovementType;
use App\Models\Product;
use App\Models\ProductionBatch;
use App\Models\ProductionBatchMove;
use App\Models\ProductionCounter;
use App\Models\ProductionCut;
use App\Models\ProductionCutVariant;
use App\Models\ProductionCutVariantMaterial;
use App\Models\ProductionUnit;
use App\Models\User;
use App\Services\Orders\CuttingPreview;
use App\Services\Production\ProductionMessages;
use App\Services\Production\ProductionUnits;
use App\Services\Production\UnitCodeList;
use App\Services\Products\ProductSizes;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use LogicException;

/**
 * Start batch (INV-5-c, ADR-0023; per colour and size since INV-16, ADR-0027): takes the product's materials out of stock for the whole
 * grid, as one production cut with a row per colour and size and what each unit of it took, and writes one batch per colour and size
 * with units, In cutting since today. One transaction, all or nothing.
 *
 * Lock order (ADR-0023 decision 6): the workshop's production counter, the product (the lock Update product, Update stock and Delete
 * product take), then its materials in ascending id, then the cells of its composition (inside {@see CuttingPreview::plan()}). The
 * plan is made on the stock read under those locks, so the window and the refusal can't disagree; every figure written is the plan's.
 *
 * With `$unitLabels` (INV-17-b, AC-1) every unit of every batch it makes also gets a code, 1 to its units (each batch is its own
 * start), in the same transaction; a total over 200 units is refused before anything is taken. Materials and the shelf are as without it.
 */
final readonly class StartBatch
{
    public function __construct(
        private CuttingPreview $preview,
        private AppendStockMovement $appendMovement,
        private MaterialStockWriter $stock,
        private ProductSizes $productSizes,
    ) {}

    /**
     * @param  array<int, array<int, int>>  $grid  units by colour id then size id, 0 for an empty field
     * @param  bool  $unitLabels  also make a code for each unit
     * @return array{product: string, units: int, batches: list<array{id: int, number: string, colour: string, size: string|null, units: int}>, unit_labels: array{count: int, lines: list<array{batch_id: int, codes: string, colour: string, size: string|null}>}|null}
     *
     * @throws ValidationException on `product_id` (deleted), `units` (changed colours or sizes, nothing typed, short stock) or `unit_labels` (over 200 units)
     */
    public function handle(int $productId, array $grid, User $actor, bool $unitLabels = false): array
    {
        return DB::transaction(function () use ($productId, $grid, $actor, $unitLabels): array {
            $counter = ProductionCounter::lock();
            $product = Product::withTrashed()->lockForUpdate()->findOrFail($productId);

            if ($product->trashed()) {
                throw ValidationException::withMessages(['product_id' => ProductionMessages::startDeleted($product->name)]);
            }

            $colours = $product->colours()->get();
            // The product is locked: its sizes are read again, never taken from what the request cached before the lock.
            $sizeSet = $this->productSizes->fresh($product);
            $sizes = $sizeSet->sizes;

            if (! UpdateFinishedStock::matches($grid, $colours->modelKeys(), $sizeSet->ids())) {
                throw ValidationException::withMessages(['units' => ProductionMessages::startChanged($product->name)]);
            }

            // Colours in list order, sizes in size order: the order the batches are numbered in.
            $variants = [];
            $cutGrid = [];

            foreach ($colours as $colour) {
                foreach ($sizes as $size) {
                    $units = $grid[$colour->id][$size->id];

                    if ($units > 0) {
                        $variants[] = ['colour' => $colour, 'size' => $size, 'units' => $units];
                        $cutGrid[$colour->id][$size->id] = $units;
                    }
                }
            }

            $total = array_sum(array_column($variants, 'units'));

            if ($total < 1) {
                throw ValidationException::withMessages(['units' => ProductionMessages::nothingToStart()]);
            }

            if ($unitLabels && $total > ProductionUnits::START_LIMIT) {
                throw ValidationException::withMessages(['unit_labels' => ProductionMessages::unitLabelsLimit(ProductionUnits::START_LIMIT)]);
            }

            ['plan' => $plan, 'materials' => $materials] = $this->preview->plan($product, $cutGrid, lock: true);

            if (! $plan->allowed) {
                throw ValidationException::withMessages(['units' => ProductionMessages::notEnoughStock($plan)]);
            }

            $cut = new ProductionCut(['units' => $total, 'units_returned' => 0]);
            $cut->forceFill(['workshop_id' => $product->workshop_id, 'product_id' => $product->id, 'user_id' => $actor->id])->save();
            $today = today()->toDateString();
            $now = now();

            // What each colour and size took per unit (ADR-0027 decision 7): the only source of Undo batch for a start.
            foreach ($plan->variants as $group) {
                $row = new ProductionCutVariant(['colour_id' => $group->colourId, 'size_id' => $group->sizeId, 'units' => $group->units, 'units_returned' => 0]);
                $row->forceFill(['workshop_id' => $cut->workshop_id, 'production_cut_id' => $cut->id])->save();

                ProductionCutVariantMaterial::query()->insert(array_map(
                    static fn (int $materialId, string $perUnit): array => [
                        'workshop_id' => $cut->workshop_id,
                        'production_cut_variant_id' => $row->id,
                        'material_id' => $materialId,
                        'quantity_per_unit' => $perUnit,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ],
                    array_keys($group->perUnit),
                    array_values($group->perUnit),
                ));
            }

            // One take per stock (INV-21, ADR-0029 section 6): a one-stock material, or one colour of a per-colour material. The plan locked
            // the materials in ascending id; the writer is the only one that changes a quantity.
            $locked = [];

            foreach ($plan->takes as $take) {
                $material = $materials[$take->materialId];
                $after = $take->after ?? throw new LogicException("Material #{$take->materialId} is short in an allowed start.");

                if (! isset($locked[$material->id])) {
                    $this->stock->lock($material);
                    $locked[$material->id] = true;
                }

                $material->updated_by = $actor->id;
                $this->stock->addQuantity($material, $take->colourId, '-'.$take->needed);

                $this->appendMovement->handle($material, StockMovementType::Cutting, $today, $actor, [
                    'quantity' => $take->needed,
                    'quantity_before' => $take->inStock,
                    'quantity_after' => $after,
                    'product_id' => $product->id,
                    'units' => $total,
                    'colour_id' => $take->colourId,
                ]);

                $remembered = $cut->materials()->make([
                    'material_id' => $material->id,
                    'colour_id' => $take->colourId,
                    'unit_id' => $material->unit_id,
                    'quantity_per_unit' => null, // every new cut remembers its amounts per colour and size (ADR-0027 decision 7), also when nothing varies
                    'quantity_taken' => $take->needed,
                ]);
                $remembered->workshop_id = $cut->workshop_id;
                $remembered->save();
            }

            $oneSize = $sizeSet->oneSize;
            $started = [];
            $labels = [];
            $codes = [];

            foreach ($variants as $variant) {
                $batch = new ProductionBatch([
                    'number' => $counter->next(),
                    'product_id' => $product->id,
                    'colour_id' => $variant['colour']->id,
                    'size_id' => $variant['size']->id,
                    'production_cut_id' => $cut->id,
                    'units' => $variant['units'],
                    'status' => ProductionBatchStatus::InProduction,
                    'phase_id' => null,
                    'phase_since' => $today,
                    'started_on' => $today,
                ]);
                $batch->forceFill([
                    'workshop_id' => $product->workshop_id,
                    'user_id' => $actor->id,
                    'last_unit_number' => $unitLabels ? $variant['units'] : 0,
                ])->save();

                $move = new ProductionBatchMove([
                    'production_batch_id' => $batch->id,
                    'kind' => ProductionBatchMoveKind::Start,
                    'units' => $batch->units,
                    'from_label' => null,
                    'to_label' => ProductionMessages::IN_CUTTING,
                ]);
                $move->forceFill(['workshop_id' => $product->workshop_id, 'user_id' => $actor->id])->save();

                $size = $oneSize ? null : $variant['size']->label;
                $started[] = [
                    'id' => $batch->id,
                    'number' => $batch->label,
                    'colour' => $variant['colour']->name,
                    'size' => $size,
                    'units' => $batch->units,
                ];

                if ($unitLabels) {
                    $labels[] = [
                        'batch_id' => $batch->id,
                        'codes' => UnitCodeList::of($batch->number, $batch->units, range(1, $batch->units)),
                        'colour' => $variant['colour']->name,
                        'size' => $size,
                    ];

                    for ($number = 1; $number <= $batch->units; $number++) {
                        $codes[] = [
                            'workshop_id' => $batch->workshop_id,
                            'start_id' => $batch->id,
                            'number' => $number,
                            'production_batch_id' => $batch->id,
                            'code' => ProductionUnit::newCode(),
                            'status' => ProductionUnitStatus::InProduction->value,
                            'created_at' => $now,
                            'updated_at' => $now,
                        ];
                    }
                }
            }

            if ($codes !== []) {
                ProductionUnit::query()->insert($codes);
            }

            return [
                'product' => $product->name,
                'units' => $total,
                'batches' => $started,
                'unit_labels' => $unitLabels ? ['count' => $total, 'lines' => $labels] : null,
            ];
        });
    }
}
