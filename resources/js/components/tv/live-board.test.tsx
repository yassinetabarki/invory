import { act, render, screen, within } from '@testing-library/react';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vite-plus/test';
import { LiveBoard } from '@/components/tv/live-board';
import { tvBoardData } from '@/test/fixtures/tv-board';
import type { TvBoardData } from '@/types/domain';

const DATA_URL = '/tv/token-123/data';
const FRIDAY_1432 = new Date(2026, 9, 30, 14, 32, 0);

function jsonResponse(data: TvBoardData, status = 200): Response {
    return new Response(JSON.stringify(data), {
        status,
        headers: { 'Content-Type': 'application/json' },
    });
}

/** A request that never answers, but fails when the board's 12 s timeout aborts it. */
function pendingFetch() {
    const fetchMock = vi.fn(
        (_url: string, init?: RequestInit) =>
            new Promise<Response>((_resolve, reject) => {
                init?.signal?.addEventListener('abort', () =>
                    reject(new DOMException('Aborted', 'AbortError')),
                );
            }),
    );

    vi.stubGlobal('fetch', fetchMock);

    return fetchMock;
}

function renderBoard() {
    return render(
        <LiveBoard
            dataUrl={DATA_URL}
            initialLook="light"
            locale="en"
            onDead={vi.fn()}
        />,
    );
}

/** Let the fetch promise, its JSON body and React's update settle. */
async function settle(): Promise<void> {
    await act(async () => {
        await Promise.resolve();
        await Promise.resolve();
        await Promise.resolve();
    });
}

/** Advance the board's timers, letting each poll answer between ticks. */
async function advance(ms: number): Promise<void> {
    await act(async () => {
        await vi.advanceTimersByTimeAsync(ms);
    });
    await settle();
}

describe('the live board (INV-40-d)', () => {
    beforeEach(() => {
        vi.useFakeTimers();
        vi.setSystemTime(FRIDAY_1432);
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.unstubAllGlobals();
        document.documentElement.classList.remove('dark');
        document.documentElement.style.colorScheme = '';
    });

    it('shows the header words, the TV date and clock and the static placeholders on the first paint', () => {
        pendingFetch();

        renderBoard();

        expect(
            screen.getByRole('heading', { level: 1, name: 'Live production' }),
        ).toBeInTheDocument();
        expect(screen.getByText('units in production')).toBeInTheDocument();
        expect(screen.getByText('Put in stock today')).toBeInTheDocument();
        expect(screen.getByText('Fri 30 Oct 2026')).toBeInTheDocument();
        expect(screen.getByText('14:32')).toBeInTheDocument();

        expect(
            document.querySelectorAll('[data-placeholder="headline"]'),
        ).toHaveLength(1);
        expect(
            document.querySelectorAll('[data-placeholder="counter"]'),
        ).toHaveLength(1);
        expect(
            document.querySelectorAll('[data-placeholder="column-head"]'),
        ).toHaveLength(3);
        expect(
            document.querySelectorAll('[data-placeholder="card"]'),
        ).toHaveLength(3);

        // Static: no live region, no spinner, no animation.
        expect(screen.queryByRole('status')).not.toBeInTheDocument();
        expect(screen.queryByLabelText('Loading')).not.toBeInTheDocument();
        expect(document.querySelector('[class*="animate-"]')).toBeNull();

        expect(
            screen.getByRole('region', { name: 'Production' }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('region', { name: 'Orders' }),
        ).toBeInTheDocument();
    });

    it("reads the TV's own date and clock and ticks every minute, not the answer's times", async () => {
        const fetchMock = vi.fn(() =>
            Promise.resolve(jsonResponse(tvBoardData)),
        );
        vi.stubGlobal('fetch', fetchMock);

        renderBoard();
        await settle();

        const header = document.querySelector('header');
        expect(header).not.toBeNull();

        const view = within(header as HTMLElement);

        expect(view.getByText('Fri 30 Oct 2026')).toBeInTheDocument();
        expect(view.getByText('14:32')).toBeInTheDocument();
        expect(view.getByText('Updated just now')).toBeInTheDocument();
        // The answer's recorded "today 14:31" never becomes the header's time.
        expect(view.queryByText(/14:31/)).toBeNull();

        await advance(60_000);

        expect(view.getByText('14:33')).toBeInTheDocument();
        expect(view.queryByText('14:32')).toBeNull();
    });

    it('shows the first-load failure and recovers on the next answer', async () => {
        let mode: 'fail' | 'ok' = 'fail';
        const fetchMock = vi.fn(() =>
            mode === 'fail'
                ? Promise.reject(new TypeError('Failed to fetch'))
                : Promise.resolve(jsonResponse(tvBoardData)),
        );
        vi.stubGlobal('fetch', fetchMock);

        renderBoard();
        await settle();

        expect(
            screen.getByRole('heading', {
                level: 1,
                name: "Couldn't load the board.",
            }),
        ).toBeInTheDocument();
        expect(
            screen.getByText(
                'Trying again every 15 seconds. Check the Wi-Fi of this screen if this stays.',
            ),
        ).toBeInTheDocument();
        expect(screen.queryByRole('button')).not.toBeInTheDocument();

        mode = 'ok';
        await advance(15_000);

        expect(screen.getByText('26')).toBeInTheDocument();
        expect(screen.getByText('units in production')).toBeInTheDocument();
        expect(
            screen.queryByText("Couldn't load the board."),
        ).not.toBeInTheDocument();
        expect(fetchMock).toHaveBeenCalledTimes(2);
    });

    it('fails a hung first request after 12 seconds, before the next tick', async () => {
        const fetchMock = pendingFetch();

        renderBoard();
        await settle();

        expect(screen.getByText('Live production')).toBeInTheDocument();

        await advance(12_000);

        expect(
            screen.getByRole('heading', {
                level: 1,
                name: "Couldn't load the board.",
            }),
        ).toBeInTheDocument();
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it('keeps every figure and explains a lost connection, then clears it on the first answer', async () => {
        let mode: 'ok' | 'fail' = 'ok';
        const fetchMock = vi.fn(() =>
            mode === 'ok'
                ? Promise.resolve(jsonResponse(tvBoardData))
                : Promise.reject(new TypeError('Failed to fetch')),
        );
        vi.stubGlobal('fetch', fetchMock);

        renderBoard();
        await settle();

        const main = document.querySelector('main');

        expect(screen.getByText('26')).toBeInTheDocument();
        expect(screen.getByText('38 units')).toBeInTheDocument();
        expect(
            screen.getByText(
                '7 batches · 2 products · oldest since 25 Oct 2026',
            ),
        ).toBeInTheDocument();
        expect(screen.getByText('Updated just now')).toBeInTheDocument();
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();

        mode = 'fail';
        await advance(15_000);

        const status = screen.getByText('Last update 14:32');
        expect(status).toHaveClass('text-warning-foreground');

        expect(screen.getByRole('alert')).toHaveTextContent(
            'Connection lost. This board shows what was happening at 14:32. It tries again every 15 seconds.',
        );
        expect(screen.getAllByRole('alert')).toHaveLength(1);

        // The figures stay, nothing dims and the band is the only change.
        expect(screen.getByText('26')).toBeInTheDocument();
        expect(screen.getByText('38 units')).toBeInTheDocument();
        expect(main?.getAttribute('class')).not.toMatch(/opacity|blur/);

        // Two minutes after the last answer, the band says how long.
        await advance(3 * 60_000 + 45_000);

        expect(screen.getByRole('alert')).toHaveTextContent(
            'Connection lost for 4 minutes. Last update 14:32. Check the Wi-Fi of this screen, or reload the page.',
        );

        mode = 'ok';
        await advance(15_000);

        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
        expect(screen.getByText('Updated just now')).toBeInTheDocument();
        expect(screen.getByText('26')).toBeInTheDocument();
    });

    it('asks once on mount and every 15 seconds, and clears its timers on unmount', async () => {
        const fetchMock = vi.fn(() =>
            Promise.resolve(jsonResponse(tvBoardData)),
        );
        vi.stubGlobal('fetch', fetchMock);

        const { unmount } = renderBoard();
        await settle();

        expect(fetchMock).toHaveBeenCalledTimes(1);
        expect(fetchMock).toHaveBeenCalledWith(
            DATA_URL,
            expect.objectContaining({
                headers: { Accept: 'application/json' },
                cache: 'no-store',
            }),
        );

        await advance(15_000);
        expect(fetchMock).toHaveBeenCalledTimes(2);

        await advance(15_000);
        expect(fetchMock).toHaveBeenCalledTimes(3);

        unmount();

        await act(async () => {
            await vi.advanceTimersByTimeAsync(60_000);
        });

        expect(fetchMock).toHaveBeenCalledTimes(3);
    });

    it('has nothing to focus and keeps the headline and status polite without changing their words', async () => {
        const fetchMock = vi.fn(() =>
            Promise.resolve(jsonResponse(tvBoardData)),
        );
        vi.stubGlobal('fetch', fetchMock);

        renderBoard();
        await settle();

        expect(
            document.querySelector(
                'a, button, input, select, textarea, [tabindex]',
            ),
        ).toBeNull();

        const headline = screen.getByText('26').closest('[role="status"]');
        expect(headline).not.toBeNull();
        expect(headline).toHaveAttribute('aria-live', 'polite');

        const status = screen.getByText('Updated just now');
        expect(status).toHaveAttribute('role', 'status');
        expect(status).toHaveAttribute('aria-live', 'polite');

        // The clock is the sign the page is alive, not a live region.
        expect(screen.getByText('14:32').closest('[role="status"]')).toBeNull();

        const words = headline?.textContent;

        await advance(15_000);

        // A poll that changes nothing keeps the same words in the same region.
        expect(document.contains(headline)).toBe(true);
        expect(headline?.textContent).toBe(words);

        expect(screen.getByText('Updated just now')).toBeInTheDocument();
    });

    it('reads an empty production as 0 units and No batch in production', async () => {
        const empty: TvBoardData = {
            ...tvBoardData,
            production: {
                units: 0,
                batches: 0,
                pieces: 0,
                products: 0,
                oldest_since: null,
                put_in_stock_today: 38,
            },
            steps: [],
        };

        const fetchMock = vi.fn(() => Promise.resolve(jsonResponse(empty)));
        vi.stubGlobal('fetch', fetchMock);

        renderBoard();
        await settle();

        const headline = screen.getByText('0').closest('[role="status"]');
        expect(headline).toHaveTextContent('0 units in production');
        expect(screen.getByText('No batch in production')).toBeInTheDocument();
        expect(screen.getByText('38 units')).toBeInTheDocument();
        expect(screen.getByText('14:32')).toBeInTheDocument();
    });
});
