<?php

declare(strict_types=1);

namespace App\Actions\Production;

use App\Actions\Restocks\RecordRestock;
use App\Enums\ProductionBatchMoveKind;
use App\Enums\ProductionBatchStatus;
use App\Models\ProductionBatch;
use App\Models\ProductionBatchMove;
use App\Models\ProductionCounter;
use App\Models\ProductionUnit;
use App\Models\ProductRestock;
use App\Models\User;
use App\Services\Production\BatchNames;
use App\Services\Production\ProductionMessages;
use App\Services\Production\ProductionPath;
use App\Services\Production\ProductionUnits;
use App\Services\Products\ProductSizes;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Put in stock (INV-5-e, AC-6, ADR-0023 decision 4): adds units of a batch at the end of its path to the finished stock, through
 * {@see RecordRestock} (today, Reference = the batch number, Note "From production"), so the shelf, Restocks, Undo restock and the
 * 1,000,000 limit have one writer. The restock names the `Stock` move it writes (INV-40-a). All its units: the batch leaves Progress.
 * Part of them: it keeps the rest, its number and its phase. Lock order: the production lock, the batch, then the product (inside
 * RecordRestock). Materials never change. A piece (INV-42, ADR-0034) puts its one unit in the same way: Reference is its P number and its
 * toast names it alone ("P-0007 put in stock.").
 */
final readonly class PutBatchInStock
{
    public function __construct(
        private RecordRestock $recordRestock,
        private ProductSizes $productSizes,
        private BatchNames $names,
        private ProductionUnits $units,
    ) {}

    /**
     * @param  bool  $scanned  made from the Scan page (INV-15): written on the move, for "Your scans today"
     * @param  ProductionUnit|null  $unit  the one coded unit a scan puts in stock (INV-17-i, always with 1 unit): it, not the lowest, goes,
     *                                     and the history entry names it
     * @return array{message: string, restock: ProductRestock}
     *
     * @throws ValidationException on `moved` (stale page) or `units` (more than the batch holds, a deleted product, over 1,000,000)
     */
    public function handle(ProductionBatch $batch, string|int $from, int $units, User $actor, bool $scanned = false, ?ProductionUnit $unit = null): array
    {
        return DB::transaction(function () use ($batch, $from, $units, $actor, $scanned, $unit): array {
            ProductionCounter::lock();
            $locked = ProductionBatch::query()->lockForUpdate()->findOrFail($batch->id);
            $path = ProductionPath::current();

            if (! $locked->isInProduction() || ProductionPath::refOf($locked->phase_id) !== $from || ! $path->isLast($from)) {
                throw ValidationException::withMessages(['moved' => ProductionMessages::movedOn()]);
            }

            if ($units > $locked->units) {
                throw ValidationException::withMessages(['units' => ProductionMessages::stockLimit($locked->units)]);
            }

            $product = $locked->product;

            if ($product->trashed()) {
                throw ValidationException::withMessages(['units' => $locked->isPiece()
                    ? ProductionMessages::pieceStockDeleted($product->name)
                    : ProductionMessages::stockDeleted($product->name)]);
            }

            // The product's whole grid, 0 everywhere but the batch's colour and size: what RecordRestock expects.
            $grid = [];
            // RecordRestock takes the product's lock inside this transaction; the sizes are read again here for the grid it checks.
            $sizes = $this->productSizes->fresh($product)->sizes;

            foreach ($product->colours()->pluck('colours.id') as $colourId) {
                foreach ($sizes as $size) {
                    $grid[$colourId][$size->id] = $colourId === $locked->colour_id && $size->id === $locked->size_id ? $units : 0;
                }
            }

            try {
                $restock = $this->recordRestock->handle([
                    'restocked_on' => today()->toDateString(),
                    'reference' => $locked->label,
                    'note' => ProductionMessages::FROM_PRODUCTION,
                    'products' => [['product_id' => $product->id, 'units' => $grid]],
                ], $actor);
            } catch (ValidationException $refused) {
                $overLimit = collect($refused->errors())->keys()->contains(static fn (string $key): bool => str_starts_with($key, 'products.0.units.'));

                throw ValidationException::withMessages(['units' => $overLimit
                    ? ProductionMessages::shelfLimit($this->names->variant($locked))
                    : ProductionMessages::movedOn()]);
            }

            if ($units === $locked->units) {
                $locked->forceFill([
                    'status' => ProductionBatchStatus::InStock,
                    'phase_id' => null,
                    'finished_at' => now(),
                    'product_restock_id' => $restock->id,
                ])->save();
            } else {
                $locked->forceFill(['units' => $locked->units - $units, 'product_restock_id' => $restock->id])->save();
            }

            // The lowest coded units go in stock with the restock (INV-17, AC-5); they stay on the batch they left.
            $this->units->putInStock($locked, $units, $restock, $unit);

            $entry = new ProductionBatchMove([
                'production_batch_id' => $locked->id,
                'kind' => ProductionBatchMoveKind::Stock,
                'units' => $units,
                'from_label' => $path->name($from),
                'to_label' => ProductionMessages::PUT_IN_STOCK,
                'scanned' => $scanned,
            ]);
            $entry->forceFill(['workshop_id' => $locked->workshop_id, 'user_id' => $actor->id, 'production_unit_id' => $unit?->id])->save();

            // INV-40-a: the restock names the Stock move that made it (the board's daily counter counts production only); a manual
            // restock keeps the column null. Same transaction, after the move is saved.
            $restock->forceFill(['production_batch_move_id' => $entry->id])->save();

            return ['message' => $locked->isPiece()
                ? ProductionMessages::piecePutInStock($locked->label)
                : ProductionMessages::putInStock($units, $this->names->what($locked)), 'restock' => $restock];
        });
    }
}
