import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import Scan from '@/pages/scan/index';
import {
    confirm0147,
    confirmUnit0147,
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
    ScanResult,
} from '@/types/domain';

vi.mock('@inertiajs/react', async (importOriginal) => {
    const { createInertiaModule } = await import('@/test/inertia');

    return createInertiaModule(
        await importOriginal<typeof import('@inertiajs/react')>(),
    );
});
vi.mock('@/hooks/use-mobile', () => ({ useIsMobile: () => false }));

const props: ScanIndexProps = {
    scans_today: { count: 0, lines: [] },
    confirm: null,
    refusal: null,
};

const FIELD = 'Scan or type a batch or unit number';
const SWITCH = 'Move units as soon as I scan';
const HINT_OFF =
    'A scanner works like typing. Each ticket or unit label opens its move to confirm.';
const HINT_ON =
    'A scanner works like typing. Unit labels move at once; a ticket opens its move to confirm.';
const WARNING =
    'B-0147-03 moved to Finishing 12 seconds ago (Admin). Scanning again moves it on to Put in stock.';

type PostOptions = {
    onFlash: (flash: { scan_result?: ScanResult }) => void;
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

function renderPage(stored?: 'on' | 'off') {
    if (stored) {
        window.localStorage.setItem('invory.scan.fast', stored);
    }

    setPageProps({ ...props }, { url: '/scan' });

    return { user: userEvent.setup(), ...render(<Scan {...props} />) };
}

/** The lookup answers each scan with the next result, the last one for any after. */
function lookupAnswers(...results: ScanLookupResult[]) {
    let next = 0;

    respondToHttp(() => results[Math.min(next++, results.length - 1)]);
}

function found(confirm: ScanConfirm): ScanLookupResult {
    return { confirm, refusal: null };
}

const moved: ScanResult = {
    kind: 'moved',
    code: 'B-0147-03',
    title: 'B-0147-03 moved to Finishing',
    line: '1 unit · Denim Jacket · Indigo · S · joined batch B-0155 (now 4 units)',
    phase: 12,
    restock_id: null,
    at: '2026-11-15T09:05:00+00:00',
};

describe('fast scanning (INV-17-k, AC-8, AC-9)', () => {
    beforeEach(() => {
        resetInertiaMock();
        window.localStorage.clear();
    });

    it('is Off at first, remembered on this device, works with Space and Enter and says what changed', async () => {
        const { user, unmount } = renderPage();

        const toggle = screen.getByRole('switch', { name: SWITCH });
        expect(toggle).toHaveAttribute('aria-checked', 'false');
        expect(toggle).toHaveAccessibleDescription(
            'Off: every scan asks you to confirm first. Remembered on this device.',
        );
        expect(screen.getByLabelText(FIELD)).toHaveAccessibleDescription(
            HINT_OFF,
        );
        expect(
            screen.queryByText('Ready. Scan the next unit label.'),
        ).toBeNull();

        toggle.focus();
        await user.keyboard(' ');
        expect(toggle).toHaveAttribute('aria-checked', 'true');
        expect(
            screen.getByText('Scans now move units at once.'),
        ).toHaveAttribute('role', 'status');
        expect(toggle).toHaveAccessibleDescription(
            'On: a unit label moves its unit at once, with no confirm. A batch ticket still asks first. Remembered on this device.',
        );
        expect(screen.getByLabelText(FIELD)).toHaveAccessibleDescription(
            HINT_ON,
        );
        expect(
            screen.getByText('Ready. Scan the next unit label.'),
        ).toBeInTheDocument();
        expect(inertiaMock.router.post).not.toHaveBeenCalled();
        unmount();

        // Another visit on this device: still On. Enter turns it Off, and the whole row is its target.
        const next = renderPage();
        const again = screen.getByRole('switch', { name: SWITCH });
        expect(again).toHaveAttribute('aria-checked', 'true');
        again.focus();
        await next.user.keyboard('{Enter}');
        expect(again).toHaveAttribute('aria-checked', 'false');
        expect(screen.getByText('Scans now ask first.')).toBeInTheDocument();
        await next.user.click(screen.getByText(SWITCH));
        expect(again).toHaveAttribute('aria-checked', 'true');
        expect(window.localStorage.getItem('invory.scan.fast')).toBe('on');
    });

    describe('with the switch On', () => {
        async function scan(code: string, ...answers: ScanLookupResult[]) {
            lookupAnswers(...answers);
            const view = renderPage('on');

            await view.user.type(
                screen.getByLabelText(FIELD),
                `${code}{Enter}`,
            );

            return view;
        }

        it('moves a unit with no confirm and shows the moved card, then the field is ready again', async () => {
            await scan('B-0147-03', found(confirmUnit0147));

            await waitFor(() =>
                expect(inertiaMock.router.post).toHaveBeenCalledTimes(1),
            );
            const [url, body, options] = lastPost();
            expect(url).toBe('/scan/units/2203');
            expect(body).toEqual({ from: 11, to: 12, fast: true });
            expect(screen.queryByRole('dialog')).toBeNull();
            expect(screen.getByText('Moving B-0147-03 …')).toBeInTheDocument();

            act(() => {
                options.onFlash({ scan_result: moved });
                options.onFinish();
            });

            expect(screen.getByText(moved.title)).toBeInTheDocument();
            expect(screen.getByText(moved.line)).toBeInTheDocument();
            expect(screen.getByText(/\d\d:\d\d/)).toBeInTheDocument();
            expect(
                screen.getByRole('link', {
                    name: 'Wrong unit? Move it back on Progress › Finishing.',
                }),
            ).toHaveAttribute('href', expect.stringContaining('phase=12'));
            expect(screen.queryByText('Moving B-0147-03 …')).toBeNull();
            const field = screen.getByLabelText(FIELD);
            expect(field).toHaveValue('');
            await waitFor(() => expect(field).toHaveFocus());
        });

        it('puts a unit at the last phase in stock at once, with a link to the restock', async () => {
            await scan('B-0147-03', found(confirmUnitInStock));

            await waitFor(() =>
                expect(inertiaMock.router.post).toHaveBeenCalledTimes(1),
            );
            expect(lastPost()[1]).toEqual({
                from: 12,
                to: 'stock',
                fast: true,
            });

            act(() => {
                lastPost()[2].onFlash({
                    scan_result: {
                        ...moved,
                        kind: 'stocked',
                        title: 'B-0147-03 put in stock',
                        line: '1 unit · Denim Jacket · Indigo · S · Indigo S goes from 0 to 1',
                        phase: null,
                        restock_id: 301,
                    },
                });
                lastPost()[2].onFinish();
            });

            expect(
                screen.getByText('B-0147-03 put in stock'),
            ).toBeInTheDocument();
            expect(
                screen.getByRole('link', { name: 'See the restock' }),
            ).toHaveAttribute('href', expect.stringContaining('restock=301'));
        });

        it('asks first when the unit was just moved, saying why', async () => {
            await scan(
                'B-0147-03',
                found({ ...confirmUnit0147, warning: WARNING }),
            );

            const dialog = within(
                await screen.findByRole('dialog', {
                    name: 'Move to Finishing?',
                }),
            );
            expect(dialog.getByText(WARNING)).toBeInTheDocument();
            expect(
                dialog.getByText(
                    /"Move units as soon as I scan" is on, but this unit was just moved, so Invory asks first\./,
                ),
            ).toBeInTheDocument();
            expect(inertiaMock.router.post).not.toHaveBeenCalled();
        });

        it('asks first when the server says the unit moved less than 2 minutes ago', async () => {
            await scan(
                'B-0147-03',
                found(confirmUnit0147),
                found({ ...confirmUnit0147, warning: WARNING }),
            );

            await waitFor(() =>
                expect(inertiaMock.router.post).toHaveBeenCalledTimes(1),
            );
            act(() => {
                lastPost()[2].onError({ recent: WARNING });
                lastPost()[2].onFinish();
            });

            const dialog = await screen.findByRole('dialog', {
                name: 'Move to Finishing?',
            });
            expect(within(dialog).getByText(WARNING)).toBeInTheDocument();
            expect(inertiaMock.http.requests.at(-1)?.params).toEqual({
                q: 'B-0147-03',
            });
            expect(inertiaMock.router.post).toHaveBeenCalledTimes(1);
            expect(screen.queryByText('Not moved')).toBeNull();
        });

        it('still opens the confirm for a batch ticket', async () => {
            await scan('B-0147', found(confirm0147));

            expect(
                await screen.findByRole('dialog', {
                    name: 'Move to Finishing?',
                }),
            ).toBeInTheDocument();
            expect(inertiaMock.router.post).not.toHaveBeenCalled();
        });

        it('says "Not moved" and why when nothing can move, in red', async () => {
            const refusal =
                'B-0147-03 was put in stock on 6 Nov 2026. Nothing left to do.';
            const { user } = await scan(
                'B-0147-03',
                { confirm: null, refusal },
                found(confirmUnit0147),
            );

            const alert = await screen.findByRole('alert');
            expect(alert).toHaveTextContent('Not moved');
            expect(alert).toHaveTextContent(refusal);
            expect(alert).toHaveAttribute('data-tone', 'danger');
            expect(screen.queryByRole('dialog')).toBeNull();

            // The server can refuse the post too ("moved meanwhile").
            await user.type(screen.getByLabelText(FIELD), 'B-0147-03{Enter}');
            await waitFor(() =>
                expect(inertiaMock.router.post).toHaveBeenCalledTimes(1),
            );
            act(() => {
                lastPost()[2].onError({
                    moved: 'B-0147-03 has moved since you scanned it: it is now in Finishing. Scan it again to move it on.',
                });
                lastPost()[2].onFinish();
            });
            expect(screen.getByRole('alert')).toHaveTextContent(
                'B-0147-03 has moved since you scanned it: it is now in Finishing.',
            );
        });

        it('keeps one card: a moved card is gone the moment the next lookup fails', async () => {
            let asked = 0;
            respondToHttp(() => {
                if (asked++ > 0) {
                    throw new Error('offline');
                }

                return found(confirmUnit0147);
            });
            const view = renderPage('on');
            await view.user.type(
                screen.getByLabelText(FIELD),
                'B-0147-03{Enter}',
            );
            await waitFor(() =>
                expect(inertiaMock.router.post).toHaveBeenCalledTimes(1),
            );
            act(() => {
                lastPost()[2].onFlash({ scan_result: moved });
                lastPost()[2].onFinish();
            });
            expect(screen.getByText(moved.title)).toBeInTheDocument();

            await view.user.type(
                screen.getByLabelText(FIELD),
                'B-0147-04{Enter}',
            );

            const alert = await screen.findByRole('alert');
            expect(alert).toHaveTextContent(
                "Couldn't load unit B-0147-04. Try again.",
            );
            expect(screen.queryByText(moved.title)).toBeNull();
            expect(
                screen.queryByText('Ready. Scan the next unit label.'),
            ).toBeNull();
        });

        it("says it couldn't move, and Try again looks the code up again instead of posting again", async () => {
            const { user } = await scan(
                'B-0147-03',
                found(confirmUnit0147),
                found({ ...confirmUnit0147, warning: WARNING }),
            );

            await waitFor(() =>
                expect(inertiaMock.router.post).toHaveBeenCalledTimes(1),
            );
            act(() => {
                lastPost()[2].onNetworkError();
                lastPost()[2].onFinish();
            });

            const alert = screen.getByRole('alert');
            expect(alert).toHaveTextContent(
                "Couldn't move B-0147-03. Check the connection and try again.",
            );
            await user.click(
                within(alert).getByRole('button', { name: 'Try again' }),
            );

            // The move that went through is not repeated: the lookup now carries the warning, so it asks first.
            expect(
                await screen.findByRole('dialog', {
                    name: 'Move to Finishing?',
                }),
            ).toBeInTheDocument();
            expect(inertiaMock.http.requests.at(-1)?.params).toEqual({
                q: 'B-0147-03',
            });
            expect(inertiaMock.router.post).toHaveBeenCalledTimes(1);
        });
    });
});
