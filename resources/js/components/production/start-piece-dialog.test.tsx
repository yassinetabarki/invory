import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { StartPieceDialog } from '@/components/production/start-piece-dialog';
import { indigo, sizeIds } from '@/test/fixtures';
import { inertiaMock, resetInertiaMock, respondToHttp } from '@/test/inertia';
import type {
    MaterialMoveRow,
    OrderPieceOption,
    OrderPieceStart,
    PieceStarted,
} from '@/types/domain';

const device = vi.hoisted(() => ({ mobile: false }));

vi.mock('@/hooks/use-mobile', () => ({ useIsMobile: () => device.mobile }));

vi.mock('@inertiajs/react', async (importOriginal) => {
    const { createInertiaModule } = await import('@/test/inertia');

    return createInertiaModule(
        await importOriginal<typeof import('@inertiajs/react')>(),
    );
});

const piecePath = '/orders/7/lines/70/production/piece';

const optionM: OrderPieceOption = {
    colour: indigo,
    size: { id: sizeIds.M, label: 'M' },
    short: 15,
    label: 'Indigo M · 15 short',
};
const optionL: OrderPieceOption = {
    colour: indigo,
    size: { id: sizeIds.L, label: 'L' },
    short: 12,
    label: 'Indigo L · 12 short',
};

const material = (id: number, name: string, unit: string) => ({
    id,
    sku: `MAT-${id}`,
    name,
    unit,
});

function row(
    materialRef: ReturnType<typeof material>,
    quantity: string,
    inStock: string,
    after: string | null,
    shortBy: string | null = null,
    missing = false,
): MaterialMoveRow {
    return {
        material: materialRef,
        colour: null,
        missing,
        quantity,
        in_stock: inStock,
        after,
        short_by: shortBy,
        not_returned: null,
    };
}

const denim = material(1, 'Denim 12oz Indigo', 'm');
const button = material(2, 'Metal shank button 17mm', 'pc');
const thread = material(3, 'Polyester thread', 'm');
const label = material(4, 'Woven brand label', 'pc');

const rowsM = [
    row(denim, '1.9800', '250.0000', '248.0200'),
    row(button, '8.0000', '900.0000', '892.0000'),
    row(thread, '126.0000', '20000.0000', '19874.0000'),
    row(label, '1.0000', '400.0000', '399.0000'),
];

const pieceData: OrderPieceStart = {
    options: [optionM, optionL],
    selected: optionM,
    can_start: true,
    one_size: false,
    units: 1,
    rows: rowsM,
    has_composition: true,
    short_message: null,
};

const pieceL: OrderPieceStart = {
    ...pieceData,
    selected: optionL,
    rows: [row(denim, '2.2000', '250.0000', '247.8000'), ...rowsM.slice(1)],
};

const pieceNoComposition: OrderPieceStart = {
    ...pieceData,
    rows: [],
    has_composition: false,
};

const pieceShort: OrderPieceStart = {
    ...pieceData,
    rows: [
        rowsM[0],
        row(button, '8.0000', '0.0000', null, '8.0000', true),
        ...rowsM.slice(2),
    ],
    short_message:
        "You can't start it now: Metal shank button 17mm runs short. Restock it first.",
};

const pieceNothing: OrderPieceStart = {
    ...pieceData,
    options: [],
    selected: null,
    can_start: false,
    rows: [],
    has_composition: false,
};

const pieceStarted: PieceStarted = {
    id: 7,
    number: 'P-0007',
    product: { id: 1, name: 'Denim Jacket' },
    variant: 'Indigo M',
    units: 1,
};

const NOTHING_SENTENCE =
    'The shelf covers this unit now, or the order changed. Close and check the order.';

function renderPiece(onClose = vi.fn(), productName = 'Denim Jacket') {
    return render(
        <StartPieceDialog
            open
            fromOrder={{ orderId: 7, lineId: 70 }}
            productName={productName}
            onClose={onClose}
        />,
    );
}

function pieceDialog(productName = 'Denim Jacket') {
    return within(
        screen.getByRole('dialog', {
            name: `Start one product · ${productName}`,
        }),
    );
}

function respondPiece(data: OrderPieceStart = pieceData) {
    respondToHttp(({ path }) => (path === piecePath ? data : null));
}

function requestFor(colour?: string, size?: string) {
    return inertiaMock.http.requests.find(
        (request) =>
            request.path === piecePath &&
            (colour === undefined
                ? request.params?.colour === undefined
                : request.params?.colour === colour &&
                  request.params?.size === size),
    );
}

function postOptions(call = 0) {
    return inertiaMock.router.post.mock.calls[call][2] as {
        onError: (errors: Record<string, string>) => void;
        onFlash: (flash: unknown) => void;
        onHttpException: (response: {
            status: number;
            data: string;
            headers: Record<string, string>;
        }) => void;
        onNetworkError: () => void;
        onFinish: () => void;
    };
}

describe('<StartPieceDialog> (INV-42, AC-3)', () => {
    beforeEach(() => {
        resetInertiaMock();
        device.mobile = false;
        respondPiece();
    });

    it('opens the title and description at once, then the server labels with the first selected (AC-3)', async () => {
        renderPiece();

        const dialog = pieceDialog();

        expect(
            dialog.getByText(
                'One piece, followed on its own from In cutting to your finished stock. Materials are taken out of stock now.',
            ),
        ).toBeVisible();

        const trigger = await dialog.findByRole('combobox', {
            name: 'Colour and size',
        });

        expect(trigger).toHaveTextContent('Indigo M · 15 short');
        expect(
            inertiaMock.http.requests.filter(
                (request) => request.path === piecePath,
            ),
        ).toHaveLength(1);
        expect(requestFor()?.params?.colour).toBeUndefined();

        await userEvent.setup().click(trigger);

        expect(
            screen.getByRole('option', { name: 'Indigo L · 12 short' }),
        ).toBeVisible();
    });

    it('asks again for the chosen pair with colour and size, and shows its rows (AC-3)', async () => {
        respondToHttp(({ path, params }) => {
            if (path !== piecePath) {
                return null;
            }

            return params?.size === String(sizeIds.L) ? pieceL : pieceData;
        });
        const user = userEvent.setup();

        renderPiece();

        const dialog = pieceDialog();
        const trigger = await dialog.findByRole('combobox', {
            name: 'Colour and size',
        });

        await user.click(trigger);
        await user.click(
            screen.getByRole('option', { name: 'Indigo L · 12 short' }),
        );

        await waitFor(() =>
            expect(
                requestFor(String(indigo.id), String(sizeIds.L)),
            ).toBeDefined(),
        );
        expect(
            requestFor(String(indigo.id), String(sizeIds.L))?.params,
        ).toEqual({
            colour: String(indigo.id),
            size: String(sizeIds.L),
        });

        expect(await dialog.findByText('2.2 m')).toBeVisible();
        expect(trigger).toHaveTextContent('Indigo L · 12 short');
    });

    it('keeps the last answer while a pair is read, and ignores a stale one (AC-3)', async () => {
        resetInertiaMock();
        const user = userEvent.setup();

        renderPiece();

        await waitFor(() => expect(requestFor()).toBeDefined());
        act(() => requestFor()?.resolve(pieceData));

        const dialog = pieceDialog();
        const trigger = await dialog.findByRole('combobox', {
            name: 'Colour and size',
        });

        await user.click(trigger);
        await user.click(
            screen.getByRole('option', { name: 'Indigo L · 12 short' }),
        );
        await waitFor(() =>
            expect(
                requestFor(String(indigo.id), String(sizeIds.L)),
            ).toBeDefined(),
        );

        // The last answer (Indigo M) stays while the chosen pair is read.
        expect(dialog.getByText('1.98 m')).toBeVisible();

        await user.click(trigger);
        await user.click(
            screen.getByRole('option', { name: 'Indigo M · 15 short' }),
        );
        await waitFor(() =>
            expect(
                requestFor(String(indigo.id), String(sizeIds.M)),
            ).toBeDefined(),
        );

        // The stale Indigo L answer is cancelled and ignored.
        act(() =>
            requestFor(String(indigo.id), String(sizeIds.L))?.resolve(pieceL),
        );
        expect(dialog.queryByText('2.2 m')).not.toBeInTheDocument();
        expect(dialog.getByText('1.98 m')).toBeVisible();

        act(() =>
            requestFor(String(indigo.id), String(sizeIds.M))?.resolve(
                pieceData,
            ),
        );
        expect(await dialog.findByText('1.98 m')).toBeVisible();
    });

    it('shows Materials for 1 unit: 1.98 m, 8 pc, 126 m and 1 pc (AC-3)', async () => {
        renderPiece();

        const dialog = pieceDialog();
        const table = await dialog.findByRole('table', {
            name: 'Materials for 1 unit',
        });

        expect(within(table).getByText('1.98 m')).toBeVisible();
        expect(within(table).getByText('8 pc')).toBeVisible();
        expect(within(table).getByText('126 m')).toBeVisible();
        expect(within(table).getByText('1 pc')).toBeVisible();
        expect(
            within(table).getByRole('columnheader', { name: 'In stock' }),
        ).toBeVisible();
    });

    it('says there is no composition and takes no material (AC-3)', async () => {
        respondPiece(pieceNoComposition);

        renderPiece();

        const dialog = pieceDialog();

        expect(
            await dialog.findByText(
                'This product has no composition: no material is taken out of stock.',
            ),
        ).toBeVisible();
        expect(dialog.queryByRole('table')).not.toBeInTheDocument();
        expect(
            dialog.getByRole('button', { name: 'Start one product' }),
        ).toBeEnabled();
    });

    it('shows the short sentence, Short by rows, and keeps Start reachable but disabled (AC-3)', async () => {
        respondPiece(pieceShort);

        renderPiece();

        const dialog = pieceDialog();
        const alert = await dialog.findByRole('alert');

        expect(alert).toHaveTextContent(pieceShort.short_message as string);
        expect(alert).toHaveClass('text-destructive-foreground');
        expect(dialog.getByText('Short by 8 pc')).toBeVisible();

        const start = dialog.getByRole('button', {
            name: 'Start one product',
        });

        expect(start).toHaveAttribute('aria-disabled', 'true');
        expect(start).toBeEnabled();
        expect(start).toHaveAccessibleDescription(
            pieceShort.short_message as string,
        );
    });

    it('keeps the pair and disables Start with the server units refusal (AC-3)', async () => {
        const user = userEvent.setup();

        renderPiece();

        const dialog = pieceDialog();
        await dialog.findByRole('combobox', { name: 'Colour and size' });
        await user.click(
            dialog.getByRole('button', { name: 'Start one product' }),
        );

        const refusal =
            "You can't start it now: Metal shank button 17mm runs short. Restock it first.";
        act(() => {
            postOptions().onError({ units: refusal });
            postOptions().onFinish();
        });

        expect(dialog.getByRole('alert')).toHaveTextContent(refusal);
        const start = dialog.getByRole('button', {
            name: 'Start one product',
        });
        expect(start).toHaveAttribute('aria-disabled', 'true');
        expect(start).toHaveAccessibleDescription(refusal);
        expect(
            dialog.getByRole('combobox', { name: 'Colour and size' }),
        ).toHaveTextContent('Indigo M · 15 short');
    });

    it('shows Nothing to make with Close when the line cannot start (AC-3)', async () => {
        respondPiece(pieceNothing);
        const onClose = vi.fn();
        const user = userEvent.setup();

        renderPiece(onClose);

        const dialog = pieceDialog();

        expect(
            await dialog.findByRole('heading', { name: 'Nothing to make' }),
        ).toBeVisible();
        expect(dialog.getByText(NOTHING_SENTENCE)).toBeVisible();
        expect(
            dialog.queryByRole('combobox', { name: 'Colour and size' }),
        ).not.toBeInTheDocument();
        expect(
            dialog.queryByRole('button', { name: 'Start one product' }),
        ).not.toBeInTheDocument();

        const panel = within(
            dialog
                .getByRole('heading', { name: 'Nothing to make' })
                .closest('div') as HTMLElement,
        );

        await user.click(panel.getByRole('button', { name: 'Close' }));
        expect(onClose).toHaveBeenCalled();
    });

    it('turns the server variant refusal into the Nothing to make panel with its sentence (AC-3)', async () => {
        const user = userEvent.setup();

        renderPiece();

        const dialog = pieceDialog();
        await dialog.findByRole('combobox', { name: 'Colour and size' });
        await user.click(
            dialog.getByRole('button', { name: 'Start one product' }),
        );

        const sentence = "Denim Jacket was deleted, so it can't be started.";
        act(() => postOptions().onError({ variant: sentence }));

        expect(
            dialog.getByRole('heading', { name: 'Nothing to make' }),
        ).toBeVisible();
        expect(dialog.getByText(sentence)).toBeVisible();
        expect(
            dialog.queryByRole('combobox', { name: 'Colour and size' }),
        ).not.toBeInTheDocument();
    });

    it('starts the chosen pair, flashes P-0007 and ends with the way to Progress (AC-3)', async () => {
        const user = userEvent.setup();
        const onClose = vi.fn();

        renderPiece(onClose);

        const dialog = pieceDialog();
        await dialog.findByRole('combobox', { name: 'Colour and size' });
        await user.click(
            dialog.getByRole('button', { name: 'Start one product' }),
        );

        expect(inertiaMock.router.post).toHaveBeenCalledWith(
            '/orders/7/lines/70/production/pieces',
            { colour_id: indigo.id, size_id: sizeIds.M },
            expect.anything(),
        );

        act(() => postOptions().onFlash({ piece_started: pieceStarted }));

        expect(dialog.getByText('P-0007 started')).toBeVisible();
        expect(
            dialog.getByText(
                '1 unit of Denim Jacket · Indigo M. Materials taken out of stock.',
            ),
        ).toBeVisible();
        expect(
            dialog.getByText(
                'The order is served from the shelf: put it in stock, then mark the unit delivered.',
            ),
        ).toBeVisible();
        expect(
            dialog.getByRole('link', { name: 'See it on Progress' }),
        ).toHaveAttribute('href', '/progress?product=1');
        expect(dialog.queryByText(/ticket|QR code/i)).not.toBeInTheDocument();

        await user.click(dialog.getByRole('button', { name: 'Done' }));
        expect(onClose).toHaveBeenCalled();
    });

    it('handles a gone line and a server or network failure, keeping the chosen pair (AC-3)', async () => {
        const user = userEvent.setup();

        renderPiece();

        const dialog = pieceDialog();
        const trigger = await dialog.findByRole('combobox', {
            name: 'Colour and size',
        });

        await user.click(
            dialog.getByRole('button', { name: 'Start one product' }),
        );
        act(() => {
            postOptions().onHttpException({
                status: 404,
                data: '',
                headers: {},
            });
            postOptions().onFinish();
        });

        expect(dialog.getByRole('alert')).toHaveTextContent(
            'This product is no longer on the order. Close and check the order.',
        );
        expect(trigger).toHaveTextContent('Indigo M · 15 short');
        expect(
            dialog.getByRole('button', { name: 'Start one product' }),
        ).toBeEnabled();

        await user.click(
            dialog.getByRole('button', { name: 'Start one product' }),
        );
        act(() => {
            postOptions(1).onHttpException({
                status: 500,
                data: '',
                headers: {},
            });
            postOptions(1).onFinish();
        });

        expect(dialog.getByRole('alert')).toHaveTextContent(
            "Couldn't start it. Try again.",
        );
        expect(trigger).toHaveTextContent('Indigo M · 15 short');

        await user.click(
            dialog.getByRole('button', { name: 'Start one product' }),
        );
        act(() => {
            postOptions(2).onNetworkError();
            postOptions(2).onFinish();
        });

        expect(dialog.getByRole('alert')).toHaveTextContent(
            "Couldn't start it. Try again.",
        );
        expect(trigger).toHaveTextContent('Indigo M · 15 short');
    });

    it('shows the load failure and Try again re-asks the same pair (AC-3)', async () => {
        resetInertiaMock();
        const user = userEvent.setup();

        renderPiece();

        const dialog = pieceDialog();
        await waitFor(() => expect(requestFor()).toBeDefined());
        act(() => requestFor()?.reject());

        expect(
            await dialog.findByText("Couldn't load the product. Try again."),
        ).toBeVisible();
        expect(
            inertiaMock.http.requests.filter(
                (request) => request.path === piecePath,
            ),
        ).toHaveLength(1);

        await user.click(dialog.getByRole('button', { name: 'Try again' }));

        await waitFor(() =>
            expect(
                inertiaMock.http.requests.filter(
                    (request) => request.path === piecePath,
                ),
            ).toHaveLength(2),
        );
    });

    it('wraps a 60-character title and renders a 7-digit server label as sent (AC-6)', async () => {
        const longName =
            'Denim Jacket Indigo Special Edition Long Product Name 123456';
        const longLabel = 'Indigo M · 1,234,567 short';
        respondPiece({
            ...pieceData,
            options: [
                { ...optionM, short: 1234567, label: longLabel },
                optionL,
            ],
            selected: { ...optionM, short: 1234567, label: longLabel },
        });

        renderPiece(vi.fn(), longName);

        const dialog = pieceDialog(longName);
        const title = dialog.getByRole('heading', {
            name: `Start one product · ${longName}`,
        });

        expect(title).toHaveClass('[overflow-wrap:anywhere]');
        expect(title).toHaveTextContent(longName);
        expect(
            await dialog.findByRole('combobox', { name: 'Colour and size' }),
        ).toHaveTextContent(longLabel);
    });

    it('gives the phone a 44 px select, a compact table and a stacked footer, in dark-safe tokens (AC-6)', async () => {
        device.mobile = true;
        const user = userEvent.setup();

        renderPiece();

        const dialog = pieceDialog();
        const trigger = await dialog.findByRole('combobox', {
            name: 'Colour and size',
        });

        expect(trigger).toHaveClass('max-sm:h-11');

        const table = await dialog.findByRole('table', {
            name: 'Materials for 1 unit',
        });
        expect(
            within(table).queryByRole('columnheader', { name: 'In stock' }),
        ).not.toBeInTheDocument();

        const cancel = dialog.getByRole('button', { name: 'Cancel' });
        const start = dialog.getByRole('button', {
            name: 'Start one product',
        });
        const footer = cancel.closest('[data-slot="dialog-footer"]');

        expect(footer).toHaveClass('max-sm:flex-col');
        expect(cancel).toHaveClass('max-sm:h-11', 'max-sm:w-full');
        expect(start).toHaveClass('max-sm:h-11', 'max-sm:w-full');
        expect(start.parentElement?.lastElementChild).toBe(start);

        await user.click(start);
        act(() => postOptions().onFlash({ piece_started: pieceStarted }));

        const link = dialog.getByRole('link', {
            name: 'See it on Progress',
        });

        expect(link).toHaveClass(
            'text-primary',
            'max-sm:h-11',
            'max-sm:w-full',
        );
        expect(dialog.getByRole('button', { name: 'Done' })).toHaveClass(
            'max-sm:h-11',
            'max-sm:w-full',
        );
        expect(link.closest('[data-slot="dialog-footer"]')).toHaveClass(
            'max-sm:flex-col',
        );
        expect(
            dialog.getByText(/^The order is served from the shelf/),
        ).toHaveClass('text-muted-foreground');
    });
});
