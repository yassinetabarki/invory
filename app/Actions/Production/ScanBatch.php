<?php

declare(strict_types=1);

namespace App\Actions\Production;

use App\Enums\ProductionBatchStatus;
use App\Models\ProductionBatch;
use App\Models\ProductionCounter;
use App\Models\ProductSizeStock;
use App\Models\User;
use App\Services\Production\BatchNames;
use App\Services\Production\ProductionMessages;
use App\Services\Production\ProductionPath;
use App\Services\Production\ScanLookup;
use App\Services\Production\ScanMessages;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * The scan confirm's button (INV-15-c, AC-4, AC-6, ADR-0024 decision 4): moves the whole batch to its next phase, or puts it in stock
 * at the last one, exactly as Progress does. It first checks, under the production lock and the batch's lock, that nothing changed
 * since the confirm was shown: the batch's phase and units (`moved`: "has moved", or "has changed" with the count it holds now) and its next step (`phases`);
 * in fast mode also that the batch itself did not move less than 2 minutes ago (`recent`: the page asks first, INV-34, ADR-0032). Then it hands over to
 * {@see MoveBatch} or {@see PutBatchInStock} in the same transaction, marking the move as scanned, and returns the toast and the result card's data.
 * Never back, never part of a batch.
 */
final readonly class ScanBatch
{
    public function __construct(
        private MoveBatch $move,
        private PutBatchInStock $putInStock,
        private BatchNames $names,
        private ScanLookup $lookup,
    ) {}

    /**
     * @param  string|int  $from  the step the confirm showed the batch in: 'cutting' or a phase id
     * @param  string|int  $to  the step the confirm offered: 'cutting', a phase id or 'stock'
     * @param  int  $units  the units the confirm showed
     * @param  bool  $fast  made without a confirm, because the device's switch is on
     * @return array{message: string, result: array{subject: 'batch', kind: 'moved'|'stocked', code: string, title: string, line: string, phase: string|int|null, restock_id: int|null, at: string}}
     *                                                                                                                                                                                               the toast, and the fast result card's data
     *
     * @throws ValidationException on `moved` (the batch changed or its product was deleted), `phases` (its next step changed) or `recent`
     */
    public function handle(ProductionBatch $batch, string|int $from, string|int $to, int $units, bool $fast, User $actor): array
    {
        return DB::transaction(function () use ($batch, $from, $to, $units, $fast, $actor): array {
            ProductionCounter::lock();
            $locked = ProductionBatch::query()->lockForUpdate()->with(['product', 'colour', 'size'])->findOrFail($batch->id);
            $path = ProductionPath::current();

            if ($locked->status === ProductionBatchStatus::InStock) {
                throw ValidationException::withMessages(['moved' => ScanMessages::alreadyInStock($locked->label, $locked->finished_at ?? now())]);
            }

            if ($locked->status === ProductionBatchStatus::Undone) {
                throw ValidationException::withMessages(['moved' => ScanMessages::undone($locked->label, $locked->undone_at ?? now())]);
            }

            // Its units joined another batch since the confirm was shown (INV-31): say where they are, as the ticket does.
            if ($locked->status === ProductionBatchStatus::Joined) {
                throw ValidationException::withMessages(['moved' => $this->lookup->joinedRefusal($locked)]);
            }

            $now = ProductionPath::refOf($locked->phase_id);

            if ($now !== $from) {
                throw ValidationException::withMessages(['moved' => ScanMessages::movedSince($locked->label, (string) $path->name($now))]);
            }

            // Units left or joined since the confirm was shown (AC-6): the phase is the same, the count is not.
            if ($locked->units !== $units) {
                throw ValidationException::withMessages(['moved' => ScanMessages::changedSince($locked->label, $locked->units)]);
            }

            $next = $path->next($from);
            $expected = $next['ref'] ?? 'stock';

            if ($expected !== $to) {
                throw ValidationException::withMessages(['phases' => ScanMessages::phasesChanged($locked->label, $next['name'] ?? ProductionMessages::PUT_IN_STOCK)]);
            }

            $toName = $next['name'] ?? ProductionMessages::PUT_IN_STOCK;

            if ($expected === 'stock' && $locked->product->trashed()) {
                throw ValidationException::withMessages(['moved' => ScanMessages::productDeleted($locked->product->name, $locked->label)]);
            }

            // Fast mode (INV-34, AC-4): a batch that itself moved less than 2 minutes ago is not moved again; the page asks first.
            if ($fast && ($warning = $this->lookup->ticketWarning($locked, $toName)) !== null) {
                throw ValidationException::withMessages(['recent' => $warning]);
            }

            $code = $locked->label;
            $count = $locked->units;
            $product = $locked->product->name;
            $variant = $this->names->dotted($locked);

            if ($expected === 'stock') {
                $shelf = (int) ProductSizeStock::query()
                    ->where(['product_id' => $locked->product_id, 'colour_id' => $locked->colour_id, 'size_id' => $locked->size_id])
                    ->value('units');
                $put = $this->putInStock->handle($locked, $from, $count, $actor, scanned: true);

                return [
                    'message' => $put['message'],
                    'result' => [
                        'subject' => 'batch',
                        'kind' => 'stocked',
                        'code' => $code,
                        'title' => ScanMessages::stockedTitle($code),
                        'line' => ScanMessages::resultLine($count, $product, $variant, ScanMessages::lineShelf($this->names->variant($locked), $shelf, $shelf + $count)),
                        'phase' => null,
                        'restock_id' => $put['restock']->id,
                        'at' => now()->toIso8601String(),
                    ],
                ];
            }

            $moved = $this->move->handle($locked, $from, $expected, $count, $actor, scanned: true);

            return [
                'message' => $moved['message'],
                'result' => [
                    'subject' => 'batch',
                    'kind' => 'moved',
                    'code' => $code,
                    'title' => ScanMessages::movedTitle($code, $toName),
                    'line' => ScanMessages::resultLine($count, $product, $variant, $moved['outcome'] === 'joined' ? ScanMessages::lineJoined($moved['batch']->label, $moved['batch']->units) : null),
                    'phase' => $expected,
                    'restock_id' => null,
                    'at' => now()->toIso8601String(),
                ],
            ];
        });
    }
}
