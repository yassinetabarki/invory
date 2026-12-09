<?php

declare(strict_types=1);

namespace App\Http\Resources;

use App\Models\ProductionBatch;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * `ProgressBatch` in resources/js/types/domain.ts (INV-5-f, AC-4): one row of a phase's table. Built from `ProgressBook::phase()`.
 * `piece` is true for a piece (INV-42, ADR-0034): its number is P-0007, one unit, no split, start line or unit codes, no joins.
 *
 * @property array{batch: ProductionBatch, one_size: bool, since_days: int, on_shelf: int, split_from: string|null, start_line: string|null, unit_codes: array{coded: int, units: int}|null, joins: array{forward: array{number: string, units: int}|null, back: array{number: string, units: int}|null}} $resource
 */
final class ProgressBatchResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        $batch = $this->resource['batch'];

        return [
            'id' => $batch->id,
            'number' => $batch->label,
            'piece' => $batch->isPiece(),
            'product' => (new RestockProductRefResource($batch->product))->resolve($request),
            'colour' => (new ColourResource($batch->colour))->resolve($request),
            'size' => ['id' => $batch->size->id, 'label' => $batch->size->label],
            'one_size' => $this->resource['one_size'],
            'units' => $batch->units,
            'since' => $batch->phase_since->toDateString(),
            'since_days' => $this->resource['since_days'],
            'on_shelf' => $this->resource['on_shelf'],
            'split_from' => $this->resource['split_from'],
            'start_line' => $this->resource['start_line'],
            'unit_codes' => $this->resource['unit_codes'],
            'joins' => $this->resource['joins'],
        ];
    }
}
