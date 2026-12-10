import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vite-plus/test';
import { OrderProductionControl } from '@/components/orders/order-production-control';
import { trackerLine } from '@/test/fixtures';
import type { OrderProduct, TrackerLine } from '@/types/domain';

vi.mock('@inertiajs/react', async (importOriginal) => {
    const { createInertiaModule } = await import('@/test/inertia');

    return createInertiaModule(
        await importOriginal<typeof import('@inertiajs/react')>(),
    );
});

const jacket: OrderProduct = {
    id: 1,
    sku: 'PRD-JKT-001',
    name: 'Denim Jacket',
    status: 'active',
    deleted: false,
};

/** Boutique Lina's golden jacket: S 2, M 5, L 3, XL 1 on the shelf, 39 short, Mark delivered can take 11. */
const golden = trackerLine(
    70,
    jacket,
    [
        ['S', 10, 0, 0, 2],
        ['M', 20, 0, 0, 5],
        ['L', 15, 0, 0, 3],
        ['XL', 5, 0, 0, 1],
    ],
    'in_progress',
    'In progress',
);

/** Nothing on the shelf: 50 short and Mark delivered can take nothing. */
const noShelf = trackerLine(
    71,
    jacket,
    [
        ['S', 10, 0, 0, 0],
        ['M', 20, 0, 0, 0],
        ['L', 15, 0, 0, 0],
        ['XL', 5, 0, 0, 0],
    ],
    'in_progress',
    'In progress',
);

/** A single unit short: the caption's singular. */
const single = trackerLine(
    72,
    jacket,
    [['S', 1, 0, 0, 0]],
    'in_progress',
    'In progress',
);

const LONG_NAME =
    'Denim Jacket Indigo Special Edition Long Product Name 123456';

function renderControl(line: TrackerLine, markDeliveredCanTake: boolean) {
    const onStartBatch = vi.fn();
    const onStartPiece = vi.fn();

    const result = render(
        <OrderProductionControl
            line={line}
            markDeliveredCanTake={markDeliveredCanTake}
            onStartBatch={onStartBatch}
            onStartPiece={onStartPiece}
        />,
    );

    return { ...result, onStartBatch, onStartPiece };
}

function chevron(name = 'Denim Jacket') {
    return screen.getByRole('button', {
        name: `More ways to start production for ${name}`,
    });
}

describe('<OrderProductionControl> (INV-42, AC-1)', () => {
    it('shows only when the line can start, and hides rather than disables (AC-1)', () => {
        const { rerender } = renderControl(golden, true);

        expect(
            screen.getByRole('group', {
                name: 'Start production for Denim Jacket',
            }),
        ).toBeVisible();

        rerender(
            <OrderProductionControl
                line={{ ...golden, can_start: false }}
                markDeliveredCanTake
                onStartBatch={vi.fn()}
                onStartPiece={vi.fn()}
            />,
        );

        expect(screen.queryByRole('group')).not.toBeInTheDocument();
        expect(
            screen.queryByText(/The shelf is short by/),
        ).not.toBeInTheDocument();
    });

    it('writes the server shortfall 39 as "39 units", and 1 as "1 unit", described by both segments (AC-1)', () => {
        const { rerender } = renderControl(golden, true);
        const caption = screen.getByText('The shelf is short by 39 units.');

        expect(caption).toBeVisible();
        expect(
            screen.getByRole('button', { name: 'Start batch' }),
        ).toHaveAccessibleDescription('The shelf is short by 39 units.');
        expect(chevron()).toHaveAccessibleDescription(
            'The shelf is short by 39 units.',
        );

        rerender(
            <OrderProductionControl
                line={single}
                markDeliveredCanTake={false}
                onStartBatch={vi.fn()}
                onStartPiece={vi.fn()}
            />,
        );

        expect(screen.getByText('The shelf is short by 1 unit.')).toBeVisible();
    });

    it('names the group and the chevron with the full product name, never the caption, and lists the two ways (AC-1)', async () => {
        const user = userEvent.setup();
        const longLine = trackerLine(
            73,
            { ...jacket, name: LONG_NAME },
            [
                ['S', 10, 0, 0, 2],
                ['M', 20, 0, 0, 5],
            ],
            'in_progress',
            'In progress',
        );

        renderControl(longLine, true);

        expect(
            screen.getByRole('group', {
                name: `Start production for ${LONG_NAME}`,
            }),
        ).toBeVisible();
        expect(chevron(LONG_NAME)).toBeVisible();
        expect(
            screen.getByRole('button', { name: 'Start batch' }),
        ).toBeVisible();
        expect(screen.getByText(/The shelf is short by/)).not.toHaveTextContent(
            LONG_NAME,
        );

        await user.click(chevron(LONG_NAME));

        expect(
            screen.getByRole('menuitem', { name: 'Start batch' }),
        ).toBeVisible();
        expect(
            screen.getByRole('menuitem', { name: 'One product (1 piece)' }),
        ).toBeVisible();
    });

    it('keeps Mark delivered primary: Start batch is outline on both segments while the shelf can take units (AC-1)', () => {
        renderControl(golden, true);

        expect(screen.getByRole('button', { name: 'Start batch' })).toHaveClass(
            'border-input',
            'bg-background',
        );
        expect(
            screen.getByRole('button', { name: 'Start batch' }),
        ).not.toHaveClass('bg-primary');
        expect(chevron()).toHaveClass('border-input', 'border-l-0');
    });

    it('makes both segments primary when nothing on the shelf covers the line (AC-1)', () => {
        renderControl(noShelf, false);

        expect(screen.getByRole('button', { name: 'Start batch' })).toHaveClass(
            'bg-primary',
            'text-primary-foreground',
        );
        expect(chevron()).toHaveClass(
            'bg-primary',
            'text-primary-foreground',
            'border-card',
        );
    });

    it('passes the line and the split main segment to both windows, from the button and the menu (AC-1)', async () => {
        const user = userEvent.setup();
        const { onStartBatch, onStartPiece } = renderControl(golden, true);
        const main = screen.getByRole('button', { name: 'Start batch' });

        await user.click(main);
        expect(onStartBatch).toHaveBeenLastCalledWith(golden, main);

        await user.click(chevron());
        await user.click(screen.getByRole('menuitem', { name: 'Start batch' }));
        expect(onStartBatch).toHaveBeenLastCalledWith(golden, main);

        await user.click(chevron());
        await user.click(
            screen.getByRole('menuitem', { name: 'One product (1 piece)' }),
        );
        expect(onStartPiece).toHaveBeenCalledWith(golden, main);
    });

    it('opens on ArrowDown and closes on Esc back to the chevron (AC-6)', async () => {
        const user = userEvent.setup();

        renderControl(golden, true);

        const trigger = chevron();
        trigger.focus();
        await user.keyboard('{ArrowDown}');

        await waitFor(() =>
            expect(
                screen.getByRole('menuitem', { name: 'Start batch' }),
            ).toBeVisible(),
        );

        await user.keyboard('{Escape}');

        await waitFor(() =>
            expect(screen.queryByRole('menu')).not.toBeInTheDocument(),
        );
        await waitFor(() => expect(trigger).toHaveFocus());
    });

    it('moves with Down, chooses with Enter, and opens with Enter or Space (AC-6)', async () => {
        const user = userEvent.setup();
        const { onStartPiece } = renderControl(golden, true);
        const trigger = chevron();
        const main = screen.getByRole('button', { name: 'Start batch' });

        trigger.focus();
        await user.keyboard('{Enter}');
        await waitFor(() =>
            expect(
                screen.getByRole('menuitem', { name: 'Start batch' }),
            ).toBeVisible(),
        );
        await user.keyboard('{ArrowDown}');
        expect(
            screen.getByRole('menuitem', { name: 'One product (1 piece)' }),
        ).toHaveFocus();
        await user.keyboard('{Enter}');

        expect(onStartPiece).toHaveBeenCalledWith(golden, main);

        await waitFor(() => expect(trigger).toHaveFocus());
        await user.keyboard(' ');
        await waitFor(() =>
            expect(
                screen.getByRole('menuitem', { name: 'Start batch' }),
            ).toBeVisible(),
        );
    });

    it('gives the phone and coarse pointer 44 px segments, a full-width main, 48 px menu rows and a wrapping caption (AC-6)', async () => {
        const user = userEvent.setup();

        renderControl(golden, true);

        const group = screen.getByRole('group', {
            name: 'Start production for Denim Jacket',
        });
        const main = screen.getByRole('button', { name: 'Start batch' });
        const trigger = chevron();
        const caption = screen.getByText(/The shelf is short by/);

        expect(group).toHaveClass('w-full', 'sm:w-auto');
        expect(main).toHaveClass(
            'flex-1',
            'max-sm:h-11',
            'pointer-coarse:h-11',
        );
        expect(trigger).toHaveClass('max-sm:size-11', 'pointer-coarse:size-11');
        expect(caption).toHaveClass('max-w-64', 'text-muted-foreground');
        expect(caption).not.toHaveClass('truncate');

        await user.click(trigger);

        for (const item of screen.getAllByRole('menuitem')) {
            expect(item).toHaveClass(
                'max-sm:min-h-12',
                'pointer-coarse:min-h-12',
            );
        }
    });

    it('paints the caption and the primary pair with the dark-safe tokens (AC-6)', () => {
        const { rerender } = renderControl(golden, true);

        expect(screen.getByText(/The shelf is short by/)).toHaveClass(
            'text-muted-foreground',
        );

        rerender(
            <OrderProductionControl
                line={noShelf}
                markDeliveredCanTake={false}
                onStartBatch={vi.fn()}
                onStartPiece={vi.fn()}
            />,
        );

        expect(screen.getByText(/The shelf is short by/)).toHaveClass(
            'text-muted-foreground',
        );
        expect(screen.getByRole('button', { name: 'Start batch' })).toHaveClass(
            'bg-primary',
            'text-primary-foreground',
        );
        expect(chevron()).toHaveClass('border-card');
    });

    it('keeps Start batch before the chevron in the tab order (AC-6)', async () => {
        const user = userEvent.setup();

        renderControl(golden, true);

        await user.tab();
        expect(
            screen.getByRole('button', { name: 'Start batch' }),
        ).toHaveFocus();

        await user.tab();
        expect(chevron()).toHaveFocus();
    });

    it('lifts the focused segment above its sibling so the ring is never clipped (AC-6)', () => {
        renderControl(golden, true);

        expect(screen.getByRole('button', { name: 'Start batch' })).toHaveClass(
            'focus-visible:relative',
            'focus-visible:z-10',
        );
        expect(chevron()).toHaveClass(
            'focus-visible:relative',
            'focus-visible:z-10',
        );
    });
});
