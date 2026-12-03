import { Head, Link, router } from '@inertiajs/react';
import { ClipboardList, PackageCheck, Plus, SearchX } from 'lucide-react';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { DeleteOrderDialog } from '@/components/orders/delete-order-dialog';
import { OpenOrderTotals } from '@/components/orders/open-order-totals';
import { OrdersFilters } from '@/components/orders/orders-filters';
import {
    OrdersGrid,
    type OrdersGridSort,
} from '@/components/orders/orders-grid';
import { EmptyState } from '@/components/shared/empty-state';
import { SEARCH_DEBOUNCE_MS } from '@/components/shared/filters-bar';
import { PageHeader } from '@/components/shared/page-header';
import { Pagination } from '@/components/shared/pagination';
import { Button } from '@/components/ui/button';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { create, destroy, index } from '@/routes/orders';
import type {
    ClientRef,
    Order,
    OrderStatus,
    OrderStatusFilter,
    OrdersIndexProps,
} from '@/types/domain';

/** A search or page change reloads only the list and its filters. */
const LIST_PROPS = ['orders', 'filters', 'client_filter'];

function NewOrderButton() {
    return (
        <Button asChild>
            <Link href={create()}>
                <Plus aria-hidden="true" />
                New order
            </Link>
        </Button>
    );
}

export default function OrdersIndex({
    orders,
    filters: serverFilters,
    statuses,
    order_statuses: orderStatuses,
    order_status_filters: orderStatusFilters,
    totals,
    has_orders: hasOrders,
    client_filter: clientFilter,
}: OrdersIndexProps) {
    // The search box owns its text (seeded from the server) so a slow response
    // never overwrites what the user typed meanwhile.
    const [text, setText] = useState(serverFilters.search ?? '');
    // The last search we asked for: its echo from the server is not adopted.
    const [emitted, setEmitted] = useState(serverFilters.search);
    const [seenSearch, setSeenSearch] = useState(serverFilters.search);
    const [status, setStatus] = useState(serverFilters.status);
    const [seenStatus, setSeenStatus] = useState(serverFilters.status);
    // INV-32: the hand-set Order status filter, "all" by default.
    const [orderStatus, setOrderStatus] = useState(serverFilters.order_status);
    const [seenOrderStatus, setSeenOrderStatus] = useState(
        serverFilters.order_status,
    );
    // INV-4: the chosen client, as the server sent it (so the filter shows her name).
    const [client, setClient] = useState<ClientRef | null>(clientFilter);
    const [seenClient, setSeenClient] = useState(serverFilters.client);
    // INV-38: Date/Status sorting, seeded from the server's filters.
    const [sort, setSort] = useState(serverFilters.sort);
    const [direction, setDirection] = useState(serverFilters.direction);
    const [seenSort, setSeenSort] = useState(
        `${serverFilters.sort}:${serverFilters.direction}`,
    );
    const [loading, setLoading] = useState(false);
    const [loadError, setLoadError] = useState(false);

    const [deleting, setDeleting] = useState<Order | null>(null);
    const [deleteProcessing, setDeleteProcessing] = useState(false);
    // The control that opened the dialog, so focus can return to it.
    const deleteTriggerRef = useRef<HTMLElement | null>(null);

    // A search we did not ask for (back / forward button) is adopted.
    if (serverFilters.search !== seenSearch) {
        setSeenSearch(serverFilters.search);

        if (serverFilters.search !== emitted) {
            setText(serverFilters.search ?? '');
            setEmitted(serverFilters.search);
        }
    }

    // A status we did not ask for (back / forward button) is adopted.
    if (serverFilters.status !== seenStatus) {
        setSeenStatus(serverFilters.status);
        setStatus(serverFilters.status);
    }

    // An order status we did not ask for (back / forward button) is adopted.
    if (serverFilters.order_status !== seenOrderStatus) {
        setSeenOrderStatus(serverFilters.order_status);
        setOrderStatus(serverFilters.order_status);
    }

    // A client we did not ask for (back / forward button) is adopted.
    if (serverFilters.client !== seenClient) {
        setSeenClient(serverFilters.client);
        setClient(clientFilter);
    }

    // A sort we did not ask for (back / forward button) is adopted.
    if (`${serverFilters.sort}:${serverFilters.direction}` !== seenSort) {
        setSeenSort(`${serverFilters.sort}:${serverFilters.direction}`);
        setSort(serverFilters.sort);
        setDirection(serverFilters.direction);
    }

    function visit(
        search: string | null,
        nextStatus: OrderStatusFilter,
        nextOrderStatus: OrderStatus | 'all',
        nextSort: OrdersGridSort,
        nextDirection: 'asc' | 'desc',
        nextClient: ClientRef | null = client,
    ) {
        // `page` is never sent, so a new search, filter or sort returns to page 1.
        // `status` is left out while it is the default, "open"; `order_status`
        // while "all"; `sort` while "date"; `direction` while "desc".
        const query = {
            ...(search === null ? {} : { search }),
            ...(nextStatus === 'open' ? {} : { status: nextStatus }),
            ...(nextOrderStatus === 'all'
                ? {}
                : { order_status: nextOrderStatus }),
            ...(nextClient === null ? {} : { client: nextClient.id }),
            ...(nextSort === 'date' ? {} : { sort: nextSort }),
            ...(nextDirection === 'desc' ? {} : { direction: nextDirection }),
        };

        router.get(index.url(), query, {
            only: LIST_PROPS,
            preserveState: true,
            preserveScroll: true,
            replace: true,
            onStart: () => {
                setLoading(true);
                setLoadError(false);
            },
            onFinish: () => setLoading(false),
            onError: () => setLoadError(true),
            onHttpException: () => {
                setLoadError(true);

                return false;
            },
            onNetworkError: () => {
                setLoadError(true);

                return false;
            },
        });
    }

    const debouncedText = useDebouncedValue(text, SEARCH_DEBOUNCE_MS);

    const emitSearch = useEffectEvent((value: string) => {
        const search = value.trim() === '' ? null : value.trim();

        if (search !== emitted) {
            setEmitted(search);
            visit(search, status, orderStatus, sort, direction);
        }
    });

    useEffect(() => {
        emitSearch(debouncedText);
    }, [debouncedText]);

    function chooseStatus(next: OrderStatusFilter) {
        setStatus(next);
        visit(emitted, next, orderStatus, sort, direction);
    }

    function chooseOrderStatus(next: OrderStatus | 'all') {
        setOrderStatus(next);
        visit(emitted, status, next, sort, direction);
    }

    function chooseClient(next: ClientRef | null) {
        setClient(next);
        visit(emitted, status, orderStatus, sort, direction, next);
    }

    function sortBy(column: OrdersGridSort) {
        // Date: newest first, then oldest; Status: Confirmé first, then reversed.
        const nextDirection =
            sort === column
                ? direction === 'asc'
                    ? 'desc'
                    : 'asc'
                : column === 'date'
                  ? 'desc'
                  : 'asc';

        setSort(column);
        setDirection(nextDirection);
        visit(emitted, status, orderStatus, column, nextDirection);
    }

    function chooseSortValue(
        nextSort: OrdersGridSort,
        nextDirection: 'asc' | 'desc',
    ) {
        setSort(nextSort);
        setDirection(nextDirection);
        visit(emitted, status, orderStatus, nextSort, nextDirection);
    }

    function retry() {
        setLoadError(false);
        setLoading(true);
        visit(emitted, status, orderStatus, sort, direction, client);
    }

    function clearFilters() {
        setText('');
        setEmitted(null);
        setStatus('open');
        setOrderStatus('all');
        setClient(null);
        // The sort is not a filter: it stays as it is.
        visit(null, 'open', 'all', sort, direction, null);
    }

    function askToDelete(order: Order) {
        deleteTriggerRef.current =
            document.activeElement instanceof HTMLElement &&
            document.activeElement !== document.body
                ? document.activeElement
                : null;
        setDeleting(order);
    }

    function confirmDelete() {
        if (!deleting) {
            return;
        }

        router.delete(destroy.url(deleting.id), {
            preserveScroll: true,
            onStart: () => setDeleteProcessing(true),
            onFinish: () => {
                setDeleteProcessing(false);
                setDeleting(null);
            },
        });
    }

    const isEmpty = orders.data.length === 0;
    const noOrderOpen =
        serverFilters.search === null &&
        serverFilters.status === 'open' &&
        serverFilters.order_status === 'all' &&
        serverFilters.client === null;

    return (
        <>
            <Head title="Orders" />

            <div className="flex flex-1 flex-col gap-5 p-4 md:p-6">
                <PageHeader
                    title="Orders"
                    description="Every order your clients place with you."
                    actions={<NewOrderButton />}
                />

                <OpenOrderTotals totals={totals} />

                <section
                    aria-label="Orders list"
                    className="min-w-0 rounded-xl border bg-card text-card-foreground"
                >
                    {/* Nothing to search or filter before the first order. */}
                    {hasOrders && (
                        <OrdersFilters
                            search={text}
                            status={status}
                            statuses={statuses}
                            orderStatus={orderStatus}
                            orderStatusFilters={orderStatusFilters}
                            sort={sort}
                            direction={direction}
                            onSearchChange={setText}
                            onStatusChange={chooseStatus}
                            onOrderStatusChange={chooseOrderStatus}
                            onSortChange={chooseSortValue}
                            client={client}
                            onClientChange={chooseClient}
                        />
                    )}

                    {loading ? (
                        <OrdersGrid
                            loading
                            orders={orders.data}
                            orderStatuses={orderStatuses}
                            sort={sort}
                            direction={direction}
                            onSort={sortBy}
                            onDelete={askToDelete}
                        />
                    ) : loadError ? (
                        <div
                            role="alert"
                            className="flex flex-col items-start gap-3 p-4"
                        >
                            <p className="text-sm font-medium">
                                Couldn't load the orders.
                            </p>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={retry}
                            >
                                Try again
                            </Button>
                        </div>
                    ) : isEmpty ? (
                        <div className="p-4">
                            {!hasOrders ? (
                                <EmptyState
                                    icon={ClipboardList}
                                    title="No orders yet"
                                    description="Record a client's order to keep track of what you've promised to make."
                                    action={<NewOrderButton />}
                                />
                            ) : noOrderOpen ? (
                                <EmptyState
                                    icon={PackageCheck}
                                    title="No open orders"
                                    description="Every order has been delivered or cancelled."
                                    action={
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() => chooseStatus('all')}
                                        >
                                            Show all orders
                                        </Button>
                                    }
                                />
                            ) : (
                                <EmptyState
                                    icon={SearchX}
                                    title="No orders match your filters"
                                    description="Try a different client, delivery, order status, product or note, or clear the filters."
                                    action={
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={clearFilters}
                                        >
                                            Clear filters
                                        </Button>
                                    }
                                />
                            )}
                        </div>
                    ) : (
                        <>
                            <OrdersGrid
                                orders={orders.data}
                                orderStatuses={orderStatuses}
                                sort={sort}
                                direction={direction}
                                onSort={sortBy}
                                onDelete={askToDelete}
                            />
                            {orders.meta.last_page > 1 && (
                                <div className="border-t px-4 py-3">
                                    <Pagination
                                        meta={orders.meta}
                                        only={['orders']}
                                    />
                                </div>
                            )}
                        </>
                    )}
                </section>
            </div>

            <DeleteOrderDialog
                order={deleting}
                processing={deleteProcessing}
                returnFocusTo={deleteTriggerRef}
                onCancel={() => setDeleting(null)}
                onConfirm={confirmDelete}
            />
        </>
    );
}

OrdersIndex.layout = {
    breadcrumbs: [
        {
            title: 'Orders',
            href: index(),
        },
    ],
};
