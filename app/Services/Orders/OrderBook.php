<?php

declare(strict_types=1);

namespace App\Services\Orders;

use App\Enums\OrderStatus;
use App\Enums\OrderStatusFilter;
use App\Models\Colour;
use App\Models\Order;
use App\Models\OrderLine;
use App\Models\Product;
use App\Models\Size;
use App\Services\Products\ProductSizes;
use App\Services\Products\ProductSizeSet;
use Closure;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\Relation;

/**
 * The Eloquent side of the Orders pages (S-48): the list query with its search, and the products of Edit order's lines (INV-13).
 * Nothing here reads or writes materials, stock history or sales, and nothing does maths: the units of an order are an integer SQL sum.
 */
final readonly class OrderBook
{
    public function __construct(private ProductSizes $productSizes, private OrderLineSizing $sizing) {}

    /** The columns of a product the order resources read (`status` and `deleted_at` included, strict models); `category_id` for its sizes; `photo_path` for Edit order's photos (INV-13); `selling_price` for the form prices (INV-39). */
    private const PRODUCT_COLUMNS = ['id', 'sku', 'name', 'status', 'deleted_at', 'category_id', 'photo_path', 'selling_price'];

    /**
     * The list: orders of that delivery state and, when given, that hand-set order status (INV-32-e), and of that client when given,
     * matching the search (client, note, or a line's product name or SKU), with what
     * the order resources read: the lines in the order entered, each with its product (soft-deleted ones
     * included), the units sum, and the client record behind `client_details` (INV-38: one query for the page).
     * Only the product columns the resources use; `deleted_at` and `status` are among them.
     *
     * INV-38-b: Date sorts by `ordered_on` then `id` in the chosen direction (default newest first). Status follows the thirteen's fixed
     * order through a bound CASE (never alphabetical), then newest first inside a status whatever the direction.
     *
     * @return Builder<Order>
     */
    public function list(
        ?string $search,
        OrderStatusFilter $status,
        ?OrderStatus $orderStatus,
        ?int $clientId = null,
        string $sort = 'date',
        string $direction = 'desc',
    ): Builder {
        // Only the two validated words reach the SQL; a caller passing anything else gets the default (the request refuses it first).
        $sort = $sort === 'status' ? 'status' : 'date';
        $direction = $direction === 'asc' ? 'asc' : 'desc';

        return Order::query()
            // INV-4: one client's orders (her page, the Orders list's Client filter).
            ->when($clientId !== null, fn (Builder $orders) => $orders->where('client_id', $clientId))
            ->when($status === OrderStatusFilter::Open, fn (Builder $orders) => $orders->open())
            ->when($status === OrderStatusFilter::Delivered, fn (Builder $orders) => $orders->delivered())
            ->when($status === OrderStatusFilter::Cancelled, fn (Builder $orders) => $orders->cancelled())
            // INV-32-e: the hand-set word; null is "All statuses".
            ->when($orderStatus !== null, fn (Builder $orders) => $orders->where('order_status', $orderStatus))
            ->search($search)
            ->when(
                $sort === 'status',
                fn (Builder $orders): Builder => self::statusFirst($orders, $direction),
                fn (Builder $orders): Builder => $orders->orderBy('ordered_on', $direction)->orderBy('id', $direction),
            )
            ->with([...$this->lineRelations(), 'clientRecord'])
            ->withSum('lines', 'quantity');
    }

    /**
     * Status first: the thirteen's fixed order through a bound CASE, then newest first inside a status in both directions (INV-38-b).
     *
     * @param  Builder<Order>  $orders
     * @return Builder<Order>
     */
    private static function statusFirst(Builder $orders, string $direction): Builder
    {
        $cases = [];
        $bindings = [];

        foreach (OrderStatus::cases() as $position => $case) {
            $cases[] = 'WHEN ? THEN '.$position;
            $bindings[] = $case->value;
        }

        return $orders
            ->orderByRaw('CASE order_status '.implode(' ', $cases).' END '.($direction === 'asc' ? 'asc' : 'desc'), $bindings)
            ->orderByDesc('ordered_on')
            ->orderByDesc('id');
    }

    /**
     * The figures above the list (INV-14): the open orders and their units To deliver, whatever the search or the filter. Delivered and
     * Cancelled units never count. One query; whole units, cast to int (PostgreSQL returns sums as strings, a sum over no rows is null).
     *
     * @return array{open_orders: int, to_deliver: int}
     */
    public function openTotals(): array
    {
        $row = OrderLine::query()
            ->whereIn('order_id', Order::query()->open()->select('id'))
            ->selectRaw('COUNT(DISTINCT order_id) as open_orders, SUM(quantity - delivered - cancelled) as to_deliver')
            ->toBase()
            ->first();

        return [
            'open_orders' => (int) ($row->open_orders ?? 0),
            'to_deliver' => (int) ($row->to_deliver ?? 0),
        ];
    }

    /** Any order at all in the workshop, whatever its status: tells "No orders yet" from "No open orders". */
    public function hasOrders(): bool
    {
        return Order::query()->exists();
    }

    /**
     * What an order resource reads, for an order read by route-model binding (the order page, with its client, and the edit page).
     */
    public function load(Order $order, bool $withClient = false): Order
    {
        // INV-4: the client (`client_details`) only for the order page's client line; the lists load it themselves in `list()` (INV-38),
        // and Edit order reads `client_id` and the name the order keeps, so it stays within its query budget.
        $order->load($withClient ? [...$this->lineRelations(), 'clientRecord'] : $this->lineRelations());

        // The units are the sum of the loaded lines' whole quantities: no query of their own (the page stays within its query budget).
        return $order->setAttribute('lines_sum_quantity', $order->lines->sum('quantity'));
    }

    /**
     * What the live board's order cards read (INV-40-c): the same lines with their products (soft-deleted ones included), colours and
     * sizes as the Orders list, plus the client record behind the card's own city. Never a second definition of the line relations.
     *
     * @return array<array-key, mixed> relation name => its eager-load constraints, as `with()` takes them
     */
    public function boardRelations(): array
    {
        return [...$this->lineRelations(), 'clientRecord'];
    }

    /**
     * What the order resources read of the lines, in a fixed number of queries however many orders and lines there are: the lines, their
     * products (narrowed) and the size rows. The sizes' labels and whether the product is One size (`OrderLineSizing`) are subselects
     * of those queries, not queries of their own, so an order page stays within the query budget.
     *
     * @return array<string, Closure(Relation<*, *, *>): mixed>
     */
    private function lineRelations(): array
    {
        return [
            'lines.product' => fn (Relation $products) => $products->select(self::PRODUCT_COLUMNS)
                ->addSelect([OrderLineSizing::IS_ONE_SIZE => $this->productIsOneSize()]),
            // INV-13-a: the colour's code, name and swatch are subselects too (`colour_code`, `colour_name`, `colour_swatch`), not a query.
            'lines.sizes' => fn (Relation $sizes) => $sizes->addSelect([
                'size_label' => Size::query()->select('label')->whereColumn('sizes.id', 'order_line_sizes.size_id'),
                'colour_code' => Colour::query()->select('code')->whereColumn('colours.id', 'order_line_sizes.colour_id'),
                'colour_name' => Colour::query()->select('name')->whereColumn('colours.id', 'order_line_sizes.colour_id'),
                'colour_swatch' => Colour::query()->select('swatch')->whereColumn('colours.id', 'order_line_sizes.colour_id'),
            ]),
        ];
    }

    /**
     * Edit order's products (INV-13): the product of each line of an order loaded by `load()`, in line order, deleted ones included,
     * each with the sizes the line counts by (INV-18-b: the product's, or for a line recorded before sizes its own "One size"), for
     * `OrderProductSearch::lines()`. No query: the lines and their products are already loaded.
     *
     * @return array{products: list<Product>, lists: array<int, ProductSizeSet>} `lists` is the sizes by product id
     */
    public function lineProducts(Order $order): array
    {
        $products = [];
        $sets = [];

        // One read for every product of the lines (the finished stock below asks for all of them, whatever a line counts by).
        $this->productSizes->forProducts($order->lines->map(fn (OrderLine $line): Product => $line->product));

        foreach ($order->lines as $line) {
            $products[] = $line->product;
            $sets[$line->product_id] = $line->countsBySize() ? $this->productSizes->of($line->product) : $this->sizing->ownSizes($line);
        }

        return ['products' => $products, 'lists' => $sets];
    }

    /**
     * 1 when the product's only size is the workshop's flagged One size, else 0: a subselect of a query on `products` (what
     * `OrderLineSizing::forProduct()` reads, from `product_sizes` and `sizes.is_one_size`).
     *
     * @return Builder<Size>
     */
    private function productIsOneSize(): Builder
    {
        return Size::query()->selectRaw('count(*)')
            ->join('product_sizes', 'product_sizes.size_id', '=', 'sizes.id')
            ->whereColumn('product_sizes.product_id', 'products.id')
            ->where('sizes.is_one_size', true);
    }
}
