<?php

declare(strict_types=1);

namespace App\Services\Production;

use App\Actions\Production\ScanBatch;
use App\Enums\ProductionBatchMoveKind;
use App\Enums\ProductionBatchMoveOutcome;
use App\Enums\ProductionBatchStatus;
use App\Enums\ProductionItemKind;
use App\Enums\ProductionUnitStatus;
use App\Models\ProductionBatch;
use App\Models\ProductionBatchMove;
use App\Models\ProductionUnit;
use App\Models\ProductSizeStock;
use Illuminate\Database\Eloquent\Builder;

/**
 * What a scan or a typed entry stands for (INV-15-c, INV-17-h, ADR-0024, ADR-0031): a ticket link (".../scan/t/<code>") or a unit link
 * (".../scan/u/<code>"), from any host; a unit typed as "B-0147-03", "b-0147-3", "B147-3" or "147-3" (the start's number and the unit's);
 * or a batch typed as "B-0147", "b-0147", "B147", "0147" or "147". A piece (INV-42, ADR-0034) has no ticket code and its number is not a
 * batch number, so neither path finds it. Everything is looked up in the current workshop only (the workshop scope), so another
 * workshop's code or number is simply not found. The answer is the confirm of the next step of the batch, or of the unit's batch, or the
 * reason nothing can move. Read-only: the moves are {@see ScanBatch} and the unit scan.
 */
final readonly class ScanLookup
{
    /** A move less than this many seconds old shows the "scanned twice quickly" warning. */
    public const RECENT_SECONDS = 120;

    public function __construct(private BatchNames $names, private ProductionUnits $units) {}

    /** @return array{confirm: array<string, mixed>|null, refusal: string|null} */
    public function find(string $entry): array
    {
        $entry = trim($entry);

        if (preg_match('~/scan/t/([A-Za-z0-9]{'.ProductionBatch::TICKET_CODE_LENGTH.'})/?\z~', $entry, $link) === 1
            || preg_match('~/scan/u/([A-Za-z0-9]{'.ProductionUnit::CODE_LENGTH.'})/?\z~', $entry, $link) === 1) {
            return $this->byCode($link[1]);
        }

        // Any other link (a QR code that isn't one of our labels, or a link cut short) is a code, not a typed number.
        if (str_contains($entry, '://') || str_contains($entry, '/scan/t/') || str_contains($entry, '/scan/u/')) {
            return self::refusal(ScanMessages::unknownCode());
        }

        if (preg_match('/\A[Bb]?-?0*([0-9]{1,9})-0*([0-9]{1,6})\z/', $entry, $typed) === 1) {
            return $this->byUnitNumber((int) $typed[1], (int) $typed[2]);
        }

        if (preg_match('/\A[Bb]?-?0*([0-9]{1,9})\z/', $entry, $typed) === 1) {
            $number = (int) $typed[1];
            // A piece has its own P series: its number is never a scanned batch number (INV-42, ADR-0034).
            $batch = ProductionBatch::query()
                ->where('kind', ProductionItemKind::Batch->value)
                ->where('number', $number)
                ->first();

            return $batch instanceof ProductionBatch
                ? $this->answer($batch)
                : self::refusal(ScanMessages::unknownNumber(ProductionBatch::labelOf($number)));
        }

        return self::refusal(ScanMessages::notANumber());
    }

    /**
     * The secret of a ticket (32 characters) or of a unit label (24), as the link holds it.
     *
     * @return array{confirm: array<string, mixed>|null, refusal: string|null}
     */
    public function byCode(string $code): array
    {
        if (strlen($code) === ProductionUnit::CODE_LENGTH) {
            $unit = ProductionUnit::query()->where('code', $code)->first();

            return $unit instanceof ProductionUnit ? $this->answerUnit($unit) : self::refusal(ScanMessages::unknownCode());
        }

        $batch = ProductionBatch::query()->where('ticket_code', $code)->first();

        return $batch instanceof ProductionBatch ? $this->answer($batch) : self::refusal(ScanMessages::unknownCode());
    }

    /**
     * The code a link stands for, as the toast names it: a unit label's "B-0147-04" or a ticket's "B-0147", whether that can move or not
     * (INV-34, AC-5); null for a secret no one of the workshop holds. At most two small reads, in the current workshop.
     */
    public function scannedLabel(string $code): ?string
    {
        if (strlen($code) === ProductionUnit::CODE_LENGTH) {
            $unit = ProductionUnit::query()->where('code', $code)->first();

            return $unit instanceof ProductionUnit ? $this->units->label($unit) : null;
        }

        return ProductionBatch::query()->where('ticket_code', $code)->first()?->label;
    }

    /**
     * A unit typed by its start's number and its own ("B-0147-03"): units are numbered by their start, so the batch must be a start's
     * first batch and have that unit.
     *
     * @return array{confirm: array<string, mixed>|null, refusal: string|null}
     */
    private function byUnitNumber(int $startNumber, int $number): array
    {
        // Units are numbered by their start, and a piece is never a start with codes (INV-42, ADR-0034).
        $start = ProductionBatch::query()
            ->where('kind', ProductionItemKind::Batch->value)
            ->where('number', $startNumber)
            ->first();

        if (! $start instanceof ProductionBatch) {
            return self::refusal(ScanMessages::unknownNumber(ProductionBatch::labelOf($startNumber)));
        }

        $unit = (int) $start->start_id === $start->id
            ? ProductionUnit::query()->where('start_id', $start->id)->where('number', $number)->first()
            : null;

        return $unit instanceof ProductionUnit ? $this->answerUnit($unit) : self::refusal(ScanMessages::noUnit($start->label, $number));
    }

    /** @return array{confirm: array<string, mixed>|null, refusal: string|null} */
    public function answer(ProductionBatch $batch): array
    {
        if ($batch->status === ProductionBatchStatus::InStock) {
            return self::refusal(ScanMessages::alreadyInStock($batch->label, $batch->finished_at ?? $batch->updated_at));
        }

        if ($batch->status === ProductionBatchStatus::Undone) {
            return self::refusal(ScanMessages::undone($batch->label, $batch->undone_at ?? $batch->updated_at));
        }

        if ($batch->status === ProductionBatchStatus::Joined) {
            return self::refusal($this->joinedRefusal($batch));
        }

        return $this->open($batch, null, null);
    }

    /** @return array{confirm: array<string, mixed>|null, refusal: string|null} the confirm of one unit, or why it has nothing to do */
    private function answerUnit(ProductionUnit $unit): array
    {
        $unit->loadMissing('batch');
        $batch = $unit->batch;
        $label = $this->units->label($unit);

        if ($unit->status === ProductionUnitStatus::InStock) {
            return self::refusal(ScanMessages::alreadyInStock($label, $unit->finished_at ?? $unit->updated_at));
        }

        return match ($batch->status) {
            ProductionBatchStatus::InProduction => $this->open($batch, $unit, $label),
            ProductionBatchStatus::Undone => self::refusal(ScanMessages::undone($label, $batch->undone_at ?? $batch->updated_at)),
            default => self::refusal(ScanMessages::alreadyInStock($label, $batch->finished_at ?? $batch->updated_at)),
        };
    }

    /** @return array{confirm: array<string, mixed>|null, refusal: string|null} */
    private function open(ProductionBatch $batch, ?ProductionUnit $unit, ?string $label): array
    {
        $batch->loadMissing(['product', 'colour', 'size']);
        $path = ProductionPath::current();
        $from = ProductionPath::refOf($batch->phase_id);
        $next = $path->next($from);

        if ($next === null && $batch->product->trashed()) {
            return self::refusal(ScanMessages::productDeleted($batch->product->name, $label ?? $batch->label));
        }

        return ['confirm' => $this->confirm($batch, $path, $from, $next, $unit, $label), 'refusal' => null];
    }

    /**
     * Why a batch whose units all joined another has nothing to move (INV-31, AC-2): follows `joined_into_id` to the batch that holds
     * the units now. In production it names that batch; put in stock or undone, it says so with that batch's day, under the scanned
     * batch's number. The chain is short, and each batch is read once in the current workshop (the workshop scope).
     */
    public function joinedRefusal(ProductionBatch $batch): string
    {
        $holder = $batch;
        $seen = [$batch->id => true];

        while ($holder->status === ProductionBatchStatus::Joined && $holder->joined_into_id !== null && ! isset($seen[$holder->joined_into_id])) {
            $next = ProductionBatch::query()->find($holder->joined_into_id);

            if (! $next instanceof ProductionBatch) {
                break;
            }

            $seen[$next->id] = true;
            $holder = $next;
        }

        return match ($holder->status) {
            ProductionBatchStatus::InStock => ScanMessages::alreadyInStock($batch->label, $holder->finished_at ?? $holder->updated_at),
            ProductionBatchStatus::Undone => ScanMessages::undone($batch->label, $holder->undone_at ?? $holder->updated_at),
            default => ScanMessages::joined($batch->label, $holder->label),
        };
    }

    /**
     * The confirm of a ticket (`$unit` null) or of one unit of the batch: the unit's `units` is 1, its `number` the batch it is in now.
     *
     * @param  array{ref: 'cutting'|int, name: string}|null  $next
     * @return array<string, mixed>
     */
    private function confirm(ProductionBatch $batch, ProductionPath $path, string|int $from, ?array $next, ?ProductionUnit $unit, ?string $label): array
    {
        $toName = $next['name'] ?? ProductionMessages::PUT_IN_STOCK;
        $steps = [...$path->steps, ['ref' => 'stock', 'name' => ProductionMessages::PUT_IN_STOCK]];
        $current = (int) array_search($from, array_column($steps, 'ref'), true);
        $units = $unit === null ? $batch->units : 1;
        $shelf = null;

        if ($next === null) {
            $now = (int) ProductSizeStock::query()
                ->where(['product_id' => $batch->product_id, 'colour_id' => $batch->colour_id, 'size_id' => $batch->size_id])
                ->value('units');
            $shelf = ['now' => $now, 'after' => $now + $units];
        }

        return [
            'kind' => $unit === null ? 'batch' : 'unit',
            'unit' => $unit === null ? null : ['id' => $unit->id, 'code' => $label],
            'batch_id' => $batch->id,
            'number' => $batch->label,
            'units' => $units,
            'product' => $batch->product->name,
            'variant' => $this->names->dotted($batch),
            'started_on' => $batch->started_on->toDateString(),
            'path' => array_map(static fn (int $i, array $step): array => [
                'name' => $step['name'],
                'state' => match (true) {
                    $i < $current => 'done',
                    $i === $current => 'now',
                    $i === $current + 1 => 'next',
                    default => 'later',
                },
            ], array_keys($steps), $steps),
            'from' => $from,
            'to' => $next['ref'] ?? 'stock',
            'to_name' => $toName,
            'shelf' => $shelf,
            'warning' => $unit === null
                ? $this->ticketWarning($batch, $toName)
                : $this->unitWarning($unit, (string) $label, $toName),
            'note' => $unit === null ? $this->ticketNote($batch, $path, $from, $next) : $this->unitNote($batch, $next),
        ];
    }

    /**
     * What happens to a unit's batch (AC-4): the unit joins the batch of its start already in the next step, or goes as a batch of its
     * own; nothing at the last phase.
     *
     * @param  array{ref: 'cutting'|int, name: string}|null  $next
     */
    private function unitNote(ProductionBatch $batch, ?array $next): ?string
    {
        if ($next === null) {
            return null;
        }

        $target = JoinTarget::for($batch, $next['ref']);

        return ScanMessages::unitNote(
            $batch->label,
            $batch->units,
            $next['name'],
            $target === null ? null : ['label' => $target->label, 'units' => $target->units],
        );
    }

    /**
     * A ticket's "already ahead" line (AC-6): the units of its start in later steps (the batch itself, undone and joined batches left
     * out) and the ones put in stock; null when nothing is ahead.
     *
     * @param  array{ref: 'cutting'|int, name: string}|null  $next
     */
    private function ticketNote(ProductionBatch $batch, ProductionPath $path, string|int $from, ?array $next): ?string
    {
        $startId = $batch->start_id ?? $batch->id;
        $refs = array_column($path->steps, 'ref');
        $current = array_search($from, $refs, true);
        $ahead = [];

        foreach (ProductionBatch::query()->inProduction()->where('start_id', $startId)->whereKeyNot($batch->id)->orderBy('number')->get(['id', 'kind', 'number', 'units', 'phase_id']) as $other) {
            $index = array_search(ProductionPath::refOf($other->phase_id), $refs, true);

            if ($index !== false && $current !== false && $index > $current) {
                $ahead[] = ['index' => $index, 'label' => $other->label, 'units' => $other->units];
            }
        }

        usort($ahead, static fn (array $one, array $two): int => $one['index'] <=> $two['index']);
        $inStock = (int) ProductionBatchMove::query()
            ->where('kind', ProductionBatchMoveKind::Stock->value)
            ->whereIn('production_batch_id', ProductionBatch::query()->where('start_id', $startId)->select('id'))
            ->sum('units');

        if ($ahead === [] && $inStock === 0) {
            return null;
        }

        return ScanMessages::ahead(
            array_map(static fn (array $row): array => ['label' => $row['label'], 'units' => $row['units']], $ahead),
            $inStock,
            $next !== null && JoinTarget::for($batch, $next['ref']) instanceof ProductionBatch ? $next['name'] : null,
            $batch->units,
        );
    }

    /**
     * The "scanned twice quickly" sentence for a ticket ({@see self::RECENT_SECONDS}), or null when the batch itself last changed step
     * longer ago. Only moves with outcome `moved` count: a join or a split writes its entry on the batch that gets the units, which then
     * never moved (INV-34, AC-4).
     */
    public function ticketWarning(ProductionBatch $batch, string $next): ?string
    {
        return $this->warning(
            $batch->label,
            ProductionBatchMove::query()->where('production_batch_id', $batch->id)->where('outcome', ProductionBatchMoveOutcome::Moved->value),
            $next,
        );
    }

    /** The "scanned twice quickly" sentence for a unit ({@see self::RECENT_SECONDS}), or null when its last move is older. */
    public function unitWarning(ProductionUnit $unit, string $label, string $next): ?string
    {
        return $this->warning($label, ProductionBatchMove::query()->where('production_unit_id', $unit->id), $next);
    }

    /**
     * "B-0147 moved to Finishing 12 seconds ago (Admin). …" when the last move on or back among `$moves` (a batch's or a unit's) is
     * less than 2 minutes old.
     *
     * @param  Builder<ProductionBatchMove>  $moves
     */
    private function warning(string $label, Builder $moves, string $next): ?string
    {
        $last = $moves
            ->whereIn('kind', [ProductionBatchMoveKind::Forward->value, ProductionBatchMoveKind::Back->value])
            ->latest('id')
            ->first();

        if (! $last instanceof ProductionBatchMove) {
            return null;
        }

        $seconds = (int) $last->created_at->diffInSeconds(now(), true);

        if ($seconds >= self::RECENT_SECONDS) {
            return null;
        }

        $who = $last->user()->value('name');

        return ScanMessages::recentMove($label, (string) $last->to_label, $seconds, is_string($who) ? $who : ScanMessages::someone(), $next);
    }

    /** @return array{confirm: null, refusal: string} */
    private static function refusal(string $message): array
    {
        return ['confirm' => null, 'refusal' => $message];
    }
}
