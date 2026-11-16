import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import {
    ScansToday,
    ScansTodayError,
    ScansTodayLoading,
} from '@/components/scan/scans-today';
import { inertiaMock, resetInertiaMock } from '@/test/inertia';
import type { ScanToday } from '@/types/domain';

vi.mock('@inertiajs/react', async (importOriginal) => {
    const { createInertiaModule } = await import('@/test/inertia');

    return createInertiaModule(
        await importOriginal<typeof import('@inertiajs/react')>(),
    );
});

function lines(total: number): ScanToday[] {
    return Array.from({ length: total }, (_, index) => ({
        number: `B-0147-${String(total - index).padStart(2, '0')}`,
        product: 'Denim Jacket',
        to: 'Finishing',
        units: index === 0 ? 5 : 1,
        at: '2026-11-06T09:05:00+00:00',
    }));
}

describe('scans-today (INV-17, AC-4, AC-9)', () => {
    beforeEach(() => resetInertiaMock());

    it('counts the scans in the heading, tells units from batches, shows 10 then all, and says when there is none', async () => {
        const user = userEvent.setup();
        const { unmount } = render(
            <ScansToday scans={{ count: 37, lines: lines(37) }} />,
        );

        expect(
            screen.getByRole('heading', { name: 'Your scans today · 37' }),
        ).toBeInTheDocument();
        const table = screen.getByRole('table');
        expect(
            within(table).getByRole('columnheader', { name: 'Units' }),
        ).toBeInTheDocument();
        const rows = within(table).getAllByRole('row');
        expect(rows).toHaveLength(11);
        expect(rows[1]).toHaveTextContent(
            'B-0147-37 · Denim Jacket → Finishing',
        );
        expect(within(rows[1]).getByText('5 units')).toBeInTheDocument();
        expect(within(rows[2]).getByText('1 unit')).toBeInTheDocument();

        await user.click(
            screen.getByRole('button', { name: 'Show all 37 scans' }),
        );
        expect(within(table).getAllByRole('row')).toHaveLength(38);
        expect(screen.queryByRole('button', { name: /Show all/ })).toBeNull();
        unmount();

        render(<ScansToday scans={{ count: 0, lines: [] }} />);
        expect(screen.getByText('No scan yet today.')).toBeInTheDocument();
        expect(screen.queryByRole('table')).toBeNull();
    });

    it('shows the heading and 3 placeholders while loading, and Try again when it could not load', async () => {
        const user = userEvent.setup();
        const { unmount } = render(<ScansTodayLoading />);

        expect(
            screen.getByRole('heading', { name: 'Your scans today' }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('status', { name: 'Loading your scans' }).children,
        ).toHaveLength(3);
        unmount();

        render(<ScansTodayError reloading={false} />);
        expect(screen.getByRole('alert')).toHaveTextContent(
            "Couldn't load your scans. Try again.",
        );
        await user.click(screen.getByRole('button', { name: 'Try again' }));
        expect(inertiaMock.router.reload).toHaveBeenCalledWith({
            only: ['scans_today'],
        });
    });
});
