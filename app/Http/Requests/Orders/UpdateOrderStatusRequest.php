<?php

declare(strict_types=1);

namespace App\Http\Requests\Orders;

use App\Enums\OrderStatus;
use App\Models\Order;
use Illuminate\Auth\Access\Response;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

/**
 * Change the hand-set order status from the Orders list (INV-32-d, AC-2): `order_status` is one of the thirteen fixed keys, and nothing
 * else. The words are fixed, so the field is required and can never be cleared.
 */
final class UpdateOrderStatusRequest extends FormRequest
{
    /**
     * `{order}` is route-model bound (an unknown, soft-deleted or other workshop's order is a 404 before anything is validated), then the
     * policy decides. Any member of the order's workshop may change it.
     */
    public function authorize(): Response
    {
        $order = $this->route('order');

        // The Gate's own response, so a policy's `denyAsNotFound()` stays a 404 (ADR-0013 decision 5).
        return $order instanceof Order ? Gate::inspect('update', $order) : Response::denyAsNotFound();
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'order_status' => ['required', Rule::enum(OrderStatus::class)],
        ];
    }
}
