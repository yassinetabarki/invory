import { Link } from '@inertiajs/react';
import { ChevronDown, ChevronUp, Pencil, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { OrderStatusPill } from '@/components/orders/order-status-pill';
import { formatUnits } from '@/components/orders/stage-figure';
import { Button } from '@/components/ui/button';
import { useAppSettings } from '@/hooks/use-app-settings';
import { formatCount, formatDate, formatMoney } from '@/lib/format';
import { formatOrderLineCells } from '@/lib/sizes';
import { cn } from '@/lib/utils';
import { edit, show as showOrder } from '@/routes/orders';
import { show as showProduct } from '@/routes/products';
import type { Option, Order, OrderStatus } from '@/types/domain';

/** A row lists this many products; the rest collapse into "+ N more products". */
const VISIBLE_LINES = 3;

/**
 * The design widths, in the human's column order; the last is the sr-only actions column. The Total price
 * column has no width: with `table-fixed` and a `max-content` table, it sizes to its content so a long
 * amount widens it (and the table) while the other columns keep their exact widths.
 */
const COLUMN_WIDTHS: Array<number | null> = [
    112,
    168,
    120,
    184,
    96,
    172,
    260,
    null,
    168,
    112,
    200,
    96,
];

/** The design's 160 px Total baseline, kept only as the table's normal minimum width. */
const TABLE_MIN_WIDTH = COLUMN_WIDTHS.reduce<number>(
    (sum, width) => sum + (width ?? 160),
    0,
);

/**
 * A pinned column's cells get the same `max-width` as its `<col>`: with a `max-content` table the
 * browser otherwise grows a column whose content is wider (Actions), while Total stays auto.
 */
function columnMax(index: number) {
    const width = COLUMN_WIDTHS[index];

    return width === null ? undefined : { maxWidth: width };
}

export type OrdersGridSort = 'date' | 'status';

type OrdersGridProps = {
    orders: Order[];
    orderStatuses: Option<OrderStatus>[];
    sort: OrdersGridSort;
    direction: 'asc' | 'desc';
    onSort: (column: OrdersGridSort) => void;
    /** The page opens the confirm dialog; this component never deletes. */
    onDelete: (order: Order) => void;
    /** A page-owned list visit is running: five skeleton rows/cards, no empty state. */
    loading?: boolean;
};

const STICKY_HEADER = 'sticky top-0 z-40 bg-card';
const STICKY_BODY = 'sticky z-10 bg-card';

function Empty() {
    return (
        <span className="text-muted-foreground">
            <span className="sr-only">Empty</span>
            <span aria-hidden="true">—</span>
        </span>
    );
}

function SortButton({
    column,
    label,
    sort,
    direction,
    onSort,
}: {
    column: OrdersGridSort;
    label: string;
    sort: OrdersGridSort;
    direction: 'asc' | 'desc';
    onSort: (column: OrdersGridSort) => void;
}) {
    const active = sort === column;
    const Icon = direction === 'asc' ? ChevronUp : ChevronDown;

    return (
        <button
            type="button"
            aria-label={`Sort by ${column}`}
            className="inline-flex items-center gap-1 font-medium hover:text-foreground focus-visible:underline"
            onClick={() => onSort(column)}
        >
            {label}
            {active && <Icon aria-hidden="true" className="size-3.5" />}
        </button>
    );
}

function ProductLines({ order }: { order: Order }) {
    const { locale } = useAppSettings();
    const hidden = order.lines.length - VISIBLE_LINES;

    return (
        <ul className="space-y-0.5">
            {order.lines.slice(0, VISIBLE_LINES).map((line) => {
                const sizes = formatOrderLineCells(line, locale);

                return (
                    <li key={line.id} className="max-w-[260px] truncate">
                        <span className="font-mono tabular-nums">
                            {formatCount(line.quantity, locale)}
                        </span>{' '}
                        ×{' '}
                        {line.product.deleted ? (
                            line.product.name
                        ) : (
                            <Link
                                href={showProduct(line.product.id)}
                                className="font-semibold hover:underline focus-visible:underline"
                            >
                                {line.product.name}
                            </Link>
                        )}
                        {sizes !== '' && (
                            <span className="text-muted-foreground">
                                {' '}
                                ({sizes})
                            </span>
                        )}
                    </li>
                );
            })}
            {hidden > 0 && (
                <li className="text-muted-foreground">
                    + {hidden} more {hidden === 1 ? 'product' : 'products'}
                </li>
            )}
        </ul>
    );
}

function Quantity({ order }: { order: Order }) {
    const { locale } = useAppSettings();
    const parts = [
        order.to_deliver > 0
            ? `${formatCount(order.to_deliver, locale)} to deliver`
            : null,
        order.delivered > 0
            ? `${formatCount(order.delivered, locale)} delivered`
            : null,
        order.cancelled > 0
            ? `${formatCount(order.cancelled, locale)} cancelled`
            : null,
    ].filter((part): part is string => part !== null);

    return (
        <>
            <p className="font-mono tabular-nums">
                {formatUnits(order.units, locale)}
            </p>
            {parts.length > 0 && (
                <p className="text-xs text-muted-foreground">
                    {parts.join(' · ')}
                </p>
            )}
        </>
    );
}

/** One order below 1024 px: name/pill, date, total, first product, +N more, Edit/Delete. */
function CompactCard({
    order,
    orderStatuses,
    onDelete,
}: {
    order: Order;
    orderStatuses: Option<OrderStatus>[];
    onDelete: (order: Order) => void;
}) {
    const { currency, locale } = useAppSettings();
    const date = formatDate(order.ordered_on, locale);
    const total =
        order.total_price === null
            ? 'No price'
            : formatMoney(order.total_price, { currency, locale });
    const first = order.lines[0];
    const sizes = first ? formatOrderLineCells(first, locale) : '';
    const hidden = order.lines.length - 1;
    const target = `order of ${order.client} on ${date}`;

    return (
        <li className="space-y-3 border-b bg-card p-4 text-card-foreground last:border-b-0">
            <div className="flex flex-wrap items-start justify-between gap-2">
                <Link
                    href={showOrder(order.id)}
                    title={order.client}
                    className="min-w-0 font-semibold [overflow-wrap:anywhere] hover:underline focus-visible:underline"
                >
                    {order.client}
                </Link>
                <OrderStatusPill
                    order={order}
                    orderStatuses={orderStatuses}
                    orderLabel={`${order.client}'s order of ${date}`}
                    className="shrink-0"
                />
            </div>
            <p className="text-sm text-muted-foreground">{date}</p>
            <p className="font-mono font-medium tabular-nums">{total}</p>
            {first && (
                <div className="flex flex-col gap-1 text-sm">
                    <p className="[overflow-wrap:anywhere]">
                        <span className="font-mono tabular-nums">
                            {formatCount(first.quantity, locale)}
                        </span>{' '}
                        ×{' '}
                        {first.product.deleted ? (
                            first.product.name
                        ) : (
                            <Link
                                href={showProduct(first.product.id)}
                                className="font-semibold hover:underline focus-visible:underline"
                            >
                                {first.product.name}
                            </Link>
                        )}
                        {sizes !== '' && (
                            <span className="text-muted-foreground">
                                {' '}
                                ({sizes})
                            </span>
                        )}
                    </p>
                    {hidden > 0 && (
                        <p className="text-muted-foreground">
                            + {hidden} more{' '}
                            {hidden === 1 ? 'product' : 'products'}
                        </p>
                    )}
                </div>
            )}
            <div className="flex flex-wrap gap-2">
                <Button asChild variant="outline" className="h-11">
                    <Link href={edit(order.id)} aria-label={`Edit ${target}`}>
                        <Pencil aria-hidden="true" />
                        Edit
                    </Link>
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    className="h-11 text-destructive-foreground hover:text-destructive-foreground"
                    aria-label={`Delete ${target}`}
                    onClick={() => onDelete(order)}
                >
                    <Trash2 aria-hidden="true" />
                    Delete
                </Button>
            </div>
        </li>
    );
}

/** A compact-card skeleton: bars only, no words or spinner. */
function CardSkeleton() {
    return (
        <li className="space-y-3 border-b bg-card p-4 last:border-b-0">
            <div className="flex items-start justify-between gap-2">
                <span className="h-4 w-32 animate-pulse rounded bg-muted" />
                <span className="h-7 w-24 animate-pulse rounded-full bg-muted" />
            </div>
            <span className="block h-3 w-24 animate-pulse rounded bg-muted" />
            <span className="block h-4 w-28 animate-pulse rounded bg-muted" />
            <span className="block h-4 w-full animate-pulse rounded bg-muted" />
            <span className="block h-3 w-20 animate-pulse rounded bg-muted" />
            <div className="flex gap-2">
                <span className="block h-11 w-20 animate-pulse rounded-md bg-muted" />
                <span className="block h-11 w-24 animate-pulse rounded-md bg-muted" />
            </div>
        </li>
    );
}

/** A grid skeleton row: bars in every cell, no words or spinner. */
function GridSkeletonRow() {
    return (
        <tr className="border-b">
            {COLUMN_WIDTHS.map((_, index) => (
                <td key={index} style={columnMax(index)} className="px-4 py-3">
                    <span className="block h-4 w-full animate-pulse rounded bg-muted" />
                </td>
            ))}
        </tr>
    );
}

function RowActions({
    order,
    date,
    onDelete,
}: {
    order: Order;
    date: string;
    onDelete: (order: Order) => void;
}) {
    const target = `order of ${order.client} on ${date}`;

    return (
        <div className="flex justify-end gap-1">
            <Button
                asChild
                variant="ghost"
                size="icon"
                title="Edit"
                className="[@media(pointer:coarse)]:size-11"
            >
                <Link href={edit(order.id)} aria-label={`Edit ${target}`}>
                    <Pencil aria-hidden="true" />
                </Link>
            </Button>
            <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Delete ${target}`}
                title="Delete"
                className="text-destructive-foreground hover:text-destructive-foreground [@media(pointer:coarse)]:size-11"
                onClick={() => onDelete(order)}
            >
                <Trash2 aria-hidden="true" />
            </Button>
        </div>
    );
}

/**
 * The Orders grid at 1024 px and wider (INV-38, AC-1 to AC-4): one row per order, eleven columns in the human's order plus
 * the actions. Date and Full name are pinned left, actions right, the header row sticky, and the middle scrolls sideways in
 * the named region. Status is INV-32's pill only; the delivery counts live in Quantity. Money is formatted, never computed.
 */
export function OrdersGrid({
    orders,
    orderStatuses,
    sort,
    direction,
    onSort,
    onDelete,
    loading = false,
}: OrdersGridProps) {
    const { currency, locale } = useAppSettings();
    const scrollRef = useRef<HTMLDivElement>(null);
    const [overflowing, setOverflowing] = useState(false);

    useEffect(() => {
        const region = scrollRef.current;

        if (!region) {
            return;
        }

        const measure = () =>
            setOverflowing(region.scrollWidth > region.clientWidth + 1);

        measure();

        const observer =
            typeof ResizeObserver === 'undefined'
                ? null
                : new ResizeObserver(measure);
        observer?.observe(region);
        window.addEventListener('resize', measure);

        return () => {
            observer?.disconnect();
            window.removeEventListener('resize', measure);
        };
    }, [orders, loading]);

    const ariaSort = (column: OrdersGridSort) =>
        sort === column
            ? direction === 'asc'
                ? 'ascending'
                : 'descending'
            : 'none';

    return (
        <div className="min-w-0">
            {!loading && overflowing && (
                <p className="border-b px-4 py-2 text-sm text-muted-foreground">
                    Scroll sideways for more columns.
                </p>
            )}

            <ul aria-label="Orders" className="lg:hidden">
                {loading
                    ? Array.from({ length: 5 }, (_, index) => (
                          <CardSkeleton key={index} />
                      ))
                    : orders.map((order) => (
                          <CompactCard
                              key={order.id}
                              order={order}
                              orderStatuses={orderStatuses}
                              onDelete={onDelete}
                          />
                      ))}
            </ul>

            <div className="hidden lg:block">
                <div
                    ref={scrollRef}
                    role="region"
                    aria-label="Orders, all columns"
                    tabIndex={0}
                    className="max-h-[70vh] overflow-auto outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
                >
                    <table
                        className="w-max table-fixed border-collapse text-sm [&_a]:scroll-mt-16 [&_button]:scroll-mt-16"
                        style={{ minWidth: TABLE_MIN_WIDTH }}
                    >
                        <caption className="sr-only">Orders</caption>
                        <colgroup>
                            {COLUMN_WIDTHS.map((width, index) => (
                                <col
                                    key={index}
                                    style={
                                        width === null ? undefined : { width }
                                    }
                                />
                            ))}
                        </colgroup>
                        <thead>
                            <tr className="border-b">
                                <th
                                    scope="col"
                                    aria-sort={ariaSort('date')}
                                    style={columnMax(0)}
                                    className={cn(
                                        STICKY_HEADER,
                                        'left-0 px-4 py-3 text-left',
                                    )}
                                >
                                    <SortButton
                                        column="date"
                                        label="Date"
                                        sort={sort}
                                        direction={direction}
                                        onSort={onSort}
                                    />
                                </th>
                                <th
                                    scope="col"
                                    style={{ left: 112, ...columnMax(1) }}
                                    className={cn(
                                        STICKY_HEADER,
                                        'px-4 py-3 text-left',
                                    )}
                                >
                                    Full name
                                </th>
                                <th
                                    scope="col"
                                    style={columnMax(2)}
                                    className="sticky top-0 z-30 bg-card px-4 py-3 text-left"
                                >
                                    Phone
                                </th>
                                <th
                                    scope="col"
                                    aria-sort={ariaSort('status')}
                                    style={columnMax(3)}
                                    className="sticky top-0 z-30 bg-card px-4 py-3 text-left"
                                >
                                    <SortButton
                                        column="status"
                                        label="Status"
                                        sort={sort}
                                        direction={direction}
                                        onSort={onSort}
                                    />
                                </th>
                                <th
                                    scope="col"
                                    style={columnMax(4)}
                                    className="sticky top-0 z-30 bg-card px-4 py-3 text-left"
                                >
                                    City
                                </th>
                                <th
                                    scope="col"
                                    style={columnMax(5)}
                                    className="sticky top-0 z-30 bg-card px-4 py-3 text-left"
                                >
                                    Address 1
                                </th>
                                <th
                                    scope="col"
                                    style={columnMax(6)}
                                    className="sticky top-0 z-30 bg-card px-4 py-3 text-left"
                                >
                                    Product and variant
                                </th>
                                <th
                                    scope="col"
                                    className="sticky top-0 z-30 bg-card px-4 py-3 text-right"
                                >
                                    Total price
                                </th>
                                <th
                                    scope="col"
                                    style={columnMax(8)}
                                    className="sticky top-0 z-30 bg-card px-4 py-3 text-left"
                                >
                                    Note
                                </th>
                                <th
                                    scope="col"
                                    style={columnMax(9)}
                                    className="sticky top-0 z-30 bg-card px-4 py-3 text-left"
                                >
                                    Source
                                </th>
                                <th
                                    scope="col"
                                    style={columnMax(10)}
                                    className="sticky top-0 z-30 bg-card px-4 py-3 text-right"
                                >
                                    Quantity
                                </th>
                                <th
                                    scope="col"
                                    style={columnMax(11)}
                                    className={cn(
                                        STICKY_HEADER,
                                        'right-0 px-4 py-3 text-right',
                                    )}
                                >
                                    <span className="sr-only">Actions</span>
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading
                                ? Array.from({ length: 5 }, (_, index) => (
                                      <GridSkeletonRow key={index} />
                                  ))
                                : orders.map((order) => {
                                      const date = formatDate(
                                          order.ordered_on,
                                          locale,
                                      );
                                      const total =
                                          order.total_price === null
                                              ? 'No price'
                                              : formatMoney(order.total_price, {
                                                    currency,
                                                    locale,
                                                });
                                      const partial =
                                          order.total_price !== null &&
                                          order.unpriced_lines > 0
                                              ? order.unpriced_lines === 1
                                                  ? '1 product has no price.'
                                                  : `${formatCount(order.unpriced_lines, locale)} products have no price.`
                                              : null;
                                      const source =
                                          order.client_details?.source_label ??
                                          'Not set';
                                      const phone =
                                          order.client_details?.phone ?? '—';

                                      return (
                                          <tr
                                              key={order.id}
                                              className="border-b last:border-b-0"
                                          >
                                              <td
                                                  style={columnMax(0)}
                                                  className={cn(
                                                      STICKY_BODY,
                                                      'left-0 px-4 py-3 align-top whitespace-nowrap',
                                                  )}
                                              >
                                                  {date}
                                              </td>
                                              <td
                                                  style={{
                                                      left: 112,
                                                      ...columnMax(1),
                                                  }}
                                                  className={cn(
                                                      STICKY_BODY,
                                                      'px-4 py-3 align-top',
                                                  )}
                                              >
                                                  <Link
                                                      href={showOrder(order.id)}
                                                      title={order.client}
                                                      className="block max-w-[168px] truncate font-semibold hover:underline focus-visible:underline"
                                                  >
                                                      {order.client}
                                                  </Link>
                                              </td>
                                              <td
                                                  style={columnMax(2)}
                                                  className="px-4 py-3 align-top font-mono text-sm whitespace-nowrap"
                                              >
                                                  {phone}
                                              </td>
                                              <td
                                                  style={columnMax(3)}
                                                  className="px-4 py-3 align-top"
                                              >
                                                  <OrderStatusPill
                                                      order={order}
                                                      orderStatuses={
                                                          orderStatuses
                                                      }
                                                      orderLabel={`${order.client}'s order of ${date}`}
                                                  />
                                              </td>
                                              <td
                                                  style={columnMax(4)}
                                                  className="px-4 py-3 align-top"
                                              >
                                                  {order.delivery_city ? (
                                                      order.delivery_city
                                                  ) : (
                                                      <Empty />
                                                  )}
                                              </td>
                                              <td
                                                  style={columnMax(5)}
                                                  className="px-4 py-3 align-top"
                                              >
                                                  {order.delivery_address ? (
                                                      <p className="max-w-[172px] truncate">
                                                          {
                                                              order.delivery_address
                                                          }
                                                      </p>
                                                  ) : (
                                                      <Empty />
                                                  )}
                                              </td>
                                              <td
                                                  style={columnMax(6)}
                                                  className="px-4 py-3 align-top"
                                              >
                                                  <ProductLines order={order} />
                                              </td>
                                              <td className="px-4 py-3 text-right align-top whitespace-nowrap">
                                                  <p className="font-mono tabular-nums">
                                                      {total}
                                                  </p>
                                                  {partial && (
                                                      <p className="text-xs text-muted-foreground">
                                                          {partial}
                                                      </p>
                                                  )}
                                              </td>
                                              <td
                                                  style={columnMax(8)}
                                                  className="px-4 py-3 align-top"
                                              >
                                                  {order.note ? (
                                                      <p
                                                          title={order.note}
                                                          className="line-clamp-2 max-w-[168px]"
                                                      >
                                                          {order.note}
                                                      </p>
                                                  ) : (
                                                      <Empty />
                                                  )}
                                              </td>
                                              <td
                                                  style={columnMax(9)}
                                                  className="px-4 py-3 align-top"
                                              >
                                                  {order.client_details
                                                      ?.source_label ? (
                                                      source
                                                  ) : (
                                                      <span className="text-muted-foreground">
                                                          {source}
                                                      </span>
                                                  )}
                                              </td>
                                              <td
                                                  style={columnMax(10)}
                                                  className="px-4 py-3 text-right align-top"
                                              >
                                                  <Quantity order={order} />
                                              </td>
                                              <td
                                                  style={columnMax(11)}
                                                  className={cn(
                                                      STICKY_BODY,
                                                      'right-0 px-4 py-3 text-right align-top',
                                                  )}
                                              >
                                                  <RowActions
                                                      order={order}
                                                      date={date}
                                                      onDelete={onDelete}
                                                  />
                                              </td>
                                          </tr>
                                      );
                                  })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
