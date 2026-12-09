<?php

declare(strict_types=1);

namespace App\Services\Production;

use App\Models\ProductionBatch;

/**
 * The batch units moved into a step join (INV-31, ADR-0030 section 2): the in-production batch of the same start in that step, the
 * lowest number first, never the batch moved itself. In the current workshop only (the workshop scope). It never answers for Put in
 * stock: that is not a move, and callers don't ask.
 */
final readonly class JoinTarget
{
    /**
     * @param  string|int  $to  the step moved to: 'cutting' or a phase id
     * @param  bool  $lock  take the target's row lock (callers already hold the production lock and the batch's)
     */
    public static function for(ProductionBatch $batch, string|int $to, bool $lock = false): ?ProductionBatch
    {
        $phaseId = ProductionPath::phaseIdOf($to);

        $query = ProductionBatch::query()
            ->inProduction()
            ->where('start_id', $batch->start_id)
            ->whereKeyNot($batch->id)
            ->when(
                $phaseId === null,
                static fn ($query) => $query->whereNull('phase_id'),
                static fn ($query) => $query->where('phase_id', $phaseId),
            )
            ->orderBy('number');

        if ($lock) {
            $query->lockForUpdate();
        }

        return $query->first();
    }

    /**
     * The join target of every step for many starts at once (one query), for the page's batches: the in-production batch of each start
     * in each step it has one, the lowest number first. Same predicate as {@see self::for()}, except that the batch moved is not left
     * out: callers read only steps other than the batch's own, where it cannot be. `kind` is read so a piece's label stays P-0007
     * (INV-42, ADR-0034).
     *
     * @param  list<int>  $startIds
     * @return array<int, array<string|int, array{number: string, units: int}>> start id → step ref → the batch's label and units
     */
    public static function inSteps(array $startIds): array
    {
        $steps = [];

        if ($startIds === []) {
            return $steps;
        }

        $batches = ProductionBatch::query()
            ->inProduction()
            ->whereIn('start_id', $startIds)
            ->orderBy('number')
            ->get(['id', 'kind', 'start_id', 'phase_id', 'number', 'units']);

        foreach ($batches as $batch) {
            $steps[(int) $batch->start_id][ProductionPath::refOf($batch->phase_id)] ??= ['number' => $batch->label, 'units' => $batch->units];
        }

        return $steps;
    }
}
