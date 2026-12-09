<?php

declare(strict_types=1);

namespace App\Services\Production;

use App\Enums\OrderLineSizeMode;
use App\Enums\ProductionBatchMoveKind;
use App\Enums\ProductionBatchMoveOutcome;
use App\Models\Order;
use App\Models\OrderLine;
use App\Models\Product;
use App\Models\ProductionBatch;
use App\Models\ProductionBatchMove;
use App\Models\ProductRestock;
use App\Services\Orders\OrderBook;
use App\Services\Orders\OrderLineSizing;
use App\Services\Products\FinishedStock;
use App\Services\Products\ProductSizes;
use App\Services\Workshops\CurrentWorkshop;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\Relation;
use Illuminate\Support\Collection;

/**
 * The live board's answer (INV-40-b and INV-40-c, AC-2 to AC-5): the production records by step (batches, and pieces since INV-42), the
 * day's Put in stock counter and the two-minute pills, the open orders of the last 48 hours with their shelf line and the older ones
 * still waiting. Read-only; the workshop scope limits every query to the current workshop (the controller runs it under
 * {@see CurrentWorkshop}). Every figure, cap and "just" word is worked out here, never on the page. Whole units and whole days only: no
 * money, no BigDecimal, no float.
 */
final readonly class LiveBoard
{
    /** The most record cards a step sends (a batch's or a piece's); the rest live in `more`. */
    public const CARDS_PER_STEP = 3;

    /** The most record cards a step sends at 4 steps while no column is compact: the wider photo cards only fit two. */
    public const FOUR_STEP_CARDS = 2;

    /** More than this many records in one step switches every column to the compact card. */
    public const COMPACT_OVER = 5;

    /** The 5 to 7 steps that narrow the columns (the whole path, In cutting included). */
    public const NARROW_MIN_STEPS = 5;

    public const NARROW_MAX_STEPS = 7;

    /** How long "Just moved", "Just started" and "Just arrived" stay, in seconds. */
    public const JUST_SECONDS = 120;

    /** The rolling window of New, in hours: recorded at or after it is new, one second older is waiting (AC-3). */
    public const NEW_WINDOW_HOURS = 48;

    /** The most new order cards and waiting lines the board sends; the rest live in `more`. */
    public const ORDER_LINES = 3;

    /** The most products a new order's card sends; the rest live in `more_products`. */
    public const PRODUCTS_PER_ORDER = 4;

    public function __construct(
        private ProductSizes $productSizes,
        private OrderBook $orderBook,
        private OrderLineSizing $sizing,
        private FinishedStock $finishedStock,
    ) {}

    /**
     * The board answer without `look` (the controller adds the link's look). Top-level keys: production, steps, compact, narrow, orders.
     *
     * @return array<string, mixed>
     */
    public function data(): array
    {
        // The grouping, the totals and the oldest date read the minimal rows only (`kind` tells a batch from a piece). The cards shown
        // are read again below with the relations they need, so 40 records never eager-load 40 products, colours and sizes (AC-5).
        /** @var Collection<int, ProductionBatch> $batches */
        $batches = ProductionBatch::query()
            ->inProduction()
            ->orderBy('phase_since')
            ->orderBy('id')
            ->get(['id', 'kind', 'product_id', 'colour_id', 'size_id', 'units', 'phase_id', 'phase_since']);

        $path = ProductionPath::current();
        $today = today();
        $now = now();

        // The columns by step, read once: `compact` (any step above five records) decides a 4-step column's cap (AC-5).
        /** @var array<int|string, Collection<int, ProductionBatch>> $columns */
        $columns = [];

        foreach ($path->steps as $step) {
            $columns[$step['ref']] = $batches
                ->filter(static fn (ProductionBatch $batch): bool => ProductionPath::refOf($batch->phase_id) === $step['ref'])
                ->values();
        }

        $compact = false;

        foreach ($columns as $column) {
            $compact = $compact || $column->count() > self::COMPACT_OVER;
        }

        $narrow = count($path->steps) >= self::NARROW_MIN_STEPS && count($path->steps) <= self::NARROW_MAX_STEPS;
        $cardCap = $this->cardCap(count($path->steps), $compact);

        /** @var list<array{step: array{ref: 'cutting'|int, name: string}, mine: Collection<int, ProductionBatch>, cards: Collection<int, ProductionBatch>}> $groups */
        $groups = [];
        /** @var list<int> $shownIds */
        $shownIds = [];

        foreach ($path->steps as $step) {
            $mine = $columns[$step['ref']];
            $cards = $mine->take($cardCap)->values();

            foreach ($cards as $batch) {
                $shownIds[] = $batch->id;
            }

            $groups[] = ['step' => $step, 'mine' => $mine, 'cards' => $cards];
        }

        // Only the shown cards (at most 3 per step, 2 at 4 steps until compact) load their product, colour and size: one query for those rows, one per relation.
        /** @var Collection<int, ProductionBatch> $loaded */
        $loaded = ProductionBatch::query()
            ->whereIn('id', $shownIds)
            ->with(['product' => static function (BelongsTo $relation): void {
                $relation->withTrashed();
            }, 'colour', 'size'])
            ->get();

        /** @var array<int, ProductionBatch> $shown */
        $shown = [];

        foreach ($loaded as $batch) {
            $shown[$batch->id] = $batch;
        }

        // One read for every shown product's sizes: each card asks for its product's flags below, never one query per card.
        $this->productSizes->forProducts(array_map(static fn (ProductionBatch $batch): Product => $batch->product, $loaded->all()));

        $latest = $this->latestMoves(array_values($shown));
        $steps = [];

        foreach ($groups as $group) {
            $pieces = $group['mine']->filter(static fn (ProductionBatch $batch): bool => $batch->isPiece())->count();

            $steps[] = [
                'ref' => $group['step']['ref'],
                'name' => $group['step']['name'],
                'units' => (int) $group['mine']->sum('units'),
                'batches' => $group['mine']->count() - $pieces,
                'pieces' => $pieces,
                'more' => max(0, $group['mine']->count() - $cardCap),
                'cards' => $group['cards']
                    ->map(fn (ProductionBatch $batch): array => $this->card($shown[$batch->id], $latest[$batch->id] ?? null, $today, $now))
                    ->all(),
            ];
        }

        $oldest = $batches->first();
        $pieces = $batches->filter(static fn (ProductionBatch $batch): bool => $batch->isPiece())->count();

        return [
            'production' => [
                'units' => (int) $batches->sum('units'),
                'batches' => $batches->count() - $pieces,
                'pieces' => $pieces,
                'products' => $batches->pluck('product_id')->unique()->count(),
                'oldest_since' => $oldest === null ? null : $oldest->phase_since->toDateString(),
                'put_in_stock_today' => $this->putInStockToday(),
            ],
            'steps' => $steps,
            'compact' => $compact,
            'narrow' => $narrow,
            'orders' => $this->orders($today, $now),
        ];
    }

    /**
     * The most batch cards a step sends (AC-5): four steps keep two photo cards while no column is compact, the only path where the cap
     * varies. A compact board shrinks the cards to three, and one to three steps or the narrow five to seven send three.
     */
    private function cardCap(int $steps, bool $compact): int
    {
        return $steps === 4 && ! $compact ? self::FOUR_STEP_CARDS : self::CARDS_PER_STEP;
    }

    /**
     * The orders half of the board (INV-40-c, AC-3 and AC-5): the open orders still waiting for production, split by the rolling 48-hour
     * window of their `created_at`. New sends its newest three as cards and the head counts every order of the window; Waiting sends its
     * oldest three by order date as lines. An order with any delivered unit is in neither list. Whole units and whole days only.
     *
     * @return array<string, array<string, mixed>>
     */
    private function orders(CarbonInterface $today, CarbonInterface $now): array
    {
        $windowStart = $now->copy()->subHours(self::NEW_WINDOW_HOURS);

        // The head of New reads every order of the window in one aggregate (PostgreSQL returns sums as strings; a sum over no rows is null).
        $head = OrderLine::query()
            ->whereIn('order_id', Order::query()->notStarted()->where('created_at', '>=', $windowStart)->select('id'))
            ->selectRaw('COUNT(DISTINCT order_id) as orders, SUM(quantity - delivered - cancelled) as units')
            ->toBase()
            ->first();

        // One count for Waiting: its head reads every older order, not only the lines sent.
        $waitingCount = Order::query()->notStarted()->where('created_at', '<', $windowStart)->count();

        // Only the three cards shown load their lines, colours, sizes and client; the rest of the window is the head's figures.
        /** @var Collection<int, Order> $new */
        $new = Order::query()
            ->notStarted()
            ->where('created_at', '>=', $windowStart)
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->limit(self::ORDER_LINES)
            ->with($this->orderBook->boardRelations())
            ->get();

        $shelf = $this->shelfOf($new);

        // Only the three waiting lines shown load their lines (their units To deliver) and their client (her city).
        /** @var Collection<int, Order> $waiting */
        $waiting = Order::query()
            ->notStarted()
            ->where('created_at', '<', $windowStart)
            ->orderBy('ordered_on')
            ->orderBy('id')
            ->limit(self::ORDER_LINES)
            ->with([
                'clientRecord',
                'lines' => fn (Relation $lines) => $lines->select(['id', 'order_id', 'quantity', 'delivered', 'cancelled']),
            ])
            ->get();

        $newCount = (int) ($head->orders ?? 0);

        return [
            'new' => [
                'count' => $newCount,
                'units' => (int) ($head->units ?? 0),
                'cards' => $new->map(fn (Order $order): array => $this->orderCard($order, $shelf, $today, $now))->all(),
                'more' => max(0, $newCount - $new->count()),
            ],
            'waiting' => [
                'count' => $waitingCount,
                'lines' => $waiting->map(fn (Order $order): array => [
                    'client' => $order->client,
                    'city' => $order->clientRecord?->city,
                    'units' => $order->unitsToDeliver(),
                    'waiting_days' => (int) $order->ordered_on->diffInDays($today),
                ])->all(),
                'more' => max(0, $waitingCount - $waiting->count()),
            ],
        ];
    }

    /**
     * A new order's card (AC-3): who and where, the units, up to four products in line order, the labels, the pill and the shelf line.
     * The city is her own, never the order's delivery city; a legacy order without a client record sends no city.
     *
     * @param  array<int, array<int, array<int, int>>>  $shelf  product id → colour id → size id → units on the shelf now
     * @return array<string, mixed>
     */
    private function orderCard(Order $order, array $shelf, CarbonInterface $today, CarbonInterface $now): array
    {
        $products = $this->orderProducts($order);
        $units = $order->unitsToDeliver();

        return [
            'client' => $order->client,
            'city' => $order->clientRecord?->city,
            'units' => $units,
            'products' => array_slice($products, 0, self::PRODUCTS_PER_ORDER),
            'more_products' => max(0, count($products) - self::PRODUCTS_PER_ORDER),
            'ordered_label' => $order->ordered_on->toDateString() === $today->toDateString() ? 'today' : $order->ordered_on->format('j M'),
            'recorded_label' => $this->recordedLabel($order->created_at, $today),
            'waiting_days' => (int) $order->ordered_on->diffInDays($today),
            'just_arrived' => $this->arrivedJustNow($order, $now),
            'shelf' => ['covered' => $this->covered($order, $shelf), 'ordered' => $units],
        ];
    }

    /**
     * The products of a new order's card (AC-3, AC-5): one per line in line order, its colours in the line's colour order, each with the
     * units still To deliver and its sizes that still have some (`[]` for a One size line). A line, a colour or a size with nothing left
     * To deliver sends nothing.
     *
     * @return list<array<string, mixed>>
     */
    private function orderProducts(Order $order): array
    {
        $products = [];

        foreach ($order->lines as $line) {
            $oneSize = $this->sizing->forLine($line) !== OrderLineSizeMode::BySize;

            /** @var array<int, array{name: string, units: int, sizes: list<array{label: string, units: int}>}> $colours */
            $colours = [];
            $units = 0;

            foreach ($line->sizes as $row) {
                $toDeliver = $row->to_deliver;

                if ($toDeliver <= 0) {
                    continue;
                }

                $colours[$row->colour_id] ??= ['name' => (string) $row->getAttribute('colour_name'), 'units' => 0, 'sizes' => []];
                $colours[$row->colour_id]['units'] += $toDeliver;

                if (! $oneSize) {
                    $colours[$row->colour_id]['sizes'][] = ['label' => (string) $row->getAttribute('size_label'), 'units' => $toDeliver];
                }

                $units += $toDeliver;
            }

            if ($units === 0) {
                continue;
            }

            $products[] = [
                'name' => $line->product->name,
                'deleted' => $line->product->trashed(),
                'one_size' => $oneSize,
                'colours' => array_values($colours),
            ];
        }

        return $products;
    }

    /**
     * The finished units now, by product, colour and size, for the new cards' products in one read (AC-3). The shelf is never set aside:
     * two orders compare their own rows against the same units.
     *
     * @param  Collection<int, Order>  $orders
     * @return array<int, array<int, array<int, int>>> product id → colour id → size id → units on the shelf
     */
    private function shelfOf(Collection $orders): array
    {
        $products = $orders
            ->flatMap(fn (Order $order): array => $order->lines->map(fn (OrderLine $line): Product => $line->product)->all())
            ->all();

        $shelf = [];

        foreach ($this->finishedStock->ofMany($products) as $productId => $level) {
            foreach ($level->colours as $entry) {
                foreach ($entry['sizes'] as $size) {
                    $shelf[$productId][$entry['colour']->id][$size['size']->id] = $size['units'];
                }
            }
        }

        return $shelf;
    }

    /**
     * The units of this order the shelf holds now (AC-3): each colour and size row compared with the finished stock, the smaller counted.
     *
     * @param  array<int, array<int, array<int, int>>>  $shelf
     */
    private function covered(Order $order, array $shelf): int
    {
        $covered = 0;

        foreach ($order->lines as $line) {
            foreach ($line->sizes as $row) {
                $covered += min($row->to_deliver, $shelf[$line->product_id][$row->colour_id][$row->size_id] ?? 0);
            }
        }

        return $covered;
    }

    /** The recorded day on Invory's day (AC-3): "today 14:31", "yesterday 14:31", or "28 Oct 14:31" before that. */
    private function recordedLabel(CarbonInterface $created, CarbonInterface $today): string
    {
        $time = $created->format('H:i');

        return match (true) {
            $created->toDateString() === $today->toDateString() => 'today '.$time,
            $created->toDateString() === $today->copy()->subDay()->toDateString() => 'yesterday '.$time,
            default => $created->format('j M').' '.$time,
        };
    }

    /** Whether the order was recorded within 2 minutes of the "Just arrived" pill (AC-3): the batch pills' window, inclusive. */
    private function arrivedJustNow(Order $order, CarbonInterface $now): bool
    {
        $age = $now->getTimestamp() - $order->created_at->getTimestamp();

        return $age >= 0 && $age <= self::JUST_SECONDS;
    }

    /**
     * The units Put in stock today, from Progress or from Scan, and never a manual restock: the restock names a production move
     * (INV-40-a), and an undone restock drops out.
     */
    private function putInStockToday(): int
    {
        return (int) ProductRestock::query()
            ->whereNotNull('production_batch_move_id')
            ->whereDate('restocked_on', today())
            ->whereNull('undone_at')
            ->sum('units');
    }

    /**
     * A record's card (AC-2, AC-5): its number (a batch's B-0147, a piece's P-0007), product, colour, size, whole units, whole days in
     * its step and its pill.
     *
     * @return array<string, mixed>
     */
    private function card(ProductionBatch $batch, ?ProductionBatchMove $latest, CarbonInterface $today, CarbonInterface $now): array
    {
        return [
            'number' => $batch->label,
            'piece' => $batch->isPiece(),
            'product' => [
                'name' => $batch->product->name,
                'deleted' => $batch->product->trashed(),
                'photo_url' => $batch->product->photo_url,
            ],
            'colour' => [
                'name' => $batch->colour->name,
                'swatch' => $batch->colour->swatch,
            ],
            'size' => ['label' => $batch->size->label],
            'one_size' => $this->productSizes->of($batch->product)->oneSize,
            'units' => $batch->units,
            'since_days' => (int) $batch->phase_since->diffInDays($today),
            'just' => $this->just($batch, $latest, $now),
        ];
    }

    /**
     * The pill of a record (AC-4): its latest Start or whole-batch Forward/Back move inside two minutes. A start reads "started" while the
     * record is still In cutting; a forward or back reads "moved". A split, a joined move and every other entry are never read, so a later
     * one never hides a real move.
     */
    private function just(ProductionBatch $batch, ?ProductionBatchMove $latest, CarbonInterface $now): ?string
    {
        if ($latest === null) {
            return null;
        }

        $age = $now->getTimestamp() - $latest->created_at->getTimestamp();

        if ($age < 0 || $age > self::JUST_SECONDS) {
            return null;
        }

        if ($latest->kind === ProductionBatchMoveKind::Start) {
            return $batch->isInCutting() ? 'started' : null;
        }

        return 'moved';
    }

    /**
     * The latest Start or whole-batch (outcome = moved) Forward/Back move of each shown record, in one query. Splits and joins are left
     * out: a joined move on a target that itself moved a minute earlier must not mask "Just moved".
     *
     * @param  list<ProductionBatch>  $batches
     * @return array<int, ProductionBatchMove> batch id → its latest move
     */
    private function latestMoves(array $batches): array
    {
        if ($batches === []) {
            return [];
        }

        $ids = array_map(static fn (ProductionBatch $batch): int => $batch->id, $batches);
        $latest = [];

        /** @var Collection<int, ProductionBatchMove> $moves */
        $moves = ProductionBatchMove::query()
            ->whereIn('production_batch_id', $ids)
            ->whereIn('kind', [
                ProductionBatchMoveKind::Start->value,
                ProductionBatchMoveKind::Forward->value,
                ProductionBatchMoveKind::Back->value,
            ])
            ->where(static fn (Builder $query): Builder => $query
                ->where('kind', ProductionBatchMoveKind::Start->value)
                ->orWhere('outcome', ProductionBatchMoveOutcome::Moved->value))
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->get(['id', 'production_batch_id', 'kind', 'outcome', 'created_at']);

        foreach ($moves as $move) {
            $latest[$move->production_batch_id] ??= $move;
        }

        return $latest;
    }
}
