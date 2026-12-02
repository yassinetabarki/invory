<?php

declare(strict_types=1);

namespace App\Domain\Orders;

use App\Domain\Costing\Decimals;
use Brick\Math\BigDecimal;
use Brick\Math\RoundingMode;
use InvalidArgumentException;

/**
 * The money of an order's saved lines: one line's unit price × its current quantity, and their sum.
 *
 * Pure PHP (ADR-0004). The rules are frozen by INV-39 and the invory-costing-domain skill: a line's unit price is the product's
 * selling price at save and never changes on Edit; a null unit price is "No price" and contributes nothing; `0.0000` is a real
 * price; every result is exact at scale 4, never rounded and never a float. A quantity below 1 is refused.
 */
final class OrderPrices
{
    private const SCALE = 4;

    /**
     * One line's saved unit price × its current quantity, scale 4. Null when the line has no price.
     *
     * @throws InvalidArgumentException If the quantity is below 1, or the price is malformed or negative.
     */
    public function lineTotal(?string $unitPrice, int $quantity): ?string
    {
        if ($quantity < 1) {
            throw new InvalidArgumentException(sprintf('quantity must be at least 1, got %d.', $quantity));
        }

        if ($unitPrice === null) {
            return null;
        }

        $price = Decimals::parseNonNegative($unitPrice, 'unitPrice');

        return $price->multipliedBy($quantity)->toScale(self::SCALE, RoundingMode::Unnecessary)->toString();
    }

    /**
     * The order's total: every line's saved unit price × its current quantity, summed; null when no line has a price. Lines
     * without a price are left out, so a `0.0000` line is still a priced line.
     *
     * @param  iterable<array{unit_price: string|null, quantity: int}>  $lines
     *
     * @throws InvalidArgumentException If a line's quantity is below 1, or a price is malformed or negative.
     */
    public function total(iterable $lines): ?string
    {
        $total = BigDecimal::zero();
        $priced = false;

        foreach ($lines as $line) {
            $lineTotal = $this->lineTotal($line['unit_price'], $line['quantity']);

            if ($lineTotal === null) {
                continue;
            }

            $total = $total->plus($lineTotal);
            $priced = true;
        }

        return $priced ? $total->toScale(self::SCALE, RoundingMode::Unnecessary)->toString() : null;
    }
}
