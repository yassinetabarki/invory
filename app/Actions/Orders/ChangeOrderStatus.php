<?php

declare(strict_types=1);

namespace App\Actions\Orders;

use App\Enums\OrderStatus;
use App\Models\Order;

final readonly class ChangeOrderStatus
{
    /**
     * Changes the hand-set order status (INV-32-d, AC-2 and AC-6): one row, one word. It never moves stock, marks units delivered,
     * cancels, writes a line, unit or note, keeps a history, or changes the automatic delivery state of `progress()`; two successive
     * changes are last-write-wins.
     */
    public function handle(Order $order, OrderStatus $status): Order
    {
        $order->order_status = $status;
        $order->save();

        return $order;
    }
}
