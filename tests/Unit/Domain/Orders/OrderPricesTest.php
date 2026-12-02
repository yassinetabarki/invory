<?php

use App\Domain\Orders\OrderPrices;

// Rules: a line's total is its saved unit price × its current quantity at scale 4; null is "No price" and is left out; 0.0000 is a
// real price; a quantity below 1 is refused (INV-39, AC-2).

/** One line as the snapshot reads it. */
function orderPriceLine(?string $unitPrice, int $quantity): array
{
    return ['unit_price' => $unitPrice, 'quantity' => $quantity];
}

it('sums the card\'s order: 50 × 89.0000 + 30 × 69.0000 = 6520.0000', function () {
    expect((new OrderPrices)->total([orderPriceLine('89.0000', 50), orderPriceLine('69.0000', 30)]))->toBe('6520.0000');
});

it('computes one line at scale 4 whatever the price scale', function (string $unitPrice, int $quantity, string $total) {
    expect((new OrderPrices)->lineTotal($unitPrice, $quantity))->toBe($total);
})->with([
    'scale 0' => ['89', 1, '89.0000'],
    'scale 1' => ['24.5', 3, '73.5000'],
    'scale 4' => ['69.0000', 30, '2070.0000'],
    'zero price' => ['0', 7, '0.0000'],
]);

it('is exact: no float artifacts', function () {
    expect((new OrderPrices)->lineTotal('0.1', 3))->toBe('0.3000')
        ->and((new OrderPrices)->lineTotal('0.0001', 1_000_000))->toBe('100.0000');
});

it('leaves a line with no price out, and sums the priced ones', function () {
    $prices = new OrderPrices;

    expect($prices->lineTotal(null, 30))->toBeNull()
        ->and($prices->total([orderPriceLine(null, 30)]))->toBeNull()
        ->and($prices->total([]))->toBeNull()
        ->and($prices->total([orderPriceLine(null, 30), orderPriceLine('69.0000', 30)]))->toBe('2070.0000')
        ->and($prices->total([orderPriceLine('89.0000', 50), orderPriceLine(null, 1)]))->toBe('4450.0000');
});

it('counts 0.0000 as a real price, never as no price', function () {
    $prices = new OrderPrices;

    expect($prices->total([orderPriceLine('0.0000', 30), orderPriceLine(null, 1)]))->toBe('0.0000')
        ->and($prices->total([orderPriceLine('0', 30)]))->toBe('0.0000');
});

it('refuses a quantity below one, with or without a price', function (int $quantity) {
    $prices = new OrderPrices;

    expect(fn () => $prices->lineTotal('89.0000', $quantity))->toThrow(InvalidArgumentException::class, 'quantity')
        ->and(fn () => $prices->lineTotal(null, $quantity))->toThrow(InvalidArgumentException::class, 'quantity')
        ->and(fn () => $prices->total([orderPriceLine('89.0000', $quantity)]))->toThrow(InvalidArgumentException::class, 'quantity')
        ->and(fn () => $prices->total([orderPriceLine(null, $quantity)]))->toThrow(InvalidArgumentException::class, 'quantity');
})->with([
    'zero' => [0],
    'negative' => [-4],
]);

it('refuses a malformed or negative unit price', function (string $unitPrice) {
    expect(fn () => (new OrderPrices)->lineTotal($unitPrice, 1))->toThrow(InvalidArgumentException::class);
})->with([
    'not a number' => ['abc'],
    'exponent' => ['1e3'],
    'padding' => [' 89.0000'],
    'lone point' => ['.5'],
    'negative' => ['-0.0001'],
]);
