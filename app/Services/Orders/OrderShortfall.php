<?php

declare(strict_types=1);

namespace App\Services\Orders;

use App\Enums\OrderLineSizeMode;
use App\Models\OrderLine;
use App\Models\OrderLineSize;
use App\Services\Products\FinishedStockLevel;

/**
 * How short an order line is (INV-42, AC-1 and AC-2): the one rule the tracker's rows and caption and the Start batch window's pre-fill
 * read. A row is short by max(0, To deliver − the shelf now); a line by the sum of its rows; its start control shows only when the line
 * counts by size or is One size, its product is not deleted and it is short. Everything is read from the lines and the shelf the caller
 * has already loaded: no query here.
 */
final readonly class OrderShortfall
{
    public function __construct(private OrderLineSizing $sizing) {}

    /** What one colour and size is short of: never below 0. */
    public function row(int $toDeliver, int $onShelf): int
    {
        return max(0, $toDeliver - $onShelf);
    }

    /**
     * The line's caption's figures, from its product's shelf now: the sum of its rows' short and whether the line can start.
     *
     * @param  array<int, array<int, int>>  $shelf  colour id → size id → units on the shelf now
     * @return array{short_total: int, can_start: bool}
     */
    public function line(OrderLine $line, array $shelf): array
    {
        $total = $this->total($line, $shelf);

        return ['short_total' => $total, 'can_start' => $this->canStart($line, $total)];
    }

    /**
     * The Start batch window opened from the line (AC-2): the shortfall typed in the grid for every colour and size of the product
     * ('' at 0, or when the line has no row for that colour and size), and the line's total and start flag. `total` is the line's
     * short_total and `startable` its can_start: a line recorded before sizes or with a deleted product keeps its total and cannot start.
     *
     * @return array{fill: array<int, array<int, string>>, total: int, startable: bool}
     */
    public function fill(OrderLine $line, FinishedStockLevel $stock): array
    {
        $shelf = $this->shelfOf($stock);
        $toDeliver = [];

        foreach ($line->sizes as $row) {
            $toDeliver[$row->colour_id][$row->size_id] = $row->to_deliver;
        }

        $fill = [];

        foreach ($stock->colours as $colour) {
            $colourId = $colour['colour']->id;

            foreach ($colour['sizes'] as $size) {
                $sizeId = $size['size']->id;
                $short = $this->row($toDeliver[$colourId][$sizeId] ?? 0, $size['units']);
                $fill[$colourId][$sizeId] = $short === 0 ? '' : (string) $short;
            }
        }

        $total = $this->total($line, $shelf);

        return ['fill' => $fill, 'total' => $total, 'startable' => $this->canStart($line, $total)];
    }

    /**
     * @param  array<int, array<int, int>>  $shelf  colour id → size id → units
     */
    private function total(OrderLine $line, array $shelf): int
    {
        $total = 0;

        /** @var OrderLineSize $row */
        foreach ($line->sizes as $row) {
            $total += $this->row($row->to_deliver, $shelf[$row->colour_id][$row->size_id] ?? 0);
        }

        return $total;
    }

    private function canStart(OrderLine $line, int $shortTotal): bool
    {
        return $shortTotal > 0
            && ! $line->product->trashed()
            && $this->sizing->forLine($line) !== OrderLineSizeMode::BeforeSizes;
    }

    /**
     * @return array<int, array<int, int>> colour id → size id → units on the shelf now
     */
    private function shelfOf(FinishedStockLevel $stock): array
    {
        $shelf = [];

        foreach ($stock->colours as $colour) {
            foreach ($colour['sizes'] as $size) {
                $shelf[$colour['colour']->id][$size['size']->id] = $size['units'];
            }
        }

        return $shelf;
    }
}
