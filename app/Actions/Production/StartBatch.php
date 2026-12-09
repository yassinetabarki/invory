<?php

declare(strict_types=1);

namespace App\Actions\Production;

use App\Actions\Products\UpdateFinishedStock;
use App\Enums\ProductionItemKind;
use App\Models\Product;
use App\Models\ProductionCounter;
use App\Models\User;
use App\Services\Orders\CuttingPreview;
use App\Services\Production\ProductionMessages;
use App\Services\Production\ProductionUnits;
use App\Services\Products\ProductSizes;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Start batch (INV-5-c, ADR-0023; per colour and size since INV-16, ADR-0027): takes the product's materials out of stock for the whole
 * grid, as one production cut with a row per colour and size and what each unit of it took, and writes one batch per colour and size
 * with units, In cutting since today. One transaction, all or nothing; {@see StartProduction} writes the cut, the takes and the batches.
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
        private ProductSizes $productSizes,
        private StartProduction $writer,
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
                        $variants[] = [
                            'colour' => $colour,
                            'size' => $size,
                            'units' => $units,
                            'size_label' => $sizeSet->oneSize ? null : $size->label,
                        ];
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

            ['started' => $started, 'unit_labels' => $labels] = $this->writer->handle(
                ProductionItemKind::Batch, $product, $plan, $materials, $variants, $counter, $actor, $unitLabels,
            );

            return [
                'product' => $product->name,
                'units' => $total,
                'batches' => array_map(static fn (array $record): array => [
                    'id' => $record['id'],
                    'number' => $record['label'],
                    'colour' => $record['colour'],
                    'size' => $record['size'],
                    'units' => $record['units'],
                ], $started),
                'unit_labels' => $labels,
            ];
        });
    }
}
