<?php

declare(strict_types=1);

namespace App\Actions\Production;

use App\Enums\ProductionBatchStatus;
use App\Enums\ProductionUnitStatus;
use App\Models\ProductionBatch;
use App\Models\ProductionCounter;
use App\Models\ProductionUnit;
use App\Models\ProductSizeStock;
use App\Models\User;
use App\Services\Production\BatchNames;
use App\Services\Production\ProductionMessages;
use App\Services\Production\ProductionPath;
use App\Services\Production\ProductionUnits;
use App\Services\Production\ScanLookup;
use App\Services\Production\ScanMessages;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * The scan confirm's button of one unit (INV-17-i, AC-4, AC-7, AC-8, AC-9, ADR-0031 decisions 2 and 3): moves the unit one step on, or
 * puts it in stock at the last step. Under the production lock, the unit's batch and the unit, it first checks that nothing changed
 * since the confirm was shown: the unit is still in production (`moved`), in the step the confirm showed (`moved`), its next step is the
 * same (`phases`), its product still exists at the last step (`moved`) and, in fast mode, it was not moved less than 2 minutes ago
 * (`recent`: the page asks first). Then it hands over to {@see MoveBatch} (INV-31's join rule: a target, a batch of one split from its
 * batch, or, for the batch's last unit, the batch itself moving on or joining) or {@see PutBatchInStock} (a restock of 1 unit), both
 * carrying exactly this unit. Never back, never more than one unit.
 */
final readonly class ScanUnit
{
    public function __construct(
        private MoveBatch $move,
        private PutBatchInStock $putInStock,
        private ProductionUnits $units,
        private BatchNames $names,
        private ScanLookup $lookup,
    ) {}

    /**
     * @param  string|int  $from  the step the confirm showed the unit in: 'cutting' or a phase id
     * @param  string|int  $to  the step the confirm offered: 'cutting', a phase id or 'stock'
     * @param  bool  $fast  made without a confirm, because the device's switch is on
     * @return array{message: string, result: array{subject: 'unit', kind: 'moved'|'stocked', code: string, title: string, line: string, phase: string|int|null, restock_id: int|null, at: string}}
     *                                                                                                                                                                                              the toast, and the fast result card's data
     *
     * @throws ValidationException on `moved`, `phases` or `recent`
     */
    public function handle(ProductionUnit $unit, string|int $from, string|int $to, bool $fast, User $actor): array
    {
        return DB::transaction(function () use ($unit, $from, $to, $fast, $actor): array {
            ProductionCounter::lock();
            // The unit's batch is read under the production lock, which every move takes first: it cannot change between these reads.
            $batchId = (int) ProductionUnit::query()->findOrFail($unit->id)->production_batch_id;
            $batch = ProductionBatch::query()->lockForUpdate()->with(['product', 'colour', 'size'])->findOrFail($batchId);
            $locked = ProductionUnit::query()->lockForUpdate()->findOrFail($unit->id);
            $path = ProductionPath::current();
            $label = $this->units->label($locked);

            if ($locked->status === ProductionUnitStatus::InStock) {
                throw ValidationException::withMessages(['moved' => ScanMessages::alreadyInStock($label, $locked->finished_at ?? $locked->updated_at)]);
            }

            if ($batch->status === ProductionBatchStatus::Undone) {
                throw ValidationException::withMessages(['moved' => ScanMessages::undone($label, $batch->undone_at ?? $batch->updated_at)]);
            }

            if (! $batch->isInProduction()) {
                throw ValidationException::withMessages(['moved' => ScanMessages::alreadyInStock($label, $batch->finished_at ?? $batch->updated_at)]);
            }

            $now = ProductionPath::refOf($batch->phase_id);

            if ($now !== $from) {
                throw ValidationException::withMessages(['moved' => ScanMessages::movedSince($label, (string) $path->name($now))]);
            }

            $next = $path->next($from);
            $expected = $next['ref'] ?? 'stock';
            $toName = $next['name'] ?? ProductionMessages::PUT_IN_STOCK;

            if ($expected !== $to) {
                throw ValidationException::withMessages(['phases' => ScanMessages::phasesChanged($label, $toName)]);
            }

            if ($expected === 'stock' && $batch->product->trashed()) {
                throw ValidationException::withMessages(['moved' => ScanMessages::productDeleted($batch->product->name, $label)]);
            }

            if ($fast && ($warning = $this->lookup->unitWarning($locked, $label, $toName)) !== null) {
                throw ValidationException::withMessages(['recent' => $warning]);
            }

            $what = $this->names->what($batch);
            $product = $batch->product->name;
            $variant = $this->names->dotted($batch);

            if ($expected === 'stock') {
                $shelf = (int) ProductSizeStock::query()
                    ->where(['product_id' => $batch->product_id, 'colour_id' => $batch->colour_id, 'size_id' => $batch->size_id])
                    ->value('units');
                $put = $this->putInStock->handle($batch, $from, 1, $actor, scanned: true, unit: $locked);

                return [
                    'message' => $put['message'],
                    'result' => [
                        'subject' => 'unit',
                        'kind' => 'stocked',
                        'code' => $label,
                        'title' => ScanMessages::stockedTitle($label),
                        'line' => ScanMessages::resultLine(1, $product, $variant, ScanMessages::lineShelf($this->names->variant($batch), $shelf, $shelf + 1)),
                        'phase' => null,
                        'restock_id' => $put['restock']->id,
                        'at' => now()->toIso8601String(),
                    ],
                ];
            }

            $moved = $this->move->handle($batch, $from, $expected, 1, $actor, scanned: true, unit: $locked);
            $holder = $moved['batch'];

            $detail = match ($moved['outcome']) {
                'joined' => ScanMessages::lineJoined($holder->label, $holder->units),
                'split' => ScanMessages::lineSplit($holder->label, $batch->label),
                default => ScanMessages::lineMovedOn($holder->label, $holder->units),
            };

            return [
                // Always the plain sentence, also when the unit joined a batch or was split from its own (AC-4).
                'message' => ProductionMessages::moved(1, $what, $toName),
                'result' => [
                    'subject' => 'unit',
                    'kind' => 'moved',
                    'code' => $label,
                    'title' => ScanMessages::movedTitle($label, $toName),
                    'line' => ScanMessages::resultLine(1, $product, $variant, $detail),
                    'phase' => $expected,
                    'restock_id' => null,
                    'at' => now()->toIso8601String(),
                ],
            ];
        });
    }
}
