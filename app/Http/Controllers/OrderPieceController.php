<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Production\StartPiece;
use App\Http\Requests\Orders\PieceOptionsRequest;
use App\Http\Requests\Orders\StartPieceRequest;
use App\Http\Resources\OrderPieceOptionsResource;
use App\Models\Order;
use App\Models\OrderLine;
use App\Models\User;
use App\Services\Orders\CuttingPreview;
use App\Services\Orders\OrderShortfall;
use App\Services\Restocks\RestockBook;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

/**
 * The Start one product window opened from an order line (INV-42-h, AC-3 and AC-5): the line's short colour and size rows, the selected
 * variant's one-unit materials table, and the start of one piece through {@see StartPiece}. The product is the line's own, never a
 * choice. `{order}` and `{line}` are route-model bound with scoped bindings: a line of another order is a 404, and so is another
 * workshop's order. JSON, read-only for the window (ADR-0009 rule 5); the window itself is INV-42-k.
 */
final class OrderPieceController extends Controller
{
    public function show(
        PieceOptionsRequest $request,
        Order $order,
        OrderLine $line,
        RestockBook $restocks,
        OrderShortfall $shortfall,
        CuttingPreview $preview,
    ): OrderPieceOptionsResource {
        $line->loadMissing(['product', 'sizes.colour', 'sizes.size']);
        $lineData = $restocks->line($line->product);
        $fill = $shortfall->fill($line, $lineData['stock']);

        // The line's own rows, in its colour then size order: only the short ones, and nothing at all when the line can't start.
        $options = [];
        $selected = null;

        if ($fill['startable']) {
            foreach ($line->sizes as $row) {
                $short = (int) ($fill['fill'][$row->colour_id][$row->size_id] ?? '');

                if ($short < 1) {
                    continue;
                }

                $option = ['colour' => $row->colour, 'size' => $row->size, 'short' => $short];

                if ($selected === null) {
                    $selected = $option;
                }

                // The pair asked, when it is one of the short rows; a lone or unknown value keeps the first.
                if ($row->colour_id === $request->colourId() && $row->size_id === $request->sizeId()) {
                    $selected = $option;
                }

                $options[] = $option;
            }
        }

        $plan = null;
        $materials = [];
        $colours = [];

        if ($selected !== null) {
            ['plan' => $plan, 'materials' => $materials, 'colours' => $colours] = $preview->plan(
                $line->product,
                [$selected['colour']->id => [$selected['size']->id => 1]],
            );
        }

        return new OrderPieceOptionsResource([
            'options' => $options,
            'selected' => $selected,
            'can_start' => $fill['startable'],
            'one_size' => $lineData['one_size'],
            'plan' => $plan,
            'materials' => $materials,
            'colours' => $colours,
        ]);
    }

    public function store(StartPieceRequest $request, Order $order, OrderLine $line, StartPiece $start): RedirectResponse
    {
        $user = $request->user();
        $result = $start->handle($line, $request->colourId(), $request->sizeId(), $user instanceof User ? $user : abort(401));
        $piece = $result['piece'];

        Inertia::flash('piece_started', [
            'id' => $piece->id,
            'number' => $piece->label,
            'product' => ['id' => $piece->product_id, 'name' => $piece->product->name],
            'variant' => $result['variant'],
            'units' => $piece->units,
        ]);

        return back();
    }
}
