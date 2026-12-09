<?php

declare(strict_types=1);

namespace App\Actions\Production;

use App\Enums\ProductionItemKind;
use App\Models\OrderLine;
use App\Models\Product;
use App\Models\ProductionBatch;
use App\Models\ProductionCounter;
use App\Models\User;
use App\Services\Orders\CuttingPreview;
use App\Services\Orders\OrderMessages;
use App\Services\Production\ProductionMessages;
use App\Services\Products\FinishedStock;
use App\Services\Products\FinishedStockLevel;
use App\Services\Products\ProductSizes;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Start one product (INV-42-b, AC-3 and AC-5, ADR-0034): one piece of an order line's product in one of its colours and sizes, taking
 * exactly one unit's materials out of stock and following it on its own from In cutting. One transaction: the production counter, then
 * the product; the line and the shelf are read again under that lock, so the piece is refused when the shelf covers it now or the order
 * changed. The plan is made with the same lock as Start batch's ({@see CuttingPreview::plan()}), and the cut, the take and the piece are
 * {@see StartProduction}'s. The shelf is never written.
 */
final readonly class StartPiece
{
    public function __construct(
        private CuttingPreview $preview,
        private StartProduction $writer,
        private ProductSizes $productSizes,
        private FinishedStock $finishedStock,
    ) {}

    /**
     * @return array{piece: ProductionBatch, variant: string} the piece with its product, colour and size loaded, and "Indigo M" (or
     *                                                        "Camel" for a "One size" product)
     *
     * @throws ValidationException on `variant` (a deleted product, the shelf covers the unit, the order changed) or `units` (short stock)
     */
    public function handle(OrderLine $line, int $colourId, int $sizeId, User $actor): array
    {
        return DB::transaction(function () use ($line, $colourId, $sizeId, $actor): array {
            $counter = ProductionCounter::lock();
            $product = Product::withTrashed()->lockForUpdate()->findOrFail($line->product_id);

            if ($product->trashed()) {
                throw ValidationException::withMessages(['variant' => ProductionMessages::startDeleted($product->name)]);
            }

            $colours = $product->colours()->get();
            // The product is locked: its sizes are read again, never taken from what the request cached before the lock.
            $sizeSet = $this->productSizes->fresh($product);
            $colour = $colours->firstWhere('id', $colourId);
            $size = $sizeSet->sizes->firstWhere('id', $sizeId);

            if ($colour === null || $size === null) {
                throw ValidationException::withMessages(['variant' => ProductionMessages::pieceNothingToMake()]);
            }

            // The line is read again too: a delivery, a cancel or a restock since the window opened changes the answer.
            $row = $line->sizes()->where('colour_id', $colourId)->where('size_id', $sizeId)->first();

            if ($row === null || $row->to_deliver <= self::onShelf($this->finishedStock->of($product), $colourId, $sizeId)) {
                throw ValidationException::withMessages(['variant' => ProductionMessages::pieceNothingToMake()]);
            }

            ['plan' => $plan, 'materials' => $materials] = $this->preview->plan($product, [$colourId => [$sizeId => 1]], lock: true);

            if (! $plan->allowed) {
                throw ValidationException::withMessages(['units' => ProductionMessages::pieceNotEnoughStock($plan)]);
            }

            ['started' => $started] = $this->writer->handle(
                ProductionItemKind::Piece, $product, $plan, $materials,
                [[
                    'colour' => $colour,
                    'size' => $size,
                    'units' => 1,
                    'size_label' => $sizeSet->oneSize ? null : $size->label,
                ]],
                $counter, $actor,
            );

            $piece = ProductionBatch::query()->with(['product', 'colour', 'size'])->findOrFail($started[0]['id']);

            return [
                'piece' => $piece,
                'variant' => OrderMessages::variant($colour->name, $size->label, $sizeSet->oneSize),
            ];
        });
    }

    /** The units of one colour and size on the shelf, from the product's finished stock. */
    private static function onShelf(FinishedStockLevel $stock, int $colourId, int $sizeId): int
    {
        foreach ($stock->colours as $colour) {
            if ($colour['colour']->id !== $colourId) {
                continue;
            }

            foreach ($colour['sizes'] as $row) {
                if ($row['size']->id === $sizeId) {
                    return $row['units'];
                }
            }
        }

        return 0;
    }
}
