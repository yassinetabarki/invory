<?php

declare(strict_types=1);

namespace App\Services\Production;

use Carbon\CarbonInterface;
use Illuminate\Support\Number;

/**
 * Every sentence of the Scan page (INV-15, AC-3 to AC-6), so the lookup, the Action and their tests say the same words. Days read
 * "28 Oct 2026".
 */
final readonly class ScanMessages
{
    /** "B-0139 was put in stock on 28 Oct 2026. Nothing left to do." */
    public static function alreadyInStock(string $batch, CarbonInterface $on): string
    {
        return __(':batch was put in stock on :day. Nothing left to do.', ['batch' => $batch, 'day' => self::day($on)]);
    }

    /** "B-0150 was undone on 30 Oct 2026: its materials went back to stock. Nothing to move." */
    public static function undone(string $batch, CarbonInterface $on): string
    {
        return __(':batch was undone on :day: its materials went back to stock. Nothing to move.', ['batch' => $batch, 'day' => self::day($on)]);
    }

    /** "B-0149 has no units left: they joined batch B-0153. Scan the ticket of B-0153 instead." (INV-31) */
    public static function joined(string $batch, string $holder): string
    {
        return __(':batch has no units left: they joined batch :holder. Scan the ticket of :holder instead.', ['batch' => $batch, 'holder' => $holder]);
    }

    /** A code that isn't a ticket or a unit label, or another workshop's: it never says that another workshop exists. */
    public static function unknownCode(): string
    {
        return __('This code isn\'t a ticket or a unit label of your workshop. Check the paper, or type its number.');
    }

    /** "B-0147 has no unit 12. Check the number on the label." (units are numbered by their start) */
    public static function noUnit(string $start, int $number): string
    {
        return __(':batch has no unit :number. Check the number on the label.', ['batch' => $start, 'number' => $number]);
    }

    /**
     * The grey-blue line of a unit's confirm (AC-4): what happens to its batch. `$target` is the batch of its start already in the step
     * it goes to (JoinTarget), as its label and units; null when there is none.
     *
     * @param  array{label: string, units: int}|null  $target
     */
    public static function unitNote(string $batch, int $batchUnits, string $to, ?array $target): string
    {
        $joins = $target === null ? '' : __(':target, already in :to (:units, :after after)', [
            'target' => $target['label'], 'to' => $to, 'units' => self::units($target['units']), 'after' => self::number($target['units'] + 1),
        ]);

        return match (true) {
            $batchUnits > 1 && $target === null => __(':batch keeps :units. This unit goes to :to as a batch of its own.', ['batch' => $batch, 'units' => self::units($batchUnits - 1), 'to' => $to]),
            $batchUnits > 1 => __(':batch keeps :units. This unit joins :joins.', ['batch' => $batch, 'units' => self::units($batchUnits - 1), 'joins' => $joins]),
            $target === null => __('This was :batch\'s last unit: :batch moves on to :to.', ['batch' => $batch, 'to' => $to]),
            default => __('This unit joins :joins. :batch then leaves Progress.', ['joins' => $joins, 'batch' => $batch]),
        };
    }

    /**
     * A ticket's "already ahead" line (AC-6): the units of its start in later steps, then the ones put in stock. A single batch ahead
     * and nothing in stock is only named; otherwise each place has its count. `$to` and `$joining` (the ticket's units) are given when
     * those units join a batch in the step they move to.
     *
     * @param  list<array{label: string, units: int}>  $batches  in step order, then number
     */
    public static function ahead(array $batches, int $inStock, ?string $to, int $joining): string
    {
        $total = array_sum(array_column($batches, 'units')) + $inStock;
        $where = count($batches) === 1 && $inStock === 0
            ? $batches[0]['label']
            : implode(', ', [
                ...array_map(static fn (array $batch): string => __(':units in :batch', ['units' => self::number($batch['units']), 'batch' => $batch['label']]), $batches),
                ...($inStock > 0 ? [__(':units put in stock', ['units' => self::number($inStock)])] : []),
            ]);

        $line = $total === 1
            ? __('1 unit of this start is already ahead (:where).', ['where' => $where])
            : __(':units units of this start are already ahead (:where).', ['units' => self::number($total), 'where' => $where]);

        if ($to === null) {
            return $line;
        }

        return $line.' '.($joining === 1
            ? __('This 1 unit joins them in :to.', ['to' => $to])
            : __('These :units units join them in :to.', ['units' => self::number($joining), 'to' => $to]));
    }

    /** "No batch B-0999 in your workshop. Check the number on the ticket." */
    public static function unknownNumber(string $batch): string
    {
        return __('No batch :batch in your workshop. Check the number on the ticket.', ['batch' => $batch]);
    }

    public static function notANumber(): string
    {
        return __('A batch number looks like B-0142 and a unit number like B-0142-03. Check what you typed.');
    }

    /** "B-0147 moved to Finishing 12 seconds ago (Admin). Scanning again moves it on to Put in stock." */
    public static function recentMove(string $batch, string $to, int $seconds, string $who, string $next): string
    {
        return __(':batch moved to :to :ago (:who). Scanning again moves it on to :next.', [
            'batch' => $batch, 'to' => $to, 'ago' => self::ago($seconds), 'who' => $who, 'next' => $next,
        ]);
    }

    /** "B-0147 has moved since you scanned it: it is now in Finishing. Scan it again to move it on." */
    public static function movedSince(string $batch, string $now): string
    {
        return __(':batch has moved since you scanned it: it is now in :now. Scan it again to move it on.', ['batch' => $batch, 'now' => $now]);
    }

    /** "B-0147 has changed since you scanned it: it now holds 6 units. Scan it again to move them on." (a ticket whose batch lost or gained units) */
    public static function changedSince(string $batch, int $units): string
    {
        return __(':batch has changed since you scanned it: it now holds :units. Scan it again to move them on.', ['batch' => $batch, 'units' => self::units($units)]);
    }

    /** "The phases have changed since you scanned. B-0147 now goes to Quality check." */
    public static function phasesChanged(string $batch, string $next): string
    {
        return __('The phases have changed since you scanned. :batch now goes to :next.', ['batch' => $batch, 'next' => $next]);
    }

    /** "Denim Jacket was deleted, so B-0148 can't be put in stock." */
    public static function productDeleted(string $product, string $batch): string
    {
        return __(':product was deleted, so :batch can\'t be put in stock.', ['product' => $product, 'batch' => $batch]);
    }

    /** The title of a fast result, of a unit or a ticket: "B-0147-04 moved to Finishing", "B-0147 moved to Finishing" (INV-17-i, INV-34). */
    public static function movedTitle(string $code, string $to): string
    {
        return __(':code moved to :to', ['code' => $code, 'to' => $to]);
    }

    /** "B-0147-03 put in stock", "B-0155 put in stock" */
    public static function stockedTitle(string $code): string
    {
        return __(':code put in stock', ['code' => $code]);
    }

    /**
     * The fast result's line: "1 unit · Denim Jacket · Indigo · S · joined batch B-0155 (now 4 units)", "7 units · Denim Jacket · Indigo · S"
     * when `$detail` is null (a ticket that moved on alone).
     */
    public static function resultLine(int $units, string $product, string $variant, ?string $detail): string
    {
        $line = __(':units · :product · :variant', ['units' => self::units($units), 'product' => $product, 'variant' => $variant]);

        return $detail === null ? $line : __(':line · :detail', ['line' => $line, 'detail' => $detail]);
    }

    /** "joined batch B-0155 (now 4 units)" */
    public static function lineJoined(string $holder, int $units): string
    {
        return __('joined batch :holder (now :units)', ['holder' => $holder, 'units' => self::units($units)]);
    }

    /** "new batch B-0155, split from B-0147" */
    public static function lineSplit(string $new, string $from): string
    {
        return __('new batch :new, split from :from', ['new' => $new, 'from' => $from]);
    }

    /** "batch B-0147 (now 1 unit)": the batch's last unit, which moved on with its batch. */
    public static function lineMovedOn(string $batch, int $units): string
    {
        return __('batch :batch (now :units)', ['batch' => $batch, 'units' => self::units($units)]);
    }

    /** "Indigo S goes from 0 to 1" */
    public static function lineShelf(string $variant, int $now, int $after): string
    {
        return __(':variant goes from :now to :after', ['variant' => $variant, 'now' => self::number($now), 'after' => self::number($after)]);
    }

    /** Who made a move whose account was deleted since. */
    public static function someone(): string
    {
        return __('someone');
    }

    /** "12 seconds ago", "1 second ago", "1 minute ago". */
    private static function ago(int $seconds): string
    {
        $seconds = max(0, $seconds);

        return $seconds < 60
            ? trans_choice('{0} just now|{1} :count second ago|[2,*] :count seconds ago', $seconds, ['count' => $seconds])
            : trans_choice('{1} :count minute ago|[2,*] :count minutes ago', intdiv($seconds, 60), ['count' => intdiv($seconds, 60)]);
    }

    /** "1 unit", "9 units", "1,200 units". */
    private static function units(int $units): string
    {
        return $units === 1 ? __('1 unit') : __(':units units', ['units' => self::number($units)]);
    }

    private static function number(int $number): string
    {
        return (string) Number::format($number, locale: 'en');
    }

    private static function day(CarbonInterface $on): string
    {
        return $on->format('j M Y');
    }
}
