import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vite-plus/test';
import { PrintUnitCodesDialog } from '@/components/production/print-unit-codes-dialog';
import { b0147 } from '@/test/fixtures/progress';
import { inertiaMock, resetInertiaMock, respondToHttp } from '@/test/inertia';
import type { UnitCodesPreview } from '@/types/domain';

vi.mock('@inertiajs/react', async (importOriginal) => {
    const { createInertiaModule } = await import('@/test/inertia');

    return createInertiaModule(
        await importOriginal<typeof import('@inertiajs/react')>(),
    );
});

const total = 'Total 7 labels · Unit label A4 sheet, 24 labels (3 × 8)';

function previewOf(overrides: Partial<UnitCodesPreview>): UnitCodesPreview {
    return {
        number: 'B-0147',
        line: 'Denim Jacket · Indigo S · in Sewing: 7 units',
        units: 7,
        coded: 0,
        note: 'None of these 7 units has a code yet. Printing makes 7 codes, B-0147-01 to B-0147-07, and prints their labels. A code never changes.',
        total,
        limit: 100,
        ...overrides,
    };
}

const range =
    'You can print up to 100 labels at a time. Choose a shorter range.';

/** The options the window passed to the POST that made the codes. */
function postOptions() {
    return inertiaMock.router.post.mock.calls[0][2] as {
        onFlash: (flash: unknown) => void;
        onSuccess: () => void;
        onError: (errors: Record<string, string>) => void;
        onNetworkError: () => boolean;
        onFinish: () => void;
    };
}

async function openWindow(preview: UnitCodesPreview, onClose = vi.fn()) {
    respondToHttp(() => preview);
    render(<PrintUnitCodesDialog batch={b0147} onClose={onClose} />);

    return within(
        await screen.findByRole('dialog', {
            name: 'Print unit codes · B-0147',
        }),
    );
}

describe('PrintUnitCodesDialog (INV-17-f, AC-3)', () => {
    let tab: { location: { href: string }; close: ReturnType<typeof vi.fn> };
    let open: ReturnType<typeof vi.spyOn>;

    beforeEach(() => {
        resetInertiaMock();
        tab = { location: { href: '' }, close: vi.fn() };
        open = vi
            .spyOn(window, 'open')
            .mockReturnValue(tab as unknown as Window);
    });

    afterEach(() => open.mockRestore());

    it('says what printing will do for none, all and some of the units coded, with the count in the button', async () => {
        const cases = [
            [previewOf({}), 'Print 7 unit labels'],
            [
                previewOf({
                    coded: 7,
                    note: 'All 7 units have a code. Printing again gives the same codes: B-0147-01, 02, 04, 05, 07, 08 and 10.',
                }),
                'Print 7 unit labels',
            ],
            [
                previewOf({
                    coded: 4,
                    note: '4 of these 7 units have a code. Printing makes codes for the other 3, B-0147-11 to B-0147-13, and prints all 7 labels.',
                }),
                'Print 7 unit labels',
            ],
            [
                previewOf({
                    units: 1,
                    line: 'Denim Jacket · Indigo S · in Sewing: 1 unit',
                }),
                'Print unit label',
            ],
        ] as const;

        for (const [preview, button] of cases) {
            respondToHttp(() => preview);
            const { unmount } = render(
                <PrintUnitCodesDialog batch={b0147} onClose={vi.fn()} />,
            );
            const dialog = within(
                await screen.findByRole('dialog', {
                    name: 'Print unit codes · B-0147',
                }),
            );

            expect(await dialog.findByText(preview.note)).toBeInTheDocument();
            expect(dialog.getByText(preview.line)).toBeInTheDocument();
            expect(dialog.getByText(total)).toBeInTheDocument();
            expect(
                dialog.getByRole('button', { name: button }),
            ).toBeInTheDocument();
            expect(
                dialog.queryByLabelText('From unit'),
            ).not.toBeInTheDocument();

            const settings = dialog.getByRole('link', {
                name: 'Change in Settings › Labels (opens in a new tab)',
            });
            expect(settings).toHaveAttribute('href', '/settings/labels');
            expect(settings).toHaveAttribute('target', '_blank');
            unmount();
        }
    });

    it('opens the tab on the click, makes the codes, points the tab at the labels and closes', async () => {
        const user = userEvent.setup();
        const onClose = vi.fn();
        const dialog = await openWindow(previewOf({}), onClose);

        await user.click(
            await dialog.findByRole('button', { name: 'Print 7 unit labels' }),
        );

        // The tab was opened by the click itself, still blank, before the codes exist.
        expect(open).toHaveBeenCalledWith('', '_blank');
        expect(tab.location.href).toBe('');
        expect(inertiaMock.router.post).toHaveBeenCalledWith(
            '/progress/batches/147/unit-codes',
            { from: null, to: null },
            expect.anything(),
        );

        postOptions().onFlash({
            unit_labels: { batch: 147, from: null, to: null },
        });
        postOptions().onSuccess();

        expect(decodeURIComponent(tab.location.href)).toBe(
            '/progress/unit-labels?batches[]=147',
        );
        expect(tab.close).not.toHaveBeenCalled();
        expect(onClose).toHaveBeenCalled();
    });

    // AC-3: once the window has loaded the focus is on what to do, so Enter prints rather than closing it.
    it('puts the focus on the print button once loaded, and Enter prints; with a range, on From unit', async () => {
        const user = userEvent.setup();
        const onClose = vi.fn();
        const dialog = await openWindow(previewOf({}), onClose);

        const print = await dialog.findByRole('button', {
            name: 'Print 7 unit labels',
        });
        expect(print).toHaveFocus();
        expect(dialog.getByRole('button', { name: 'Close' })).not.toHaveFocus();

        await user.keyboard('{Enter}');
        expect(inertiaMock.router.post).toHaveBeenCalledTimes(1);
        expect(onClose).not.toHaveBeenCalled();
        cleanup();

        const ranged = await openWindow(
            previewOf({ units: 130, total: 'Total 130 labels · A4' }),
        );
        expect(await ranged.findByLabelText('From unit')).toHaveFocus();
    });

    it('asks for a range past the limit, names its count and shows the sentence of the server when it is too long', async () => {
        const user = userEvent.setup();
        const dialog = await openWindow(
            previewOf({ units: 130, coded: 0, total: 'Total 130 labels · A4' }),
        );

        const from = await dialog.findByLabelText('From unit');
        const to = dialog.getByLabelText('To unit');

        // Nothing typed: no count in the button, never "Print 0 labels".
        expect(
            dialog.getByRole('button', { name: 'Print unit labels' }),
        ).toBeInTheDocument();

        // More than 100 in the range: the server's sentence, nothing opened.
        await user.type(from, '1');
        await user.type(to, '130');
        await user.click(
            dialog.getByRole('button', { name: 'Print 130 unit labels' }),
        );
        expect(open).not.toHaveBeenCalled();
        expect(inertiaMock.router.post).toHaveBeenCalledWith(
            '/progress/batches/147/unit-codes',
            { from: 1, to: 130 },
            expect.anything(),
        );
        postOptions().onError({ range });
        postOptions().onFinish();
        expect(await dialog.findByRole('alert')).toHaveTextContent(range);

        // A shorter range prints just that range.
        await user.clear(to);
        await user.type(to, '7');
        inertiaMock.router.post.mockClear();
        await user.click(
            dialog.getByRole('button', { name: 'Print 7 unit labels' }),
        );
        expect(open).toHaveBeenCalledWith('', '_blank');
        expect(inertiaMock.router.post).toHaveBeenCalledWith(
            '/progress/batches/147/unit-codes',
            { from: 1, to: 7 },
            expect.anything(),
        );
        postOptions().onFlash({ unit_labels: { batch: 147, from: 1, to: 7 } });
        expect(decodeURIComponent(tab.location.href)).toBe(
            '/progress/unit-labels?batch=147&from=1&to=7',
        );
    });

    it('says so when the browser blocks the tab, and when making the codes fails, and loads again after a failed preview', async () => {
        const user = userEvent.setup();
        const dialog = await openWindow(previewOf({}));

        // A blocked tab: said, and nothing is made.
        open.mockReturnValueOnce(null);
        await user.click(
            await dialog.findByRole('button', { name: 'Print 7 unit labels' }),
        );
        expect(await dialog.findByRole('alert')).toHaveTextContent(
            "Your browser blocked the unit labels' tab. Allow pop-ups for Invory, then print again.",
        );
        expect(inertiaMock.router.post).not.toHaveBeenCalled();

        // A failed POST: the blank tab closes and the sentence shows.
        await user.click(
            dialog.getByRole('button', { name: 'Print 7 unit labels' }),
        );
        postOptions().onNetworkError();
        expect(await dialog.findByRole('alert')).toHaveTextContent(
            "Couldn't make the unit codes. Try again.",
        );
        expect(tab.close).toHaveBeenCalled();
    });

    it('offers Try again when the window cannot load its facts', async () => {
        const user = userEvent.setup();
        let attempts = 0;
        respondToHttp(() => {
            attempts += 1;

            if (attempts === 1) {
                throw new Error('offline');
            }

            return previewOf({});
        });
        render(<PrintUnitCodesDialog batch={b0147} onClose={vi.fn()} />);

        const dialog = within(
            await screen.findByRole('dialog', {
                name: 'Print unit codes · B-0147',
            }),
        );
        expect(await dialog.findByRole('alert')).toHaveTextContent(
            "Couldn't make the unit codes. Try again.",
        );

        await user.click(dialog.getByRole('button', { name: 'Try again' }));
        expect(
            await dialog.findByRole('button', { name: 'Print 7 unit labels' }),
        ).toBeInTheDocument();
    });
});
