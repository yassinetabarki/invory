import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { OrdersGrid } from '@/components/orders/orders-grid';
import {
    orderStatusOptions,
    sizedJacketLine,
    withOneSize,
} from '@/test/fixtures';
import { boutiqueLina, ref } from '@/test/fixtures/clients';
import { resetInertiaMock, setPageProps } from '@/test/inertia';
import type { Order, OrderLine, OrderProduct } from '@/types/domain';

const device = vi.hoisted(() => ({ mobile: false }));

vi.mock('@/hooks/use-mobile', () => ({ useIsMobile: () => device.mobile }));

vi.mock('@inertiajs/react', async (importOriginal) => {
    const { createInertiaModule } = await import('@/test/inertia');

    return createInertiaModule(
        await importOriginal<typeof import('@inertiajs/react')>(),
    );
});

const jeansProduct: OrderProduct = {
    id: 5,
    sku: 'PRD-JNS-005',
    name: 'Denim Jeans 5-pocket',
    status: 'active',
    deleted: false,
};

const jeans: OrderLine = withOneSize({
    id: 81,
    product: jeansProduct,
    quantity: 30,
    to_deliver: 30,
    delivered: 0,
    cancelled: 0,
    status: 'not_started',
    status_label: 'Not started',
});

const lina: Order = {
    id: 7,
    client: 'Boutique Lina',
    ordered_on: '2026-10-15',
    note: 'Deliver before 5 Nov, call before.',
    delivery_city: 'Tunis',
    delivery_address: '12 Rue de Marseille',
    total_price: '6520.0000',
    lines: [sizedJacketLine, jeans],
    units: 80,
    unpriced_lines: 0,
    to_deliver: 70,
    delivered: 5,
    cancelled: 5,
    status: 'in_progress',
    status_label: 'In progress',
    order_status: 'realisation',
    order_status_label: 'Réalisation',
    client_id: 2,
    client_details: {
        ...ref(boutiqueLina),
        source: 'instagram',
        source_label: 'Instagram',
        phone: '71 234 567',
    },
};

const onSort = vi.fn();
const onDelete = vi.fn();

function renderGrid(orders: Order[] = [lina]) {
    const user = userEvent.setup();

    render(
        <OrdersGrid
            orders={orders}
            orderStatuses={orderStatusOptions}
            sort="date"
            direction="desc"
            onSort={onSort}
            onDelete={onDelete}
        />,
    );

    return { user };
}

function grid() {
    return within(screen.getByRole('region', { name: 'Orders, all columns' }));
}

function firstRow() {
    return grid().getAllByRole('row')[1];
}

function cells() {
    return within(firstRow()).getAllByRole('cell');
}

/** A copy of the line with another product, so a product cell can list several. */
function extraLine(id: number, name: string, deleted = false): OrderLine {
    return withOneSize({
        id,
        product: {
            id,
            sku: `PRD-${id}`,
            name,
            status: deleted ? 'archived' : 'active',
            deleted,
        },
        quantity: 2,
        to_deliver: 2,
        delivered: 0,
        cancelled: 0,
        status: 'not_started',
        status_label: 'Not started',
    });
}

describe('<OrdersGrid>', () => {
    beforeEach(() => {
        resetInertiaMock();
        setPageProps({
            app: { currency: 'TND', locale: 'en', today: '2026-12-03' },
        });
        onSort.mockClear();
        onDelete.mockClear();
        device.mobile = false;
    });

    it('shows the eleven columns and one row per order with the card example (AC-1)', async () => {
        const { user } = renderGrid();

        expect(
            grid()
                .getAllByRole('columnheader')
                .map((header) => header.textContent),
        ).toEqual([
            'Date',
            'Full name',
            'Phone',
            'Status',
            'City',
            'Address 1',
            'Product and variant',
            'Total price',
            'Note',
            'Source',
            'Quantity',
            'Actions',
        ]);

        expect(grid().getAllByRole('row')).toHaveLength(2);

        const row = cells();

        expect(row[0]).toHaveTextContent('15 Oct 2026');
        expect(
            within(row[1]).getByRole('link', { name: 'Boutique Lina' }),
        ).toHaveAttribute('href', '/orders/7');
        expect(
            within(row[1]).getByRole('link', { name: 'Boutique Lina' }),
        ).toHaveAttribute('title', 'Boutique Lina');
        expect(row[2]).toHaveTextContent('71 234 567');
        expect(
            within(row[3]).getByRole('combobox', {
                name: "Order status of Boutique Lina's order of 15 Oct 2026",
            }),
        ).toHaveTextContent('Réalisation');
        // INV-32: the Status cell is the pill only; delivery counts live in Quantity.
        expect(row[3]).not.toHaveTextContent(/Delivery:/);
        expect(row[4]).toHaveTextContent('Tunis');
        expect(row[5]).toHaveTextContent('12 Rue de Marseille');
        expect(row[6]).toHaveTextContent(
            '50 × Denim Jacket (White S 10 · M 20 · L 15 · XL 5)',
        );
        expect(row[6]).toHaveTextContent(
            '30 × Denim Jeans 5-pocket (White 30)',
        );
        expect(row[7]).toHaveTextContent('TND 6,520.000');
        expect(row[8]).toHaveTextContent('Deliver before 5 Nov, call before.');
        expect(row[9]).toHaveTextContent('Instagram');
        expect(row[10]).toHaveTextContent('80 units');
        expect(row[10]).toHaveTextContent(
            '70 to deliver · 5 delivered · 5 cancelled',
        );
        expect(
            within(row[11]).getByRole('link', {
                name: 'Edit order of Boutique Lina on 15 Oct 2026',
            }),
        ).toHaveAttribute('href', '/orders/7/edit');

        await user.click(
            within(row[11]).getByRole('button', {
                name: 'Delete order of Boutique Lina on 15 Oct 2026',
            }),
        );
        expect(onDelete).toHaveBeenCalledExactlyOnceWith(lina);
    });

    it('shows — for empty City, Address 1 and Note, Not set for no source and No price for no total (AC-1)', () => {
        renderGrid([
            {
                ...lina,
                delivery_city: null,
                delivery_address: null,
                note: null,
                total_price: null,
                client_details: null,
            },
        ]);

        const row = cells();

        expect(row[2]).toHaveTextContent('—');
        expect(row[4]).toHaveTextContent('—');
        expect(row[5]).toHaveTextContent('—');
        expect(row[7]).toHaveTextContent('No price');
        expect(row[8]).toHaveTextContent('—');
        expect(row[9]).toHaveTextContent('Not set');
        expect(row[10]).toHaveTextContent('80 units');
    });

    it('shows the muted partial total note (AC-1)', () => {
        renderGrid([{ ...lina, unpriced_lines: 1 }]);

        const total = cells()[7];

        expect(total).toHaveTextContent('TND 6,520.000');
        expect(within(total).getByText('1 product has no price.')).toHaveClass(
            'text-muted-foreground',
        );
    });

    it.each([
        [4, '+ 1 more product'],
        [5, '+ 2 more products'],
    ] as const)(
        'shows the first three products and %s lines collapses to "%s" (AC-3)',
        (count, more) => {
            const extra = Array.from({ length: count - 2 }, (_, index) =>
                extraLine(100 + index, `Product ${index + 3}`),
            );

            renderGrid([
                { ...lina, lines: [sizedJacketLine, jeans, ...extra] },
            ]);

            const products = cells()[6];

            expect(
                within(products)
                    .getAllByRole('listitem')
                    .map((item) => item.textContent),
            ).toHaveLength(4);
            expect(within(products).getByText(more)).toBeInTheDocument();
            expect(products).not.toHaveTextContent(/Product 6/);
        },
    );

    it('keeps a deleted product name as plain text (AC-3)', () => {
        renderGrid([
            {
                ...lina,
                lines: [extraLine(9, 'Old Parka', true)],
            },
        ]);

        expect(grid().getByText(/Old Parka/)).toBeVisible();
        expect(
            grid().queryByRole('link', { name: 'Old Parka' }),
        ).not.toBeInTheDocument();
    });

    it('omits zero parts from the quantity line (AC-3)', () => {
        renderGrid([
            {
                ...lina,
                to_deliver: 80,
                delivered: 0,
                cancelled: 0,
            },
        ]);

        const quantity = cells()[10];

        expect(quantity).toHaveTextContent('80 units');
        expect(quantity).toHaveTextContent('80 to deliver');
        expect(quantity).not.toHaveTextContent('delivered');
        expect(quantity).not.toHaveTextContent('cancelled');
    });

    it('ellipsises a long name and address, clamps the note and keeps money on one line (AC-3)', () => {
        const longName = 'A'.repeat(100);
        const longAddress = '12 '.repeat(60).trim();
        const longNote = 'Deliver before the spring show. '.repeat(8).trim();

        renderGrid([
            {
                ...lina,
                client: longName,
                delivery_address: longAddress,
                note: longNote,
            },
        ]);

        const row = cells();
        const name = within(row[1]).getByRole('link', { name: longName });

        expect(name).toHaveAttribute('title', longName);
        expect(name).toHaveClass('truncate');
        expect(within(row[5]).getByText(longAddress)).toHaveClass('truncate');
        expect(within(row[8]).getByText(longNote)).toHaveClass('line-clamp-2');
        expect(within(row[8]).getByText(longNote)).toHaveAttribute(
            'title',
            longNote,
        );
        expect(row[7]).toHaveClass('whitespace-nowrap');
    });

    it('renders 25 orders as 25 rows (AC-1)', () => {
        const orders = Array.from({ length: 25 }, (_, index) => ({
            ...lina,
            id: index + 1,
            client: `Client ${index + 1}`,
        }));

        renderGrid(orders);

        expect(grid().getAllByRole('row')).toHaveLength(26);
    });

    it('sorts only Date and Status, with aria-sort and the named buttons (AC-4)', async () => {
        const user = userEvent.setup();

        render(
            <OrdersGrid
                orders={[lina]}
                orderStatuses={orderStatusOptions}
                sort="date"
                direction="desc"
                onSort={onSort}
                onDelete={onDelete}
            />,
        );

        const headers = grid().getAllByRole('columnheader');

        expect(headers[0]).toHaveAttribute('aria-sort', 'descending');
        expect(headers[3]).toHaveAttribute('aria-sort', 'none');
        expect(headers[1]).not.toHaveAttribute('aria-sort');
        expect(headers[2]).not.toHaveAttribute('aria-sort');
        expect(
            screen.getByRole('button', { name: 'Sort by date' }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('button', { name: 'Sort by status' }),
        ).toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Sort by date' }));
        expect(onSort).toHaveBeenLastCalledWith('date');

        await user.click(
            screen.getByRole('button', { name: 'Sort by status' }),
        );
        expect(onSort).toHaveBeenLastCalledWith('status');
    });

    it('shows the active sort arrow and aria-sort on Status when it is sorted (AC-4)', () => {
        render(
            <OrdersGrid
                orders={[lina]}
                orderStatuses={orderStatusOptions}
                sort="status"
                direction="asc"
                onSort={onSort}
                onDelete={onDelete}
            />,
        );

        const headers = grid().getAllByRole('columnheader');

        expect(headers[0]).toHaveAttribute('aria-sort', 'none');
        expect(headers[3]).toHaveAttribute('aria-sort', 'ascending');
        expect(
            screen
                .getByRole('button', { name: 'Sort by status' })
                .querySelector('svg'),
        ).not.toBeNull();
    });

    it('pins Date, Full name and the actions, with a sticky header and a named scroll region (AC-2)', () => {
        renderGrid();

        const region = screen.getByRole('region', {
            name: 'Orders, all columns',
        });
        const headers = grid().getAllByRole('columnheader');
        const row = cells();

        expect(region).toHaveAttribute('tabindex', '0');
        expect(region).toHaveClass('max-h-[70vh]', 'overflow-auto');
        expect(
            grid().getByRole('table', { name: 'Orders' }),
        ).toBeInTheDocument();

        expect(headers[0]).toHaveClass('sticky', 'top-0', 'left-0');
        expect(headers[1]).toHaveClass('sticky', 'top-0');
        expect(headers[1]).toHaveStyle({ left: '112px' });
        expect(headers[11]).toHaveClass('sticky', 'top-0', 'right-0');
        expect(row[0]).toHaveClass('sticky', 'left-0');
        expect(row[1]).toHaveClass('sticky');
        expect(row[1]).toHaveStyle({ left: '112px' });
        expect(row[11]).toHaveClass('sticky', 'right-0');
    });

    it('shows the compact card below lg with only the card fields and 44 px actions (AC-5)', async () => {
        device.mobile = true;
        const { user } = renderGrid();

        const list = screen.getByRole('list', { name: 'Orders' });
        const card = within(list).getAllByRole('listitem')[0];

        expect(list).toHaveClass('lg:hidden');
        expect(card).toHaveClass('bg-card', 'text-card-foreground');
        expect(card.querySelector('table')).toBeNull();
        expect(
            within(card).getByRole('link', { name: 'Boutique Lina' }),
        ).toHaveAttribute('href', '/orders/7');
        expect(
            within(card).getByRole('button', {
                name: "Order status of Boutique Lina's order of 15 Oct 2026",
            }),
        ).toHaveTextContent('Réalisation');
        expect(card).toHaveTextContent('15 Oct 2026');
        expect(card).toHaveTextContent('TND 6,520.000');
        expect(card).toHaveTextContent(
            '50 × Denim Jacket (White S 10 · M 20 · L 15 · XL 5)',
        );
        expect(card).toHaveTextContent('+ 1 more product');

        const edit = within(card).getByRole('link', {
            name: 'Edit order of Boutique Lina on 15 Oct 2026',
        });
        const remove = within(card).getByRole('button', {
            name: 'Delete order of Boutique Lina on 15 Oct 2026',
        });

        expect(edit).toHaveClass('h-11');
        expect(remove).toHaveClass('h-11');
        expect(card).not.toHaveTextContent('71 234 567');
        expect(card).not.toHaveTextContent('Tunis');
        expect(card).not.toHaveTextContent('12 Rue de Marseille');
        expect(card).not.toHaveTextContent('Instagram');
        expect(card).not.toHaveTextContent('Deliver before 5 Nov');
        expect(card).not.toHaveTextContent('to deliver');
        expect(card).not.toHaveTextContent('delivered');
        expect(card).not.toHaveTextContent('cancelled');
        expect(card).not.toHaveTextContent(/Delivery:/);

        await user.click(remove);
        expect(onDelete).toHaveBeenCalledExactlyOnceWith(lina);
    });

    it('renders an empty cell as the sr-only word Empty and a hidden dash (AC-2)', () => {
        renderGrid([
            {
                ...lina,
                delivery_city: null,
                delivery_address: null,
                note: null,
            },
        ]);

        const emptyCells = grid().getAllByRole('cell', { name: 'Empty' });

        expect(emptyCells).toHaveLength(3);
        emptyCells.forEach((cell) => {
            expect(cell.querySelector('.sr-only')).toHaveTextContent('Empty');
            expect(
                cell.querySelector('[aria-hidden="true"]'),
            ).toHaveTextContent('—');
        });
    });

    it('uses the coarse-pointer 44 px rule on the actions and the status pill (AC-2)', () => {
        renderGrid();

        const edit = grid().getByRole('link', {
            name: 'Edit order of Boutique Lina on 15 Oct 2026',
        });
        const remove = grid().getByRole('button', {
            name: 'Delete order of Boutique Lina on 15 Oct 2026',
        });
        const pill = grid().getByRole('combobox', {
            name: "Order status of Boutique Lina's order of 15 Oct 2026",
        });

        expect(edit).toHaveClass('[@media(pointer:coarse)]:size-11');
        expect(remove).toHaveClass('[@media(pointer:coarse)]:size-11');
        expect(pill).toHaveClass('[@media(pointer:coarse)]:h-11');
        expect(pill).toHaveClass(
            '[@media(pointer:coarse)]:data-[size=sm]:h-11',
        );
    });

    it('keeps the Total price column auto so a long amount stays on one line (AC-2)', () => {
        renderGrid([{ ...lina, total_price: '123456789012.3450' }]);

        const table = grid().getByRole('table', { name: 'Orders' });
        const headers = grid().getAllByRole('columnheader');
        const totalColumn = table.querySelectorAll('col')[7];
        const totalCell = cells()[7];

        expect(table).toHaveClass('table-fixed', 'w-max');
        expect(totalColumn?.getAttribute('style')).toBeNull();
        expect(headers[0]).toHaveStyle({ maxWidth: '112px' });
        expect(headers[1]).toHaveStyle({ maxWidth: '168px' });
        expect(headers[11]).toHaveStyle({ maxWidth: '96px' });
        expect(headers[7].style.maxWidth).toBe('');
        expect(totalCell).toHaveClass('text-right', 'whitespace-nowrap');
        expect(totalCell).toHaveTextContent('TND 123,456,789,012.345');
    });

    it('shows five skeleton rows and five skeleton cards while loading, with no empty state (AC-2)', () => {
        render(
            <OrdersGrid
                orders={[lina]}
                orderStatuses={orderStatusOptions}
                sort="date"
                direction="desc"
                onSort={onSort}
                onDelete={onDelete}
                loading
            />,
        );

        const region = screen.getByRole('region', {
            name: 'Orders, all columns',
        });
        const list = screen.getByRole('list', { name: 'Orders' });

        expect(within(region).getAllByRole('row')).toHaveLength(6);
        expect(within(list).getAllByRole('listitem')).toHaveLength(5);
        expect(screen.queryByRole('status')).not.toBeInTheDocument();
        expect(screen.queryByText('No orders yet')).not.toBeInTheDocument();
        expect(screen.queryByText('Boutique Lina')).not.toBeInTheDocument();
        expect(
            screen.queryByText('Scroll sideways for more columns.'),
        ).not.toBeInTheDocument();
    });

    it('shows the sideways-scroll line only while the grid overflows (AC-2)', () => {
        renderGrid();

        const region = screen.getByRole('region', {
            name: 'Orders, all columns',
        });

        expect(
            screen.queryByText('Scroll sideways for more columns.'),
        ).not.toBeInTheDocument();

        Object.defineProperty(region, 'scrollWidth', {
            configurable: true,
            value: 2000,
        });
        Object.defineProperty(region, 'clientWidth', {
            configurable: true,
            value: 800,
        });
        fireEvent(window, new Event('resize'));

        expect(
            screen.getByText('Scroll sideways for more columns.'),
        ).toBeVisible();

        Object.defineProperty(region, 'scrollWidth', {
            configurable: true,
            value: 800,
        });
        fireEvent(window, new Event('resize'));

        expect(
            screen.queryByText('Scroll sideways for more columns.'),
        ).not.toBeInTheDocument();
    });
});
