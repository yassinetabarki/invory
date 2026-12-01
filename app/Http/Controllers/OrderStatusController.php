<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Orders\ChangeOrderStatus;
use App\Enums\OrderStatus;
use App\Http\Requests\Orders\UpdateOrderStatusRequest;
use App\Models\Order;
use Illuminate\Http\JsonResponse;

/**
 * The Orders list's status pill (INV-32-d, AC-2 and AC-6): `PATCH orders/{order}/status` saves one of the thirteen words and answers
 * `{order_status, order_status_label}`. JSON only: an Inertia redirect would reload the list and could remove a row that no longer matches
 * the Order status filter, while the pill updates that row locally. `{order}` is route-model bound; another workshop's or a deleted order
 * is a 404.
 */
final class OrderStatusController extends Controller
{
    public function __invoke(UpdateOrderStatusRequest $request, Order $order, ChangeOrderStatus $change): JsonResponse
    {
        /** @var array{order_status: string} $validated */
        $validated = $request->validated();

        $order = $change->handle($order, OrderStatus::from($validated['order_status']));

        return response()->json([
            'order_status' => $order->order_status->value,
            'order_status_label' => $order->order_status->label(),
        ]);
    }
}
