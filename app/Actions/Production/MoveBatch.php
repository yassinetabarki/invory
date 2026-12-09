<?php

declare(strict_types=1);

namespace App\Actions\Production;

use App\Enums\ProductionBatchMoveKind;
use App\Enums\ProductionBatchMoveOutcome;
use App\Enums\ProductionBatchStatus;
use App\Models\ProductionBatch;
use App\Models\ProductionBatchMove;
use App\Models\ProductionCounter;
use App\Models\ProductionUnit;
use App\Models\User;
use App\Services\Production\BatchNames;
use App\Services\Production\JoinTarget;
use App\Services\Production\ProductionMessages;
use App\Services\Production\ProductionPath;
use App\Services\Production\ProductionUnits;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Moves units of a batch one phase on or back (INV-5-d, AC-5, ADR-0023). Under the workshop's production lock, then the batch's row:
 * the batch must still be in production in `$from`, and `$to` must still be the phase right after or before it, else the page was
 * stale ("These units have moved on since you opened this page."). All its units: the batch changes phase, since today. Part of them:
 * the batch keeps the rest, its phase and its day; the units moved become a new batch with the next number. Unless a batch of the same
 * start is already in `$to` (INV-31, ADR-0030): then the units are added to it (the lowest number), which keeps its number, and a batch
 * that gave all of its units becomes `joined`. Moves never touch
 * materials or the shelf; forward from the last phase is Put in stock ({@see PutBatchInStock}), not a move. Coded units follow (INV-17-c): the
 * lowest numbers move first, a batch that joins hands on all of them; the production lock above guards the unit rows. The history entry
 * sits on the batch that holds the units afterwards and remembers what happened to it (INV-34): `moved` only when the whole batch changed
 * step, which is what the scan's "just moved" rule reads. A piece (INV-42, ADR-0034) always moves whole, never joins or splits, and its toast
 * names it by its P number ("P-0007 moved to Finishing.").
 */
final readonly class MoveBatch
{
    public function __construct(private BatchNames $names, private ProductionUnits $units) {}

    /**
     * @param  bool  $scanned  made from the Scan page (INV-15): written on the move, for "Your scans today"
     * @param  ProductionUnit|null  $unit  the one coded unit a scan moves (INV-17-i, always with 1 unit): it, not the lowest, travels, and the
     *                                     history entry names it
     * @return array{message: string, batch: ProductionBatch, outcome: 'moved'|'split'|'joined'} the toast, the batch that holds the units
     *                                                                                           moved (the target when joined), and what happened
     *
     * @throws ValidationException on `moved` (stale page) or `units` (more than the batch holds)
     */
    public function handle(ProductionBatch $batch, string|int $from, string|int $to, int $units, User $actor, bool $scanned = false, ?ProductionUnit $unit = null): array
    {
        return DB::transaction(function () use ($batch, $from, $to, $units, $actor, $scanned, $unit): array {
            $counter = ProductionCounter::lock();
            $locked = ProductionBatch::query()->lockForUpdate()->findOrFail($batch->id);
            $path = ProductionPath::current();

            if (! $locked->isInProduction() || ProductionPath::refOf($locked->phase_id) !== $from) {
                throw ValidationException::withMessages(['moved' => ProductionMessages::movedOn()]);
            }

            $kind = match (true) {
                ($path->next($from)['ref'] ?? null) === $to => ProductionBatchMoveKind::Forward,
                ($path->previous($from)['ref'] ?? null) === $to => ProductionBatchMoveKind::Back,
                default => throw ValidationException::withMessages(['moved' => ProductionMessages::movedOn()]),
            };

            if ($units > $locked->units) {
                throw ValidationException::withMessages(['units' => ProductionMessages::moveLimit($locked->units)]);
            }

            $today = today()->toDateString();
            $phaseId = ProductionPath::phaseIdOf($to);
            $moved = $locked;
            $outcome = 'moved';
            $target = JoinTarget::for($locked, $to, lock: true);

            if ($target instanceof ProductionBatch) {
                // Joining (INV-31): the target gains the units and keeps its number, phase and day. A batch that gave all of its units
                // leaves Progress, keeping its last count (the CHECK needs at least one) and the batch that holds them now.
                $target->update(['units' => $target->units + $units]);

                if ($units === $locked->units) {
                    $locked->forceFill(['status' => ProductionBatchStatus::Joined, 'joined_into_id' => $target->id, 'phase_id' => null])->save();
                } else {
                    $locked->update(['units' => $locked->units - $units]);
                }

                $moved = $target;
                $outcome = 'joined';
            } elseif ($units === $locked->units) {
                $locked->update(['phase_id' => $phaseId, 'phase_since' => $today]);
            } else {
                $locked->update(['units' => $locked->units - $units]);

                $moved = $locked->replicate(['number', 'ticket_code', 'units', 'phase_id', 'phase_since', 'split_from_id', 'created_at', 'updated_at']);
                $moved->fill([
                    'number' => $counter->next(),
                    'units' => $units,
                    'phase_id' => $phaseId,
                    'phase_since' => $today,
                    'split_from_id' => $locked->id,
                ]);
                $moved->save();
                $outcome = 'split';
            }

            // Coded units travel with the units (INV-17, AC-5): the lowest numbers first; a whole batch that only changes step keeps its own.
            if ($outcome !== 'moved') {
                $this->units->follow($locked, $units, $moved, $unit);
            }

            $entry = new ProductionBatchMove([
                'production_batch_id' => $moved->id,
                'kind' => $kind,
                'outcome' => ProductionBatchMoveOutcome::from($outcome),
                'units' => $units,
                'from_label' => $path->name($from),
                'to_label' => $path->name($to),
                'scanned' => $scanned,
            ]);
            $entry->forceFill(['workshop_id' => $moved->workshop_id, 'user_id' => $actor->id, 'production_unit_id' => $unit?->id])->save();

            $toName = (string) $path->name($to);

            // A piece is one unit followed on its own (INV-42, ADR-0034): it never joins or splits, and its toast names it by its P number.
            $message = $locked->isPiece()
                ? ProductionMessages::pieceMoved($locked->label, $toName)
                : match ($outcome) {
                    'joined' => ProductionMessages::movedAndJoined($units, $this->names->what($locked), $toName, $moved->label),
                    'split' => ProductionMessages::moved($units, $this->names->what($locked), $toName).' '.ProductionMessages::split($locked->label, $moved->label),
                    default => ProductionMessages::moved($units, $this->names->what($locked), $toName),
                };

            return ['message' => $message, 'batch' => $moved, 'outcome' => $outcome];
        });
    }
}
