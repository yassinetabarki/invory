<?php

declare(strict_types=1);

namespace App\Services\Production;

use App\Models\ProductionUnit;

/**
 * Every list of unit codes, written one way (INV-17, AC-3): a run of three or more numbers in a row is one item, both ends in full
 * ("B-0149-01 to B-0149-06"); any other number is a single item, the first item of the list in full and later singles as their
 * number only ("B-0147-01, 02, 04, 05, 07, 08 and 10"). Past 10 items the first 10 and "and N more" (N counts the codes left out).
 * Pure: no queries, no framework, so a unit test can pin it.
 */
final readonly class UnitCodeList
{
    /** The most items a list shows before it says "and N more". */
    public const MAX_ITEMS = 10;

    /** A run of this many numbers in a row is written "first to last". */
    private const RUN = 3;

    /**
     * The numbers `$from` to `$to` in a row, written as {@see self::of()} writes them, without building a list of a million numbers.
     */
    public static function between(int $startNumber, int $startedUnits, int $from, int $to): string
    {
        if ($to - $from + 1 < self::RUN) {
            return self::of($startNumber, $startedUnits, $to < $from ? [] : range($from, $to));
        }

        return ProductionUnit::labelFor($startNumber, $from, $startedUnits).' to '.ProductionUnit::labelFor($startNumber, $to, $startedUnits);
    }

    /**
     * @param  int  $startNumber  the start's batch number (the 147 of B-0147)
     * @param  int  $startedUnits  the units the start began with (three digits at 100 or more)
     * @param  list<int>  $numbers  the units' numbers; sorted and de-duplicated here
     */
    public static function of(int $startNumber, int $startedUnits, array $numbers): string
    {
        $numbers = array_values(array_unique($numbers));
        sort($numbers);

        if ($numbers === []) {
            return '';
        }

        $label = static fn (int $number): string => ProductionUnit::labelFor($startNumber, $number, $startedUnits);
        $items = [];
        $i = 0;

        while ($i < count($numbers)) {
            $j = $i;

            while ($j + 1 < count($numbers) && $numbers[$j + 1] === $numbers[$j] + 1) {
                $j++;
            }

            if ($j - $i + 1 >= self::RUN) {
                $items[] = ['text' => $label($numbers[$i]).' to '.$label($numbers[$j]), 'codes' => $j - $i + 1, 'single' => null];
            } else {
                for ($k = $i; $k <= $j; $k++) {
                    $items[] = ['text' => $label($numbers[$k]), 'codes' => 1, 'single' => $numbers[$k]];
                }
            }

            $i = $j + 1;
        }

        $listed = array_slice($items, 0, self::MAX_ITEMS);
        $texts = [];

        foreach ($listed as $index => $item) {
            // A single after the first item is its bare number: the part of its code after the last dash.
            $texts[] = $index > 0 && $item['single'] !== null ? substr($item['text'], (int) strrpos($item['text'], '-') + 1) : $item['text'];
        }

        $left = count($numbers) - array_sum(array_column($listed, 'codes'));

        if ($left > 0) {
            return implode(', ', $texts)." and {$left} more";
        }

        $last = array_pop($texts);

        return $texts === [] ? $last : implode(', ', $texts).' and '.$last;
    }
}
