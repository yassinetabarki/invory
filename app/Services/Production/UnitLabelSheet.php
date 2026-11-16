<?php

declare(strict_types=1);

namespace App\Services\Production;

use App\Actions\Production\MakeUnitCodes;
use App\Enums\ProductionUnitStatus;
use App\Models\ProductionBatch;
use App\Models\ProductionUnit;

/**
 * The unit labels of some batches (INV-17-d, AC-2, ADR-0031): what each label prints, in code order, batch by batch. Only coded units
 * have a label. A label names the unit, its product and its colour and size: no price, no client, no phone number, no barcode. The unit's
 * secret code is in its QR link only, never a prop of its own.
 */
final readonly class UnitLabelSheet
{
    public function __construct(private BatchNames $names, private ProductionUnits $units, private TicketQr $qr) {}

    /**
     * Every coded unit of the batches.
     *
     * @param  list<int>  $ids  in the order to print
     * @return list<array{code: string, product: string, variant: string, qr: array{size: int, path: string}}>
     */
    public function ofBatches(array $ids): array
    {
        $byBatch = [];

        foreach (ProductionUnit::query()->whereIn('production_batch_id', $ids)->where('status', ProductionUnitStatus::InProduction->value)->get() as $unit) {
            $byBatch[$unit->production_batch_id][] = $unit;
        }

        return $this->labels($ids, $byBatch);
    }

    /**
     * Positions `$from` to `$to` of one batch's units, ordered as {@see MakeUnitCodes} orders them (coded by
     * number, then the others): only the coded ones among them print.
     *
     * @return list<array{code: string, product: string, variant: string, qr: array{size: int, path: string}}>
     */
    public function ofRange(int $batchId, int $from, int $to): array
    {
        $coded = ProductionUnit::query()->where('production_batch_id', $batchId)->where('status', ProductionUnitStatus::InProduction->value)->orderBy('number')->offset($from - 1)->limit($to - $from + 1)->get();

        return $this->labels([$batchId], [$batchId => array_values($coded->all())]);
    }

    /**
     * @param  list<int>  $ids
     * @param  array<int, list<ProductionUnit>>  $byBatch  the units to print, by batch id
     * @return list<array{code: string, product: string, variant: string, qr: array{size: int, path: string}}>
     */
    private function labels(array $ids, array $byBatch): array
    {
        $batches = ProductionBatch::query()->whereIn('id', $ids)->with(['product', 'colour', 'size'])->get()->keyBy('id');
        $this->names->preload($batches);
        $starts = $this->units->starts(array_values(array_unique(array_map(static fn (ProductionUnit $unit): int => $unit->start_id, array_merge(...array_values($byBatch))))));
        $labels = [];

        foreach ($ids as $id) {
            $batch = $batches->get($id);

            if (! $batch instanceof ProductionBatch) {
                continue;
            }

            $variant = $this->names->dotted($batch);
            $units = $byBatch[$id] ?? [];
            usort($units, static fn (ProductionUnit $a, ProductionUnit $b): int => [$starts[$a->start_id]['number'], $a->number] <=> [$starts[$b->start_id]['number'], $b->number]);

            foreach ($units as $unit) {
                $labels[] = [
                    'code' => $this->units->labelOf($unit, $starts),
                    'product' => $batch->product->name,
                    'variant' => $variant,
                    'qr' => $this->qr->ofUnit($unit),
                ];
            }
        }

        return $labels;
    }
}
