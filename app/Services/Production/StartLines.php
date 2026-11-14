<?php

declare(strict_types=1);

namespace App\Services\Production;

use App\Enums\ProductionBatchMoveKind;
use App\Models\ProductionBatch;
use App\Models\ProductionBatchMove;
use Illuminate\Support\Number;

/**
 * The start line of a batch on Progress (INV-31, ADR-0030 section 3): where the units of its start are, written by the server.
 * "Sewing 6 · Finishing 2 · In stock 1 of 9 started": the steps that hold units of the start in path order (In cutting first), then
 * "In stock" last, then how many were started. No line while every unit in production is in one step and none is in stock.
 *
 * In stock is the sum of the Stock entries of every batch of the start, so an Undo restock (which leaves the entries) doesn't lower
 * it. Started is the start's own Start entry. Undone and joined batches hold no step; undone units stay in "of N started". Read for
 * many starts at once, in a fixed number of queries. Whole units, written like the toasts write them (`Number::format`, locale en).
 */
final readonly class StartLines
{
    /**
     * @param  list<int>  $startIds  the starts of one page
     * @return array<int, string|null> start id → its line, or null when it has none
     */
    public static function for(array $startIds, ProductionPath $path): array
    {
        $startIds = array_values(array_unique($startIds));

        if ($startIds === []) {
            return [];
        }

        $placed = self::placed($startIds);
        [$started, $inStock] = self::history($startIds);
        $lines = [];

        foreach ($startIds as $id) {
            $steps = [];
            $units = 0;

            foreach ($path->steps as $step) {
                $here = $placed[$id][$step['ref']] ?? 0;

                if ($here > 0) {
                    $steps[] = $step['name'].' '.self::count($here);
                    $units += $here;
                }
            }

            $stock = $inStock[$id] ?? 0;

            if (count($steps) <= 1 && $stock === 0) {
                $lines[$id] = null;

                continue;
            }

            if ($stock > 0) {
                $steps[] = __('In stock').' '.self::count($stock);
            }

            // A start with no Start entry (data that never had one) is counted by what is placed and in stock.
            $lines[$id] = implode(' · ', $steps).' '.__('of :units started', ['units' => self::count($started[$id] ?? $units + $stock)]);
        }

        return $lines;
    }

    /**
     * @param  list<int>  $startIds
     * @return array<int, array<string|int, int>> start id → step ref → units in production
     */
    private static function placed(array $startIds): array
    {
        $placed = [];

        $groups = ProductionBatch::query()
            ->inProduction()
            ->whereIn('start_id', $startIds)
            ->groupBy('start_id', 'phase_id')
            ->toBase()
            ->selectRaw('start_id, phase_id, SUM(units) as units')
            ->get();

        foreach ($groups as $group) {
            $placed[(int) $group->start_id][ProductionPath::refOf($group->phase_id === null ? null : (int) $group->phase_id)] = (int) $group->units;
        }

        return $placed;
    }

    /**
     * @param  list<int>  $startIds
     * @return array{0: array<int, int>, 1: array<int, int>} the units started and the units put in stock, per start id
     */
    private static function history(array $startIds): array
    {
        $started = [];
        $inStock = [];

        $groups = ProductionBatchMove::query()
            ->join('production_batches', 'production_batches.id', '=', 'production_batch_moves.production_batch_id')
            ->whereIn('production_batches.start_id', $startIds)
            ->whereIn('production_batch_moves.kind', [ProductionBatchMoveKind::Start->value, ProductionBatchMoveKind::Stock->value])
            ->groupBy('production_batches.start_id', 'production_batch_moves.kind')
            ->toBase()
            ->selectRaw('production_batches.start_id as start_id, production_batch_moves.kind as kind, SUM(production_batch_moves.units) as units')
            ->get();

        foreach ($groups as $group) {
            if ($group->kind === ProductionBatchMoveKind::Start->value) {
                $started[(int) $group->start_id] = (int) $group->units;
            } else {
                $inStock[(int) $group->start_id] = (int) $group->units;
            }
        }

        return [$started, $inStock];
    }

    private static function count(int $units): string
    {
        return (string) Number::format($units, locale: 'en');
    }
}
