<?php

declare(strict_types=1);

namespace App\Http\Requests\Orders;

use App\Actions\Production\StartPiece;
use App\Models\Order;
use App\Models\ProductionBatch;
use Illuminate\Auth\Access\Response;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Gate;

/**
 * Start one piece from an order line (INV-42-h, AC-3): `colour_id` and `size_id` are the pair the window chose. They are whole ids only:
 * whether the pair is a current colour and size of the product, a short row of the line, and the stock are
 * {@see StartPiece}'s answers, under its locks. `{order}` and `{line}` are route-model bound with scoped bindings
 * before this (ADR-0013).
 */
final class StartPieceRequest extends FormRequest
{
    /** Seeing the order, and the workshop's production create: any member starts a piece. A policy deny stays a 404. */
    public function authorize(): Response
    {
        $order = $this->route('order');

        if (! $order instanceof Order) {
            return Response::denyAsNotFound();
        }

        $view = Gate::inspect('view', $order);

        return $view->denied() ? $view : Gate::inspect('create', ProductionBatch::class);
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'colour_id' => ['bail', 'required', 'integer'],
            'size_id' => ['bail', 'required', 'integer'],
        ];
    }

    public function colourId(): int
    {
        return $this->integer('colour_id');
    }

    public function sizeId(): int
    {
        return $this->integer('size_id');
    }
}
