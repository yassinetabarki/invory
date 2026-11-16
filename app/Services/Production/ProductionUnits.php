<?php

declare(strict_types=1);

namespace App\Services\Production;

use App\Actions\Production\MakeUnitCodes;
use App\Enums\ProductionBatchMoveKind;
use App\Enums\ProductionUnitStatus;
use App\Models\ProductionBatch;
use App\Models\ProductionBatchMove;
use App\Models\ProductionUnit;
use App\Models\ProductRestock;
use App\Services\Labels\LabelSettings;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * The one place unit codes are read from (INV-17, ADR-0031): a batch's coded units, the labels of units (the start's number and the
 * unit's, three digits for a start begun with 100 units or more), and the facts and blue note of "Print unit codes".
 */
final readonly class ProductionUnits
{
    /** The most units a start can hold when it is started with unit labels (a placeholder the tech-lead may change). */
    public const START_LIMIT = 200;

    /** The most labels printed at a time ({@see MakeUnitCodes}, a placeholder the tech-lead may change). */
    public const PRINT_LIMIT = 100;

    public function __construct(private BatchNames $names, private LabelSettings $settings) {}

    /**
     * The coded units a batch holds now (in production, not yet put in stock), by number.
     *
     * @return Collection<int, ProductionUnit>
     */
    public function inBatch(ProductionBatch $batch): Collection
    {
        return $this->held($batch)->orderBy('number')->get();
    }

    /** How many coded units the batch holds now. */
    public function codedCount(ProductionBatch $batch): int
    {
        return $this->held($batch)->count();
    }

    /**
     * Coded units follow a move (INV-17-c, AC-5): the `$units` moving take the coded units with the lowest numbers first, so the
     * `min($units, coded)` lowest ones now belong to `$target`; a scan of one unit (INV-17-i) carries exactly `$unit` instead. Called
     * after the production lock, inside the move's transaction.
     */
    public function follow(ProductionBatch $batch, int $units, ProductionBatch $target, ?ProductionUnit $unit = null): void
    {
        $ids = $this->carried($batch, $units, $unit);

        if ($ids !== []) {
            ProductionUnit::query()->whereIn('id', $ids)->update(['production_batch_id' => $target->id]);
        }
    }

    /**
     * Put in stock (INV-17-c): the lowest coded units of the batch (exactly `$unit` for a scan, INV-17-i) are `in_stock` with the
     * restock; they stay on the batch they left.
     */
    public function putInStock(ProductionBatch $batch, int $units, ProductRestock $restock, ?ProductionUnit $unit = null): void
    {
        $ids = $this->carried($batch, $units, $unit);

        if ($ids !== []) {
            ProductionUnit::query()->whereIn('id', $ids)->update([
                'status' => ProductionUnitStatus::InStock->value,
                'product_restock_id' => $restock->id,
                'finished_at' => now(),
            ]);
        }
    }

    /**
     * What the window says a move takes (AC-5): the `min($units, coded)` lowest codes, then "and 1 unit without a code" for the rest;
     * null when the batch holds no coded unit.
     */
    public function movingLine(ProductionBatch $batch, int $units): ?string
    {
        $numbers = array_values($this->held($batch)->orderBy('number')->limit($units)->pluck('number')->map(static fn (mixed $number): int => (int) $number)->all());

        if ($numbers === []) {
            return null;
        }

        $startId = $batch->start_id ?? $batch->id;
        ['number' => $startNumber, 'started' => $started] = $this->starts([$startId])[$startId];
        $line = UnitCodeList::of($startNumber, $started, $numbers);
        $without = $units - count($numbers);

        return $without > 0 ? $line.', and '.$without.($without === 1 ? ' unit' : ' units').' without a code' : $line;
    }

    /** @return list<int> the unit a scan carries, or the ids of the `$units` coded units of the batch with the lowest numbers */
    private function carried(ProductionBatch $batch, int $units, ?ProductionUnit $unit): array
    {
        return $unit instanceof ProductionUnit ? [$unit->id] : $this->lowestIds($batch, $units);
    }

    /** @return list<int> the ids of the `$units` coded units of the batch with the lowest numbers, locked */
    private function lowestIds(ProductionBatch $batch, int $units): array
    {
        return array_values($this->held($batch)->orderBy('number')->limit($units)->lockForUpdate()->pluck('id')->map(static fn (mixed $id): int => (int) $id)->all());
    }

    /** @return HasMany<ProductionUnit, ProductionBatch> the batch's coded units still in production */
    private function held(ProductionBatch $batch): HasMany
    {
        return $batch->codedUnits()->where('status', ProductionUnitStatus::InProduction->value);
    }

    /**
     * The batch number and the started units of each start, in one query: "started" is the units of the start's own Start entry (the
     * start batch's current units for data that never had one).
     *
     * @param  list<int>  $startIds
     * @return array<int, array{number: int, started: int}> start id → its number and the units it began with
     */
    public function starts(array $startIds): array
    {
        $startIds = array_values(array_unique($startIds));

        if ($startIds === []) {
            return [];
        }

        $rows = ProductionBatch::query()
            ->whereIn('production_batches.id', $startIds)
            ->select(['production_batches.id', 'production_batches.number', 'production_batches.units'])
            ->selectSub(
                ProductionBatchMove::query()
                    ->select('production_batch_moves.units')
                    ->whereColumn('production_batch_moves.production_batch_id', 'production_batches.id')
                    ->where('production_batch_moves.kind', ProductionBatchMoveKind::Start->value)
                    ->limit(1),
                'started',
            )
            ->toBase()
            ->get();

        $starts = [];

        foreach ($rows as $row) {
            $starts[(int) $row->id] = ['number' => (int) $row->number, 'started' => (int) ($row->started ?? $row->units)];
        }

        return $starts;
    }

    /**
     * "B-0147-03".
     *
     * @param  array<int, array{number: int, started: int}>  $starts  from {@see self::starts()}, covering the unit's start
     */
    public function labelOf(ProductionUnit $unit, array $starts): string
    {
        $start = $starts[$unit->start_id];

        return ProductionUnit::labelFor($start['number'], $unit->number, $start['started']);
    }

    /** "B-0147-03" of a single unit (one query for its start; lists use {@see self::starts()} and {@see self::labelOf()}). */
    public function label(ProductionUnit $unit): string
    {
        return $this->labelOf($unit, $this->starts([$unit->start_id]));
    }

    /**
     * "Print unit codes" (AC-3): the grey line, the units, how many have a code, the blue note for the case, the total and the limit.
     * Read without locks. The note names the whole batch's codes; the range of a batch over the limit is chosen in the window.
     *
     * @return array{number: string, line: string, units: int, coded: int, note: string, total: string, limit: int}
     */
    public function preview(ProductionBatch $batch): array
    {
        $batch->loadMissing(['product', 'colour', 'size', 'phase']);
        $startId = $batch->start_id ?? $batch->id;
        $start = $startId === $batch->id ? $batch : ProductionBatch::query()->findOrFail($startId);
        ['number' => $startNumber, 'started' => $started] = $this->starts([$start->id])[$start->id];

        $numbers = array_values($this->inBatch($batch)->pluck('number')->map(static fn (mixed $number): int => (int) $number)->all());
        $coded = count($numbers);
        $units = $batch->units;
        // The codes the next ones would be: the start's counter goes on, nothing is reused.
        $first = $start->last_unit_number + 1;
        $next = static fn (): string => UnitCodeList::between($startNumber, $started, $first, $first + $units - $coded - 1);

        $note = match (true) {
            $coded === 0 => ProductionMessages::unitCodesNone($units, $next()),
            $coded >= $units => ProductionMessages::unitCodesAll($units, UnitCodeList::of($startNumber, $started, $numbers)),
            default => ProductionMessages::unitCodesSome($coded, $units, $next()),
        };

        return [
            'number' => $batch->label,
            'line' => ProductionMessages::unitCodesLine(
                $this->names->what($batch),
                $batch->phase === null ? 'in cutting' : 'in '.$batch->phase->name,
                $units,
            ),
            'units' => $units,
            'coded' => $coded,
            'note' => $note,
            'total' => ProductionMessages::unitCodesTotal($units, $this->settings->unitLabelSize()->label()),
            'limit' => self::PRINT_LIMIT,
        ];
    }
}
