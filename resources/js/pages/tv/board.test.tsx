import { act, render, screen, waitFor } from '@testing-library/react';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vite-plus/test';
import TvBoard from '@/pages/tv/board';
import { tvBoardData } from '@/test/fixtures/tv-board';
import { resetInertiaMock, setPageProps } from '@/test/inertia';
import type { TvBoardData, TvBoardPageProps } from '@/types/domain';

vi.mock('@inertiajs/react', async (importOriginal) => {
    const { createInertiaModule } = await import('@/test/inertia');

    return createInertiaModule(
        await importOriginal<typeof import('@inertiajs/react')>(),
    );
});

const DATA_URL = '/tv/token-123/data';

const active: TvBoardPageProps = {
    state: 'active',
    token: 'token-123',
    look: 'light',
    data_url: DATA_URL,
};

const dead: TvBoardPageProps = {
    state: 'dead',
    token: null,
    look: 'light',
    data_url: null,
};

function jsonResponse(data: TvBoardData, status = 200): Response {
    return new Response(JSON.stringify(data), {
        status,
        headers: { 'Content-Type': 'application/json' },
    });
}

function renderPage(overrides: Partial<TvBoardPageProps> = {}) {
    const props = { ...active, ...overrides };

    return render(<TvBoard {...props} />);
}

async function settle(): Promise<void> {
    await act(async () => {
        await Promise.resolve();
        await Promise.resolve();
        await Promise.resolve();
    });
}

describe('the TV board page (INV-27, INV-40-d)', () => {
    beforeEach(() => {
        resetInertiaMock();
        setPageProps({}, { url: '/tv/token-123', component: 'tv/board' });
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.unstubAllGlobals();
        vi.restoreAllMocks();
        window.localStorage.clear();
        document.documentElement.classList.remove('dark');
        document.documentElement.style.colorScheme = '';
    });

    it('renders the active board and fetches the data address', async () => {
        const fetchMock = vi.fn(() =>
            Promise.resolve(jsonResponse(tvBoardData)),
        );
        vi.stubGlobal('fetch', fetchMock);

        renderPage();

        expect(await screen.findByText('26')).toBeInTheDocument();
        expect(screen.getByText('units in production')).toBeInTheDocument();
        expect(
            screen.getByRole('heading', { level: 1, name: 'Live production' }),
        ).toBeInTheDocument();
        expect(fetchMock).toHaveBeenCalledWith(
            DATA_URL,
            expect.objectContaining({
                headers: { Accept: 'application/json' },
                cache: 'no-store',
            }),
        );
        expect(document.querySelector('main')).toHaveAttribute(
            'data-look',
            'dark',
        );
    });

    it("keeps INV-27's dead notice and asks for nothing", () => {
        const fetchMock = vi.fn();
        vi.stubGlobal('fetch', fetchMock);

        renderPage(dead);

        expect(
            screen.getByRole('heading', {
                level: 1,
                name: 'This TV link was switched off.',
            }),
        ).toBeInTheDocument();
        expect(
            screen.getByText('Ask the owner for a new one.'),
        ).toBeInTheDocument();
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('shows the dead notice on a 404 from the data address and stops polling', async () => {
        vi.useFakeTimers();

        const fetchMock = vi.fn(() =>
            Promise.resolve(new Response(null, { status: 404 })),
        );
        vi.stubGlobal('fetch', fetchMock);

        renderPage();
        await settle();

        expect(
            screen.getByRole('heading', {
                level: 1,
                name: 'This TV link was switched off.',
            }),
        ).toBeInTheDocument();
        expect(fetchMock).toHaveBeenCalledTimes(1);

        await act(async () => {
            await vi.advanceTimersByTimeAsync(15_000);
        });

        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it('applies Light, Dark and Follow on mount and never writes the app appearance', () => {
        window.localStorage.clear();

        const setItem = vi.spyOn(Storage.prototype, 'setItem');
        const fetchMock = vi.fn();
        vi.stubGlobal('fetch', fetchMock);

        const { rerender } = renderPage(dead);

        expect(document.documentElement).not.toHaveClass('dark');

        rerender(<TvBoard {...dead} look="dark" />);

        expect(document.documentElement).toHaveClass('dark');

        vi.spyOn(window, 'matchMedia').mockImplementation(
            (query: string): MediaQueryList => ({
                matches: query === '(prefers-color-scheme: dark)',
                media: query,
                onchange: null,
                addEventListener: () => undefined,
                removeEventListener: () => undefined,
                addListener: () => undefined,
                removeListener: () => undefined,
                dispatchEvent: () => false,
            }),
        );

        rerender(<TvBoard {...dead} look="follow" />);

        expect(document.documentElement).toHaveClass('dark');

        expect(setItem).not.toHaveBeenCalledWith(
            'appearance',
            expect.anything(),
        );
        expect(window.localStorage.getItem('appearance')).toBeNull();
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('applies the look of a successful answer', async () => {
        const fetchMock = vi.fn(() =>
            Promise.resolve(jsonResponse({ ...tvBoardData, look: 'dark' })),
        );
        vi.stubGlobal('fetch', fetchMock);

        renderPage({ look: 'light' });

        expect(await screen.findByText('26')).toBeInTheDocument();

        // The look applies in a passive effect after the answer renders; wait for it rather than race it.
        await waitFor(() => {
            expect(document.documentElement).toHaveClass('dark');
            expect(document.querySelector('main')).toHaveAttribute(
                'data-look',
                'dark',
            );
        });
    });
});
