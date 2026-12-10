import {
    act,
    fireEvent,
    render,
    screen,
    waitFor,
    within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import OrdersShow from '@/pages/orders/show';
import { indigo, linaTracker, sizeIds, withOneSize } from '@/test/fixtures';
import { boutiqueLina, ines, ref } from '@/test/fixtures/clients';
import { sizeListSToXl, stockByColour } from '@/test/fixtures/products';
import {
    inertiaMock,
    resetInertiaMock,
    respondToHttp,
    setFormState,
    setPageProps,
} from '@/test/inertia';
import type {
    OrderBatchFill,
    OrderLine,
    OrderPieceStart,
    OrderProduct,
    OrderShowProps,
    PieceStarted,
    StartBatchPreview,
    TrackerLine,
} from '@/types/domain';

const device = vi.hoisted(() => ({ mobile: false }));

vi.mock('@/hooks/use-mobile', () => ({ useIsMobile: () => device.mobile }));

vi.mock('@inertiajs/react', async (importOriginal) => {
    const { createInertiaModule } = await import('@/test/inertia');

    return createInertiaModule(
        await importOriginal<typeof import('@inertiajs/react')>(),
    );
});

const jacket: OrderProduct = {
    id: 1,
    sku: 'PRD-JKT-001',
    name: 'Denim Jacket',
    status: 'active',
    deleted: false,
};
const jeans: OrderProduct = {
    id: 5,
    sku: 'PRD-JNS-005',
    name: 'Denim Jeans 5-pocket',
    status: 'active',
    deleted: false,
};

function line(
    id: number,
    product: OrderProduct,
    quantity: number,
    delivered = 0,
    cancelled = 0,
): OrderLine {
    return withOneSize({
        id,
        product,
        quantity,
        to_deliver: quantity - delivered - cancelled,
        delivered,
        cancelled,
        status: 'in_progress',
        status_label: 'In progress',
    });
}

const props: OrderShowProps = {
    order: {
        id: 7,
        client: 'Boutique Lina',
        ordered_on: '2026-10-15',
        note: 'Deliver before 30 Oct, in 2 boxes',
        delivery_city: null,
        delivery_address: null,
        total_price: null,
        lines: [line(70, jacket, 50, 5), line(71, jeans, 30, 0, 5)],
        units: 80,
        unpriced_lines: 0,
        to_deliver: 70,
        delivered: 5,
        cancelled: 5,
        status: 'in_progress',
        status_label: 'In progress',
        order_status: 'confirme',
        order_status_label: 'Confirmé',
        client_id: 3,
        client_details: null,
    },
    tracker: linaTracker,
};

/** INV-42-g's golden line: Indigo 10 · 20 · 15 · 5 to deliver, shelf 2 · 5 · 3 · 1 → 8 · 15 · 12 · 4. */
const orderFill: OrderBatchFill = {
    product: {
        id: 1,
        name: 'Denim Jacket',
        sku: 'PRD-JKT-001',
        status: 'active',
        deleted: false,
    },
    sizes: sizeListSToXl.sizes,
    one_size: false,
    stock: stockByColour(sizeListSToXl, [['Indigo', [2, 5, 3, 1]]]),
    can_produce: 112,
    bottleneck: null,
    fill: {
        [indigo.id]: {
            [sizeIds.S]: '8',
            [sizeIds.M]: '15',
            [sizeIds.L]: '12',
            [sizeIds.XL]: '4',
        },
    },
    total: 39,
    startable: true,
};

const orderFillPreview: StartBatchPreview = {
    units: 39,
    rows: [],
    has_composition: false,
    max_cuttable: null,
    short_message: null,
};

function respondOrder() {
    respondToHttp(({ path }) => {
        if (path === '/orders/7/lines/70/production') {
            return orderFill;
        }

        return path.endsWith('/materials') ? orderFillPreview : null;
    });
}

const piecePath = '/orders/7/lines/70/production/piece';
const piecePostPath = '/orders/7/lines/70/production/pieces';
const pieceOptionM = {
    colour: indigo,
    size: { id: sizeIds.M, label: 'M' },
    short: 15,
    label: 'Indigo M · 15 short',
};
const pieceOptionL = {
    colour: indigo,
    size: { id: sizeIds.L, label: 'L' },
    short: 12,
    label: 'Indigo L · 12 short',
};
const pieceData: OrderPieceStart = {
    options: [pieceOptionM, pieceOptionL],
    selected: pieceOptionM,
    can_start: true,
    one_size: false,
    units: 1,
    rows: [],
    has_composition: false,
    short_message: null,
};
const pieceL: OrderPieceStart = {
    ...pieceData,
    selected: pieceOptionL,
};
const pieceStarted: PieceStarted = {
    id: 7,
    number: 'P-0007',
    product: { id: 1, name: 'Denim Jacket' },
    variant: 'Indigo M',
    units: 1,
};

function respondPieceData(data: OrderPieceStart = pieceData) {
    respondToHttp(({ path, params }) => {
        if (path !== piecePath) {
            return null;
        }

        return params?.size === String(sizeIds.L) ? pieceL : data;
    });
}

/** Renders the page with the tracker landed (or not, or rescued), as the mocked `<Deferred>` reads the page props. */
function renderShow(showProps: OrderShowProps = props, rescued: string[] = []) {
    setPageProps(
        {
            ...showProps,
            app: { currency: 'TND', locale: 'en', today: '2026-10-08' },
        },
        { url: '/orders/7', component: 'orders/show', rescuedProps: rescued },
    );

    return render(<OrdersShow {...showProps} />);
}

function card(name: string) {
    return within(
        screen
            .getByRole('heading', { level: 3, name })
            .closest('section') as HTMLElement,
    );
}

/** Each row of a product's table: the row header, then each cell as shown. */
function rows(name: string) {
    return within(
        screen.getByRole('table', { name: `${name} by colour and size` }),
    )
        .getAllByRole('row')
        .slice(1)
        .map((row) => [
            within(row).getByRole('rowheader').textContent,
            ...within(row)
                .getAllByRole('cell')
                .map((cell) => cell.textContent),
        ]);
}

describe('orders/show page (INV-14)', () => {
    beforeEach(() => {
        resetInertiaMock();
        device.mobile = false;
    });

    it('shows the Order tracker: status, "5 of 80 units delivered · 5 cancelled", the tiles and the grey line (AC-1)', () => {
        renderShow();

        const tracker = within(
            screen
                .getByRole('heading', { level: 2, name: 'Order tracker' })
                .closest('section') as HTMLElement,
        );

        expect(
            tracker.getByText('In progress', { selector: '[data-status]' }),
        ).toBeInTheDocument();
        expect(
            tracker.getByText('5 of 80 units delivered · 5 cancelled'),
        ).toBeVisible();
        expect(
            within(tracker.getByRole('list', { name: 'Units of this order' }))
                .getAllByRole('listitem')
                .map((tile) => tile.getAttribute('aria-label')),
        ).toEqual([
            'To deliver, 70 units',
            'Delivered, 5 units',
            'Cancelled, 5 units',
            'Total, 80 units',
        ]);
        expect(
            tracker.getByText(
                /To deliver: ordered, not delivered yet\. On the shelf now is your finished stock/,
            ),
        ).toBeVisible();
        expect(screen.queryByText(/shipped/i)).not.toBeInTheDocument();
        expect(
            screen.queryByRole('button', {
                name: /Start cutting|Mark ready|Ship/,
            }),
        ).not.toBeInTheDocument();
    });

    it('shows the hand-set Order status read-only under the summary while the tracker keeps Delivery (AC-4)', () => {
        renderShow();

        const label = screen.getByText('Order status');
        const line = label.parentElement as HTMLElement;

        expect(label).toHaveClass('text-muted-foreground');
        expect(within(line).getByText('Confirmé')).toBeVisible();
        expect(within(line).queryByRole('combobox')).not.toBeInTheDocument();
        expect(within(line).queryByRole('button')).not.toBeInTheDocument();
        expect(line.querySelector('svg')).toBeNull();
        expect(screen.queryByRole('combobox')).not.toBeInTheDocument();

        const tracker = within(
            screen
                .getByRole('heading', { level: 2, name: 'Order tracker' })
                .closest('section') as HTMLElement,
        );

        expect(
            tracker.getByText('In progress', { selector: '[data-status]' }),
        ).toBeInTheDocument();
        expect(
            tracker.getByText('5 of 80 units delivered · 5 cancelled'),
        ).toBeVisible();
    });

    it('shows the frame with placeholders while the tracker loads, and Try again when it failed (AC-1)', () => {
        const { unmount } = renderShow({ order: props.order });

        expect(
            screen.getByRole('heading', { level: 2, name: 'Order tracker' }),
        ).toBeInTheDocument();
        expect(screen.getByRole('status')).toHaveTextContent(
            'Loading the tracker…',
        );
        unmount();

        renderShow({ order: props.order }, ['tracker']);
        expect(screen.getByRole('alert')).toHaveTextContent(
            "Couldn't load the tracker of this order.",
        );
        fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
        expect(inertiaMock.router.reload).toHaveBeenCalledWith({
            only: ['tracker'],
        });
    });

    it('shows each product by colour and size with the shelf now, Out in amber words, and its buttons (AC-2)', () => {
        renderShow();

        expect(
            card('Denim Jacket').getByText('5 of 50 delivered'),
        ).toBeVisible();
        expect(rows('Denim Jacket')).toEqual([
            ['Indigo', '45', '5', '0', '50', '', ''],
            ['S', '10', '0', '0', '10', '', '2'],
            ['M', '20', '0', '0', '20', '', 'Out'],
            ['L', '15', '0', '0', '15', '', '3'],
            ['XL', '0', '5', '0', '5', '', '1'],
            ['Total', '45', '5', '0', '50', '', ''],
        ]);
        expect(
            card('Denim Jacket').getByRole('button', {
                name: 'Mark delivered',
            }),
        ).not.toHaveAttribute('aria-disabled');
        expect(
            card('Denim Jacket').getByRole('button', {
                name: 'More actions for Denim Jacket',
            }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('link', { name: 'Denim Jacket' }),
        ).toHaveAttribute('href', '/products/1');
    });

    it("says beside a button why it can't be pressed, and keeps it reachable (AC-2)", () => {
        const nothingOnShelfColours = linaTracker.lines[1].colours.map(
            (colour) => ({
                ...colour,
                rows: colour.rows.map((row) => ({
                    ...row,
                    on_shelf: 0,
                    can_deliver: 0,
                    short: row.to_deliver,
                })),
            }),
        );
        const nothingOnShelfShort = nothingOnShelfColours.reduce(
            (sum, colour) =>
                sum + colour.rows.reduce((rows, row) => rows + row.short, 0),
            0,
        );
        const nothingOnShelf: TrackerLine = {
            ...linaTracker.lines[1],
            colours: nothingOnShelfColours,
            short_total: nothingOnShelfShort,
            can_start:
                !linaTracker.lines[1].product.deleted &&
                nothingOnShelfShort > 0,
        };
        const allDelivered: TrackerLine = {
            ...linaTracker.lines[0],
            to_deliver: 0,
            delivered: 50,
            short_total: 0,
            can_start: false,
            colours: [],
        };

        renderShow({
            ...props,
            tracker: { ...linaTracker, lines: [allDelivered, nothingOnShelf] },
        });

        const deliver = card('Denim Jeans 5-pocket').getByRole('button', {
            name: 'Mark delivered',
        });

        expect(deliver).toHaveAttribute('aria-disabled', 'true');
        expect(deliver).toHaveAccessibleDescription(
            'Nothing on the shelf covers this order yet. Units arrive from Progress or a restock.',
        );
        fireEvent.click(deliver);
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

        expect(
            card('Denim Jacket').getByRole('button', {
                name: 'Mark delivered',
            }),
        ).toHaveAccessibleDescription('Nothing is left to deliver.');
        expect(
            card('Denim Jacket').getByRole('button', { name: 'Cancel units' }),
        ).toHaveAccessibleDescription(
            'Nothing to cancel: no unit is waiting to be delivered.',
        );
        expect(
            card('Denim Jacket').queryByRole('group'),
        ).not.toBeInTheDocument();
        expect(
            card('Denim Jacket').queryByText(/The shelf is short by/),
        ).not.toBeInTheDocument();
    });

    it('shows the split control on every short line, with the server shortfall (AC-1)', () => {
        renderShow();

        for (const name of ['Denim Jacket', 'Denim Jeans 5-pocket']) {
            const section = card(name);

            expect(
                section.getByRole('group', {
                    name: `Start production for ${name}`,
                }),
            ).toBeVisible();
            expect(section.getByText(/^The shelf is short by /)).toBeVisible();
            expect(
                section.getByRole('button', {
                    name: `More ways to start production for ${name}`,
                }),
            ).toBeVisible();
        }
    });

    it('opens Start batch from the split main segment with the line fill, and returns focus after Cancel (AC-2)', async () => {
        const user = userEvent.setup();
        respondOrder();
        renderShow();

        const main = card('Denim Jacket').getByRole('button', {
            name: 'Start batch',
        });

        await user.click(main);

        const dialog = within(
            await screen.findByRole('dialog', { name: 'Start batch' }),
        );

        expect(
            await dialog.findByText(
                (_, element) =>
                    element?.textContent ===
                    'Product · Denim Jacket, PRD-JKT-001',
            ),
        ).toBeVisible();
        expect(dialog.getByText(/Can produce now/)).toHaveTextContent(
            'Can produce now 112',
        );
        expect(await dialog.findByLabelText('Indigo S')).toHaveValue('8');
        expect(
            inertiaMock.http.requests.filter(
                (request) => request.path === '/orders/7/lines/70/production',
            ),
        ).toHaveLength(1);

        await user.click(dialog.getByRole('button', { name: 'Cancel' }));

        await waitFor(() => expect(main).toHaveFocus());
    });

    it('opens the piece window from the split menu, not the batch window (AC-3)', async () => {
        const user = userEvent.setup();
        respondPieceData();
        renderShow();

        const main = card('Denim Jacket').getByRole('button', {
            name: 'Start batch',
        });

        await user.click(
            card('Denim Jacket').getByRole('button', {
                name: 'More ways to start production for Denim Jacket',
            }),
        );
        await user.click(
            screen.getByRole('menuitem', { name: 'One product (1 piece)' }),
        );

        const dialog = within(
            await screen.findByRole('dialog', {
                name: 'Start one product · Denim Jacket',
            }),
        );

        expect(
            await dialog.findByRole('combobox', { name: 'Colour and size' }),
        ).toHaveTextContent('Indigo M · 15 short');
        expect(
            inertiaMock.http.requests.filter(
                (request) => request.path === piecePath,
            ),
        ).toHaveLength(1);
        expect(
            inertiaMock.http.requests.filter(
                (request) => request.path === '/orders/7/lines/70/production',
            ),
        ).toHaveLength(0);
        expect(
            screen.queryByRole('dialog', { name: 'Start batch' }),
        ).not.toBeInTheDocument();

        await user.click(dialog.getByRole('button', { name: 'Cancel' }));

        await waitFor(() => expect(main).toHaveFocus());
    });

    it('re-asks the piece data for the chosen pair (AC-3)', async () => {
        const user = userEvent.setup();
        respondPieceData();
        renderShow();

        await user.click(
            card('Denim Jacket').getByRole('button', {
                name: 'More ways to start production for Denim Jacket',
            }),
        );
        await user.click(
            screen.getByRole('menuitem', { name: 'One product (1 piece)' }),
        );

        const dialog = within(
            await screen.findByRole('dialog', {
                name: 'Start one product · Denim Jacket',
            }),
        );
        const trigger = await dialog.findByRole('combobox', {
            name: 'Colour and size',
        });

        await user.click(trigger);
        await user.click(
            screen.getByRole('option', { name: 'Indigo L · 12 short' }),
        );

        await waitFor(() =>
            expect(
                inertiaMock.http.requests.filter(
                    (request) =>
                        request.path === piecePath &&
                        request.params?.size === String(sizeIds.L),
                ),
            ).toHaveLength(1),
        );
        expect(trigger).toHaveTextContent('Indigo L · 12 short');
    });

    it('starts one product from the page with the pair, the flash and the way to Progress (AC-3)', async () => {
        const user = userEvent.setup();
        respondPieceData();
        renderShow();

        const main = card('Denim Jacket').getByRole('button', {
            name: 'Start batch',
        });

        await user.click(
            card('Denim Jacket').getByRole('button', {
                name: 'More ways to start production for Denim Jacket',
            }),
        );
        await user.click(
            screen.getByRole('menuitem', { name: 'One product (1 piece)' }),
        );

        const dialog = within(
            await screen.findByRole('dialog', {
                name: 'Start one product · Denim Jacket',
            }),
        );
        await dialog.findByRole('combobox', { name: 'Colour and size' });
        await user.click(
            dialog.getByRole('button', { name: 'Start one product' }),
        );

        expect(inertiaMock.router.post).toHaveBeenCalledWith(
            piecePostPath,
            { colour_id: indigo.id, size_id: sizeIds.M },
            expect.anything(),
        );

        const options = inertiaMock.router.post.mock.calls[0][2] as {
            onFlash: (flash: unknown) => void;
        };
        act(() => options.onFlash({ piece_started: pieceStarted }));

        expect(dialog.getByText('P-0007 started')).toBeVisible();
        expect(
            dialog.getByText(
                '1 unit of Denim Jacket · Indigo M. Materials taken out of stock.',
            ),
        ).toBeVisible();
        expect(
            dialog.getByRole('link', { name: 'See it on Progress' }),
        ).toHaveAttribute('href', '/progress?product=1');

        await user.click(dialog.getByRole('button', { name: 'Done' }));

        await waitFor(() => expect(main).toHaveFocus());
    });

    it('shows Nothing to make with Close and leaves the order card unchanged (AC-3)', async () => {
        const user = userEvent.setup();
        respondPieceData({
            ...pieceData,
            options: [],
            selected: null,
            can_start: false,
            rows: [],
            has_composition: false,
        });
        renderShow();

        const main = card('Denim Jacket').getByRole('button', {
            name: 'Start batch',
        });

        await user.click(
            card('Denim Jacket').getByRole('button', {
                name: 'More ways to start production for Denim Jacket',
            }),
        );
        await user.click(
            screen.getByRole('menuitem', { name: 'One product (1 piece)' }),
        );

        const dialog = within(
            await screen.findByRole('dialog', {
                name: 'Start one product · Denim Jacket',
            }),
        );

        expect(
            await dialog.findByRole('heading', { name: 'Nothing to make' }),
        ).toBeVisible();
        expect(
            dialog.getByText(
                'The shelf covers this unit now, or the order changed. Close and check the order.',
            ),
        ).toBeVisible();

        const panel = within(
            dialog
                .getByRole('heading', { name: 'Nothing to make' })
                .closest('div') as HTMLElement,
        );

        await user.click(panel.getByRole('button', { name: 'Close' }));

        await waitFor(() => expect(main).toHaveFocus());

        const section = card('Denim Jacket');

        expect(
            section.getByRole('group', {
                name: 'Start production for Denim Jacket',
            }),
        ).toBeVisible();
        expect(
            section.queryByText(/P-0007|in production/i),
        ).not.toBeInTheDocument();
    });

    it('marks Indigo S 2 and L 3 delivered from the window: fields where the shelf covers, "Up to", the note (AC-3)', () => {
        renderShow();

        fireEvent.click(
            card('Denim Jacket').getByRole('button', {
                name: 'Mark delivered',
            }),
        );

        const dialog = within(
            screen.getByRole('dialog', {
                name: 'Mark delivered · Denim Jacket',
            }),
        );

        expect(
            dialog.getByText(
                'Boutique Lina · to deliver and on the shelf: Indigo S 2 · L 3',
            ),
        ).toBeVisible();
        expect(dialog.getAllByRole('textbox')).toHaveLength(2);
        expect(dialog.getByLabelText('Indigo S')).toHaveAccessibleDescription(
            'Up to 2',
        );
        expect(dialog.getByLabelText('Indigo L')).toHaveAccessibleDescription(
            'Up to 3',
        );
        expect(dialog.getByLabelText('Indigo S')).toHaveFocus();
        expect(
            dialog.getByText('Delivered units leave your finished stock.'),
        ).toBeVisible();

        fireEvent.change(dialog.getByLabelText('Indigo S'), {
            target: { value: '2' },
        });
        fireEvent.change(dialog.getByLabelText('Indigo L'), {
            target: { value: '3' },
        });
        fireEvent.click(dialog.getByRole('button', { name: 'Mark delivered' }));

        expect(inertiaMock.submissions.at(-1)).toMatchObject({
            action: '/orders/7/lines/70/deliveries',
            method: 'post',
            data: {
                cells: { [indigo.id]: { [sizeIds.S]: '2', [sizeIds.L]: '3' } },
            },
        });
    });

    it("shows the server's message under its field, and Close when the shelf or the order changed (AC-3)", () => {
        renderShow();
        fireEvent.click(
            card('Denim Jacket').getByRole('button', {
                name: 'Mark delivered',
            }),
        );

        setFormState({
            errors: {
                [`cells.${indigo.id}.${sizeIds.S}`]:
                    'You can mark at most 2 units of Indigo S: only 2 are on the shelf.',
            },
        });
        expect(screen.getByLabelText('Indigo S')).toBeInvalid();
        expect(screen.getByLabelText('Indigo S')).toHaveAccessibleDescription(
            'Up to 2 You can mark at most 2 units of Indigo S: only 2 are on the shelf.',
        );

        setFormState({
            errors: {
                cells: 'The shelf or this order changed since you opened this page.',
            },
        });
        expect(
            screen.getByText(
                'The shelf or this order changed since you opened this page.',
            ),
        ).toBeVisible();
        expect(
            within(screen.getByRole('dialog')).queryByRole('button', {
                name: 'Mark delivered',
            }),
        ).not.toBeInTheDocument();
        fireEvent.click(
            within(screen.getByRole('dialog')).getAllByRole('button', {
                name: 'Close',
            })[0],
        );
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('moves delivered units back from the "⋯" menu (AC-3)', async () => {
        const user = userEvent.setup();

        renderShow();
        await user.click(
            card('Denim Jacket').getByRole('button', {
                name: 'More actions for Denim Jacket',
            }),
        );
        await user.click(
            screen.getByRole('menuitem', {
                name: 'Move delivered back to To deliver',
            }),
        );

        const dialog = within(
            screen.getByRole('dialog', {
                name: 'Move back to To deliver · Denim Jacket',
            }),
        );

        expect(
            dialog.getByText('Boutique Lina · delivered: Indigo XL 5'),
        ).toBeVisible();
        expect(
            dialog.getByText('These units go back on your shelf.'),
        ).toBeVisible();

        fireEvent.change(dialog.getByLabelText('Indigo XL'), {
            target: { value: '5' },
        });
        fireEvent.click(dialog.getByRole('button', { name: 'Move back' }));

        expect(inertiaMock.submissions.at(-1)).toMatchObject({
            action: '/orders/7/lines/70/deliveries/back',
            data: { cells: { [indigo.id]: { [sizeIds.XL]: '5' } } },
        });
    });

    it('cancels units: the amber note, Keep units, and "Cancel 5 units" following the typing (AC-4)', () => {
        renderShow();

        fireEvent.click(
            card('Denim Jeans 5-pocket').getByRole('button', {
                name: 'Cancel units',
            }),
        );

        const dialog = within(
            screen.getByRole('dialog', {
                name: 'Cancel units · Denim Jeans 5-pocket',
            }),
        );

        expect(
            dialog.getByText(
                'Boutique Lina · to deliver: Indigo S 5 · M 10 · L 10',
            ),
        ).toBeVisible();
        expect(dialog.getByLabelText('Indigo M')).toHaveAccessibleDescription(
            'Up to 10',
        );
        expect(
            dialog.getByText(
                /This can't be undone\. Finished stock doesn't change\./,
            ),
        ).toBeVisible();
        expect(
            dialog.getByRole('button', { name: 'Keep units' }),
        ).toBeInTheDocument();

        fireEvent.change(dialog.getByLabelText('Indigo L'), {
            target: { value: '5' },
        });
        fireEvent.click(dialog.getByRole('button', { name: 'Cancel 5 units' }));

        expect(inertiaMock.submissions.at(-1)).toMatchObject({
            action: '/orders/7/lines/71/cancellations',
            data: { cells: { [indigo.id]: { [sizeIds.L]: '5' } } },
        });
    });

    it('reads a band per colour and one line per size on a phone, the Total first (AC-2)', () => {
        device.mobile = true;
        renderShow();

        const group = within(
            screen.getByRole('group', {
                name: 'Denim Jacket by colour and size',
            }),
        );

        expect(
            group.getByText('Total · To deliver 45 · Delivered 5 · Total 50'),
        ).toBeVisible();
        expect(
            group.getByText('M · To deliver 20 · Total 20 · On the shelf Out'),
        ).toBeVisible();
    });

    it('asks before deleting and says delivered units are not put back; never refuses (AC-6)', async () => {
        const user = userEvent.setup();

        renderShow();
        await user.click(screen.getByRole('button', { name: 'Delete' }));

        const dialog = screen.getByRole('alertdialog', {
            name: 'Delete order?',
        });

        expect(dialog).toHaveTextContent(
            "The order of Boutique Lina (2 products, 80 units) will be removed. Material stock and sales are not affected. This cannot be undone. Finished stock isn't changed: the 5 units already delivered are not put back.",
        );
        await user.click(
            within(dialog).getByRole('button', { name: 'Delete order' }),
        );
        expect(inertiaMock.router.delete).toHaveBeenCalled();
    });

    it('shows who the client is under the summary: source, a call link and all her orders, without her city (INV-4 AC-7, INV-39 AC-5)', () => {
        renderShow({
            ...props,
            order: { ...props.order, client_details: ref(boutiqueLina) },
        });

        expect(screen.getByText('Walk-in / shop')).toBeInTheDocument();
        expect(
            screen.getByRole('link', {
                name: 'Call Boutique Lina, 71 234 567',
            }),
        ).toHaveAttribute('href', 'tel:71234567');
        expect(
            screen.getByRole('link', { name: 'All orders of Boutique Lina' }),
        ).toHaveAttribute('href', '/clients/2');
        expect(screen.queryByText('Tunis')).not.toBeInTheDocument();
    });

    it('starts the client line with the phone when the client has no source, without her city (INV-4 AC-7, INV-39 AC-5)', () => {
        renderShow({
            ...props,
            order: {
                ...props.order,
                client: 'Ines Mrad',
                client_details: ref(ines),
            },
        });

        const line = screen.getByRole('link', {
            name: 'All orders of Ines Mrad',
        }).parentElement;

        expect(line).toHaveTextContent(/^20 456 789·All orders of Ines Mrad$/);
        expect(line).not.toHaveTextContent('Monastir');
    });

    it('ends the description with the saved total and no partial note when every line is priced (INV-39 AC-5)', () => {
        renderShow({
            ...props,
            order: {
                ...props.order,
                total_price: '6520.0000',
                unpriced_lines: 0,
                lines: props.order.lines.map((line, index) => ({
                    ...line,
                    unit_price: index === 0 ? '89.0000' : '69.0000',
                })),
            },
        });

        expect(screen.getByText(/^Ordered 15 Oct 2026/)).toHaveTextContent(
            /TND\s6,520\.000$/,
        );
        expect(
            screen.queryByText(/product has no price/),
        ).not.toBeInTheDocument();
    });

    it.each([1, 2] as const)(
        'shows the muted partial note for %i unpriced line(s) (INV-39 AC-5)',
        (unpriced) => {
            renderShow({
                ...props,
                order: {
                    ...props.order,
                    total_price: '6520.0000',
                    unpriced_lines: unpriced,
                    lines: props.order.lines.map((line, index) => ({
                        ...line,
                        unit_price:
                            unpriced === 2 || index === 1 ? null : '89.0000',
                    })),
                },
            });

            const note = screen.getByText(
                unpriced === 1
                    ? '1 product has no price.'
                    : '2 products have no price.',
            );

            expect(note).toHaveClass('text-muted-foreground');
            expect(screen.getByText(/^Ordered 15 Oct 2026/)).toHaveTextContent(
                /TND\s6,520\.000$/,
            );
        },
    );

    it('shows No price for an all-unpriced order, with no partial note (INV-39 AC-5)', () => {
        renderShow({
            ...props,
            order: {
                ...props.order,
                total_price: null,
                unpriced_lines: 2,
                lines: props.order.lines.map((line) => ({
                    ...line,
                    unit_price: null,
                })),
            },
        });

        expect(screen.getByText(/^Ordered 15 Oct 2026/)).toHaveTextContent(
            /No price$/,
        );
        expect(
            screen.queryByText(/product has no price/),
        ).not.toBeInTheDocument();
        const amount = card('Denim Jacket').getByText('No price');

        expect(amount).toBeVisible();
        expect(amount.parentElement).toHaveTextContent('Unit price No price');
    });

    it('shows each saved line price in its product card header (INV-39 AC-5)', () => {
        renderShow({
            ...props,
            order: {
                ...props.order,
                total_price: '6520.0000',
                lines: props.order.lines.map((line, index) => ({
                    ...line,
                    unit_price: index === 0 ? '89.0000' : '69.0000',
                })),
            },
        });

        const jacketPrice = card('Denim Jacket').getByText('TND 89.000');
        const jeansPrice = card('Denim Jeans 5-pocket').getByText('TND 69.000');

        expect(jacketPrice).toBeVisible();
        expect(jacketPrice.parentElement).toHaveTextContent(
            'Unit price TND 89.000',
        );
        expect(jeansPrice).toBeVisible();
        expect(jeansPrice.parentElement).toHaveTextContent(
            'Unit price TND 69.000',
        );
        expect(
            screen.getByRole('heading', { level: 2, name: 'Order tracker' }),
        ).toBeInTheDocument();
    });

    it.each([
        [
            'both',
            'Tunis',
            '12 Rue de Marseille',
            'Deliver to Tunis · 12 Rue de Marseille',
            true,
        ],
        ['city only', 'Tunis', null, 'Deliver to Tunis', false],
        [
            'address only',
            null,
            '12 Rue de Marseille',
            'Deliver to 12 Rue de Marseille',
            false,
        ],
    ] as const)(
        'shows Deliver to %s from the order, with no dangling dot (INV-39 AC-5)',
        (_case, city, address, expected, both) => {
            renderShow({
                ...props,
                order: {
                    ...props.order,
                    delivery_city: city,
                    delivery_address: address,
                },
            });

            const line = screen.getByText('Deliver to').closest('p');

            expect(line).toHaveTextContent(expected);

            if (!both) {
                expect(line).not.toHaveTextContent('·');
            }
        },
    );

    it('omits Deliver to when the order has neither city nor address (INV-39 AC-5)', () => {
        renderShow();

        expect(screen.queryByText('Deliver to')).not.toBeInTheDocument();
    });
});
