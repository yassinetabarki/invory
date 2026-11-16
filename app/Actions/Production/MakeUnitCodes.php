<?php

declare(strict_types=1);

namespace App\Actions\Production;

use App\Enums\ProductionUnitStatus;
use App\Models\ProductionBatch;
use App\Models\ProductionCounter;
use App\Models\ProductionUnit;
use App\Models\User;
use App\Services\Production\ProductionMessages;
use App\Services\Production\ProductionUnits;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Print unit codes (INV-17-b, AC-3, ADR-0031 section 1): makes a code for the units of a batch that have none. The batch's units are
 * ordered by position: its coded units by number first, then the units without a code; positions `from` to `to` (at most 100) are
 * the ones asked for, and with no range every uncoded unit (a batch over 100 units needs a range). New numbers continue the start's
 * counter, which is saved, so a number is never given twice. Under the workshop's production lock, then the batch's row, then its
 * start's.
 */
final readonly class MakeUnitCodes
{
    public function __construct(private ProductionUnits $productionUnits) {}

    /**
     * @return array{batch: int, from: int|null, to: int|null, made: int} the batch, the range asked for and how many codes were made
     *
     * @throws ValidationException on `moved` (the batch left Progress) or `range` (more than 100 labels, or not a range of its units)
     */
    public function handle(ProductionBatch $batch, ?int $from, ?int $to, User $actor): array
    {
        return DB::transaction(function () use ($batch, $from, $to): array {
            ProductionCounter::lock();
            $locked = ProductionBatch::query()->lockForUpdate()->findOrFail($batch->id);
            $startId = $locked->start_id ?? $locked->id;
            $start = $startId === $locked->id ? $locked : ProductionBatch::query()->lockForUpdate()->findOrFail($startId);

            if (! $locked->isInProduction()) {
                throw ValidationException::withMessages(['moved' => ProductionMessages::movedOn()]);
            }

            $units = $locked->units;
            // Only the units still in production count: a unit put in stock keeps pointing at the batch it left.
            $coded = $this->productionUnits->codedCount($locked);
            $tooMany = ValidationException::withMessages(['range' => ProductionMessages::printLimit(ProductionUnits::PRINT_LIMIT)]);

            if ($from === null && $to === null) {
                if ($units > ProductionUnits::PRINT_LIMIT) {
                    throw $tooMany;
                }

                $first = $coded + 1;
                $last = $units;
            } elseif ($from === null || $to === null || $from < 1 || $to < $from || $to > $units || $to - $from + 1 > ProductionUnits::PRINT_LIMIT) {
                throw $tooMany;
            } else {
                $first = max($from, $coded + 1);
                $last = $to;
            }

            $made = max(0, $last - $first + 1);

            if ($made > 0) {
                $now = now();
                $rows = [];

                for ($number = $start->last_unit_number + 1; $number <= $start->last_unit_number + $made; $number++) {
                    $rows[] = [
                        'workshop_id' => $locked->workshop_id,
                        'start_id' => $start->id,
                        'number' => $number,
                        'production_batch_id' => $locked->id,
                        'code' => ProductionUnit::newCode(),
                        'status' => ProductionUnitStatus::InProduction->value,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ];
                }

                ProductionUnit::query()->insert($rows);
                $start->forceFill(['last_unit_number' => $start->last_unit_number + $made])->save();
            }

            return ['batch' => $locked->id, 'from' => $from, 'to' => $to, 'made' => $made];
        });
    }
}
