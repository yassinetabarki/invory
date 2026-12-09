<?php

declare(strict_types=1);

namespace App\Http\Resources;

use App\Domain\Costing\ProductionCapacity;
use App\Models\Product;
use App\Models\Size;
use App\Services\Products\FinishedStockLevel;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Attributes\PreserveKeys;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * `OrderBatchFill` in resources/js/types/domain.ts (INV-42-g, AC-2): the Start batch window opened from an order line — the StartBatchLine's
 * data (the line's product fixed, its sizes and shelf, "Can produce now") plus the shortfall typed in the grid, the caption's total and
 * whether it can start. Built from `RestockBook::line()`, the product's costing and `OrderShortfall::fill()`.
 *
 * `fill` is a map keyed by colour id, then size id: `#[PreserveKeys]` keeps those ids as keys in the JSON (the grid's
 * `Record<number, Record<number, string>>`), where a resource would otherwise re-index them into a list.
 *
 * @property array{
 *     line: array{product: Product, sizes: list<Size>, one_size: bool, stock: FinishedStockLevel},
 *     capacity: ProductionCapacity,
 *     fill: array<int, array<int, string>>,
 *     total: int,
 *     startable: bool,
 * } $resource
 */
#[PreserveKeys]
final class OrderProductionFillResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            ...(new StartBatchLineResource(['line' => $this->resource['line'], 'capacity' => $this->resource['capacity']]))->toArray($request),
            'fill' => $this->resource['fill'],
            'total' => $this->resource['total'],
            'startable' => $this->resource['startable'],
        ];
    }
}
