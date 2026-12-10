<?php

declare(strict_types=1);

namespace App\Http\Resources;

use App\Domain\Stock\CutPlan;
use App\Models\Colour;
use App\Models\Material;
use App\Models\Size;
use App\Services\Orders\OrderMessages;
use App\Services\Production\ProductionMessages;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Number;

/**
 * `OrderPieceStart` in resources/js/types/domain.ts (INV-42-h, AC-3): the Start one product window opened from an order line — the line's
 * short colour and size rows, the selected variant's one-unit materials table ("Materials for 1 unit": Taken, In stock, After, Short by)
 * and the piece's own short sentence. Every figure is the plan's; the window is INV-42-k.
 *
 * `rows` is empty and `has_composition` false when no variant is selected: the flag describes this answer's one-unit preview, and a
 * window that reads "Nothing to make" shows no materials table.
 *
 * @property array{
 *     options: list<array{colour: Colour, size: Size, short: int}>,
 *     selected: array{colour: Colour, size: Size, short: int}|null,
 *     can_start: bool,
 *     one_size: bool,
 *     plan: CutPlan|null,
 *     materials: array<int, Material>,
 *     colours: array<int, Colour>,
 * } $resource
 */
final class OrderPieceOptionsResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        $plan = $this->resource['plan'];
        $rows = [];

        if ($plan !== null) {
            foreach ($plan->takes as $take) {
                $rows[] = [
                    'material' => $this->resource['materials'][$take->materialId],
                    'take' => $take,
                    'colours' => $this->resource['colours'],
                ];
            }

            usort($rows, static fn (array $a, array $b): int => [$a['material']->name, $a['material']->id] <=> [$b['material']->name, $b['material']->id]);
        }

        return [
            'options' => array_map(fn (array $option): array => $this->option($option, $request), $this->resource['options']),
            'selected' => $this->resource['selected'] === null ? null : $this->option($this->resource['selected'], $request),
            'can_start' => $this->resource['can_start'],
            'one_size' => $this->resource['one_size'],
            'units' => 1,
            'rows' => array_map(static fn (array $row): array => (new MaterialMoveRowResource($row))->resolve($request), $rows),
            'has_composition' => $plan?->hasComposition() ?? false,
            'short_message' => $plan === null || $plan->allowed ? null : ProductionMessages::pieceNotEnoughStock($plan),
        ];
    }

    /**
     * "Indigo M · 15 short" · "Camel · 8 short" (a "One size" row is its colour alone), the variant and the grouped count.
     *
     * @param  array{colour: Colour, size: Size, short: int}  $option
     * @return array<string, mixed>
     */
    private function option(array $option, Request $request): array
    {
        $colour = $option['colour'];
        $size = $option['size'];

        return [
            'colour' => (new ColourResource($colour))->resolve($request),
            'size' => ['id' => $size->id, 'label' => $size->label],
            'short' => $option['short'],
            'label' => OrderMessages::variant($colour->name, $size->label, $this->resource['one_size'])
                .' · '.Number::format($option['short'], locale: 'en').' short',
        ];
    }
}
