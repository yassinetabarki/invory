import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { TooltipProvider } from '@/components/ui/tooltip';
import Progress from '@/pages/progress/index';
import { paginate } from '@/test/fixtures';
import { colourNamed } from '@/test/fixtures/colours';
import {
    b0147,
    b0148,
    b0149,
    cuttingView,
    finishingView,
    jacketCardWithPiece,
    pieceOnlyCard,
    pieceOnlyCuttingView,
    progressProps,
    sewing,
    sewingView,
    sewingViewWithPiece,
} from '@/test/fixtures/progress';
import { jacketRef } from '@/test/fixtures/restocks';
import { inertiaMock, resetInertiaMock, setPageProps } from '@/test/inertia';
import type { ProgressIndexProps } from '@/types/domain';

vi.mock('@inertiajs/react', async (importOriginal) => {
    const { createInertiaModule } = await import('@/test/inertia');

    return createInertiaModule(
        await importOriginal<typeof import('@inertiajs/react')>(),
    );
});

const device = vi.hoisted(() => ({ mobile: false }));
vi.mock('@/hooks/use-mobile', () => ({ useIsMobile: () => device.mobile }));

function renderPage(overrides: Partial<ProgressIndexProps> = {}) {
    const props = { ...progressProps, ...overrides };
    setPageProps({ ...props }, { url: '/progress' });

    return {
        user: userEvent.setup(),
        ...render(
            <TooltipProvider>
                <Progress {...props} />
            </TooltipProvider>,
        ),
    };
}

function cellsOf(table: HTMLElement): string[][] {
    return within(table)
        .getAllByRole('row')
        .slice(1)
        .map((tr) =>
            Array.from(tr.querySelectorAll('th,td')).map(
                (cell) => cell.textContent ?? '',
            ),
        );
}

describe('progress/index, all phases (INV-5, AC-3)', () => {
    beforeEach(() => {
        resetInertiaMock();
        device.mobile = false;
    });

    it('shows the header, the tiles and a card per product with its table', () => {
        renderPage();

        expect(
            screen.getByRole('heading', { name: 'Progress', level: 1 }),
        ).toBeInTheDocument();
        expect(
            screen.getByText(
                'The batches you are making for your shelf, phase by phase, in their colour and size.',
            ),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('link', { name: 'Production phases' }),
        ).toHaveAttribute('href', '/settings/production-phases');
        // INV-15 (AC-3): the Scan page.
        expect(screen.getByRole('link', { name: 'Scan' })).toHaveAttribute(
            'href',
            '/scan',
        );

        const tiles = within(screen.getByRole('group', { name: 'Phases' }));
        expect(
            tiles.getAllByRole('link').map((tile) => tile.textContent),
        ).toEqual([
            'All phases26 units',
            'In cutting7 units',
            'Sewing15 units',
            'Finishing4 units',
        ]);
        expect(tiles.getByRole('link', { current: 'page' })).toHaveTextContent(
            'All phases',
        );
        expect(tiles.getByRole('link', { name: /^Sewing/ })).toHaveAttribute(
            'href',
            '/progress?phase=11',
        );

        const jacket = within(
            screen.getByRole('region', { name: 'Denim Jacket' }),
        );
        expect(jacket.getByText(/21 units in 6 batches/)).toBeInTheDocument();
        expect(
            jacket.getByRole('button', {
                name: 'Start a batch of Denim Jacket',
            }),
        ).toBeInTheDocument();

        const table = jacket.getByRole('table', {
            name: 'Denim Jacket by phase',
        });
        expect(
            within(table)
                .getAllByRole('columnheader')
                .map((header) => header.textContent),
        ).toEqual([
            'Colour · size',
            'In cutting',
            'Sewing',
            'Finishing',
            'In production',
            'On the shelf now',
        ]);
        expect(cellsOf(table)).toEqual([
            ['Indigo', '4', '10', '4', '18', ''],
            ['S', '0', '4', '0', '4', '2'],
            ['M', '4', '6', '4', '14', 'Out'],
            ['Light wash', '3', '0', '0', '3', ''],
            ['L', '2', '0', '0', '2', 'Out'],
            ['XL', '1', '0', '0', '1', 'Out'],
            ['Total', '7', '10', '4', '21', ''],
        ]);
    });

    it('puts Open on TV between Scan and Start batch, with the exact name and an outline (AC-1)', () => {
        renderPage();

        const header = screen
            .getByRole('heading', { name: 'Progress', level: 1 })
            .closest('header');

        expect(header).not.toBeNull();

        const actions = within(header as HTMLElement);
        const open = actions.getByRole('button', {
            name: 'Open on TV: the live production board in a new window',
        });

        expect(open).toHaveTextContent('Open on TV');
        expect(open).toHaveClass(
            'border-input',
            'max-md:h-11',
            'max-md:w-full',
        );
        expect(open).not.toHaveClass('w-full');

        expect(
            Array.from(header?.querySelectorAll('a,button') ?? []).map(
                (element) =>
                    element.getAttribute('aria-label') ??
                    element.textContent?.trim(),
            ),
        ).toEqual([
            'Production phases',
            'Scan',
            'Open on TV: the live production board in a new window',
            'Start batch',
        ]);
        expect(inertiaMock.http.requests).toHaveLength(0);
    });

    it('keeps the Open on TV trigger full width on a phone (AC-9)', () => {
        device.mobile = true;
        renderPage();

        const open = screen.getByRole('button', {
            name: 'Open on TV: the live production board in a new window',
        });

        expect(open).toHaveClass('max-md:h-11', 'max-md:w-full');
    });

    it('shows the filtered line with Clear filters, and filters through the address', async () => {
        const { user } = renderPage({
            filters: {
                phase: null,
                product: null,
                colour: colourNamed('Indigo').id,
            },
            all_units: 23,
        });

        expect(
            screen.getByText('Showing Indigo · 23 of 26 units'),
        ).toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Clear filters' }));

        expect(inertiaMock.router.get).toHaveBeenCalledWith(
            '/progress',
            {},
            expect.objectContaining({ preserveState: true }),
        );
    });

    it('says when nothing is in production, and when no batch matches', () => {
        const { unmount } = renderPage({
            has_batches: false,
            products: { ...progressProps.products!, data: [] },
        });

        expect(screen.getByText('Nothing in production')).toBeInTheDocument();
        expect(
            screen.getByText(
                'Start a batch to make products for your shelf. They are added to your finished stock when you put them in stock.',
            ),
        ).toBeInTheDocument();

        unmount();
        renderPage({
            filters: {
                phase: null,
                product: null,
                colour: colourNamed('Black').id,
            },
            products: { ...progressProps.products!, data: [] },
        });

        expect(
            screen.getByText('No batch matches these filters.'),
        ).toBeInTheDocument();
        expect(
            screen.getByText(
                'Try another product or colour, or clear the filters.',
            ),
        ).toBeInTheDocument();
    });

    it('shows placeholders while the figures load', () => {
        const props = { ...progressProps };
        setPageProps(
            { path: props.path, filters: props.filters },
            { url: '/progress' },
        );

        render(
            <TooltipProvider>
                <Progress
                    {...props}
                    tiles={undefined as never}
                    all_units={undefined as never}
                />
            </TooltipProvider>,
        );

        expect(screen.getByLabelText('Loading progress')).toBeInTheDocument();
    });

    it('reads a line per size on a phone, the Total first', () => {
        device.mobile = true;
        renderPage();

        const jacket = within(
            screen.getByRole('region', { name: 'Denim Jacket' }),
        );
        const lines = jacket
            .getAllByRole('listitem')
            .map((li) => li.textContent);

        expect(lines[0]).toBe('Total · In cutting 7 · Sewing 10 · Finishing 4');
        expect(lines).toContain(
            'M · In cutting 4 · Sewing 6 · Finishing 4 · On the shelf Out',
        );
        expect(
            screen.getByRole('button', { name: 'Filters' }),
        ).toBeInTheDocument();
    });
});

describe('progress/index, one phase (INV-5, AC-4)', () => {
    beforeEach(() => {
        resetInertiaMock();
        device.mobile = false;
    });

    it('shows the heading, the path and a row per batch with its buttons', async () => {
        const { user } = renderPage({
            filters: { phase: sewing.phase, product: null, colour: null },
            products: null,
            phase_view: sewingView,
        });

        expect(
            screen.getByRole('heading', { name: 'Sewing', level: 2 }),
        ).toBeInTheDocument();
        expect(
            screen.getByText(
                '15 units · 3 batches · 2 products · oldest since 26 Oct 2026',
            ),
        ).toBeInTheDocument();
        expect(
            screen.getByText('From In cutting. Next: Finishing.'),
        ).toBeInTheDocument();

        const table = screen.getByRole('table', { name: 'In Sewing' });
        expect(cellsOf(table).map((cells) => cells.slice(0, 5))).toEqual([
            [
                '26 Oct 20264 days',
                'B-0146',
                'Denim Jeans 5-pocketPRD-JNS-005',
                'Indigo· S',
                '5',
            ],
            [
                '27 Oct 20263 days',
                'B-0147',
                'Denim JacketPRD-JKT-001',
                'Indigo· S',
                '4',
            ],
            [
                '28 Oct 20262 days',
                'B-0149',
                'Denim JacketPRD-JKT-001',
                'Indigo· M',
                '6',
            ],
        ]);

        await user.click(
            screen.getByRole('button', {
                name: 'Move batch B-0146 Denim Jeans 5-pocket Indigo S to Finishing',
            }),
        );

        const dialog = within(
            screen.getByRole('dialog', {
                name: 'Move to Finishing · Denim Jeans 5-pocket',
            }),
        );
        expect(
            dialog.getByText('B-0146 · Indigo S · in Sewing: 5 units'),
        ).toBeInTheDocument();
        expect(
            dialog.getByLabelText('How many units?'),
        ).toHaveAccessibleDescription('Up to 5');

        await user.type(dialog.getByLabelText('How many units?'), '4');
        await user.click(dialog.getByRole('button', { name: 'Move units' }));

        expect(inertiaMock.submissions[0]).toMatchObject({
            action: '/progress/batches/146/moves',
            method: 'post',
            data: { from_phase: 11, to_phase: 12, units: '4' },
        });
    });

    it('shows "Split from" and the start line under the batch number in the table and as rows after the units on a phone card, nothing when neither is set (INV-31, AC-3)', async () => {
        const startLine = 'Sewing 7 · Finishing 3 of 10 started';
        const props: Partial<ProgressIndexProps> = {
            filters: { phase: sewing.phase, product: null, colour: null },
            products: null,
            phase_view: {
                ...sewingView,
                batches: {
                    ...sewingView.batches,
                    data: [
                        {
                            ...b0147,
                            split_from: 'B-0145',
                            start_line: startLine,
                        },
                        b0149,
                    ],
                },
            },
        };

        // Phone: each its own row of the card, after the units and before "In Sewing since …", not beside the number.
        device.mobile = true;
        const phone = renderPage(props);
        const card = within(
            within(
                screen.getByRole('list', { name: 'In Sewing' }),
            ).getAllByRole('listitem')[0],
        );
        const split = card.getByText('Split from B-0145');
        const line = card.getByText(startLine);
        const units = card.getByText(/^\d+ units?$/);
        const since = card.getByText(/^In Sewing since/);
        const after = Node.DOCUMENT_POSITION_FOLLOWING;
        expect(units.compareDocumentPosition(split) & after).toBeTruthy();
        expect(split.compareDocumentPosition(line) & after).toBeTruthy();
        expect(line.compareDocumentPosition(since) & after).toBeTruthy();
        expect(card.getByText('B-0147').parentElement).not.toContainElement(
            split,
        );
        expect(split.tagName).toBe('P');
        expect(line.tagName).toBe('P');
        expect(line).not.toHaveClass('line-clamp-2');
        phone.unmount();
        device.mobile = false;

        // Desktop: under the number, the start line clamped, its tip reachable by keyboard.
        renderPage(props);
        const table = screen.getByRole('table', { name: 'In Sewing' });
        const row = within(within(table).getByRole('row', { name: /B-0147/ }));
        expect(row.getByText('Split from B-0145')).toBeInTheDocument();
        const clamped = row.getByText(startLine);
        expect(clamped).toHaveClass('line-clamp-2');
        expect(clamped).not.toHaveAttribute('title');
        expect(clamped).toHaveAttribute('tabindex', '0');

        act(() => clamped.focus());
        expect(await screen.findByRole('tooltip')).toHaveTextContent(startLine);

        const plain = within(
            within(table).getByRole('row', { name: /B-0149/ }),
        );
        expect(plain.queryByText(/Split from/)).not.toBeInTheDocument();
        expect(plain.queryByText(/started/)).not.toBeInTheDocument();
    });

    it('offers Move back and, In cutting, Undo batch in the "⋯" menu', async () => {
        const { user } = renderPage({
            filters: { phase: 'cutting', product: null, colour: null },
            products: null,
            phase_view: cuttingView,
        });

        expect(screen.getByText('Next: Sewing.')).toBeInTheDocument();
        expect(
            screen.getByRole('button', {
                name: 'Move batch B-0150 Denim Jacket Indigo M to Sewing',
            }),
        ).toBeInTheDocument();

        await user.click(
            screen.getByRole('button', { name: 'More moves for batch B-0150' }),
        );
        await user.click(screen.getByRole('menuitem', { name: 'Undo batch' }));

        const confirm = within(
            screen.getByRole('alertdialog', { name: 'Undo batch B-0150?' }),
        );
        expect(
            confirm.getByRole('button', { name: 'Keep batch' }),
        ).toBeInTheDocument();
        expect(inertiaMock.http.requests[0].path).toBe(
            '/progress/batches/150/undo',
        );
    });

    it('prints a batch\'s ticket from the "⋯" menu in every phase (INV-15, AC-2)', async () => {
        const open = vi.spyOn(window, 'open').mockReturnValue({} as Window);

        for (const [view, phase, number, id] of [
            [cuttingView, 'cutting', 'B-0150', 150],
            [finishingView, 12, 'B-0148', 148],
        ] as const) {
            const { user, unmount } = renderPage({
                filters: { phase, product: null, colour: null },
                products: null,
                phase_view: view,
            });

            await user.click(
                screen.getByRole('button', {
                    name: `More moves for batch ${number}`,
                }),
            );
            await user.click(
                screen.getByRole('menuitem', {
                    name: `Print ticket ${number}`,
                }),
            );
            expect(decodeURIComponent(String(open.mock.lastCall?.[0]))).toBe(
                `/progress/tickets?batches[]=${id}`,
            );
            unmount();
        }

        open.mockRestore();
    });

    it('shows the Unit codes badge before "Split from" in the table and on a phone card, with the count when only some units are coded, and nothing without codes (INV-17, AC-3)', () => {
        const props: Partial<ProgressIndexProps> = {
            filters: { phase: sewing.phase, product: null, colour: null },
            products: null,
            phase_view: {
                ...sewingView,
                batches: {
                    ...sewingView.batches,
                    data: [
                        {
                            ...b0147,
                            unit_codes: { coded: 4, units: 4 },
                            split_from: 'B-0145',
                        },
                        { ...b0149, unit_codes: { coded: 4, units: 6 } },
                        b0148,
                    ],
                },
            },
        };

        // Phone: the badge is a row of the card, before "Split from …".
        device.mobile = true;
        const phone = renderPage(props);
        const card = within(
            within(
                screen.getByRole('list', { name: 'In Sewing' }),
            ).getAllByRole('listitem')[0],
        );
        expect(
            card
                .getByText('Unit codes')
                .compareDocumentPosition(card.getByText('Split from B-0145')) &
                Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();
        phone.unmount();
        device.mobile = false;

        // Desktop: "Unit codes" when every unit has one, "Unit codes: 4 of 6" when some do, nothing otherwise.
        renderPage(props);
        const table = within(screen.getByRole('table', { name: 'In Sewing' }));
        const row = (number: string) =>
            within(table.getByRole('row', { name: new RegExp(number) }));
        expect(row('B-0147').getByText('Unit codes')).toBeInTheDocument();
        expect(
            row('B-0149').getByText('Unit codes: 4 of 6'),
        ).toBeInTheDocument();
        expect(row('B-0148').queryByText(/Unit codes/)).toBeNull();
    });

    it('lists Print unit codes right after Print ticket in the "⋯" menu, and opens its window', async () => {
        const { user } = renderPage({
            filters: { phase: 'cutting', product: null, colour: null },
            products: null,
            phase_view: cuttingView,
        });

        await user.click(
            screen.getByRole('button', { name: 'More moves for batch B-0150' }),
        );
        // In cutting: Undo batch, Print ticket, then Print unit codes.
        expect(
            screen.getAllByRole('menuitem').map((item) => item.textContent),
        ).toEqual([
            'Undo batch',
            'Print ticket B-0150',
            'Print unit codes B-0150',
        ]);

        await user.click(
            screen.getByRole('menuitem', { name: 'Print unit codes B-0150' }),
        );
        expect(
            screen.getByRole('dialog', { name: 'Print unit codes · B-0150' }),
        ).toBeInTheDocument();
        expect(inertiaMock.http.requests[0].path).toBe(
            '/progress/batches/150/unit-codes',
        );
    });

    it('opens More on a phone card as a bottom sheet with the menu items in order, closes on Esc back to More, and runs Print unit codes (INV-17, AC-10)', async () => {
        device.mobile = true;
        const { user } = renderPage({
            filters: { phase: 'cutting', product: null, colour: null },
            products: null,
            phase_view: cuttingView,
        });
        const more = screen.getByRole('button', {
            name: 'More moves for batch B-0150',
        });

        await user.click(more);
        const sheet = screen.getByRole('dialog', { name: 'B-0150' });
        expect(
            within(sheet)
                .getAllByRole('button')
                .filter((button) => button.textContent !== 'Close')
                .map((button) => button.textContent),
        ).toEqual([
            'Undo batch',
            'Print ticket B-0150',
            'Print unit codes B-0150',
        ]);
        expect(screen.queryByRole('menu')).toBeNull();

        await user.keyboard('{Escape}');
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(more).toHaveFocus();

        await user.click(more);
        await user.click(
            screen.getByRole('button', { name: 'Print unit codes B-0150' }),
        );
        expect(
            screen.getByRole('dialog', { name: 'Print unit codes · B-0150' }),
        ).toBeInTheDocument();
        expect(screen.queryByRole('dialog', { name: 'B-0150' })).toBeNull();
        expect(inertiaMock.http.requests[0].path).toBe(
            '/progress/batches/150/unit-codes',
        );
    });

    it('puts a batch in stock from the last phase, saying where the shelf goes', async () => {
        const { user } = renderPage({
            filters: { phase: 12, product: null, colour: null },
            products: null,
            phase_view: finishingView,
        });

        await user.click(
            screen.getByRole('button', { name: /^Put batch B-0148/ }),
        );

        const dialog = within(
            screen.getByRole('dialog', { name: 'Put in stock · Denim Jacket' }),
        );
        expect(
            dialog.getByText(
                'Adds to your finished stock: Indigo M goes from 0 to 4. Recorded as a restock "From production".',
            ),
        ).toBeInTheDocument();

        await user.type(dialog.getByLabelText('How many units?'), '3');
        expect(dialog.getByText(/goes from 0 to 3/)).toBeInTheDocument();

        await user.click(dialog.getByRole('button', { name: 'Put in stock' }));
        expect(inertiaMock.submissions[0]).toMatchObject({
            action: '/progress/batches/148/stock',
            data: { from_phase: 12, units: '3' },
        });
    });

    it("can't put a deleted product's batch in stock, and says why", () => {
        renderPage({
            filters: { phase: 12, product: null, colour: null },
            products: null,
            phase_view: {
                ...finishingView,
                batches: {
                    ...finishingView.batches,
                    data: [
                        { ...b0148, product: { ...jacketRef, deleted: true } },
                    ],
                },
            },
        });

        expect(screen.getByText('Denim Jacket (deleted)')).toBeInTheDocument();
        const button = screen.getByRole('button', {
            name: /^Put batch B-0148/,
        });
        expect(button).toHaveAttribute('aria-disabled', 'true');
        expect(button).toHaveAccessibleDescription(
            "Denim Jacket was deleted, so it can't be put in stock. Move the batch back to In cutting and undo it to return its materials.",
        );
    });

    it('says when a phase is empty, or nothing in it matches', () => {
        const empty = {
            ...sewingView,
            units: 0,
            batch_count: 0,
            piece_count: 0,
            product_count: 0,
            oldest_since: null,
            batches: { ...sewingView.batches, data: [] },
        };
        const { unmount } = renderPage({
            filters: { phase: sewing.phase, product: null, colour: null },
            products: null,
            phase_view: empty,
        });

        expect(screen.getByText('Nothing in Sewing')).toBeInTheDocument();
        expect(
            screen.getByText(
                'Batches come here from In cutting with Move to Sewing.',
            ),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('link', { name: 'Show all phases' }),
        ).toBeInTheDocument();

        unmount();
        renderPage({
            filters: {
                phase: sewing.phase,
                product: null,
                colour: colourNamed('Black').id,
            },
            products: null,
            phase_view: empty,
        });

        expect(
            screen.getByText('Nothing in Sewing matches these filters.'),
        ).toBeInTheDocument();
    });
});

describe('progress/index, a piece on Progress (INV-42, AC-4 and AC-6)', () => {
    beforeEach(() => {
        resetInertiaMock();
        device.mobile = false;
    });

    it('shows the piece as its own row with the Piece badge, the column head "Batch · piece" and "· 1 piece" in the heading', () => {
        renderPage({
            filters: { phase: sewing.phase, product: null, colour: null },
            products: null,
            phase_view: sewingViewWithPiece,
        });

        expect(
            screen.getByText(
                '16 units · 3 batches · 1 piece · 2 products · oldest since 26 Oct 2026',
            ),
        ).toBeInTheDocument();

        const table = screen.getByRole('table', { name: 'In Sewing' });
        expect(
            within(table)
                .getAllByRole('columnheader')
                .map((header) => header.textContent),
        ).toEqual([
            'Since',
            'Batch · piece',
            'Product',
            'Colour · size',
            'Units',
            'Moves',
        ]);

        const cells = cellsOf(table);
        expect(cells[cells.length - 1].slice(0, 5)).toEqual([
            '30 Oct 20261 day',
            'P-0007Piece',
            'Denim JacketPRD-JKT-001',
            'Indigo· M',
            '1',
        ]);

        // No split, start line or unit codes for a piece.
        const row = within(within(table).getByRole('row', { name: /P-0007/ }));
        expect(row.queryByText(/Split from/)).toBeNull();
        expect(row.queryByText(/started/)).toBeNull();
        expect(row.queryByText(/Unit codes/)).toBeNull();
    });

    it('counts a phase holding only a piece as "1 unit · 1 piece · 1 product"', () => {
        renderPage({
            filters: { phase: 'cutting', product: null, colour: null },
            products: null,
            phase_view: pieceOnlyCuttingView,
        });

        expect(
            screen.getByText(
                '1 unit · 1 piece · 1 product · oldest since 30 Oct 2026',
            ),
        ).toBeInTheDocument();
        expect(screen.queryByText(/\d+ batches?/)).toBeNull();
    });

    it('reads a product with a piece as "22 units in 6 batches · 1 piece", and "1 unit · 1 piece" alone', () => {
        renderPage({
            products: paginate([jacketCardWithPiece, pieceOnlyCard]),
        });

        const jacket = within(
            screen.getByRole('region', { name: 'Denim Jacket' }),
        );
        expect(
            jacket.getByText(/22 units in 6 batches · 1 piece/),
        ).toBeInTheDocument();

        const jeans = within(
            screen.getByRole('region', { name: 'Denim Jeans 5-pocket' }),
        );
        expect(jeans.getByText(/1 unit · 1 piece/)).toBeInTheDocument();
        expect(jeans.queryByText(/0 batches/)).toBeNull();
    });

    it('offers Move back to In cutting and, In cutting, Undo one product on the piece\'s "⋯", never the print items', async () => {
        const { user, unmount } = renderPage({
            filters: { phase: sewing.phase, product: null, colour: null },
            products: null,
            phase_view: sewingViewWithPiece,
        });

        await user.click(
            screen.getByRole('button', { name: 'More moves for P-0007' }),
        );
        expect(
            screen.getAllByRole('menuitem').map((item) => item.textContent),
        ).toEqual(['Move back to In cutting']);
        await user.keyboard('{Escape}');
        unmount();

        const cuttingPiece = renderPage({
            filters: { phase: 'cutting', product: null, colour: null },
            products: null,
            phase_view: pieceOnlyCuttingView,
        });
        await cuttingPiece.user.click(
            screen.getByRole('button', { name: 'More moves for P-0007' }),
        );
        expect(
            screen.getAllByRole('menuitem').map((item) => item.textContent),
        ).toEqual(['Undo one product']);
    });

    it("keeps the piece's phone card Move and More at 44 px, with the Piece badge in the token colours that hold in dark mode", () => {
        device.mobile = true;
        renderPage({
            filters: { phase: sewing.phase, product: null, colour: null },
            products: null,
            phase_view: sewingViewWithPiece,
        });

        const items = within(
            screen.getByRole('list', { name: 'In Sewing' }),
        ).getAllByRole('listitem');
        const card = within(items[items.length - 1]);

        expect(card.getByText('P-0007')).toBeInTheDocument();
        expect(card.getByText('Piece')).toHaveClass(
            'bg-neutral',
            'text-neutral-foreground',
        );
        const move = card.getByRole('button', {
            name: 'Move piece P-0007 Denim Jacket Indigo M to Finishing',
        });
        const more = card.getByRole('button', {
            name: 'More moves for P-0007',
        });
        expect(move).toHaveClass('h-11', 'w-full');
        expect(more).toHaveClass('h-11', 'w-full');
        expect(card.getByText('1 unit')).toHaveClass('font-bold');
        expect(card.getByText(/^In Sewing since/)).toHaveTextContent(
            'In Sewing since 30 Oct 2026 · 1 day',
        );
    });
});
