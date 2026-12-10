<?php

declare(strict_types=1);

namespace App\Http\Requests\Orders;

use App\Models\Order;
use Illuminate\Auth\Access\Response;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Gate;

/**
 * The Start one product window opened from an order line (INV-42-h, AC-3): `colour` and `size` ask for one of the line's short colour and
 * size rows. Both are optional; the controller falls back to the first short row when they are not a pair of the line. `{order}` and
 * `{line}` are route-model bound with scoped bindings before this: another workshop's order or a line of another order is a 404
 * (ADR-0013).
 */
final class PieceOptionsRequest extends FormRequest
{
    /** The Gate's own response, so a policy's `denyAsNotFound()` stays a 404 (ADR-0013 decision 5). */
    public function authorize(): Response
    {
        $order = $this->route('order');

        return $order instanceof Order ? Gate::inspect('view', $order) : Response::denyAsNotFound();
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'colour' => ['nullable', 'integer'],
            'size' => ['nullable', 'integer'],
        ];
    }

    /** The asked colour, or null when it isn't given: a lone value never selects a row. */
    public function colourId(): ?int
    {
        return $this->filled('colour') ? $this->integer('colour') : null;
    }

    /** The asked size, or null when it isn't given. */
    public function sizeId(): ?int
    {
        return $this->filled('size') ? $this->integer('size') : null;
    }
}
