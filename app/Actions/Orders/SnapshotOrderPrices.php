<?php

declare(strict_types=1);

namespace App\Actions\Orders;

use App\Domain\Orders\OrderPrices;
use App\Models\Order;

/**
 * Snapshots the prices of an order's saved lines (INV-39-b), inside the order's own transaction and after the lines are synced.
 *
 * The rules are frozen (INV-39, AC-2 and AC-3): an existing line keeps its saved `unit_price` once the order carries
 * `prices_saved_at`; a saved null stays null (No price) even after the product gets a price; a new line takes the product's current
 * selling price; `array_key_exists()` tells a saved null from a line that wasn't on the order. The order's total is the saved unit
 * prices × the current quantities through {@see OrderPrices}, and every save refreshes the marker — also a save that only changes
 * the note or the address. Only order data is written: no stock, sale, unit, note or tracker.
 */
final readonly class SnapshotOrderPrices
{
    public function __construct(private OrderPrices $prices) {}

    /**
     * @param  array<int, string|null>  $savedUnitPrices  the order's `unit_price` by product id, read before the lines were synced
     * @param  bool  $hadSnapshot  whether the order carried `prices_saved_at` before this save
     */
    public function handle(Order $order, array $savedUnitPrices, bool $hadSnapshot): void
    {
        // SyncOrderLines unset the relation: read the lines as they are now, with their products (soft-deleted included).
        $rows = [];

        foreach ($order->lines()->with('product')->get() as $line) {
            $unitPrice = $hadSnapshot && array_key_exists($line->product_id, $savedUnitPrices)
                ? $savedUnitPrices[$line->product_id]
                : $line->product->selling_price;

            if ($line->unit_price !== $unitPrice) {
                $line->unit_price = $unitPrice;
                $line->save();
            }

            $rows[] = ['unit_price' => $unitPrice, 'quantity' => $line->quantity];
        }

        $order->total_price = $this->prices->total($rows);
        $order->prices_saved_at = now();
        $order->save();
    }
}
