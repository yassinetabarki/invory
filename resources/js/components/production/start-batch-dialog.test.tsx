import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { StartBatchDialog } from '@/components/production/start-batch-dialog';
import { indigo, sizeIds } from '@/test/fixtures';
import { colourNamed } from '@/test/fixtures/colours';
import { sizeListSToXl, stockByColour } from '@/test/fixtures/products';
import { jacketLine, jacketRef } from '@/test/fixtures/restocks';
import { inertiaMock, resetInertiaMock, respondToHttp } from '@/test/inertia';
import type {
    BatchesStarted,
    OrderBatchFill,
    StartBatchLine,
    StartBatchPreview,
} from '@/types/domain';

vi.mock('@inertiajs/react', async (importOriginal) => {
    const { createInertiaModule } = await import('@/test/inertia');

    return createInertiaModule(
        await importOriginal<typeof import('@inertiajs/react')>(),
    );
});

const startLine: StartBatchLine = {
    ...jacketLine,
    can_produce: 112,
    bottleneck: 'Metal shank button 17mm',
};

const material = (id: number, name: string, unit: string) => ({
    id,
    sku: `MAT-${id}`,
    name,
    unit,
});

const preview16: StartBatchPreview = {
    units: 16,
    rows: [
        {
            material: material(1, 'Denim 12oz Indigo', 'm'),
            quantity: '31.6800',
            in_stock: '250.0000',
            after: '218.3200',
            short_by: null,
            colour: null,
            missing: false,
            not_returned: null,
        },
        {
            material: material(2, 'Metal shank button 17mm', 'pc'),
            quantity: '128.0000',
            in_stock: '900.0000',
            after: '772.0000',
            short_by: null,
            colour: null,
            missing: false,
            not_returned: null,
        },
        {
            material: material(3, 'Polyester thread', 'm'),
            quantity: '2016.0000',
            in_stock: '10000.0000',
            after: '7984.0000',
            short_by: null,
            colour: null,
            missing: false,
            not_returned: null,
        },
        {
            material: material(4, 'Woven brand label', 'pc'),
            quantity: '16.0000',
            in_stock: '300.0000',
            after: '284.0000',
            short_by: null,
            colour: null,
            missing: false,
            not_returned: null,
        },
    ],
    has_composition: true,
    max_cuttable: 112,
    short_message: null,
};

const orderPath = '/orders/7/lines/70/production';

/** Boutique Lina's golden line (INV-42-g): Indigo 10 · 20 · 15 · 5 to deliver, shelf 2 · 5 · 3 · 1 → 8 · 15 · 12 · 4. */
const orderFill: OrderBatchFill = {
    ...startLine,
    stock: stockByColour(sizeListSToXl, [['Indigo', [2, 5, 3, 1]]]),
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

const preview39: StartBatchPreview = {
    units: 39,
    rows: [
        {
            material: material(1, 'Denim 12oz Indigo', 'm'),
            quantity: '77.2200',
            in_stock: '250.0000',
            after: '172.7800',
            short_by: null,
            colour: null,
            missing: false,
            not_returned: null,
        },
        {
            material: material(2, 'Metal shank button 17mm', 'pc'),
            quantity: '312.0000',
            in_stock: '900.0000',
            after: '588.0000',
            short_by: null,
            colour: null,
            missing: false,
            not_returned: null,
        },
        {
            material: material(3, 'Polyester thread', 'm'),
            quantity: '4914.0000',
            in_stock: '20000.0000',
            after: '15086.0000',
            short_by: null,
            colour: null,
            missing: false,
            not_returned: null,
        },
        {
            material: material(4, 'Woven brand label', 'pc'),
            quantity: '39.0000',
            in_stock: '400.0000',
            after: '361.0000',
            short_by: null,
            colour: null,
            missing: false,
            not_returned: null,
        },
    ],
    has_composition: true,
    max_cuttable: 112,
    short_message: null,
};

const startedFour: BatchesStarted = {
    product: 'Denim Jacket',
    units: 39,
    batches: [
        { id: 21, number: 'B-0153', colour: 'Indigo', size: 'S', units: 8 },
        { id: 22, number: 'B-0154', colour: 'Indigo', size: 'M', units: 15 },
        { id: 23, number: 'B-0155', colour: 'Indigo', size: 'L', units: 12 },
        { id: 24, number: 'B-0156', colour: 'Indigo', size: 'XL', units: 4 },
    ],
    unit_labels: null,
};

function respondOrder(fill: OrderBatchFill = orderFill) {
    respondToHttp(({ path }) => {
        if (path === orderPath) {
            return fill;
        }

        return path.endsWith('/materials') ? preview39 : startLine;
    });
}

function renderOrder(onClose = vi.fn()) {
    return render(
        <StartBatchDialog
            open
            preset={null}
            fromOrder={{ orderId: 7, lineId: 70 }}
            onClose={onClose}
        />,
    );
}

function orderDialog() {
    return within(screen.getByRole('dialog', { name: 'Start batch' }));
}

describe('StartBatchDialog (INV-5, AC-2)', () => {
    beforeEach(() => {
        resetInertiaMock();
        respondToHttp(({ path }) =>
            path.endsWith('/materials') ? preview16 : startLine,
        );
    });

    it('shows the grid with the shelf, the total, the materials and starts the batches', async () => {
        const user = userEvent.setup();
        render(<StartBatchDialog open preset={jacketRef} onClose={vi.fn()} />);

        const dialog = within(
            screen.getByRole('dialog', { name: 'Start batch' }),
        );
        expect(
            dialog.getByText(
                'Make products for your shelf. Materials are taken out of stock now.',
            ),
        ).toBeInTheDocument();
        expect(await dialog.findByText(/Can produce now/)).toHaveTextContent(
            'Can produce now 112',
        );

        const indigoM = dialog.getByLabelText('Indigo M');
        expect(indigoM).toHaveAccessibleDescription('Shelf Out');
        expect(dialog.getByLabelText('Indigo S')).toHaveAccessibleDescription(
            'Shelf 2',
        );

        await user.type(indigoM, '6');
        await user.type(dialog.getByLabelText('Indigo L'), '10');

        expect(
            dialog.getByText(
                'Total 16 units · 2 batches (Indigo M 6, Indigo L 10)',
            ),
        ).toBeInTheDocument();

        const table = await dialog.findByRole(
            'table',
            { name: 'Materials for 16 units' },
            { timeout: 2000 },
        );
        expect(within(table).getByText('31.68 m')).toBeInTheDocument();
        expect(within(table).getByText('2,016 m')).toBeInTheDocument();

        await user.click(dialog.getByRole('button', { name: 'Start batch' }));

        expect(inertiaMock.router.post).toHaveBeenCalledWith(
            '/progress/batches',
            expect.objectContaining({
                product_id: jacketRef.id,
                unit_labels: false,
            }),
            expect.anything(),
        );

        // The batches started come back as a flash.
        const options = inertiaMock.router.post.mock.calls[0][2] as {
            onFlash: (flash: unknown) => void;
        };
        act(() =>
            options.onFlash({
                batches_started: {
                    product: 'Denim Jacket',
                    units: 16,
                    batches: [
                        {
                            id: 21,
                            number: 'B-0153',
                            colour: 'Indigo',
                            size: 'M',
                            units: 6,
                        },
                        {
                            id: 22,
                            number: 'B-0154',
                            colour: 'Indigo',
                            size: 'L',
                            units: 10,
                        },
                    ],
                },
            }),
        );

        expect(dialog.getByText('2 batches started')).toBeInTheDocument();
        expect(
            dialog.getByText(
                '16 units of Denim Jacket started. Materials taken out of stock.',
            ),
        ).toBeInTheDocument();
        expect(
            dialog.getByRole('button', { name: 'Done' }),
        ).toBeInTheDocument();

        // INV-15 (AC-2): the tickets to print, in a new tab.
        expect(
            dialog.getByText(
                '2 tickets to print: B-0153 · Indigo M · 6 units, B-0154 · Indigo L · 10 units',
            ),
        ).toBeInTheDocument();
        const open = vi.spyOn(window, 'open').mockReturnValue({} as Window);
        await user.click(
            dialog.getByRole('button', { name: 'Print 2 tickets' }),
        );
        expect(decodeURIComponent(String(open.mock.calls[0][0]))).toBe(
            '/progress/tickets?batches[]=21&batches[]=22',
        );
        expect(open.mock.calls[0][1]).toBe('_blank');
        open.mockRestore();
    });

    it("shows the server's refusal and keeps what was typed", async () => {
        const user = userEvent.setup();
        render(<StartBatchDialog open preset={jacketRef} onClose={vi.fn()} />);

        const dialog = within(
            screen.getByRole('dialog', { name: 'Start batch' }),
        );
        const field = await dialog.findByLabelText('Indigo M');
        await user.type(field, '20');
        await user.click(dialog.getByRole('button', { name: 'Start batch' }));

        const options = inertiaMock.router.post.mock.calls[0][2] as {
            onError: (errors: Record<string, string>) => void;
        };
        const refusal =
            'Not enough stock to cut 20 units. You can cut at most 12 now: Metal shank button 17mm runs short. Restock it first, or cut 12 or fewer.';
        act(() => options.onError({ units: refusal }));

        expect(dialog.getByRole('alert')).toHaveTextContent(refusal);
        expect(field).toHaveValue('20');
    });

    // INV-21-q (AC-14): one row per material and colour; a colour the material lacks reads "No stock" with its Add link.
    it('reads the materials per colour and adds a missing colour without losing what was typed', async () => {
        const denimRef = material(5, 'Denim 12oz', 'm');
        const perColour: StartBatchPreview = {
            ...preview16,
            units: 21,
            rows: [
                {
                    material: denimRef,
                    colour: colourNamed('Indigo'),
                    missing: false,
                    quantity: '33.8800',
                    in_stock: '250.0000',
                    after: '216.1200',
                    short_by: null,
                    not_returned: null,
                },
                {
                    material: denimRef,
                    colour: colourNamed('Black'),
                    missing: false,
                    quantity: '8.8000',
                    in_stock: '40.0000',
                    after: '31.2000',
                    short_by: null,
                    not_returned: null,
                },
                {
                    material: denimRef,
                    colour: colourNamed('Light wash'),
                    missing: true,
                    quantity: '8.8000',
                    in_stock: '0.0000',
                    after: null,
                    short_by: '8.8000',
                    not_returned: null,
                },
            ],
            short_message:
                'Short on Denim 12oz in Light wash. Restock it first, or lower the units.',
        };
        // Once Light wash is added, the materials come back with that row no longer reading "No stock".
        const added: StartBatchPreview = {
            ...perColour,
            rows: perColour.rows.map((row) =>
                row.missing ? { ...row, missing: false } : row,
            ),
        };
        let answer = perColour;
        respondToHttp(({ path }) =>
            path.endsWith('/materials') ? answer : startLine,
        );
        const user = userEvent.setup();
        render(<StartBatchDialog open preset={jacketRef} onClose={vi.fn()} />);

        const dialog = within(
            screen.getByRole('dialog', { name: 'Start batch' }),
        );
        const field = await dialog.findByLabelText('Indigo M');
        await user.type(field, '6');
        const table = await dialog.findByRole(
            'table',
            { name: 'Materials for 21 units' },
            { timeout: 2000 },
        );

        const rowOf = (name: string) =>
            within(
                within(table).getByRole('rowheader', { name }).closest('tr')!,
            );
        const indigo = rowOf('Denim 12oz · Indigo');
        expect(indigo.getByText('33.88 m')).toBeInTheDocument();
        expect(indigo.getByText('250 m')).toBeInTheDocument();
        const black = rowOf('Denim 12oz · Black');
        expect(black.getByText('8.8 m')).toBeInTheDocument();
        expect(black.getByText('40 m')).toBeInTheDocument();

        const lightWash = rowOf(
            'Denim 12oz · Light wash Add Light wash to Denim 12oz',
        );
        expect(lightWash.getByText('No stock')).toBeInTheDocument();
        expect(lightWash.getByText('8.8 m')).toBeInTheDocument();
        expect(lightWash.getByText('Short by 8.8 m')).toBeInTheDocument();

        // The window opens over this one; closing it asks for the materials again and the grid stays as typed.
        const asked = () =>
            inertiaMock.http.requests.filter((request) =>
                request.path.endsWith('/materials'),
            ).length;
        const before = asked();
        const link = lightWash.getByRole('button', {
            name: 'Add Light wash to Denim 12oz',
        });
        await user.click(link);
        const adding = await screen.findByRole('alertdialog', {
            name: 'Add Light wash to Denim 12oz?',
        });
        await user.click(
            within(adding).getByRole('button', { name: 'Cancel' }),
        );

        await waitFor(() => expect(asked()).toBeGreaterThan(before));
        expect(field).toHaveValue('6');
        // The link is still there (the row still reads No stock): focus returns to it.
        await waitFor(() => expect(link).toHaveFocus());

        // The colour was added: the row no longer reads No stock and its link is gone. Focus stays inside this window.
        answer = added;
        await user.click(link);
        await user.click(
            within(
                await screen.findByRole('alertdialog', {
                    name: 'Add Light wash to Denim 12oz?',
                }),
            ).getByRole('button', { name: 'Cancel' }),
        );

        await waitFor(() => expect(link).not.toBeInTheDocument());
        await waitFor(() =>
            expect(
                within(table).getByText('Materials for 21 units'),
            ).toHaveFocus(),
        );
        expect(
            screen.getByRole('dialog', { name: 'Start batch' }),
        ).toContainElement(document.activeElement as HTMLElement);
    });

    // INV-16-k (AC-6): the preview is asked for the grid, one field per colour and size above 0.
    it('asks for the materials of the grid typed, leaving the empty fields out', async () => {
        const user = userEvent.setup();
        render(<StartBatchDialog open preset={jacketRef} onClose={vi.fn()} />);

        const dialog = within(
            screen.getByRole('dialog', { name: 'Start batch' }),
        );
        const colour = (name: string) =>
            jacketLine.stock.colours.find(
                (entry) => entry.colour.name === name,
            )!.colour.id;
        const size = (label: string) =>
            jacketLine.sizes.find((entry) => entry.label === label)!.id;

        await user.type(await dialog.findByLabelText('Indigo M'), '6');
        await user.type(dialog.getByLabelText('Black S'), '5');
        await user.type(dialog.getByLabelText('Indigo L'), '0');

        await waitFor(
            () => {
                const requests = inertiaMock.http.requests.filter((request) =>
                    request.path.endsWith('/materials'),
                );
                expect(requests.at(-1)?.params).toEqual({
                    [`units[${colour('Indigo')}][${size('M')}]`]: '6',
                    [`units[${colour('Black')}][${size('S')}]`]: '5',
                });
            },
            { timeout: 2000 },
        );
        expect(
            await dialog.findByRole(
                'table',
                { name: 'Materials for 16 units' },
                { timeout: 2000 },
            ),
        ).toBeInTheDocument();
    });

    // INV-16-k (AC-6): a short message (mixed grid, or today's single-variant one) disables Start batch without removing it from the tab order.
    it.each([
        [
            'mixed grid',
            'Short on Denim 12oz Black. Restock it first, or lower the units.',
        ],
        [
            'single variant',
            'Not enough stock to cut 20 units. You can cut at most 12 now: Metal shank button 17mm runs short. Restock it first, or cut 12 or fewer.',
        ],
    ])(
        'keeps Start batch focusable but inert while the %s message shows',
        async (_case, message) => {
            respondToHttp(({ path }) =>
                path.endsWith('/materials')
                    ? {
                          ...preview16,
                          rows: [
                              {
                                  ...preview16.rows[0],
                                  after: '0.0000',
                                  short_by: '1.8000',
                              },
                          ],
                          max_cuttable: null,
                          short_message: message,
                      }
                    : startLine,
            );
            const user = userEvent.setup();
            render(
                <StartBatchDialog open preset={jacketRef} onClose={vi.fn()} />,
            );

            const dialog = within(
                screen.getByRole('dialog', { name: 'Start batch' }),
            );
            await user.type(await dialog.findByLabelText('Indigo M'), '20');

            expect(
                await dialog.findByText(message, undefined, { timeout: 2000 }),
            ).toBeInTheDocument();
            expect(dialog.getByText('Short by 1.8 m')).toBeInTheDocument();

            const button = dialog.getByRole('button', { name: 'Start batch' });
            expect(button).toHaveAttribute('aria-disabled', 'true');
            expect(button).toBeEnabled();
            expect(button).toHaveAccessibleDescription(message);

            button.focus();
            expect(button).toHaveFocus();

            await user.click(button);
            await user.keyboard('{Enter}');
            expect(inertiaMock.router.post).not.toHaveBeenCalled();
        },
    );

    // INV-17-e (AC-1, AC-10): the tick is off at open, adds the labels to the total and is sent with the start.
    it('offers the unit labels tick, off, and counts the labels in the total', async () => {
        const user = userEvent.setup();
        render(<StartBatchDialog open preset={jacketRef} onClose={vi.fn()} />);

        const dialog = within(
            screen.getByRole('dialog', { name: 'Start batch' }),
        );
        const tick = await dialog.findByRole('checkbox', {
            name: 'Also print a QR code for each unit',
        });
        expect(tick).not.toBeChecked();
        expect(tick).toHaveAccessibleDescription(
            'Each unit gets a label to scan on its own. The batch still gets its ticket.',
        );

        await user.type(dialog.getByLabelText('Indigo M'), '6');
        await user.type(dialog.getByLabelText('Indigo L'), '10');
        expect(
            dialog.getByText(
                'Total 16 units · 2 batches (Indigo M 6, Indigo L 10)',
            ),
        ).toBeInTheDocument();

        await user.click(tick);
        expect(
            dialog.getByText(
                'Total 16 units · 2 batches (Indigo M 6, Indigo L 10) · 16 unit labels',
            ),
        ).toBeInTheDocument();

        await user.clear(dialog.getByLabelText('Indigo L'));
        await user.clear(dialog.getByLabelText('Indigo M'));
        await user.type(dialog.getByLabelText('Indigo M'), '1');
        expect(
            dialog.getByText(
                'Total 1 unit · 1 batch (Indigo M 1) · 1 unit label',
            ),
        ).toBeInTheDocument();

        await user.click(dialog.getByRole('button', { name: 'Start batch' }));
        expect(inertiaMock.router.post).toHaveBeenCalledWith(
            '/progress/batches',
            expect.objectContaining({ unit_labels: true }),
            expect.anything(),
        );
    });

    it('ticks from anywhere in the boxed row, not only the box and its title (AC-1, AC-10)', async () => {
        const user = userEvent.setup();
        render(<StartBatchDialog open preset={jacketRef} onClose={vi.fn()} />);

        const dialog = within(
            screen.getByRole('dialog', { name: 'Start batch' }),
        );
        const tick = await dialog.findByRole('checkbox', {
            name: 'Also print a QR code for each unit',
        });

        // The help line sits in the row but is neither the box nor the title.
        await user.click(
            dialog.getByText(
                'Each unit gets a label to scan on its own. The batch still gets its ticket.',
            ),
        );
        expect(tick).toBeChecked();

        await user.click(tick.closest('label') as HTMLElement);
        expect(tick).not.toBeChecked();
    });

    it('shows the 200 units refusal under the tick and keeps what was typed', async () => {
        const user = userEvent.setup();
        render(<StartBatchDialog open preset={jacketRef} onClose={vi.fn()} />);

        const dialog = within(
            screen.getByRole('dialog', { name: 'Start batch' }),
        );
        const field = await dialog.findByLabelText('Indigo M');
        await user.type(field, '250');
        await user.click(
            dialog.getByRole('checkbox', {
                name: 'Also print a QR code for each unit',
            }),
        );
        await user.click(dialog.getByRole('button', { name: 'Start batch' }));

        const options = inertiaMock.router.post.mock.calls[0][2] as {
            onError: (errors: Record<string, string>) => void;
        };
        const refusal =
            'A start with unit labels can hold up to 200 units. Start fewer units, or untick the box.';
        act(() => options.onError({ unit_labels: refusal }));

        const tick = dialog.getByRole('checkbox', {
            name: 'Also print a QR code for each unit',
        });
        expect(dialog.getByRole('alert')).toHaveTextContent(refusal);
        expect(tick).toHaveAccessibleDescription(
            `Each unit gets a label to scan on its own. The batch still gets its ticket. ${refusal}`,
        );
        expect(tick).toBeChecked();
        expect(field).toHaveValue('250');
    });

    // INV-17-e (AC-1): the end screen of a ticked start is two boxes, each button opening its own tab.
    it.each([
        {
            name: 'two batches',
            started: {
                units: 16,
                batches: [
                    { id: 21, number: 'B-0156', size: 'M', units: 6 },
                    { id: 22, number: 'B-0157', size: 'L', units: 10 },
                ],
                unit_labels: {
                    count: 16,
                    lines: [
                        {
                            batch_id: 21,
                            codes: 'B-0156-01 to B-0156-06',
                            size: 'M',
                        },
                        {
                            batch_id: 22,
                            codes: 'B-0157-01 to B-0157-10',
                            size: 'L',
                        },
                    ],
                },
            },
            boxes: [
                '2 tickets to print',
                'B-0156 · Indigo M · 6 units',
                'B-0157 · Indigo L · 10 units',
                'Print 2 tickets',
                '16 unit labels to print',
                'B-0156-01 to B-0156-06 · Indigo M',
                'B-0157-01 to B-0157-10 · Indigo L',
                'Print 16 unit labels',
            ],
            url: '/progress/unit-labels?batches[]=21&batches[]=22',
        },
        {
            name: 'one batch and one unit',
            started: {
                units: 1,
                batches: [{ id: 23, number: 'B-0158', size: null, units: 1 }],
                unit_labels: {
                    count: 1,
                    lines: [{ batch_id: 23, codes: 'B-0158-01', size: null }],
                },
            },
            boxes: [
                '1 ticket to print',
                'B-0158 · Indigo · 1 unit',
                'Print ticket',
                '1 unit label to print',
                'B-0158-01 · Indigo',
                'Print unit label',
            ],
            url: '/progress/unit-labels?batches[]=23',
        },
    ])(
        'ends with a ticket box and a unit labels box: $name',
        async ({ started, boxes, url }) => {
            const user = userEvent.setup();
            render(
                <StartBatchDialog open preset={jacketRef} onClose={vi.fn()} />,
            );

            const dialog = within(
                screen.getByRole('dialog', { name: 'Start batch' }),
            );
            await user.type(await dialog.findByLabelText('Indigo M'), '1');
            await user.click(
                dialog.getByRole('button', { name: 'Start batch' }),
            );

            const options = inertiaMock.router.post.mock.calls[0][2] as {
                onFlash: (flash: unknown) => void;
            };
            act(() =>
                options.onFlash({
                    batches_started: {
                        product: 'Denim Jacket',
                        ...started,
                        batches: started.batches.map((batch) => ({
                            ...batch,
                            colour: 'Indigo',
                        })),
                        unit_labels: {
                            ...started.unit_labels,
                            lines: started.unit_labels.lines.map((line) => ({
                                ...line,
                                colour: 'Indigo',
                            })),
                        },
                    },
                }),
            );

            for (const text of boxes) {
                expect(dialog.getByText(text)).toBeInTheDocument();
            }
            expect(
                dialog.getByRole('button', { name: 'Done' }),
            ).toBeInTheDocument();

            const open = vi.spyOn(window, 'open').mockReturnValue({} as Window);
            await user.click(
                dialog.getByRole('button', { name: boxes.at(-1) as string }),
            );
            expect(decodeURIComponent(String(open.mock.calls[0][0]))).toBe(url);
            expect(open.mock.calls[0][1]).toBe('_blank');
            open.mockRestore();
        },
    );
});

describe('StartBatchDialog from an order (INV-42, AC-2)', () => {
    beforeEach(() => {
        resetInertiaMock();
        respondOrder();
    });

    it('opens the frame at once, then the fixed product and the hint, with no picker (AC-2)', async () => {
        renderOrder();

        const dialog = orderDialog();

        expect(
            dialog.getByText(
                'Make products for your shelf. Materials are taken out of stock now.',
            ),
        ).toBeVisible();
        expect(
            await dialog.findByText(
                "Filled with the units the shelf can't cover. Change them before you start.",
            ),
        ).toBeVisible();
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
        expect(dialog.queryByRole('combobox')).not.toBeInTheDocument();
        expect(
            inertiaMock.http.requests.filter(
                (request) => request.path === orderPath,
            ),
        ).toHaveLength(1);
    });

    it('pre-fills 8 / 15 / 12 / 4 with shelf 2 / 5 / 3 / 1, the total and materials, and keeps every field editable (AC-2)', async () => {
        const user = userEvent.setup();

        renderOrder();

        const dialog = orderDialog();
        const sizeS = await dialog.findByLabelText('Indigo S');
        const sizeM = await dialog.findByLabelText('Indigo M');
        const sizeL = await dialog.findByLabelText('Indigo L');
        const sizeXL = await dialog.findByLabelText('Indigo XL');

        expect(sizeS).toHaveValue('8');
        expect(sizeS).toHaveAccessibleDescription('Shelf 2');
        expect(sizeM).toHaveValue('15');
        expect(sizeM).toHaveAccessibleDescription('Shelf 5');
        expect(sizeL).toHaveValue('12');
        expect(sizeL).toHaveAccessibleDescription('Shelf 3');
        expect(sizeXL).toHaveValue('4');
        expect(sizeXL).toHaveAccessibleDescription('Shelf 1');
        expect(
            dialog.getByText(
                'Total 39 units · 4 batches (Indigo S 8, Indigo M 15, Indigo L 12, Indigo XL 4)',
            ),
        ).toBeVisible();

        const table = await dialog.findByRole(
            'table',
            { name: 'Materials for 39 units' },
            { timeout: 2000 },
        );

        expect(within(table).getByText('77.22 m')).toBeVisible();
        expect(within(table).getByText('312 pc')).toBeVisible();
        expect(within(table).getByText('4,914 m')).toBeVisible();
        expect(within(table).getByText('39 pc')).toBeVisible();
        expect(
            dialog.getByRole('checkbox', {
                name: 'Also print a QR code for each unit',
            }),
        ).not.toBeChecked();

        await user.clear(sizeL);
        await user.type(sizeL, '10');
        expect(sizeL).toHaveValue('10');
    });

    it('posts the edited grid, asks the line once, and ends with the way back to Progress (AC-2)', async () => {
        const user = userEvent.setup();
        const onClose = vi.fn();

        renderOrder(onClose);

        const dialog = orderDialog();
        const sizeL = await dialog.findByLabelText('Indigo L');
        await user.clear(sizeL);
        await user.type(sizeL, '10');
        await user.click(dialog.getByRole('button', { name: 'Start batch' }));

        expect(inertiaMock.router.post).toHaveBeenCalledWith(
            '/progress/batches',
            {
                product_id: 1,
                units: {
                    [indigo.id]: {
                        [sizeIds.S]: '8',
                        [sizeIds.M]: '15',
                        [sizeIds.L]: '10',
                        [sizeIds.XL]: '4',
                    },
                },
                unit_labels: false,
            },
            expect.anything(),
        );
        expect(
            inertiaMock.http.requests.filter(
                (request) => request.path === orderPath,
            ),
        ).toHaveLength(1);

        const options = inertiaMock.router.post.mock.calls[0][2] as {
            onFlash: (flash: unknown) => void;
        };
        act(() => options.onFlash({ batches_started: startedFour }));

        expect(dialog.getByText('4 batches started')).toBeVisible();
        expect(
            dialog.getByText(
                '39 units of Denim Jacket started. Materials taken out of stock.',
            ),
        ).toBeVisible();
        expect(
            dialog.getByText(
                'The order is served from the shelf: put the batch in stock, then mark the units delivered.',
            ),
        ).toBeVisible();
        expect(
            dialog.getByRole('link', { name: 'See them on Progress' }),
        ).toHaveAttribute('href', '/progress?product=1');
        expect(
            dialog.getByText(
                '4 tickets to print: B-0153 · Indigo S · 8 units, B-0154 · Indigo M · 15 units, B-0155 · Indigo L · 12 units, B-0156 · Indigo XL · 4 units',
            ),
        ).toBeVisible();
        expect(
            dialog.getByRole('button', { name: 'Print 4 tickets' }),
        ).toBeVisible();

        await user.click(dialog.getByRole('button', { name: 'Done' }));
        expect(onClose).toHaveBeenCalled();
    });

    it('says See it on Progress for one batch (AC-2)', async () => {
        const user = userEvent.setup();

        renderOrder();

        const dialog = orderDialog();
        await dialog.findByLabelText('Indigo S');
        await user.click(dialog.getByRole('button', { name: 'Start batch' }));

        const options = inertiaMock.router.post.mock.calls[0][2] as {
            onFlash: (flash: unknown) => void;
        };
        act(() =>
            options.onFlash({
                batches_started: {
                    product: 'Denim Jacket',
                    units: 8,
                    batches: [
                        {
                            id: 21,
                            number: 'B-0153',
                            colour: 'Indigo',
                            size: 'S',
                            units: 8,
                        },
                    ],
                    unit_labels: null,
                },
            }),
        );

        expect(
            dialog.getByRole('link', { name: 'See it on Progress' }),
        ).toHaveAttribute('href', '/progress?product=1');
    });

    it('shows Nothing to start with Close only when the fill cannot start (AC-2)', async () => {
        respondOrder({ ...orderFill, startable: false });
        const onClose = vi.fn();
        const user = userEvent.setup();

        renderOrder(onClose);

        const dialog = orderDialog();

        expect(
            await dialog.findByRole('heading', { name: 'Nothing to start' }),
        ).toBeVisible();
        expect(
            dialog.getByText(
                'The shelf covers these units now, or the order changed. Close and check the order.',
            ),
        ).toBeVisible();
        expect(dialog.queryByLabelText('Indigo S')).not.toBeInTheDocument();
        expect(
            dialog.queryByRole('button', { name: 'Start batch' }),
        ).not.toBeInTheDocument();
        expect(
            dialog.queryByText(/Filled with the units/),
        ).not.toBeInTheDocument();
        expect(
            inertiaMock.http.requests.filter((request) =>
                request.path.endsWith('/materials'),
            ),
        ).toHaveLength(0);

        const panel = within(
            dialog
                .getByRole('heading', { name: 'Nothing to start' })
                .closest('div') as HTMLElement,
        );

        await user.click(panel.getByRole('button', { name: 'Close' }));
        expect(onClose).toHaveBeenCalled();
    });

    it('keeps its sentence and the typed grid when the start is refused, never switching to Nothing to start (AC-2)', async () => {
        const user = userEvent.setup();

        renderOrder();

        const dialog = orderDialog();
        const sizeM = await dialog.findByLabelText('Indigo M');
        await user.clear(sizeM);
        await user.type(sizeM, '20');
        await user.click(dialog.getByRole('button', { name: 'Start batch' }));

        const options = inertiaMock.router.post.mock.calls[0][2] as {
            onError: (errors: Record<string, string>) => void;
        };
        const refusal =
            'You can cut at most 12 now: Metal shank button 17mm runs short. Restock it first, or cut 12 or fewer.';
        act(() => options.onError({ units: refusal }));

        expect(dialog.getByRole('alert')).toHaveTextContent(refusal);
        expect(dialog.getByLabelText('Indigo M')).toHaveValue('20');
        expect(dialog.getByLabelText('Indigo S')).toHaveValue('8');
        expect(dialog.queryByText('Nothing to start')).not.toBeInTheDocument();
    });

    it('wraps a 60-character name in the fixed line and the end summary, and fits a 7-digit Can produce now (AC-2, AC-6)', async () => {
        const longName =
            'Denim Jacket Indigo Special Edition Long Product Name 123456';
        respondOrder({
            ...orderFill,
            product: { ...orderFill.product, name: longName },
            can_produce: 1234567,
        });
        const user = userEvent.setup();

        renderOrder();

        const dialog = orderDialog();

        expect(await dialog.findByText(longName)).toHaveClass(
            '[overflow-wrap:anywhere]',
        );
        expect(dialog.getByText(/Can produce now/)).toHaveTextContent(
            'Can produce now 1,234,567',
        );

        await dialog.findByLabelText('Indigo S');
        await user.click(dialog.getByRole('button', { name: 'Start batch' }));

        const options = inertiaMock.router.post.mock.calls[0][2] as {
            onFlash: (flash: unknown) => void;
        };
        act(() =>
            options.onFlash({
                batches_started: { ...startedFour, product: longName },
            }),
        );

        const summary = dialog.getByText(/39 units of /);

        expect(summary).toHaveClass('[overflow-wrap:anywhere]');
        expect(summary).toHaveTextContent(longName);
    });

    it('stacks the order footer with a 44 px full-width link and Done, in dark-safe tokens (AC-6)', async () => {
        const user = userEvent.setup();

        renderOrder();

        const dialog = orderDialog();
        await dialog.findByLabelText('Indigo S');
        expect(dialog.getByText(/Filled with the units/)).toHaveClass(
            'text-muted-foreground',
        );
        await user.click(dialog.getByRole('button', { name: 'Start batch' }));

        const options = inertiaMock.router.post.mock.calls[0][2] as {
            onFlash: (flash: unknown) => void;
        };
        act(() => options.onFlash({ batches_started: startedFour }));

        const link = dialog.getByRole('link', {
            name: 'See them on Progress',
        });
        const done = dialog.getByRole('button', { name: 'Done' });
        const print = dialog.getByRole('button', { name: 'Print 4 tickets' });

        expect(link).toHaveClass(
            'text-primary',
            'max-sm:h-11',
            'max-sm:w-full',
        );
        expect(done).toHaveClass('max-sm:h-11', 'max-sm:w-full');
        expect(print).toHaveClass('max-sm:h-11');
        expect(print).not.toHaveClass('max-sm:w-full');
        expect(
            dialog.getByText(/^The order is served from the shelf/),
        ).toHaveClass('text-muted-foreground');
        expect(link.closest('[data-slot="dialog-footer"]')).toHaveClass(
            'max-sm:flex-col',
        );
    });

    it('shows the load failure and Try again re-asks the same order line (AC-2)', async () => {
        resetInertiaMock();
        const user = userEvent.setup();

        renderOrder();

        const dialog = orderDialog();
        const request = inertiaMock.http.requests.find(
            (entry) => entry.path === orderPath,
        );

        expect(request).toBeDefined();
        act(() => request?.reject());

        expect(
            await dialog.findByText("Couldn't load the product. Try again."),
        ).toBeVisible();
        expect(
            inertiaMock.http.requests.filter(
                (entry) => entry.path === orderPath,
            ),
        ).toHaveLength(1);

        await user.click(dialog.getByRole('button', { name: 'Try again' }));

        await waitFor(() =>
            expect(
                inertiaMock.http.requests.filter(
                    (entry) => entry.path === orderPath,
                ),
            ).toHaveLength(2),
        );
    });
});
