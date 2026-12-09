<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Resources\OrderProductionFillResource;
use App\Models\Order;
use App\Models\OrderLine;
use App\Services\Costing\ProductCostingService;
use App\Services\Orders\OrderShortfall;
use App\Services\Restocks\RestockBook;
use Illuminate\Support\Facades\Gate;

/**
 * The Start batch window opened from an order line (INV-42-g, AC-2): the line's product fixed, its sizes, the shelf now, "Can produce now"
 * and the line's shortfall typed in the grid. JSON, read-only (ADR-0009 rule 5); the window is opened from the order card (INV-42-j).
 * `{order}` and `{line}` are route-model bound with scoped bindings: a line of another order is a 404, and so is another workshop's order.
 * The product is always the line's own, never a choice.
 */
final class OrderProductionController extends Controller
{
    public function show(
        Order $order,
        OrderLine $line,
        RestockBook $restocks,
        ProductCostingService $costing,
        OrderShortfall $shortfall,
    ): OrderProductionFillResource {
        Gate::authorize('view', $order);

        $line->loadMissing(['product', 'sizes']);
        $product = $line->product;
        $lineData = $restocks->line($product);
        $fill = $shortfall->fill($line, $lineData['stock']);

        return new OrderProductionFillResource([
            'line' => $lineData,
            'capacity' => $costing->cost($product->load('components.material'))->result->capacity,
            'fill' => $fill['fill'],
            'total' => $fill['total'],
            'startable' => $fill['startable'],
        ]);
    }
}
