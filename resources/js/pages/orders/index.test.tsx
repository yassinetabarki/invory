import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import OrdersIndex from '@/pages/orders/index';
import { orderStatusOptions, paginate, withOneSize } from '@/test/fixtures';
import { act } from '@testing-library/react';
import { amira, ref } from '@/test/fixtures/clients';
import { inertiaMock, resetInertiaMock, setPageProps } from '@/test/inertia';
import type {
    ClientRef,
    OpenOrderTotals,
    Order,
    OrderLine,
    OrderProduct,
    OrderStatus,
    OrderStatusFilter,
    OrdersIndexProps,
} from '@/types/domain';

const device = vi.hoisted(() => ({ mobile: false }));

vi.mock('@/hooks/use-mobile', () => ({ useIsMobile: () => device.mobile }));

vi.mock('@inertiajs/react', async (importOriginal) => {
    const { createInertiaModule } = await import('@/test/inertia');

    return createInertiaModule(
        await importOriginal<typeof import('@inertiajs/react')>(),
    );
});

function product(id: number, name: string) {
    return {
        id,
        sku: `PRD-${id}`,
        name,
        status: 'active' as const,
        deleted: false,
    };
}

function notStarted(
    id: number,
    product: OrderProduct,
    quantity: number,
): OrderLine {
    return withOneSize({
        id,
        product,
        quantity,
        to_deliver: quantity,
        delivered: 0,
        cancelled: 0,
        status: 'not_started',
        status_label: 'Not started',
    });
}

const lina: Order = {
    id: 7,
    client: 'Boutique Lina',
    ordered_on: '2026-10-15',
    note: 'Deliver before the spring show',
    delivery_city: null,
    delivery_address: null,
    total_price: null,
    lines: [
        notStarted(1, product(1, 'Denim Jacket'), 50),
        notStarted(2, product(5, 'Denim Jeans 5-pocket'), 30),
    ],
    units: 80,
    unpriced_lines: 0,
    to_deliver: 80,
    delivered: 0,
    cancelled: 0,
    status: 'not_started',
    status_label: 'Not started',
    order_status: 'confirme',
    order_status_label: 'Confirmé',
    client_id: 3,
    client_details: null,
};

const zeroTotals: OpenOrderTotals = {
    open_orders: 0,
    to_deliver: 0,
};

type Options = {
    search?: string | null;
    status?: OrderStatusFilter;
    orderStatus?: OrderStatus | 'all';
    client?: ClientRef | null;
    sort?: 'date' | 'status';
    direction?: 'asc' | 'desc';
    hasOrders?: boolean;
};

function withOrders(
    orders: Order[],
    {
        search = null,
        status = 'open',
        orderStatus = 'all',
        client = null,
        sort = 'date',
        direction = 'desc',
        hasOrders = orders.length > 0,
    }: Options = {},
): OrdersIndexProps {
    return {
        orders: paginate(orders, { path: '/orders' }),
        filters: {
            search,
            status,
            order_status: orderStatus,
            client: client?.id ?? null,
            sort,
            direction,
        },
        statuses: [
            { value: 'open', label: 'Open orders' },
            { value: 'delivered', label: 'Delivered' },
            { value: 'cancelled', label: 'Cancelled' },
            { value: 'all', label: 'All orders' },
        ],
        order_statuses: orderStatusOptions,
        order_status_filters: [
            { value: 'all', label: 'All statuses' },
            ...orderStatusOptions,
        ],
        totals: zeroTotals,
        has_orders: hasOrders,
        client_filter: client,
    };
}

function renderPage(props: OrdersIndexProps) {
    const user = userEvent.setup();

    render(<OrdersIndex {...props} />);

    return { user };
}

const LIST_VISIT_OPTIONS = {
    only: ['orders', 'filters', 'client_filter'],
    preserveState: true,
    preserveScroll: true,
    replace: true,
    onStart: expect.any(Function),
    onFinish: expect.any(Function),
    onError: expect.any(Function),
    onHttpException: expect.any(Function),
    onNetworkError: expect.any(Function),
};

function grid() {
    return within(screen.getByRole('region', { name: 'Orders, all columns' }));
}

type ListVisitOptions = {
    onStart: () => void;
    onFinish: () => void;
    onError: () => void;
    onHttpException: () => boolean;
    onNetworkError: () => boolean;
};

function lastListOptions(): ListVisitOptions {
    return inertiaMock.router.get.mock.calls.at(-1)?.[2] as ListVisitOptions;
}

describe('orders/index page', () => {
    beforeEach(() => {
        resetInertiaMock();
        setPageProps({}, { url: '/orders', component: 'orders/index' });
    });

    it('has the title, the description and a New order button', () => {
        renderPage(withOrders([lina]));

        expect(
            screen.getByRole('heading', { level: 1, name: 'Orders' }),
        ).toBeInTheDocument();
        expect(
            screen.getByText('Every order your clients place with you.'),
        ).toBeVisible();
        expect(screen.getByRole('link', { name: 'New order' })).toHaveAttribute(
            'href',
            '/orders/create',
        );
        expect(screen.getByRole('searchbox')).toHaveAttribute(
            'placeholder',
            'Search client, product or note',
        );
    });

    it('shows the Delivery and Order status labels beside their selects at md+ (AC-5)', () => {
        renderPage(withOrders([lina]));

        const delivery = screen.getByText('Delivery', { selector: 'label' });
        const orderStatus = screen.getByText('Order status', {
            selector: 'label',
        });

        expect(delivery).toBeVisible();
        expect(orderStatus).toBeVisible();
        expect(delivery).not.toHaveClass('sr-only');
        expect(orderStatus).not.toHaveClass('sr-only');
        expect(delivery).toHaveAttribute('for', 'orders-status');
        expect(orderStatus).toHaveAttribute('for', 'orders-order-status');
        expect(
            screen.getByRole('combobox', { name: 'Delivery' }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('combobox', { name: 'Order status' }),
        ).toBeInTheDocument();
    });

    it('renders the desktop grid and the compact card below lg (AC-1, AC-5)', () => {
        renderPage(withOrders([lina]));

        const cardList = screen.getByRole('list', { name: 'Orders' });

        expect(grid().getByText('Boutique Lina')).toBeVisible();
        expect(
            grid().getByRole('table', { name: 'Orders' }),
        ).toBeInTheDocument();
        expect(within(cardList).getByText('Boutique Lina')).toBeVisible();
        expect(cardList).toHaveClass('lg:hidden');
        expect(
            screen
                .getByRole('region', { name: 'Orders, all columns' })
                .closest('div.hidden'),
        ).toHaveClass('lg:block');
        expect(
            screen.queryByRole('table', { name: 'Orders, all columns' }),
        ).not.toBeInTheDocument();
    });

    it('offers Sort in the 768–1279 bar, maps the three choices and excludes it from the count (AC-4)', async () => {
        const { user } = renderPage(withOrders([lina]));

        const sortSelect = screen.getByRole('combobox', { name: 'Sort' });

        expect(sortSelect).toHaveTextContent('Newest first');
        expect(sortSelect.parentElement).toHaveClass('xl:hidden');

        await user.click(sortSelect);

        expect(
            screen.getAllByRole('option').map((option) => option.textContent),
        ).toEqual(['Newest first', 'Oldest first', 'Order status']);

        await user.click(screen.getByRole('option', { name: 'Oldest first' }));

        expect(inertiaMock.router.get).toHaveBeenLastCalledWith(
            '/orders',
            { direction: 'asc' },
            LIST_VISIT_OPTIONS,
        );

        await user.click(screen.getByRole('combobox', { name: 'Sort' }));
        await user.click(screen.getByRole('option', { name: 'Order status' }));

        expect(inertiaMock.router.get).toHaveBeenLastCalledWith(
            '/orders',
            { sort: 'status', direction: 'asc' },
            LIST_VISIT_OPTIONS,
        );
    });

    it('holds Sort in the phone Filters sheet without counting it (AC-4, AC-7)', async () => {
        device.mobile = true;
        const { user } = renderPage(
            withOrders([lina], { sort: 'status', direction: 'asc' }),
        );

        await user.click(screen.getByRole('button', { name: 'Filters' }));

        const panel = within(screen.getByRole('dialog', { name: 'Filters' }));

        expect(panel.getByRole('combobox', { name: 'Sort' })).toHaveTextContent(
            'Order status',
        );
        expect(
            panel.getByRole('combobox', { name: 'Delivery' }),
        ).toHaveTextContent('Open orders');
        expect(
            panel.getByRole('combobox', { name: 'Order status' }),
        ).toHaveTextContent('All statuses');
        device.mobile = false;
    });

    it('sorts Date newest-first then oldest, omitting both defaults from the address (AC-4)', async () => {
        const { user } = renderPage(withOrders([lina]));

        expect(grid().getAllByRole('columnheader')[0]).toHaveAttribute(
            'aria-sort',
            'descending',
        );

        await user.click(screen.getByRole('button', { name: 'Sort by date' }));

        expect(inertiaMock.router.get).toHaveBeenLastCalledWith(
            '/orders',
            { direction: 'asc' },
            LIST_VISIT_OPTIONS,
        );
        expect(grid().getAllByRole('columnheader')[0]).toHaveAttribute(
            'aria-sort',
            'ascending',
        );

        await user.click(screen.getByRole('button', { name: 'Sort by date' }));

        expect(inertiaMock.router.get).toHaveBeenLastCalledWith(
            '/orders',
            {},
            LIST_VISIT_OPTIONS,
        );
        expect(grid().getAllByRole('columnheader')[0]).toHaveAttribute(
            'aria-sort',
            'descending',
        );
    });

    it('sorts Status Confirmé-first then reversed (AC-4)', async () => {
        const { user } = renderPage(withOrders([lina]));

        await user.click(
            screen.getByRole('button', { name: 'Sort by status' }),
        );

        expect(inertiaMock.router.get).toHaveBeenLastCalledWith(
            '/orders',
            { sort: 'status', direction: 'asc' },
            LIST_VISIT_OPTIONS,
        );
        expect(grid().getAllByRole('columnheader')[3]).toHaveAttribute(
            'aria-sort',
            'ascending',
        );

        await user.click(
            screen.getByRole('button', { name: 'Sort by status' }),
        );

        expect(inertiaMock.router.get).toHaveBeenLastCalledWith(
            '/orders',
            { sort: 'status' },
            LIST_VISIT_OPTIONS,
        );
        expect(grid().getAllByRole('columnheader')[3]).toHaveAttribute(
            'aria-sort',
            'descending',
        );
    });

    it('keeps the search, both filters and the client in the sort address (AC-4)', async () => {
        const { user } = renderPage(
            withOrders([lina], {
                search: 'lina',
                status: 'delivered',
                orderStatus: 'realisation',
                client: ref(amira),
            }),
        );

        await user.click(
            screen.getByRole('button', { name: 'Sort by status' }),
        );

        expect(inertiaMock.router.get).toHaveBeenLastCalledWith(
            '/orders',
            {
                search: 'lina',
                status: 'delivered',
                order_status: 'realisation',
                client: 1,
                sort: 'status',
                direction: 'asc',
            },
            LIST_VISIT_OPTIONS,
        );
    });

    it('offers the four Delivery choices and reloads only the list with the chosen one, keeping the search (AC-5)', async () => {
        const { user } = renderPage(withOrders([lina], { search: 'lina' }));

        const status = screen.getByRole('combobox', { name: 'Delivery' });

        expect(status).toHaveTextContent('Open orders');

        await user.click(status);

        expect(
            screen.getAllByRole('option').map((option) => option.textContent),
        ).toEqual(['Open orders', 'Delivered', 'Cancelled', 'All orders']);

        await user.click(screen.getByRole('option', { name: 'All orders' }));

        expect(inertiaMock.router.get).toHaveBeenCalledExactlyOnceWith(
            '/orders',
            { search: 'lina', status: 'all' },
            LIST_VISIT_OPTIONS,
        );
    });

    it('filters by Order status with Delivery and the search, leaving it out for All statuses (AC-5)', async () => {
        const { user } = renderPage(
            withOrders([lina], { search: 'lina', status: 'delivered' }),
        );
        const filter = screen.getByRole('combobox', { name: 'Order status' });

        expect(filter).toHaveTextContent('All statuses');

        await user.click(filter);

        expect(
            screen.getAllByRole('option').map((option) => option.textContent),
        ).toEqual([
            'All statuses',
            ...orderStatusOptions.map((option) => option.label),
        ]);

        await user.click(screen.getByRole('option', { name: 'Réalisation' }));

        expect(inertiaMock.router.get).toHaveBeenLastCalledWith(
            '/orders',
            {
                search: 'lina',
                status: 'delivered',
                order_status: 'realisation',
            },
            LIST_VISIT_OPTIONS,
        );
        expect(
            screen.getByRole('combobox', { name: 'Order status' }),
        ).toHaveTextContent('Réalisation');

        await user.click(
            screen.getByRole('combobox', { name: 'Order status' }),
        );
        await user.click(screen.getByRole('option', { name: 'All statuses' }));

        expect(inertiaMock.router.get).toHaveBeenLastCalledWith(
            '/orders',
            { search: 'lina', status: 'delivered' },
            LIST_VISIT_OPTIONS,
        );
    });

    it.each([
        {
            name: 'nothing matches',
            options: { search: 'zzz', hasOrders: true },
            title: 'No orders match your filters',
            description:
                'Try a different client, delivery, order status, product or note, or clear the filters.',
            button: 'Clear filters',
            query: {},
        },
        {
            name: 'the Order status filter matches nothing',
            options: { orderStatus: 'realisation' as const, hasOrders: true },
            title: 'No orders match your filters',
            description:
                'Try a different client, delivery, order status, product or note, or clear the filters.',
            button: 'Clear filters',
            query: {},
        },
        {
            name: 'every order has been delivered or cancelled',
            options: { hasOrders: true },
            title: 'No open orders',
            description: 'Every order has been delivered or cancelled.',
            button: 'Show all orders',
            query: { status: 'all' },
        },
    ])(
        'says what is empty when $name',
        async ({ options, title, description, button, query }) => {
            const { user } = renderPage(withOrders([], options));

            expect(screen.getByText(title)).toBeVisible();
            expect(screen.getByText(description)).toBeVisible();

            await user.click(screen.getByRole('button', { name: button }));

            expect(inertiaMock.router.get).toHaveBeenCalledExactlyOnceWith(
                '/orders',
                query,
                LIST_VISIT_OPTIONS,
            );
            expect(screen.getByRole('searchbox')).toHaveValue('');
        },
    );

    it('keeps the grid and its header mounted while a list visit loads, with no empty state and no pagination (AC-2)', async () => {
        const props = withOrders([
            lina,
            {
                ...lina,
                id: 8,
                client: 'Atelier Amira',
            },
        ]);
        props.orders.meta.last_page = 2;
        props.orders.meta.total = 50;

        const { user } = renderPage(props);

        const region = screen.getByRole('region', {
            name: 'Orders, all columns',
        });
        const table = grid().getByRole('table', { name: 'Orders' });
        const dateSort = screen.getByRole('button', { name: 'Sort by date' });
        const dateHeader = dateSort.closest('th');

        expect(
            screen.getByRole('navigation', { name: 'Pagination' }),
        ).toBeInTheDocument();

        await user.click(screen.getByRole('combobox', { name: 'Delivery' }));
        await user.click(screen.getByRole('option', { name: 'All orders' }));

        const options = lastListOptions();

        act(() => options.onStart());

        expect(
            screen.getByRole('region', { name: 'Orders, all columns' }),
        ).toBe(region);
        expect(grid().getByRole('table', { name: 'Orders' })).toBe(table);
        expect(screen.getByRole('button', { name: 'Sort by date' })).toBe(
            dateSort,
        );
        expect(dateSort.closest('th')).toBe(dateHeader);
        expect(grid().getAllByRole('row')).toHaveLength(6);
        expect(
            within(screen.getByRole('list', { name: 'Orders' })).getAllByRole(
                'listitem',
            ),
        ).toHaveLength(5);
        expect(screen.queryByText('No orders yet')).not.toBeInTheDocument();
        expect(screen.queryByRole('status')).not.toBeInTheDocument();
        expect(
            screen.queryByRole('navigation', { name: 'Pagination' }),
        ).not.toBeInTheDocument();
        expect(
            screen.getByRole('combobox', { name: 'Delivery' }),
        ).toBeInTheDocument();

        act(() => options.onFinish());

        expect(grid().getAllByRole('row')).toHaveLength(3);
        expect(
            screen.getByRole('navigation', { name: 'Pagination' }),
        ).toBeInTheDocument();
    });

    it('gives every filter a coarse-pointer 44 px rule at every width (AC-2)', () => {
        renderPage(withOrders([lina]));

        expect(screen.getByRole('searchbox')).toHaveClass(
            '[@media(pointer:coarse)]:h-11',
        );
        expect(screen.getByRole('combobox', { name: 'Delivery' })).toHaveClass(
            '[@media(pointer:coarse)]:data-[size=default]:h-11',
        );
        expect(
            screen.getByRole('combobox', { name: 'Order status' }),
        ).toHaveClass('[@media(pointer:coarse)]:data-[size=default]:h-11');
        expect(screen.getByRole('combobox', { name: 'Sort' })).toHaveClass(
            '[@media(pointer:coarse)]:data-[size=default]:h-11',
        );
        expect(
            document.getElementById('orders-client')?.parentElement,
        ).toHaveClass('[@media(pointer:coarse)]:[&_button]:h-11');
    });

    it('shows the load error with Try again and reruns the current filters and sort (AC-2)', async () => {
        const { user } = renderPage(
            withOrders([lina], {
                search: 'lina',
                sort: 'status',
                direction: 'asc',
            }),
        );

        await user.click(screen.getByRole('combobox', { name: 'Delivery' }));
        await user.click(screen.getByRole('option', { name: 'All orders' }));

        const options = lastListOptions();

        act(() => {
            options.onHttpException();
            options.onFinish();
        });

        expect(screen.getByRole('alert')).toHaveTextContent(
            "Couldn't load the orders.",
        );
        expect(
            screen.getByRole('button', { name: 'Try again' }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('combobox', { name: 'Delivery' }),
        ).toBeInTheDocument();
        expect(
            screen.queryByText('No orders match your filters'),
        ).not.toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Try again' }));

        expect(inertiaMock.router.get).toHaveBeenLastCalledWith(
            '/orders',
            {
                search: 'lina',
                status: 'all',
                sort: 'status',
                direction: 'asc',
            },
            LIST_VISIT_OPTIONS,
        );
    });

    it('clears Delivery and Order status together (AC-5)', async () => {
        const { user } = renderPage(
            withOrders([], {
                search: 'zzz',
                status: 'delivered',
                orderStatus: 'realisation',
                hasOrders: true,
            }),
        );

        expect(screen.getByText('No orders match your filters')).toBeVisible();
        expect(screen.queryByText('No open orders')).not.toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Clear filters' }));

        expect(inertiaMock.router.get).toHaveBeenCalledExactlyOnceWith(
            '/orders',
            {},
            LIST_VISIT_OPTIONS,
        );
        expect(screen.getByRole('searchbox')).toHaveValue('');
        expect(
            screen.getByRole('combobox', { name: 'Delivery' }),
        ).toHaveTextContent('Open orders');
        expect(
            screen.getByRole('combobox', { name: 'Order status' }),
        ).toHaveTextContent('All statuses');
    });

    it('invites the first order when there are none, with the totals at zero', () => {
        renderPage(withOrders([]));

        expect(screen.getByText('No orders yet')).toBeVisible();
        expect(
            screen.getByText(
                "Record a client's order to keep track of what you've promised to make.",
            ),
        ).toBeVisible();
        expect(screen.getAllByRole('link', { name: 'New order' })).toHaveLength(
            2,
        );
        expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
        expect(
            screen.queryByRole('combobox', { name: 'Delivery' }),
        ).not.toBeInTheDocument();
        expect(
            screen.queryByRole('combobox', { name: 'Order status' }),
        ).not.toBeInTheDocument();

        expect(
            within(screen.getByRole('region', { name: 'Open orders totals' }))
                .getAllByRole('definition')
                .map((item) => item.textContent),
        ).toEqual(['0', '0 units']);
    });

    it('filters by client, kept with the search and status in the address, and Clear filters drops it (INV-4 AC-7)', async () => {
        const { user } = renderPage(withOrders([lina], { search: 'lina' }));

        await user.click(
            screen.getByRole('combobox', { name: 'Client All clients' }),
        );
        await act(async () => {
            inertiaMock.http.requests.at(-1)?.resolve([ref(amira)]);
        });

        expect(
            screen.getByRole('option', { name: 'All clients' }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('option', { name: /Amira Ben Salah/ }),
        ).toHaveTextContent('Instagram · Sousse · 22 345 678');

        await user.click(
            screen.getByRole('option', { name: /Amira Ben Salah/ }),
        );

        expect(inertiaMock.router.get).toHaveBeenLastCalledWith(
            '/orders',
            { search: 'lina', client: 1 },
            LIST_VISIT_OPTIONS,
        );
        expect(
            screen.getByRole('combobox', { name: 'Client Amira Ben Salah' }),
        ).toBeInTheDocument();
    });

    it('puts Delivery, Order status and Client behind Filters on a phone, counting both filters (AC-5, AC-7)', async () => {
        device.mobile = true;
        const { user } = renderPage(
            withOrders([lina], {
                status: 'delivered',
                orderStatus: 'realisation',
            }),
        );

        expect(
            screen.queryByRole('combobox', { name: /Client/ }),
        ).not.toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Filters · 2' }));

        const panel = within(screen.getByRole('dialog', { name: 'Filters' }));

        expect(
            panel.getByRole('combobox', { name: 'Delivery' }),
        ).toHaveTextContent('Delivered');
        expect(
            panel.getByRole('combobox', { name: 'Order status' }),
        ).toHaveTextContent('Réalisation');
        expect(
            panel.getByRole('combobox', { name: 'Client All clients' }),
        ).toBeInTheDocument();
        device.mobile = false;
    });
});
