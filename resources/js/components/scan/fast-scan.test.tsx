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
import Scan from '@/pages/scan/index';
import {
    clearFastScan,
    savedFastScan,
    setFastScan,
} from '@/test/fixtures/scan';
import {
    confirm0148,
    confirmTicketAhead,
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
    scanned: null,
};

const FIELD = 'Scan or type a batch or unit number';
const SWITCH = 'Move units as soon as I scan';
const HINT_OFF =
    'A scanner works like typing. Each ticket or unit label opens its move to confirm.';
const HINT_ON =
    'A scanner works like typing. Each ticket or unit label moves at once.';
const HELP_OFF =
    'Off: every scan asks you to confirm first. Remembered on this device.';
const HELP_ON =
    'On: a ticket or a unit label moves at once, with no confirm. Remembered on this device.';
const IDLE = 'Ready. Scan the next ticket or unit label.';
const WARNING =
    'B-0147-03 moved to Finishing 12 seconds ago (Admin). Scanning again moves it on to Put in stock.';
const TICKET_WARNING =
    'B-0147 moved to Finishing 12 seconds ago (Admin). Scanning again moves it on to Put in stock.';
const JUST_MOVED =
    /"Move units as soon as I scan" is on, but this was just moved, so Invory asks first\./;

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

function renderPage(saved: 'on' | 'off' | 'blocked' | null = null) {
    setFastScan(saved);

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
    subject: 'unit',
    kind: 'moved',
    code: 'B-0147-03',
    title: 'B-0147-03 moved to Finishing',
    line: '1 unit · Denim Jacket · Indigo · S · joined batch B-0155 (now 4 units)',
    phase: 12,
    restock_id: null,
    at: '2026-11-15T09:05:00+00:00',
};

const ticketMoved: ScanResult = {
    ...moved,
    subject: 'batch',
    code: 'B-0147',
    title: 'B-0147 moved to Finishing',
    line: '7 units · Denim Jacket · Indigo · S · joined batch B-0155 (now 10 units)',
};

describe('fast scanning (INV-17-k, AC-8, AC-9)', () => {
    beforeEach(() => {
        resetInertiaMock();
        clearFastScan();
    });

    it.each<{
        name: string;
        saved: 'off' | 'blocked' | null;
        on: boolean;
        keeps: boolean;
    }>([
        { name: 'nothing saved', saved: null, on: true, keeps: true },
        { name: 'Off saved', saved: 'off', on: false, keeps: true },
        { name: 'storage blocked', saved: 'blocked', on: true, keeps: false },
    ])(
        'opens with $name: the right sentences, a toggle with Space that says what changed and, where storage works, is kept (AC-1, AC-6)',
        async ({ saved, on, keeps }) => {
            const { user, unmount } = renderPage(saved);

            const toggle = screen.getByRole('switch', { name: SWITCH });
            expect(toggle).toHaveAttribute('aria-checked', String(on));
            expect(toggle).toHaveAccessibleDescription(on ? HELP_ON : HELP_OFF);
            expect(screen.getByLabelText(FIELD)).toHaveAccessibleDescription(
                on ? HINT_ON : HINT_OFF,
            );
            expect(screen.queryByText(IDLE) !== null).toBe(on);

            toggle.focus();
            await user.keyboard(' ');
            expect(toggle).toHaveAttribute('aria-checked', String(!on));
            expect(
                screen.getByText(
                    on
                        ? 'Scans now ask first.'
                        : 'Scans now move units at once.',
                ),
            ).toHaveAttribute('role', 'status');
            expect(toggle).toHaveAccessibleDescription(on ? HELP_OFF : HELP_ON);
            expect(inertiaMock.router.post).not.toHaveBeenCalled();
            unmount();

            // Another visit on this device: the change is still there, unless the storage can't keep anything.
            renderPage();
            expect(
                screen.getByRole('switch', { name: SWITCH }),
            ).toHaveAttribute('aria-checked', String(keeps ? !on : true));

            if (keeps) {
                expect(savedFastScan()).toBe(on ? 'off' : 'on');
            }
        },
    );

    it('keeps the confirm of the switch Off as it was: its first focus is the move button (AC-4)', async () => {
        lookupAnswers(
            found({ ...confirmTicketAhead, warning: TICKET_WARNING }),
        );
        const { user } = renderPage('off');

        await user.type(screen.getByLabelText(FIELD), 'B-0147{Enter}');

        const dialog = within(await screen.findByRole('dialog'));
        await waitFor(() =>
            expect(
                dialog.getByRole('button', {
                    name: 'Move 7 units to Finishing',
                }),
            ).toHaveFocus(),
        );
        expect(dialog.queryByText(JUST_MOVED)).toBeNull();
    });

    describe('with the switch On', () => {
        async function scan(code: string, ...answers: ScanLookupResult[]) {
            lookupAnswers(...answers);
            const view = renderPage();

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
            expect(dialog.getByText(JUST_MOVED)).toBeInTheDocument();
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

        it('moves a whole ticket with no confirm and shows the batch card with "Wrong batch?" (AC-3, AC-7)', async () => {
            await scan('B-0147', found(confirmTicketAhead));

            await waitFor(() =>
                expect(inertiaMock.router.post).toHaveBeenCalledTimes(1),
            );
            const [url, body, options] = lastPost();
            expect(url).toBe('/scan/batches/147');
            expect(body).toEqual({ from: 11, to: 12, units: 7, fast: true });
            expect(screen.queryByRole('dialog')).toBeNull();
            expect(screen.getByText('Moving B-0147 …')).toBeInTheDocument();

            act(() => {
                options.onFlash({ scan_result: ticketMoved });
                options.onFinish();
            });

            expect(screen.getByText(ticketMoved.title)).toBeInTheDocument();
            expect(screen.getByText(ticketMoved.line)).toBeInTheDocument();
            expect(screen.getByText(/\d\d:\d\d/)).toBeInTheDocument();
            expect(
                screen.getByRole('link', {
                    name: 'Wrong batch? Move it back on Progress › Finishing.',
                }),
            ).toHaveAttribute('href', expect.stringContaining('phase=12'));
            expect(screen.queryByText('Moving B-0147 …')).toBeNull();
            const field = screen.getByLabelText(FIELD);
            expect(field).toHaveValue('');
            await waitFor(() => expect(field).toHaveFocus());
        });

        it('puts a ticket at the last phase in stock at once, with a link to the restock (AC-3)', async () => {
            await scan(
                'B-0155',
                found({
                    ...confirm0148,
                    batch_id: 155,
                    number: 'B-0155',
                    units: 10,
                    shelf: { now: 0, after: 10 },
                }),
            );

            await waitFor(() =>
                expect(inertiaMock.router.post).toHaveBeenCalledTimes(1),
            );
            expect(lastPost()[0]).toBe('/scan/batches/155');
            expect(lastPost()[1]).toEqual({
                from: 12,
                to: 'stock',
                units: 10,
                fast: true,
            });

            act(() => {
                lastPost()[2].onFlash({
                    scan_result: {
                        ...ticketMoved,
                        kind: 'stocked',
                        code: 'B-0155',
                        title: 'B-0155 put in stock',
                        line: '10 units · Denim Jacket · Indigo · S · Indigo S goes from 0 to 10',
                        phase: null,
                        restock_id: 302,
                    },
                });
                lastPost()[2].onFinish();
            });

            expect(screen.getByText('B-0155 put in stock')).toBeInTheDocument();
            expect(
                screen.getByRole('link', { name: 'See the restock' }),
            ).toHaveAttribute('href', expect.stringContaining('restock=302'));
        });

        it.each<{ name: string; subject: 'unit' | 'batch'; link: string }>([
            {
                name: 'a unit',
                subject: 'unit',
                link: 'Wrong unit? Undo the restock.',
            },
            {
                name: 'a ticket',
                subject: 'batch',
                link: 'Wrong batch? Undo the restock.',
            },
        ])(
            'puts $name in stock with both links to the same restock (AC-2, AC-3)',
            async ({ subject, link }) => {
                await scan(
                    'B-0147-03',
                    found(
                        subject === 'unit' ? confirmUnitInStock : confirm0148,
                    ),
                );
                await waitFor(() =>
                    expect(inertiaMock.router.post).toHaveBeenCalledTimes(1),
                );

                act(() => {
                    lastPost()[2].onFlash({
                        scan_result: {
                            ...moved,
                            subject,
                            kind: 'stocked',
                            title: 'put in stock',
                            phase: null,
                            restock_id: 301,
                        },
                    });
                    lastPost()[2].onFinish();
                });

                const see = screen.getByRole('link', {
                    name: 'See the restock',
                });
                expect(see).toHaveAttribute(
                    'href',
                    expect.stringContaining('restock=301'),
                );
                expect(
                    screen.getByRole('link', { name: link }),
                ).toHaveAttribute('href', see.getAttribute('href'));
            },
        );

        it('asks first when a ticket was just moved, saying why, and Not now moves nothing (AC-4)', async () => {
            const { user } = await scan(
                'B-0147',
                found({ ...confirmTicketAhead, warning: TICKET_WARNING }),
            );

            const dialog = within(
                await screen.findByRole('dialog', {
                    name: 'Move to Finishing?',
                }),
            );
            expect(dialog.getByText(TICKET_WARNING)).toBeInTheDocument();
            expect(dialog.getByText(JUST_MOVED)).toBeInTheDocument();
            expect(
                dialog.getByRole('button', {
                    name: 'Move 7 units to Finishing',
                }),
            ).toBeEnabled();

            await user.click(dialog.getByRole('button', { name: 'Not now' }));

            expect(screen.queryByRole('dialog')).toBeNull();
            expect(inertiaMock.router.post).not.toHaveBeenCalled();
        });

        it('shows the just-moved confirm in this order: the warning, the line about the switch, the batch note (AC-4)', async () => {
            await scan(
                'B-0147',
                found({ ...confirmTicketAhead, warning: TICKET_WARNING }),
            );

            const dialog = within(await screen.findByRole('dialog'));
            const parts = [
                dialog.getByText(TICKET_WARNING),
                dialog.getByText(JUST_MOVED),
                dialog.getByText(/units of this start are already ahead/),
            ];

            // The line about the switch is a plain sentence under the warning, not a box.
            expect(parts[1].closest('[data-slot="callout"]')).toBeNull();
            expect(parts[1].tagName).toBe('P');

            parts
                .slice(1)
                .forEach((part, index) =>
                    expect(
                        parts[index].compareDocumentPosition(part) &
                            Node.DOCUMENT_POSITION_FOLLOWING,
                    ).toBeTruthy(),
                );
        });

        it('opens the just-moved confirm with the keyboard on its title: Enter and a scanner press nothing (AC-4)', async () => {
            const { user } = await scan(
                'B-0147',
                found({ ...confirmTicketAhead, warning: TICKET_WARNING }),
            );

            const dialog = await screen.findByRole('dialog', {
                name: 'Move to Finishing?',
            });
            await waitFor(() =>
                expect(
                    within(dialog).getByRole('heading', {
                        name: 'Move to Finishing?',
                    }),
                ).toHaveFocus(),
            );
            const lookups = inertiaMock.http.requests.length;

            await user.keyboard('{Enter}');
            await user.keyboard('B-0147{Enter}');

            expect(inertiaMock.router.post).not.toHaveBeenCalled();
            expect(inertiaMock.http.requests).toHaveLength(lookups);
            expect(screen.getByRole('dialog')).toBeInTheDocument();
        });

        it('does not apply a scan made while the confirm is open, and nothing runs after it closes (AC-4)', async () => {
            const { user } = await scan(
                'B-0147',
                found({ ...confirmTicketAhead, warning: TICKET_WARNING }),
                found(confirmUnit0147),
            );
            const dialog = within(await screen.findByRole('dialog'));
            const lookups = inertiaMock.http.requests.length;

            // The field is behind the modal: the scan arrives through its form, the path a scanner's Enter takes.
            const field = screen.getByLabelText(FIELD);
            fireEvent.change(field, { target: { value: 'B-0147-03' } });
            fireEvent.submit(field.closest('form') as HTMLFormElement);
            await user.click(dialog.getByRole('button', { name: 'Not now' }));

            await waitFor(() => expect(field).toHaveFocus());
            expect(field).toHaveValue('');
            expect(inertiaMock.http.requests).toHaveLength(lookups);
            expect(inertiaMock.router.post).not.toHaveBeenCalled();
            expect(screen.queryByRole('dialog')).toBeNull();
        });

        it('asks first when the server says the ticket moved less than 2 minutes ago (AC-4)', async () => {
            await scan(
                'B-0147',
                found(confirmTicketAhead),
                found({ ...confirmTicketAhead, warning: TICKET_WARNING }),
            );

            await waitFor(() =>
                expect(inertiaMock.router.post).toHaveBeenCalledTimes(1),
            );
            act(() => {
                lastPost()[2].onError({ recent: TICKET_WARNING });
                lastPost()[2].onFinish();
            });

            const dialog = await screen.findByRole('dialog', {
                name: 'Move to Finishing?',
            });
            expect(
                within(dialog).getByText(TICKET_WARNING),
            ).toBeInTheDocument();
            expect(within(dialog).getByText(JUST_MOVED)).toBeInTheDocument();
            expect(inertiaMock.http.requests.at(-1)?.params).toEqual({
                q: 'B-0147',
            });
            expect(inertiaMock.router.post).toHaveBeenCalledTimes(1);
            expect(screen.queryByText('Not moved')).toBeNull();
        });

        it('says "Not moved" and why when a ticket changed meanwhile (AC-3, AC-4)', async () => {
            await scan('B-0147', found(confirmTicketAhead));

            await waitFor(() =>
                expect(inertiaMock.router.post).toHaveBeenCalledTimes(1),
            );
            act(() => {
                lastPost()[2].onError({
                    units: 'B-0147 has changed since you scanned it: it now holds 6 units. Scan it again to move them on.',
                });
                lastPost()[2].onFinish();
            });

            const alert = screen.getByRole('alert');
            expect(alert).toHaveTextContent('Not moved');
            expect(alert).toHaveTextContent(
                'B-0147 has changed since you scanned it: it now holds 6 units.',
            );
            expect(screen.queryByRole('dialog')).toBeNull();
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
            const view = renderPage();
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
            expect(screen.queryByText(IDLE)).toBeNull();
        });

        it('keeps a result card and its link when the switch is turned Off and On again; only the idle line goes (AC-7)', async () => {
            lookupAnswers(found(confirmUnit0147));
            const { user } = renderPage();
            const toggle = screen.getByRole('switch', { name: SWITCH });

            await user.click(toggle);
            expect(screen.queryByText(IDLE)).toBeNull();
            await user.click(toggle);
            expect(screen.getByText(IDLE)).toBeInTheDocument();

            await user.type(screen.getByLabelText(FIELD), 'B-0147-03{Enter}');
            await waitFor(() =>
                expect(inertiaMock.router.post).toHaveBeenCalledTimes(1),
            );
            act(() => {
                lastPost()[2].onFlash({ scan_result: moved });
                lastPost()[2].onFinish();
            });

            for (const checked of ['false', 'true']) {
                await user.click(toggle);
                expect(toggle).toHaveAttribute('aria-checked', checked);
                expect(screen.getByText(moved.title)).toBeInTheDocument();
                expect(
                    screen.getByRole('link', {
                        name: 'Wrong unit? Move it back on Progress › Finishing.',
                    }),
                ).toBeInTheDocument();
            }
        });

        it('queues a second scan made while the first is moving: both post, in order, and neither is lost (AC-8)', async () => {
            const { user } = await scan(
                'B-0147-03',
                found(confirmUnit0147),
                found({
                    ...confirmUnit0147,
                    unit: { id: 2204, code: 'B-0147-04' },
                }),
            );
            await waitFor(() =>
                expect(inertiaMock.router.post).toHaveBeenCalledTimes(1),
            );

            await user.type(screen.getByLabelText(FIELD), 'B-0147-04{Enter}');

            // The second waits its turn: it is not even looked up while the first moves.
            expect(inertiaMock.http.requests).toHaveLength(1);
            expect(inertiaMock.router.post).toHaveBeenCalledTimes(1);

            act(() => {
                lastPost()[2].onFlash({ scan_result: moved });
                lastPost()[2].onFinish();
            });

            await waitFor(() =>
                expect(inertiaMock.router.post).toHaveBeenCalledTimes(2),
            );
            expect(lastPost()[0]).toBe('/scan/units/2204');
            expect(
                inertiaMock.http.requests.map((request) => request.params.q),
            ).toEqual(['B-0147-03', 'B-0147-04']);
            expect(screen.getByText('Moving B-0147-04 …')).toBeInTheDocument();
        });

        it.each<{ name: string; confirm: ScanConfirm; text: string }>([
            {
                name: 'a unit',
                confirm: confirmUnit0147,
                text: 'B-0147-03 may have moved. Check Your scans today.',
            },
            {
                name: 'a ticket',
                confirm: confirmTicketAhead,
                text: 'B-0147 may have moved. Check Your scans today.',
            },
        ])(
            'says $name may have moved when the post finished with no result (AC-8)',
            async ({ confirm, text }) => {
                await scan('B-0147-03', found(confirm));
                await waitFor(() =>
                    expect(inertiaMock.router.post).toHaveBeenCalledTimes(1),
                );

                act(() => lastPost()[2].onFinish());

                const card = screen.getByText(text);
                expect(card.closest('[data-slot="callout"]')).toHaveAttribute(
                    'data-tone',
                    'info',
                );
                expect(screen.queryByText(/^Moving /)).toBeNull();
                expect(screen.queryByRole('alert')).toBeNull();
            },
        );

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
