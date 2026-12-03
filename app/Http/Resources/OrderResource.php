<?php

declare(strict_types=1);

namespace App\Http\Resources;

use App\Models\Order;
use App\Services\Orders\OrderBook;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * `Order` in resources/js/types/domain.ts. The order must carry its `lines` (in the order entered, each with its product) and the
 * `lines_sum_quantity` aggregate: see {@see OrderBook}. The units are a whole number: PostgreSQL returns the SQL
 * sum as a string, so it is cast here. The stage totals and the status are worked out from the loaded lines (no extra query).
 * `order_status` and `order_status_label` are the hand-set label (INV-32), not the automatic delivery state of `status`.
 * INV-39: the delivery fields, the saved total and `unpriced_lines` (the loaded lines with no saved price) come straight from the order;
 * `prices_saved_at` is server-only and never sent.
 * INV-4/INV-38: `client_details` is sent when the order carries its `clientRecord`: the order page and the Orders/client lists; Edit
 * order leaves it null and reads `client_id` and the name the order keeps.
 *
 * @mixin Order
 */
final class OrderResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        $progress = $this->progress();

        return [
            'id' => $this->id,
            'client' => $this->client,
            'ordered_on' => $this->ordered_on->toDateString(),
            'note' => $this->note,
            // INV-39: the order's own delivery fields and the saved total (scale 4; null = No price).
            'delivery_city' => $this->delivery_city,
            'delivery_address' => $this->delivery_address,
            'total_price' => $this->total_price,
            'lines' => OrderLineResource::collection($this->lines),
            // INV-39: the loaded lines with no saved price (the order page's partial note); counted, never queried.
            'unpriced_lines' => $this->lines->whereNull('unit_price')->count(),
            'units' => (int) $this->lines_sum_quantity,
            // INV-14: the three counts add up to `units`; worked out from the loaded lines, never by the screen.
            'to_deliver' => $this->unitsToDeliver(),
            'delivered' => $this->unitsDelivered(),
            'cancelled' => $this->unitsCancelled(),
            'status' => $progress->value,
            'status_label' => $progress->label(),
            // INV-32: the hand-set label only. Its words come from App\Enums\OrderStatus; `status` above stays the automatic delivery state.
            'order_status' => $this->order_status->value,
            'order_status_label' => $this->order_status->label(),
            // INV-4: her id (Edit order's picker, the lists), and who she is when the relation is loaded: the order page and, since
            // INV-38, the Orders/client lists; null on Edit order, which reads `client_id` and the kept name.
            'client_id' => $this->client_id,
            'client_details' => $this->relationLoaded('clientRecord') && $this->clientRecord !== null
                ? (new ClientRefResource($this->clientRecord))->resolve($request)
                : null,
        ];
    }
}
