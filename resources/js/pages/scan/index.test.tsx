import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import Scan from '@/pages/scan/index';
import {
    confirm0147,
    confirm0148,
    confirmTicketAhead,
    confirmUnit0147,
    confirmUnit0150,
    confirmUnitInStock,
} from '@/test/fixtures/tickets';
import {
    inertiaMock,
    resetInertiaMock,
    respondToHttp,
    setPageProps,
} from '@/test/inertia';
import type {
    ScanConfirm,
    ScanIndexProps,
    ScanLookupResult,
} from '@/types/domain';

vi.mock('@inertiajs/react', async (importOriginal) => {
    const { createInertiaModule } = await import('@/test/inertia');

    return createInertiaModule(
        await importOriginal<typeof import('@inertiajs/react')>(),
    );
});

const device = vi.hoisted(() => ({ mobile: false }));
vi.mock('@/hooks/use-mobile', () => ({ useIsMobile: () => device.mobile }));

// The camera has its own test; here a phone shows a stand-in that reads a link when asked.
const camera = vi.hoisted(() => ({
    available: true,
    read: null as ((value: string) => void) | null,
    paused: false,
}));
vi.mock('@/components/scan/camera-reader', () => ({
    canUseCamera: () => camera.available,
    CameraReader: ({
        onRead,
        paused,
    }: {
        onRead: (value: string) => void;
        paused: boolean;
    }) => {
        camera.read = onRead;
        camera.paused = paused;

        return (
            <p>
                Point the camera at the QR code on a work ticket or a unit
                label.
            </p>
        );
    },
}));

const props: ScanIndexProps = {
    scans_today: { count: 0, lines: [] },
    confirm: null,
    refusal: null,
};

const FIELD = 'Scan or type a batch or unit number';

function renderPage(overrides: Partial<ScanIndexProps> = {}) {
    const page = { ...props, ...overrides };
    setPageProps({ ...page }, { url: '/scan' });

    return { user: userEvent.setup(), ...render(<Scan {...page} />) };
}

function answer(result: ScanLookupResult) {
    respondToHttp(() => result);
}

type PostOptions = {
    onSuccess: () => void;
    onError: (errors: Record<string, string>) => void;
    onNetworkError: () => boolean;
    onFinish: () => void;
};

function lastPost(): [string, unknown, PostOptions] {
    return inertiaMock.router.post.mock.lastCall as [
        string,
        unknown,
        PostOptions,
    ];
}

describe('scan/index (INV-15, INV-17, AC-4 to AC-7, AC-9)', () => {
    beforeEach(() => {
        resetInertiaMock();
        device.mobile = false;
        camera.available = true;
        camera.read = null;
    });

    it('on a laptop: the field with the focus and its hint, Find, no camera, and no scan yet today', () => {
        renderPage();

        const field = screen.getByLabelText(FIELD);
        expect(field).toHaveFocus();
        expect(field).toHaveAccessibleDescription(
            'A scanner works like typing. Each ticket or unit label opens its move to confirm.',
        );
        expect(
            screen.getByRole('button', { name: 'Find' }),
        ).toBeInTheDocument();
        expect(screen.queryByText(/Point the camera/)).toBeNull();
        expect(
            screen.getByRole('heading', { name: 'Your scans today · 0' }),
        ).toBeInTheDocument();
        expect(screen.getByText('No scan yet today.')).toBeInTheDocument();
    });

    it('on a phone: the camera, then "Or type the batch or unit number"; with no camera, the field only', () => {
        device.mobile = true;
        const { unmount } = renderPage();

        expect(
            screen.getByText(
                'Point the camera at the QR code on a work ticket or a unit label.',
            ),
        ).toBeInTheDocument();
        expect(
            screen.getByLabelText('Or type the batch or unit number'),
        ).toBeInTheDocument();
        unmount();

        camera.available = false;
        renderPage();
        expect(screen.queryByText(/Point the camera/)).toBeNull();
        expect(screen.getByLabelText(FIELD)).toBeInTheDocument();
    });

    it('finds what a scanner types (ending with Enter) and opens one confirm (AC-4)', async () => {
        answer({ confirm: confirm0147, refusal: null });
        const { user } = renderPage();

        await user.type(screen.getByLabelText(FIELD), 'b147{Enter}');

        expect(inertiaMock.http.requests[0].params).toEqual({ q: 'b147' });
        const window = await screen.findByRole('dialog', {
            name: 'Move to Finishing?',
        });
        const dialog = within(window);
        expect(window).toHaveAccessibleDescription(
            'B-0147 · 4 units · Denim Jacket · Indigo · S · started 23 Oct 2026',
        );
        const path = dialog.getByText(/Sewing \(now\)/);
        expect(path.textContent?.replace(/\s+/g, ' ')).toBe(
            'In cutting · Sewing (now) · Finishing · Put in stock',
        );
        expect(within(path).getByLabelText('done')).toBeInTheDocument();
        expect(within(path).getByText('Finishing').tagName).toBe('STRONG');
        expect(
            dialog.getByRole('button', { name: 'Move 4 units to Finishing' }),
        ).toBeInTheDocument();
        expect(
            dialog.getByRole('button', { name: 'Not now' }),
        ).toBeInTheDocument();
    });

    it.each<{
        name: string;
        confirm: ScanConfirm;
        title: string;
        facts: string;
        extra: string;
        button: string;
        url: string;
        body: unknown;
    }>([
        {
            name: 'a unit in Sewing',
            confirm: confirmUnit0147,
            title: 'Move to Finishing?',
            facts: 'B-0147-03 · 1 unit · Denim Jacket · Indigo · S · from batch B-0147',
            extra: 'B-0147 keeps 9 units. This unit goes to Finishing as a batch of its own.',
            button: 'Move 1 unit to Finishing',
            url: '/scan/units/2203',
            body: { from: 11, to: 12, fast: false },
        },
        {
            name: 'a unit In cutting',
            confirm: confirmUnit0150,
            title: 'Move to Sewing?',
            facts: 'B-0150-02 · 1 unit · Denim Jacket · Indigo · S · from batch B-0150',
            extra: 'B-0150 keeps 3 units. This unit goes to Sewing as a batch of its own.',
            button: 'Move 1 unit to Sewing',
            url: '/scan/units/2252',
            body: { from: 'cutting', to: 11, fast: false },
        },
        {
            name: 'a unit at the last phase',
            confirm: confirmUnitInStock,
            title: 'Put 1 unit in stock?',
            facts: 'B-0147-03 · 1 unit · Denim Jacket · Indigo · S · from batch B-0155',
            extra: 'Adds to your finished stock: Indigo S goes from 0 to 1.',
            button: 'Put 1 unit in stock',
            url: '/scan/units/2203',
            body: { from: 12, to: 'stock', fast: false },
        },
        {
            name: 'a ticket with units of its start ahead',
            confirm: confirmTicketAhead,
            title: 'Move to Finishing?',
            facts: 'B-0147 · 7 units · Denim Jacket · Indigo · S · started 23 Oct 2026',
            extra: '3 units of this start are already ahead (B-0155). These 7 units join them in Finishing.',
            button: 'Move 7 units to Finishing',
            url: '/scan/batches/147',
            body: { from: 11, to: 12, units: 7 },
        },
    ])(
        'confirms $name and posts what it showed (AC-4, AC-6, AC-7)',
        async ({ confirm, title, facts, extra, button, url, body }) => {
            const { user } = renderPage({ confirm });

            const window = screen.getByRole('dialog', { name: title });
            expect(window).toHaveAccessibleDescription(facts);
            expect(within(window).getByText(extra)).toBeInTheDocument();

            await user.click(
                within(window).getByRole('button', { name: button }),
            );

            const [postedUrl, postedBody, options] = lastPost();
            expect(postedUrl).toBe(url);
            expect(postedBody).toEqual(body);

            act(() => {
                options.onSuccess();
                options.onFinish();
            });

            await waitFor(() =>
                expect(screen.queryByRole('dialog')).toBeNull(),
            );
            const field = screen.getByLabelText(FIELD);
            expect(field).toHaveValue('');
            await waitFor(() => expect(field).toHaveFocus());
        },
    );

    it('offers Put in stock for a ticket at the last phase, with where the shelf goes (AC-4)', () => {
        renderPage({ confirm: confirm0148 });

        const dialog = within(
            screen.getByRole('dialog', { name: 'Put 4 units in stock?' }),
        );
        expect(
            dialog.getByText(
                'Adds to your finished stock: Indigo M goes from 0 to 4.',
            ),
        ).toBeInTheDocument();
        expect(
            dialog.getByRole('button', { name: 'Put 4 units in stock' }),
        ).toBeInTheDocument();
    });

    it('moves nothing on Not now', async () => {
        const { user } = renderPage({ confirm: confirm0147 });

        await user.click(screen.getByRole('button', { name: 'Not now' }));

        expect(screen.queryByRole('dialog')).toBeNull();
        expect(inertiaMock.router.post).not.toHaveBeenCalled();
    });

    it('warns when the unit moved less than 2 minutes ago, and the button still works (AC-6)', () => {
        renderPage({
            confirm: {
                ...confirmUnit0147,
                warning:
                    'B-0147-03 moved to Finishing 12 seconds ago (Admin). Scanning again moves it on to Put in stock.',
            },
        });

        const dialog = within(screen.getByRole('dialog'));
        expect(dialog.getByRole('status')).toHaveTextContent(
            'B-0147-03 moved to Finishing 12 seconds ago (Admin). Scanning again moves it on to Put in stock.',
        );
        expect(
            dialog.getByRole('button', { name: 'Move 1 unit to Finishing' }),
        ).toBeEnabled();
    });

    it.each([
        'B-0147-03 was put in stock on 6 Nov 2026. Nothing left to do.',
        'B-0150-02 was undone on 6 Nov 2026: its materials went back to stock. Nothing to move.',
        "This code isn't a ticket or a unit label of your workshop. Check the paper, or type its number.",
        'B-0147 has no unit 12. Check the number on the label.',
        'No batch B-0999 in your workshop. Check the number on the ticket.',
        'A batch number looks like B-0142 and a unit number like B-0142-03. Check what you typed.',
    ])('says "%s" in red with Scan another (AC-9)', async (refusal) => {
        answer({ confirm: null, refusal });
        const { user } = renderPage();

        await user.type(screen.getByLabelText(FIELD), 'x{Enter}');

        const alert = await screen.findByRole('alert');
        expect(alert).toHaveTextContent(refusal);
        expect(alert).toHaveAttribute('data-tone', 'danger');
        expect(screen.getByLabelText(FIELD)).toHaveValue('');
        await user.click(
            within(alert).getByRole('button', { name: 'Scan another' }),
        );
        expect(screen.queryByRole('alert')).toBeNull();
        expect(screen.getByLabelText(FIELD)).toHaveFocus();
    });

    it('shows that the unit moved meanwhile, and only Scan another (AC-9)', async () => {
        const { user } = renderPage({ confirm: confirmUnit0147 });

        await user.click(
            screen.getByRole('button', { name: 'Move 1 unit to Finishing' }),
        );
        act(() => {
            lastPost()[2].onError({
                moved: 'B-0147-03 has moved since you scanned it: it is now in Finishing. Scan it again to move it on.',
            });
            lastPost()[2].onFinish();
        });

        const dialog = within(screen.getByRole('dialog'));
        expect(dialog.getByRole('alert')).toHaveTextContent(
            'B-0147-03 has moved since you scanned it: it is now in Finishing. Scan it again to move it on.',
        );
        expect(
            dialog.queryByRole('button', { name: 'Move 1 unit to Finishing' }),
        ).toBeNull();
        expect(
            dialog.getByRole('button', { name: 'Scan another' }),
        ).toBeInTheDocument();
    });

    it("relabels the unit's button when the phases changed, moving nothing (AC-9)", async () => {
        const { user } = renderPage({ confirm: confirmUnitInStock });
        answer({
            confirm: {
                ...confirmUnitInStock,
                to: 13,
                to_name: 'Quality check',
                shelf: null,
            },
            refusal: null,
        });

        await user.click(
            screen.getByRole('button', { name: 'Put 1 unit in stock' }),
        );
        act(() => {
            lastPost()[2].onError({
                phases: 'The phases have changed since you scanned. B-0147-03 now goes to Quality check.',
            });
            lastPost()[2].onFinish();
        });

        const dialog = within(
            await screen.findByRole('dialog', {
                name: 'Move to Quality check?',
            }),
        );
        expect(dialog.getByRole('alert')).toHaveTextContent(
            'The phases have changed since you scanned. B-0147-03 now goes to Quality check.',
        );
        expect(
            dialog.getByRole('button', {
                name: 'Move 1 unit to Quality check',
            }),
        ).toBeInTheDocument();
        expect(inertiaMock.http.requests.at(-1)?.params).toEqual({
            q: 'B-0147-03',
        });
    });

    it('says when it could not move or could not load, and Try again looks the code up again (AC-9)', async () => {
        const { user, unmount } = renderPage({ confirm: confirmUnit0147 });

        await user.click(
            screen.getByRole('button', { name: 'Move 1 unit to Finishing' }),
        );
        act(() => {
            lastPost()[2].onNetworkError();
            lastPost()[2].onFinish();
        });
        const dialog = within(screen.getByRole('dialog'));
        expect(dialog.getByRole('alert')).toHaveTextContent(
            "Couldn't move B-0147-03. Check the connection and try again.",
        );
        expect(
            dialog.queryByRole('button', { name: 'Move 1 unit to Finishing' }),
        ).toBeNull();

        answer({ confirm: confirmUnit0147, refusal: null });
        await user.click(dialog.getByRole('button', { name: 'Try again' }));
        expect(inertiaMock.http.requests.at(-1)?.params).toEqual({
            q: 'B-0147-03',
        });
        expect(inertiaMock.router.post).toHaveBeenCalledTimes(1);
        expect(
            await screen.findByRole('button', {
                name: 'Move 1 unit to Finishing',
            }),
        ).toBeEnabled();
        unmount();

        respondToHttp(() => {
            throw new Error('offline');
        });
        renderPage();
        await user.type(screen.getByLabelText(FIELD), 'B-0147-04{Enter}');
        const alert = await screen.findByRole('alert');
        expect(alert).toHaveTextContent(
            "Couldn't load unit B-0147-04. Try again.",
        );

        answer({ confirm: confirm0147, refusal: null });
        await user.click(
            within(alert).getByRole('button', { name: 'Try again' }),
        );
        expect(
            await screen.findByRole('dialog', { name: 'Move to Finishing?' }),
        ).toBeInTheDocument();
    });

    // INV-17 UX review: one result slot under the camera for every outcome, in both switch modes.
    it('shows a refusal and then a load failure in the one slot under the camera, before the field, one at a time', async () => {
        device.mobile = true;
        answer({
            confirm: null,
            refusal:
                'B-0147-03 was put in stock on 6 Nov 2026. Nothing left to do.',
        });
        const { user } = renderPage();
        const cameraLine = screen.getByText(/Point the camera/);
        const field = screen.getByLabelText('Or type the batch or unit number');

        act(() => camera.read?.('B-0147-03'));
        const refusal = await screen.findByRole('alert');
        expect(refusal).toHaveTextContent('Nothing left to do.');
        expect(
            cameraLine.compareDocumentPosition(refusal) &
                Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();
        expect(
            refusal.compareDocumentPosition(field) &
                Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();

        // The next outcome replaces it in the same place.
        respondToHttp(() => {
            throw new Error('offline');
        });
        await user.type(field, 'B-0147-04{Enter}');
        await waitFor(() =>
            expect(screen.getByRole('alert')).toHaveTextContent(
                "Couldn't load unit B-0147-04. Try again.",
            ),
        );
        expect(screen.getAllByRole('alert')).toHaveLength(1);
        expect(
            cameraLine.compareDocumentPosition(screen.getByRole('alert')) &
                Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();
    });

    it('finds the code the camera read, and stops the camera while the confirm is open', async () => {
        device.mobile = true;
        answer({ confirm: confirm0147, refusal: null });
        renderPage();

        expect(camera.paused).toBe(false);
        act(() => camera.read?.('https://invory.test/scan/t/abc'));

        expect(
            await screen.findByRole('dialog', { name: 'Move to Finishing?' }),
        ).toBeInTheDocument();
        expect(inertiaMock.http.requests[0].params).toEqual({
            q: 'https://invory.test/scan/t/abc',
        });
        expect(camera.paused).toBe(true);
    });

    it('shows the confirm as a sheet from the bottom on a phone, its buttons one under another', () => {
        device.mobile = true;
        renderPage({ confirm: confirmUnit0147 });

        const sheet = screen.getByRole('dialog', {
            name: 'Move to Finishing?',
        });
        expect(
            within(sheet).getByRole('button', {
                name: 'Move 1 unit to Finishing',
            }),
        ).toHaveClass('h-14', 'w-full');
        expect(
            within(sheet).getByRole('button', { name: 'Not now' }),
        ).toHaveClass('w-full');
    });

    it('follows the deferred "Your scans today": placeholders, then the list, or the failure with Try again', async () => {
        const { user, unmount, rerender } = renderPage({
            scans_today: undefined,
        });

        expect(
            screen.getByRole('heading', { name: 'Your scans today' }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('status', { name: 'Loading your scans' }),
        ).toBeInTheDocument();

        const loaded = {
            count: 1,
            lines: [
                {
                    number: 'B-0147-04',
                    product: 'Denim Jacket',
                    to: 'Finishing',
                    units: 1,
                    at: '2026-11-06T09:05:00+00:00',
                },
            ],
        };
        setPageProps({ ...props, scans_today: loaded });
        rerender(<Scan {...props} scans_today={loaded} />);
        expect(
            screen.getByRole('heading', { name: 'Your scans today · 1' }),
        ).toBeInTheDocument();
        expect(screen.getByText('B-0147-04')).toBeInTheDocument();
        unmount();

        setPageProps(
            { ...props, scans_today: undefined },
            { url: '/scan', rescuedProps: ['scans_today'] },
        );
        render(<Scan {...props} scans_today={undefined} />);
        expect(screen.getByRole('alert')).toHaveTextContent(
            "Couldn't load your scans. Try again.",
        );
        await user.click(screen.getByRole('button', { name: 'Try again' }));
        expect(inertiaMock.router.reload).toHaveBeenCalledWith({
            only: ['scans_today'],
        });
    });
});
