<?php

use App\Services\Production\UnitCodeList;

/*
|--------------------------------------------------------------------------
| Listing unit codes (INV-17-b, AC-3)
|--------------------------------------------------------------------------
|
| One rule everywhere: a run of three or more in a row is "first to last"; any other number is a single, the first item in full
| and later singles as their number only; past 10 items the first 10 and "and N more" (N counts the codes left out).
*/

it('writes a list of unit codes the one way', function (int $start, int $started, array $numbers, string $expected) {
    expect(UnitCodeList::of($start, $started, $numbers))->toBe($expected);
})->with([
    'a run' => [149, 6, [1, 2, 3, 4, 5, 6], 'B-0149-01 to B-0149-06'],
    'one code' => [149, 6, [1], 'B-0149-01'],
    'two in a row are no run' => [147, 10, [1, 2], 'B-0147-01 and 02'],
    'singles after the first' => [147, 10, [1, 2, 4, 5, 7, 8, 10], 'B-0147-01, 02, 04, 05, 07, 08 and 10'],
    'a run of three at the end of a counter' => [147, 10, [11, 12, 13], 'B-0147-11 to B-0147-13'],
    'a run, then singles' => [147, 10, [1, 2, 3, 5, 7], 'B-0147-01 to B-0147-03, 05 and 07'],
    'unsorted with a repeat' => [147, 10, [10, 1, 2, 2, 4, 5, 7, 8], 'B-0147-01, 02, 04, 05, 07, 08 and 10'],
    'three digits for a start of 130' => [158, 130, [101, 102, 103, 104, 112], 'B-0158-101 to B-0158-104 and 112'],
    'nothing' => [147, 10, [], ''],
    'exactly 10 items are all listed' => [147, 10, range(1, 19, 2), 'B-0147-01, 03, 05, 07, 09, 11, 13, 15, 17 and 19'],
    '12 items stop at 10, then and 2 more' => [147, 10, range(1, 23, 2), 'B-0147-01, 03, 05, 07, 09, 11, 13, 15, 17, 19 and 2 more'],
    'a run counts all its codes in the rest' => [
        147, 10, [...range(1, 40), ...range(42, 62, 2)],
        'B-0147-01 to B-0147-40, 42, 44, 46, 48, 50, 52, 54, 56, 58 and 2 more',
    ],
    'a run alone, cut by nothing' => [147, 10, range(1, 48), 'B-0147-01 to B-0147-48'],
]);

it('writes numbers in a row as a list would, without building one', function (int $from, int $to, string $expected) {
    expect(UnitCodeList::between(149, 6, $from, $to))->toBe($expected)
        ->and(UnitCodeList::between(149, 6, $from, $to))->toBe(UnitCodeList::of(149, 6, $from > $to ? [] : range($from, $to)));
})->with([
    'one' => [4, 4, 'B-0149-04'],
    'two' => [4, 5, 'B-0149-04 and 05'],
    'three' => [4, 6, 'B-0149-04 to B-0149-06'],
]);
