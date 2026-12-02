import {
    act,
    fireEvent,
    render,
    screen,
    waitFor,
    within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vite-plus/test';
import { OrderForm } from '@/components/orders/order-form';
import { ORDER_SEARCH_DEBOUNCE_MS } from '@/components/orders/use-product-search';
import {
    black,
    indigo,
    jacketStock,
    jeansStock,
    lightWash,
    orderStatusOptions,
    sizeIds,
    stockProduct,
    toteStock,
    white,
    withOneSize,
} from '@/test/fixtures';
import { amira, boutiqueLina, mehdi, ref } from '@/test/fixtures/clients';
import {
    inertiaMock,
    resetInertiaMock,
    setFormState,
    setPageProps,
} from '@/test/inertia';
import type { Order, OrderLine, OrderStockProduct } from '@/types/domain';

vi.mock('@inertiajs/react', async (importOriginal) => {
    const { createInertiaModule } = await import('@/test/inertia');

    return createInertiaModule(
        await importOriginal<typeof import('@inertiajs/react')>(),
    );
});

const device = vi.hoisted(() => ({ mobile: false }));

vi.mock('@/hooks/use-mobile', () => ({ useIsMobile: () => device.mobile }));

function renderForm(overrides: Partial<ComponentProps<typeof OrderForm>> = {}) {
    render(
        <OrderForm
            title="New order"
            action={{ url: '/orders', method: 'post' }}
            cancelHref="/orders"
            orderStatuses={orderStatusOptions}
            {...overrides}
        />,
    );
}

/** The Boutique Lina order of 15 Oct 2026, saved in "En attente", with no line. */
const savedOrder: Order = {
    id: 7,
    client: 'Boutique Lina',
    ordered_on: '2026-10-15',
    note: null,
    delivery_city: null,
    delivery_address: null,
    total_price: null,
    lines: [],
    units: 0,
    unpriced_lines: 0,
    to_deliver: 0,
    delivered: 0,
    cancelled: 0,
    status: 'not_started',
    status_label: 'Not started',
    order_status: 'en_attente',
    order_status_label: 'En attente',
    client_id: 3,
    client_details: null,
};

/** The jacket at the card's selling price: New order shows TND 89.000 on its line. */
const pricedJacket: OrderStockProduct = {
    ...jacketStock,
    product: { ...jacketStock.product, selling_price: '89.0000' },
};

/** Searches, answers with these products, and presses Add to order on `name`. */
async function addProduct(name: string, found: OrderStockProduct[]) {
    fireEvent.change(
        screen.getByRole('searchbox', { name: 'Search products' }),
        { target: { value: name } },
    );
    await act(async () => {
        await vi.advanceTimersByTimeAsync(ORDER_SEARCH_DEBOUNCE_MS);
    });
    await act(async () =>
        inertiaMock.http.requests
            .at(-1)
            ?.resolve({ total: found.length, products: found }),
    );
    fireEvent.click(
        screen.getByRole('button', { name: `Add ${name} to this order` }),
    );
}

function block(name: string) {
    return within(screen.getByRole('region', { name }));
}

function type(field: HTMLElement, value: string) {
    fireEvent.change(field, { target: { value } });
}

describe('<OrderForm> Products (INV-13)', () => {
    beforeEach(() => {
        resetInertiaMock();
        device.mobile = false;
        vi.useFakeTimers({ shouldAdvanceTime: true });
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('adds the Jacket and the Jeans, takes quantities per colour and size with the shelf under each, and adds them up (AC-2)', async () => {
        renderForm();

        expect(screen.getByText('No products on this order yet')).toBeVisible();

        await addProduct('Denim Jacket', [jacketStock, jeansStock]);

        // The focus goes to the first quantity field of the product added.
        expect(block('Denim Jacket').getByLabelText('Black S')).toHaveFocus();
        expect(
            screen.getByRole('heading', {
                level: 3,
                name: 'On this order · 1 product',
            }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('button', { name: 'On this order' }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('table', {
                name: 'Quantity per colour and size · Denim Jacket',
            }),
        ).toBeInTheDocument();

        const jacket = block('Denim Jacket');

        expect(jacket.getByLabelText('Indigo S')).toHaveAccessibleDescription(
            'In stock 2',
        );
        expect(jacket.getByLabelText('Indigo M')).toHaveAccessibleDescription(
            'Out of stock',
        );
        expect(
            jacket.getByText('Out of stock', {
                selector: `#order-p1-c${indigo.id}-s${sizeIds.M}-stock`,
            }),
        ).toHaveClass('font-bold');
        expect(
            jacket.getByLabelText('Light wash XL'),
        ).toHaveAccessibleDescription('Out of stock');

        type(jacket.getByLabelText('Indigo S'), '4');
        type(jacket.getByLabelText('Indigo M'), '8');

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Add Denim Jeans 5-pocket to this order',
            }),
        );
        type(block('Denim Jeans 5-pocket').getByLabelText('Indigo M'), '10');

        expect(jacket.getByText('Total 12 units')).toBeVisible();
        expect(
            block('Denim Jeans 5-pocket').getByText('Total 10 units'),
        ).toBeVisible();
        expect(
            screen.getByText('Total on this order · 22 units · 2 products'),
        ).toBeVisible();
        // Beside Save order and Cancel.
        expect(screen.getByText('22 units · 2 products')).toBeVisible();
        expect(
            screen.getByRole('heading', {
                level: 3,
                name: 'On this order · 2 products',
            }),
        ).toBeInTheDocument();
        // No warning when a number is above the stock: Out of stock never blocks.
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: 'Save order' }));

        const sent = inertiaMock.submissions.at(-1)?.data as {
            lines: {
                product_id: number;
                units: Record<number, Record<number, string>>;
            }[];
        };

        expect(inertiaMock.submissions.at(-1)).toMatchObject({
            action: '/orders',
            method: 'post',
        });
        expect(sent.lines.map((line) => line.product_id)).toEqual([1, 5]);
        // Every cell of the grid goes, an untouched one as ''.
        expect(sent.lines[0].units[indigo.id]).toEqual({
            [sizeIds.S]: '4',
            [sizeIds.M]: '8',
            [sizeIds.L]: '',
            [sizeIds.XL]: '',
        });
        expect(Object.keys(sent.lines[0].units).map(Number)).toEqual([
            black.id,
            indigo.id,
            lightWash.id,
        ]);
        expect(sent.lines[1].units[indigo.id][sizeIds.M]).toBe('10');
    });

    it('removes a product and goes back to the search; an empty cell or 0 counts nothing', async () => {
        renderForm();
        await addProduct('Denim Jacket', [jacketStock]);

        type(block('Denim Jacket').getByLabelText('Black S'), '0');
        type(block('Denim Jacket').getByLabelText('Black M'), 'abc');
        expect(block('Denim Jacket').getByText('Total 0 units')).toBeVisible();

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Remove Denim Jacket from this order',
            }),
        );

        expect(
            screen.queryByRole('region', { name: 'Denim Jacket' }),
        ).not.toBeInTheDocument();
        expect(screen.getByText('No products on this order yet')).toBeVisible();
        expect(
            screen.getByRole('searchbox', { name: 'Search products' }),
        ).toHaveFocus();
        expect(
            screen.getByRole('button', {
                name: 'Add Denim Jacket to this order',
            }),
        ).toBeEnabled();
    });

    it('gives a "One size" product the columns Colour · Quantity', async () => {
        renderForm();
        await addProduct('Leather Tote', [toteStock]);

        const table = screen.getByRole('table', {
            name: 'Quantity per colour and size · Leather Tote',
        });

        expect(
            within(table)
                .getAllByRole('columnheader')
                .map((header) => header.textContent),
        ).toEqual(['Colour', 'Quantity']);
        expect(
            block('Leather Tote').getByLabelText('Camel'),
        ).toHaveAccessibleDescription('In stock 4');
    });

    it("shows the server's messages under their field and the line, the focus on the first (AC-3)", async () => {
        renderForm();
        await addProduct('Denim Jacket', [jacketStock, jeansStock]);
        fireEvent.click(
            screen.getByRole('button', {
                name: 'Add Denim Jeans 5-pocket to this order',
            }),
        );
        type(block('Denim Jacket').getByLabelText('Indigo M'), '2.5');

        setFormState({
            errors: {
                [`lines.0.units.${indigo.id}.${sizeIds.M}`]:
                    'Indigo M: Enter a whole number from 0 to 1,000,000.',
                'lines.1.units':
                    'Enter at least one unit of Denim Jeans 5-pocket, or remove it from this order.',
            },
        });

        const field = block('Denim Jacket').getByLabelText('Indigo M');

        expect(field).toBeInvalid();
        expect(field).toHaveFocus();
        expect(field).toHaveAccessibleDescription(
            'Out of stock Indigo M: Enter a whole number from 0 to 1,000,000.',
        );
        expect(field).toHaveValue('2.5');
        expect(
            block('Denim Jeans 5-pocket').getByText(
                'Enter at least one unit of Denim Jeans 5-pocket, or remove it from this order.',
            ),
        ).toBeVisible();
        expect(
            block('Denim Jeans 5-pocket').getByLabelText('Indigo M'),
        ).toBeInvalid();
    });

    it('says "Add at least one product to this order." with no product', () => {
        renderForm();

        setFormState({
            errors: { lines: 'Add at least one product to this order.' },
        });

        expect(screen.getByRole('alert')).toHaveTextContent(
            'Add at least one product to this order.',
        );
    });

    it('keeps everything typed and says so when the save fails (AC-3)', async () => {
        renderForm();
        await addProduct('Denim Jacket', [jacketStock]);
        type(block('Denim Jacket').getByLabelText('Indigo S'), '4');

        fireEvent.click(screen.getByRole('button', { name: 'Save order' }));
        const options = inertiaMock.submissions.at(-1)?.options as {
            onNetworkError: () => boolean;
        };

        act(() => {
            options.onNetworkError();
        });

        expect(screen.getByRole('alert')).toHaveTextContent(
            "Couldn't save the order. Try again.",
        );
        expect(block('Denim Jacket').getByLabelText('Indigo S')).toHaveValue(
            '4',
        );
    });

    it('shows a spinner on Save order while saving, keeping its label', () => {
        renderForm();
        setFormState({ processing: true });

        expect(
            screen.getByRole('button', { name: /Save order/ }),
        ).toBeDisabled();
        expect(
            screen.getByRole('button', { name: /Save order/ }),
        ).toHaveTextContent('Save order');
    });

    it('reads a colour band with three sizes to a row on a phone, and Save order in a bar fixed at the bottom (AC-7)', async () => {
        device.mobile = true;
        renderForm();
        await addProduct('Denim Jacket', [jacketStock]);

        const indigoBand = screen.getByRole('group', { name: /Indigo/ });

        expect(
            within(indigoBand).getByLabelText('S'),
        ).toHaveAccessibleDescription('In stock 2');
        expect(
            within(indigoBand).getByLabelText('S').closest('.grid-cols-3'),
        ).not.toBeNull();
        expect(
            screen.getByRole('button', {
                name: 'Remove Denim Jacket from this order',
            }),
        ).toHaveClass('max-sm:size-11');
        expect(
            screen.getByRole('button', { name: 'Save order' }).parentElement,
        ).toHaveClass('max-md:fixed');
    });

    it('shows the product current price or No price on New, with no total and the saved-later note (INV-39 AC-4)', async () => {
        setPageProps({
            app: { currency: 'TND', locale: 'en', today: '2026-10-08' },
        });

        renderForm();
        await addProduct('Denim Jacket', [pricedJacket]);
        await addProduct('Denim Jeans 5-pocket', [jeansStock]);
        type(block('Denim Jacket').getByLabelText('Black S'), '2');
        type(block('Denim Jeans 5-pocket').getByLabelText('Indigo M'), '3');

        expect(block('Denim Jacket').getByText('TND 89.000')).toBeVisible();
        expect(
            block('Denim Jeans 5-pocket').getByText('No price'),
        ).toBeVisible();
        expect(screen.queryByLabelText('Total price')).not.toBeInTheDocument();
        expect(
            screen.getByText('Prices are saved with the order.'),
        ).toBeVisible();
        expect(screen.getByText(/^Total on this order/)).toHaveTextContent(
            /^Total on this order · 5 units · 2 products$/,
        );
    });
});

describe('<OrderForm> Order status (INV-32 AC-3)', () => {
    beforeEach(() => {
        resetInertiaMock();
    });

    it('shows Order status above Note, starting at Confirmé with the thirteen words and no empty option (AC-3)', async () => {
        const user = userEvent.setup();

        renderForm();

        const field = screen.getByRole('combobox', { name: 'Order status' });

        expect(field).toHaveTextContent('Confirmé');
        // Above Note, in the Details card.
        expect(
            field.compareDocumentPosition(screen.getByLabelText(/^Note/)) &
                Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();

        await user.click(field);

        expect(
            screen.getAllByRole('option').map((option) => option.textContent),
        ).toEqual(orderStatusOptions.map((option) => option.label));
        // Every order has one: no empty item to choose it away.
        for (const option of screen.getAllByRole('option')) {
            expect(option).not.toHaveTextContent(/^\s*$/);
        }
        expect(
            screen.getByRole('option', { name: 'Confirmé' }),
        ).toHaveAttribute('aria-selected', 'true');
    });

    it('opens Edit order on the saved word, and sends Réalisation chosen there (AC-3)', async () => {
        const user = userEvent.setup();

        render(
            <OrderForm
                order={savedOrder}
                title="Edit order"
                action={{ url: '/orders/7', method: 'put' }}
                cancelHref="/orders"
                orderStatuses={orderStatusOptions}
            />,
        );

        const field = screen.getByRole('combobox', { name: 'Order status' });

        expect(field).toHaveTextContent('En attente');

        await user.click(field);
        await user.click(screen.getByRole('option', { name: 'Réalisation' }));

        expect(field).toHaveTextContent('Réalisation');

        await user.click(screen.getByRole('button', { name: 'Save order' }));

        expect(inertiaMock.submissions.at(-1)).toMatchObject({
            action: '/orders/7',
            method: 'put',
            data: { order_status: 'realisation' },
        });
    });

    it("shows the server's message under Order status (AC-3)", () => {
        renderForm();

        setFormState({
            errors: { order_status: 'The selected order status is invalid.' },
        });

        const field = screen.getByRole('combobox', { name: 'Order status' });

        expect(field).toBeInvalid();
        expect(field).toHaveAccessibleDescription(
            'The selected order status is invalid.',
        );
        expect(
            screen.getByText('The selected order status is invalid.'),
        ).toBeVisible();
    });
});

const jacketLineProduct: OrderStockProduct = stockProduct(
    1,
    'Denim Jacket',
    'PRD-JKT-001',
    [
        [white, [3]],
        [indigo, [6]],
    ],
    true,
    '99.0000',
);
const jeansLineProduct: OrderStockProduct = stockProduct(
    5,
    'Denim Jeans 5-pocket',
    'PRD-JNS-005',
    [[white, [0]]],
    true,
    '79.0000',
);
/** A one-size saved line, with the price the order snapshot holds. */
function savedLine(
    id: number,
    product: OrderStockProduct,
    quantity: number,
    unitPrice: string | null,
): OrderLine {
    return withOneSize({
        id,
        product: product.product,
        quantity,
        to_deliver: quantity,
        delivered: 0,
        cancelled: 0,
        status: 'not_started',
        status_label: 'Not started',
        unit_price: unitPrice,
    });
}

const pricedEditOrder: Order = {
    ...savedOrder,
    delivery_city: 'Tunis',
    delivery_address: '12 Rue de Marseille',
    total_price: '6520.0000',
    units: 80,
    to_deliver: 80,
    unpriced_lines: 0,
    lines: [
        savedLine(70, jacketLineProduct, 50, '89.0000'),
        savedLine(71, jeansLineProduct, 30, '69.0000'),
    ],
};
const pricedLineProducts = [jacketLineProduct, jeansLineProduct];

describe('<OrderForm> Delivery and prices (INV-39)', () => {
    beforeEach(() => {
        resetInertiaMock();
        device.mobile = false;
        setPageProps({
            app: { currency: 'TND', locale: 'en', today: '2026-10-08' },
        });
    });

    const details = () =>
        within(screen.getByRole('region', { name: 'Details' }));

    it('shows optional City and Address 1 above Note, with the preset city and the cities datalist (AC-1)', () => {
        device.mobile = true;

        renderForm({
            clientPreset: boutiqueLina,
            cities: ['Tunis', 'Sousse'],
        });

        const panel = details();
        const city = panel.getByLabelText(/^City/);
        const address = panel.getByLabelText(/^Address 1/);
        const note = panel.getByLabelText(/^Note/);

        expect(city).toHaveValue('Tunis');
        expect(city).toHaveAccessibleDescription(
            "Where this order is delivered. Starts with the client's city.",
        );
        expect((city as HTMLInputElement).labels?.[0]).toHaveTextContent(
            'City (optional)',
        );
        expect((address as HTMLInputElement).labels?.[0]).toHaveTextContent(
            'Address 1 (optional)',
        );
        expect(city).toHaveClass('max-md:h-11');
        expect(address).toHaveClass('max-md:h-11');
        expect(
            city.compareDocumentPosition(note) &
                Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();
        expect(
            address.compareDocumentPosition(note) &
                Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();

        const listId = city.getAttribute('list');

        expect(listId).not.toBeNull();
        expect(
            Array.from(
                document
                    .getElementById(listId as string)
                    ?.querySelectorAll('option') ?? [],
            ).map((option) => option.getAttribute('value')),
        ).toEqual(['Tunis', 'Sousse']);

        // New keeps its two-column first row: Order date + Order status, no empty third column.
        const date = panel.getByLabelText('Order date');
        const dateItem = date.parentElement as HTMLElement;
        const firstRow = dateItem.parentElement as HTMLElement;

        expect(firstRow).toHaveClass('sm:grid-cols-[2fr_1fr]');
        expect(firstRow.children).toHaveLength(2);
        expect(firstRow.children[1]).toContainElement(
            screen.getByRole('combobox', { name: 'Order status' }),
        );
    });

    it('keeps Edit first row Client + Order date in two columns, 44 px, with the Edit hint (AC-1)', () => {
        renderForm({
            order: savedOrder,
            title: 'Edit order',
            action: { url: '/orders/7', method: 'put' },
            cities: ['Tunis'],
        });

        const panel = details();
        const date = panel.getByLabelText('Order date');
        const dateItem = date.parentElement as HTMLElement;
        const firstRow = dateItem.parentElement as HTMLElement;

        expect(date).toHaveClass('max-md:h-11');
        expect(firstRow).toHaveClass('sm:grid-cols-[2fr_1fr]');
        expect(firstRow.children).toHaveLength(2);
        expect(firstRow.children[0]).not.toHaveClass('sm:col-span-2');
        expect(firstRow.children[0]).toContainElement(
            screen.getByRole('combobox', { name: 'Client Boutique Lina' }),
        );
        expect(firstRow.children[1]).toBe(dateItem);

        const status = screen.getByRole('combobox', {
            name: 'Order status',
        });
        const statusRow = status.parentElement?.parentElement as HTMLElement;

        expect(statusRow).toHaveClass('sm:grid-cols-2');
        expect(statusRow).toContainElement(
            screen.getByLabelText('Total price'),
        );
        expect(panel.getByLabelText(/^City/)).toHaveAccessibleDescription(
            'Where this order is delivered.',
        );
    });

    it('follows the client found by phone until the owner edits City, then never again (AC-1)', async () => {
        const user = userEvent.setup();

        renderForm({ cities: ['Sousse', 'Ariana'] });

        const city = details().getByLabelText(/^City/);

        await user.type(screen.getByLabelText('Phone'), '22 345 678');
        await user.tab();
        await act(async () => {
            inertiaMock.http.requests.at(-1)?.resolve({ client: amira });
        });

        await waitFor(() => expect(city).toHaveValue('Sousse'));

        await user.clear(city);
        await user.type(city, 'Tunis');
        await user.click(
            screen.getByRole('button', { name: 'Use another number' }),
        );
        await user.type(screen.getByLabelText('Phone'), '29 111 222');
        await user.tab();
        await act(async () => {
            inertiaMock.http.requests.at(-1)?.resolve({ client: mehdi });
        });

        await waitFor(() =>
            expect(screen.getByText('Mehdi Jaziri')).toBeInTheDocument(),
        );
        expect(city).toHaveValue('Tunis');
    });

    it("follows a new client's own City until the owner edits the order City (AC-1)", async () => {
        const user = userEvent.setup();

        renderForm();

        const city = details().getByLabelText(/^City/);

        await user.type(screen.getByLabelText('Phone'), '55 000 111');
        await user.tab();
        await act(async () => {
            inertiaMock.http.requests.at(-1)?.resolve({ client: null });
        });

        await waitFor(() =>
            expect(screen.getByRole('status')).toHaveTextContent(
                "New client. 55 000 111 isn't one of your clients yet.",
            ),
        );

        const clientCity = screen.getByLabelText('City');

        await user.type(clientCity, 'Sousse');

        expect(city).toHaveValue('Sousse');

        await user.clear(clientCity);

        expect(city).toHaveValue('');

        await user.type(clientCity, 'Sousse');
        await user.clear(city);
        await user.type(city, 'Tunis');

        await user.clear(clientCity);
        await user.type(clientCity, 'Sfax');

        expect(city).toHaveValue('Tunis');
    });

    it('keeps the last City when the phone is cleared or unknown (AC-1)', async () => {
        const user = userEvent.setup();

        renderForm();

        const city = details().getByLabelText(/^City/);

        await user.type(screen.getByLabelText('Phone'), '22 345 678');
        await user.tab();
        await act(async () => {
            inertiaMock.http.requests.at(-1)?.resolve({ client: amira });
        });

        await waitFor(() => expect(city).toHaveValue('Sousse'));

        await user.click(
            screen.getByRole('button', { name: 'Use another number' }),
        );

        expect(city).toHaveValue('Sousse');

        await user.type(screen.getByLabelText('Phone'), '99 999 999');
        await user.tab();
        await act(async () => {
            inertiaMock.http.requests.at(-1)?.resolve({ client: null });
        });

        await waitFor(() =>
            expect(screen.getByRole('status')).toHaveTextContent(
                "New client. 99 999 999 isn't one of your clients yet.",
            ),
        );
        expect(city).toHaveValue('Sousse');
    });

    it('opens Edit with the saved City and Address, and changing the client never re-prefills City (AC-1)', async () => {
        const user = userEvent.setup();

        renderForm({
            order: {
                ...savedOrder,
                delivery_city: 'Tunis',
                delivery_address: '12 Rue de Marseille',
            },
            title: 'Edit order',
            action: { url: '/orders/7', method: 'put' },
            cities: ['Tunis', 'Sousse'],
        });

        const panel = details();
        const city = panel.getByLabelText(/^City/);

        expect(city).toHaveValue('Tunis');
        expect(panel.getByLabelText(/^Address 1/)).toHaveValue(
            '12 Rue de Marseille',
        );
        expect(panel.getByLabelText('Total price')).toHaveValue('No price');

        await act(async () => {
            inertiaMock.http.requests
                .at(-1)
                ?.resolve([ref(boutiqueLina), ref(amira)]);
        });
        await user.click(
            screen.getByRole('combobox', { name: 'Client Boutique Lina' }),
        );
        await act(async () => {
            inertiaMock.http.requests
                .at(-1)
                ?.resolve([ref(boutiqueLina), ref(amira)]);
        });
        await user.click(
            screen.getByRole('option', { name: /Amira Ben Salah/ }),
        );

        expect(city).toHaveValue('Tunis');
    });

    it('saves an empty City and Address, and shows the exact 60/200 messages (AC-1)', async () => {
        const user = userEvent.setup();

        renderForm({ clientPreset: boutiqueLina });

        const panel = details();
        const city = panel.getByLabelText(/^City/);
        const address = panel.getByLabelText(/^Address 1/);

        expect(city).toHaveAttribute('maxlength', '60');
        expect(address).toHaveAttribute('maxlength', '200');

        await user.clear(city);
        await user.type(address, '12 Rue de Marseille');
        await user.click(screen.getByRole('button', { name: 'Save order' }));

        expect(inertiaMock.submissions.at(-1)?.data).toMatchObject({
            delivery_city: '',
            delivery_address: '12 Rue de Marseille',
        });

        await user.clear(address);
        await user.click(screen.getByRole('button', { name: 'Save order' }));

        expect(inertiaMock.submissions.at(-1)?.data).toMatchObject({
            delivery_city: '',
            delivery_address: '',
        });

        setFormState({
            errors: {
                delivery_city: 'City must be 60 characters or fewer.',
                delivery_address: 'Address 1 must be 200 characters or fewer.',
            },
        });

        expect(city).toBeInvalid();
        expect(address).toBeInvalid();
        expect(city).toHaveAccessibleDescription(
            /City must be 60 characters or fewer\./,
        );
        expect(address).toHaveAccessibleDescription(
            /Address 1 must be 200 characters or fewer\./,
        );
        expect(
            screen.getByText('City must be 60 characters or fewer.'),
        ).toBeVisible();
        expect(
            screen.getByText('Address 1 must be 200 characters or fewer.'),
        ).toBeVisible();
    });

    it("shows the saved line prices and read-only total on Edit, never the product's later price or a live sum (AC-4)", async () => {
        const user = userEvent.setup();

        renderForm({
            order: pricedEditOrder,
            title: 'Edit order',
            action: { url: '/orders/7', method: 'put' },
            lineProducts: pricedLineProducts,
        });

        const panel = details();
        const total = panel.getByLabelText('Total price');
        const jacket = within(
            screen.getByRole('region', { name: 'Denim Jacket' }),
        );
        const jeans = within(
            screen.getByRole('region', { name: 'Denim Jeans 5-pocket' }),
        );

        expect(jacket.getByText('TND 89.000')).toBeVisible();
        expect(jacket.queryByText('TND 99.000')).not.toBeInTheDocument();
        expect(jeans.getByText('TND 69.000')).toBeVisible();
        expect(jeans.queryByText('TND 79.000')).not.toBeInTheDocument();
        expect((total as HTMLInputElement).value).toMatch(/^TND\s6,520\.000$/);
        expect(total).toHaveAttribute('readonly');
        expect(
            panel.getByText(
                "From the products' selling prices when the order was saved.",
            ),
        ).toBeVisible();
        expect(
            screen.getByText('Total on this order · 80 units · 2 products'),
        ).toBeVisible();
        expect(
            screen.getByText('Prices are saved with the order.'),
        ).toBeVisible();
        expect(
            screen.queryByText(/product has no price/),
        ).not.toBeInTheDocument();

        await user.clear(jacket.getByLabelText('White'));
        await user.type(jacket.getByLabelText('White'), '40');

        expect((total as HTMLInputElement).value).toMatch(/^TND\s6,520\.000$/);
        expect(
            screen.getByText('Total on this order · 70 units · 2 products'),
        ).toBeVisible();
    });

    it('shows No price on an all-unpriced Edit (AC-4)', () => {
        renderForm({
            order: {
                ...pricedEditOrder,
                total_price: null,
                unpriced_lines: 2,
                lines: pricedEditOrder.lines.map((line) => ({
                    ...line,
                    unit_price: null,
                })),
            },
            title: 'Edit order',
            action: { url: '/orders/7', method: 'put' },
            lineProducts: pricedLineProducts,
        });

        expect(
            within(
                screen.getByRole('region', { name: 'Denim Jacket' }),
            ).getByText('No price'),
        ).toBeVisible();
        expect(
            within(
                screen.getByRole('region', {
                    name: 'Denim Jeans 5-pocket',
                }),
            ).getByText('No price'),
        ).toBeVisible();
        expect(details().getByLabelText('Total price')).toHaveValue('No price');
        expect(
            screen.getByText('Total on this order · 80 units · 2 products'),
        ).toBeVisible();
        expect(
            screen.queryByText(/product has no price/),
        ).not.toBeInTheDocument();
    });
});
