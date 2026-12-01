import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { toast } from 'sonner';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { OrderStatusPill } from '@/components/orders/order-status-pill';
import { orderStatusOptions } from '@/test/fixtures';
import { inertiaMock, resetInertiaMock } from '@/test/inertia';
import type { OrderStatus } from '@/types/domain';

const device = vi.hoisted(() => ({ mobile: false }));

vi.mock('@/hooks/use-mobile', () => ({ useIsMobile: () => device.mobile }));

vi.mock('sonner', () => ({
    toast: { success: vi.fn(), error: vi.fn() },
}));

vi.mock('@inertiajs/react', async (importOriginal) => {
    const { createInertiaModule } = await import('@/test/inertia');

    return createInertiaModule(
        await importOriginal<typeof import('@inertiajs/react')>(),
    );
});

const order = {
    id: 7,
    order_status: 'confirme' as OrderStatus,
    order_status_label: 'Confirmé',
};
const orderLabel = "Boutique Lina's order of 15 Oct 2026";
const pillName = `Order status of ${orderLabel}`;

const inDelivery = {
    ...order,
    order_status: 'en_cours_de_livraison' as OrderStatus,
    order_status_label: 'En cours de livraison',
};

function renderEditable(current = order) {
    const user = userEvent.setup();

    render(
        <OrderStatusPill
            order={current}
            orderStatuses={orderStatusOptions}
            orderLabel={orderLabel}
        />,
    );

    return { user };
}

/** The visible 44 px footer Close (the sheet's own ✕ also answers to "Close"). */
function footerClose(sheet: HTMLElement): HTMLElement {
    const close = within(sheet)
        .getAllByRole('button', { name: 'Close' })
        .find((button) => button.classList.contains('h-11'));

    if (!close) {
        throw new Error('The Order status sheet needs its 44 px Close button.');
    }

    return close;
}

describe('<OrderStatusPill>', () => {
    beforeEach(() => {
        resetInertiaMock();
        device.mobile = false;
        vi.mocked(toast.success).mockClear();
        vi.mocked(toast.error).mockClear();
    });

    it('shows the word alone when read-only: no chevron and no list', () => {
        render(<OrderStatusPill order={order} orderLabel={orderLabel} />);

        const word = screen.getByText('Confirmé');

        expect(word).toBeVisible();
        expect(word.querySelector('svg')).toBeNull();
        expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('opens the thirteen words on a laptop with the current one checked (AC-2)', async () => {
        const { user } = renderEditable();
        const pill = screen.getByRole('combobox', { name: pillName });

        expect(pill).toHaveTextContent('Confirmé');

        await user.click(pill);

        expect(
            screen.getAllByRole('option').map((option) => option.textContent),
        ).toEqual(orderStatusOptions.map((option) => option.label));
        expect(
            screen.getByRole('option', { name: 'Confirmé', selected: true }),
        ).toBeInTheDocument();
    });

    it('saves at once: spinner, new word, focus back and the chosen word in the toast (AC-2)', async () => {
        const { user } = renderEditable();
        const pill = screen.getByRole('combobox', { name: pillName });

        await user.click(pill);
        await user.click(
            screen.getByRole('option', { name: 'En cours de livraison' }),
        );

        const request = inertiaMock.http.requests.at(-1);

        expect(request).toMatchObject({
            method: 'patch',
            url: '/orders/7/status',
            data: { order_status: 'en_cours_de_livraison' },
        });
        expect(screen.getByRole('status')).toBeInTheDocument();
        expect(screen.getByRole('combobox', { name: pillName })).toBeDisabled();

        await act(async () => {
            request?.resolve({
                order_status: 'en_cours_de_livraison',
                order_status_label: 'En cours de livraison',
            });
        });

        await waitFor(() =>
            expect(
                screen.getByRole('combobox', { name: pillName }),
            ).toHaveTextContent('En cours de livraison'),
        );
        expect(toast.success).toHaveBeenCalledExactlyOnceWith(
            'Status changed to En cours de livraison.',
        );
        await waitFor(() =>
            expect(
                screen.getByRole('combobox', { name: pillName }),
            ).toHaveFocus(),
        );
        expect(inertiaMock.router.get).not.toHaveBeenCalled();
        expect(inertiaMock.router.reload).not.toHaveBeenCalled();
    });

    it('keeps the old word and its focus when the save fails (AC-2)', async () => {
        const { user } = renderEditable();
        const pill = screen.getByRole('combobox', { name: pillName });

        await user.click(pill);
        await user.click(screen.getByRole('option', { name: 'Réalisation' }));

        await act(async () => {
            inertiaMock.http.requests
                .at(-1)
                ?.reject(new Error('Network error'));
        });

        await waitFor(() =>
            expect(toast.error).toHaveBeenCalledExactlyOnceWith(
                "Couldn't change the status. Try again.",
            ),
        );
        expect(
            screen.getByRole('combobox', { name: pillName }),
        ).toHaveTextContent('Confirmé');
        await waitFor(() =>
            expect(
                screen.getByRole('combobox', { name: pillName }),
            ).toHaveFocus(),
        );
        expect(inertiaMock.router.get).not.toHaveBeenCalled();
    });

    it('says the order was deleted on a 404 and keeps the row (AC-2)', async () => {
        const { user } = renderEditable();
        const pill = screen.getByRole('combobox', { name: pillName });

        await user.click(pill);
        await user.click(screen.getByRole('option', { name: 'Pickup' }));

        const notFound = Object.assign(new Error('Not found'), {
            response: { status: 404 },
        });

        await act(async () => {
            inertiaMock.http.requests.at(-1)?.reject(notFound);
        });

        await waitFor(() =>
            expect(toast.error).toHaveBeenCalledExactlyOnceWith(
                'This order was deleted. Refresh the list.',
            ),
        );
        expect(screen.getByRole('combobox', { name: pillName })).toBeVisible();
        expect(
            screen.getByRole('combobox', { name: pillName }),
        ).toHaveTextContent('Confirmé');
        expect(inertiaMock.router.get).not.toHaveBeenCalled();
    });

    it('adopts the word the server sends when the list loads the order again (AC-2)', () => {
        const { rerender } = render(
            <OrderStatusPill
                order={order}
                orderStatuses={orderStatusOptions}
                orderLabel={orderLabel}
            />,
        );

        rerender(
            <OrderStatusPill
                order={{
                    ...order,
                    order_status: 'pickup',
                    order_status_label: 'Pickup',
                }}
                orderStatuses={orderStatusOptions}
                orderLabel={orderLabel}
            />,
        );

        expect(
            screen.getByRole('combobox', { name: pillName }),
        ).toHaveTextContent('Pickup');
    });

    it.each([
        ['rea', 'Réalisation', 'realisation'],
        ['e', 'Échange', 'echange'],
        ['num', 'Numéro incorrecte', 'numero_incorrecte'],
        ['rep', 'Reportée', 'reportee'],
        ['conf', 'Confirmé', 'confirme'],
    ] as const)(
        'folds "%s" to %s in the desktop list and Enter sends its key (AC-2)',
        async (typed, label, value) => {
            const { user } = renderEditable(inDelivery);
            const pill = screen.getByRole('combobox', { name: pillName });

            await user.click(pill);
            await user.keyboard(typed);

            await waitFor(() =>
                expect(
                    screen.getByRole('option', { name: label }),
                ).toHaveFocus(),
            );
            expect(
                screen.getByRole('option', { name: 'En cours de livraison' }),
            ).toHaveAttribute('data-state', 'checked');

            await user.keyboard('{Enter}');

            const request = inertiaMock.http.requests.at(-1);

            expect(request).toMatchObject({
                method: 'patch',
                url: '/orders/7/status',
                data: { order_status: value },
            });

            await act(async () => {
                request?.resolve({
                    order_status: value,
                    order_status_label: label,
                });
            });

            await waitFor(() =>
                expect(toast.success).toHaveBeenCalledExactlyOnceWith(
                    `Status changed to ${label}.`,
                ),
            );
        },
    );

    it('skips the current word for one letter and cycles on the next (AC-2)', async () => {
        const { user } = renderEditable();
        const pill = screen.getByRole('combobox', { name: pillName });

        await user.click(pill);
        await user.keyboard('e');

        await waitFor(() =>
            expect(
                screen.getByRole('option', { name: 'En cours de livraison' }),
            ).toHaveFocus(),
        );
        expect(
            screen.getByRole('option', { name: 'Confirmé' }),
        ).toHaveAttribute('data-state', 'checked');

        await user.keyboard('e');

        await waitFor(() =>
            expect(
                screen.getByRole('option', { name: 'Échange' }),
            ).toHaveFocus(),
        );
        expect(inertiaMock.http.requests).toHaveLength(0);

        await user.keyboard('{Escape}');

        await waitFor(() =>
            expect(screen.queryByRole('listbox')).not.toBeInTheDocument(),
        );
        expect(pill).toHaveFocus();
    });

    it('opens the phone sheet with thirteen 44 px rows, the current one checked and a Close that changes nothing (AC-7)', async () => {
        device.mobile = true;

        const { user } = renderEditable();
        const pill = screen.getByRole('button', { name: pillName });

        expect(pill).toHaveClass('max-lg:h-11');
        expect(pill).toHaveAttribute('aria-haspopup', 'dialog');

        await user.click(pill);

        const sheet = screen.getByRole('dialog', { name: 'Order status' });
        const list = within(sheet).getByRole('listbox', {
            name: 'Order status',
        });

        expect(
            within(list)
                .getAllByRole('option')
                .map((option) => option.textContent),
        ).toEqual(orderStatusOptions.map((option) => option.label));
        expect(
            within(list).getByRole('option', {
                name: 'Confirmé',
                selected: true,
            }),
        ).toHaveFocus();

        for (const option of within(list).getAllByRole('option')) {
            expect(option).toHaveClass('h-11');
        }

        const close = footerClose(sheet);

        expect(close).toHaveClass('h-11');

        await user.click(close);

        await waitFor(() =>
            expect(
                screen.queryByRole('dialog', { name: 'Order status' }),
            ).not.toBeInTheDocument(),
        );
        expect(pill).toHaveFocus();
        expect(inertiaMock.http.requests).toHaveLength(0);

        // Space opens it too, and Esc closes it without a change.
        await user.keyboard(' ');
        expect(
            screen.getByRole('dialog', { name: 'Order status' }),
        ).toBeInTheDocument();

        await user.keyboard('{Escape}');

        await waitFor(() =>
            expect(
                screen.queryByRole('dialog', { name: 'Order status' }),
            ).not.toBeInTheDocument(),
        );
        expect(pill).toHaveFocus();
        expect(inertiaMock.http.requests).toHaveLength(0);
    });

    it('walks the phone sheet by keyboard, matches letters without accents and saves with Enter (AC-7)', async () => {
        device.mobile = true;

        const { user } = renderEditable();
        const pill = screen.getByRole('button', { name: pillName });

        pill.focus();
        await user.keyboard('{Enter}');

        const list = within(
            screen.getByRole('dialog', { name: 'Order status' }),
        ).getByRole('listbox', { name: 'Order status' });
        const option = (name: string) =>
            within(list).getByRole('option', { name });

        expect(option('Confirmé')).toHaveFocus();

        await user.keyboard('{ArrowDown}');
        expect(option('Nrp')).toHaveFocus();

        await user.keyboard('{End}');
        expect(option('Remboursement')).toHaveFocus();

        await user.keyboard('{Home}');
        expect(option('Confirmé')).toHaveFocus();

        await user.keyboard('rea');
        expect(option('Réalisation')).toHaveFocus();

        await user.keyboard('{Enter}');

        const request = inertiaMock.http.requests.at(-1);

        expect(request).toMatchObject({
            method: 'patch',
            url: '/orders/7/status',
            data: { order_status: 'realisation' },
        });

        await act(async () => {
            request?.resolve({
                order_status: 'realisation',
                order_status_label: 'Réalisation',
            });
        });

        await waitFor(() =>
            expect(toast.success).toHaveBeenCalledExactlyOnceWith(
                'Status changed to Réalisation.',
            ),
        );
        await waitFor(() =>
            expect(
                screen.queryByRole('dialog', { name: 'Order status' }),
            ).not.toBeInTheDocument(),
        );
        await waitFor(() => expect(pill).toHaveFocus());
        expect(inertiaMock.router.get).not.toHaveBeenCalled();
    });
});
