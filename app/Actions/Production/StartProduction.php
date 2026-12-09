<?php

declare(strict_types=1);

namespace App\Actions\Production;

use App\Actions\Materials\AppendStockMovement;
use App\Actions\Materials\MaterialStockWriter;
use App\Domain\Stock\CutPlan;
use App\Enums\ProductionBatchMoveKind;
use App\Enums\ProductionBatchStatus;
use App\Enums\ProductionItemKind;
use App\Enums\ProductionUnitStatus;
use App\Enums\StockMovementType;
use App\Models\Colour;
use App\Models\Material;
use App\Models\Product;
use App\Models\ProductionBatch;
use App\Models\ProductionBatchMove;
use App\Models\ProductionCounter;
use App\Models\ProductionCut;
use App\Models\ProductionCutVariant;
use App\Models\ProductionCutVariantMaterial;
use App\Models\ProductionUnit;
use App\Models\Size;
use App\Models\User;
use App\Services\Orders\CuttingPreview;
use App\Services\Production\ProductionMessages;
use App\Services\Production\UnitCodeList;
use LogicException;

/**
 * The one writer of a start (INV-5, INV-16, INV-42-b, ADR-0023, ADR-0027, ADR-0034): takes the plan's materials out of stock as one
 * production cut with a row per colour and size and what each unit of it took, writes one production record per variant (a batch, or the
 * piece of an order card), its Start move and, when asked, a code for every unit.
 *
 * It is called by {@see StartBatch} and {@see StartPiece} inside their own transaction, after they locked the production counter and the
 * product and made the plan ({@see CuttingPreview::plan()}). It opens no transaction: every write of the start is the
 * caller's, so a refusal or a failing write leaves no cut, no record and no stock change. The plan's takes are the truth: every figure
 * written is theirs, and the caller's `$variants` say which records to number, in order.
 */
final readonly class StartProduction
{
    public function __construct(
        private AppendStockMovement $appendMovement,
        private MaterialStockWriter $stock,
    ) {}

    /**
     * @param  array<int, Material>  $materials  the plan's materials keyed by id, as the plan was made from them
     * @param  list<array{colour: Colour, size: Size, units: int, size_label: string|null}>  $variants  the colour and size of each record to
     *                                                                                                  write, in numbering order; `size_label` is null for a "One size" product
     * @return array{started: list<array{id: int, label: string, colour: string, size: string|null, units: int}>, unit_labels: array{count: int, lines: list<array{batch_id: int, codes: string, colour: string, size: string|null}>}|null}
     */
    public function handle(
        ProductionItemKind $kind,
        Product $product,
        CutPlan $plan,
        array $materials,
        array $variants,
        ProductionCounter $counter,
        User $actor,
        bool $unitLabels = false,
    ): array {
        $cut = new ProductionCut(['units' => $plan->units, 'units_returned' => 0]);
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
                'units' => $plan->units,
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

        $started = [];
        $labels = [];
        $codes = [];

        foreach ($variants as $variant) {
            $batch = new ProductionBatch([
                'number' => $kind === ProductionItemKind::Piece ? $counter->nextPiece() : $counter->next(),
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
                'kind' => $kind,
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

            $started[] = [
                'id' => $batch->id,
                'label' => $batch->label,
                'colour' => $variant['colour']->name,
                'size' => $variant['size_label'],
                'units' => $batch->units,
            ];

            if ($unitLabels) {
                $labels[] = [
                    'batch_id' => $batch->id,
                    'codes' => UnitCodeList::of($batch->number, $batch->units, range(1, $batch->units)),
                    'colour' => $variant['colour']->name,
                    'size' => $variant['size_label'],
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
            'started' => $started,
            'unit_labels' => $unitLabels ? ['count' => $plan->units, 'lines' => $labels] : null,
        ];
    }
}
