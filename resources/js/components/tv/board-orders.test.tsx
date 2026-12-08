import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vite-plus/test';
import { BoardOrders } from '@/components/tv/board-orders';
import { tvBoardData } from '@/test/fixtures/tv-board';
import type { TvBoardData } from '@/types/domain';

type Orders = TvBoardData['orders'];
type OrderCard = Orders['new']['cards'][number];
type WaitingLine = Orders['waiting']['lines'][number];

function renderOrders(orders: Orders = tvBoardData.orders) {
    return render(<BoardOrders orders={orders} locale="en" />);
}

function section(slot: 'new-orders' | 'waiting'): HTMLElement {
    const zone = document.querySelector(`[data-slot="${slot}"]`);

    if (!(zone instanceof HTMLElement)) {
        throw new Error(`No ${slot} section.`);
    }

    return zone;
}

function cardOf(client: string): HTMLElement {
    const name = screen.getByText(client);
    const card = name.closest('[data-slot="order-card"]');

    if (!(card instanceof HTMLElement)) {
        throw new Error(`No order card for ${client}.`);
    }

    return card;
}

function waitingLineOf(client: string): HTMLElement {
    const name = screen.getByText(client);
    const line = name.closest('[data-slot="waiting-line"]');

    if (!(line instanceof HTMLElement)) {
        throw new Error(`No waiting line for ${client}.`);
    }

    return line;
}

const baseCard = tvBoardData.orders.new.cards[0];

function orderCard(patch: Partial<OrderCard>): OrderCard {
    return { ...baseCard, ...patch };
}

describe('the board orders zone (INV-40-f)', () => {
    it('heads New orders and Waiting and prints the card the server sent', () => {
        renderOrders();

        expect(
            screen.getByRole('heading', { level: 2, name: 'New orders' }),
        ).toBeInTheDocument();
        expect(
            section('new-orders').querySelector('[data-slot="new-head"]'),
        ).toHaveTextContent('1 in 48 h · 2 units');

        const card = cardOf('Amira Ben Salah');
        expect(card).toHaveTextContent('Amira Ben Salah · Tunis');
        expect(card).toHaveTextContent('2 units');
        expect(
            within(card).getByText('Denim Jacket · Indigo S 1 · M 1'),
        ).toBeInTheDocument();
        expect(
            within(card).getByText(
                'Ordered 28 Oct · recorded today 14:31 · waiting 2 days',
            ),
        ).toBeInTheDocument();
        expect(
            within(card).getByText('On the shelf: 1 of 2 units'),
        ).toBeInTheDocument();
        expect(within(card).getByText('Just arrived')).toHaveAttribute(
            'data-slot',
            'just-arrived',
        );
        expect(card).toHaveClass(
            'bg-info',
            'border-primary',
            'text-info-foreground',
        );

        expect(
            screen.getByRole('heading', { level: 2, name: 'Waiting' }),
        ).toBeInTheDocument();
        expect(
            section('waiting').querySelector('[data-slot="waiting-head"]'),
        ).toHaveTextContent('0 older orders');
        expect(
            within(section('waiting')).getByText('No older order is waiting.'),
        ).toBeInTheDocument();
    });

    it('leaves an order without Just arrived on the plain card', () => {
        const plain = orderCard({
            client: 'Plain Client',
            just_arrived: false,
        });

        renderOrders({
            ...tvBoardData.orders,
            new: { count: 1, units: plain.units, cards: [plain], more: 0 },
        });

        expect(cardOf('Plain Client')).toHaveClass(
            'bg-card',
            'border-border',
            'text-card-foreground',
        );
    });

    it('words a by-size, a One size and a deleted product, and leaves the city out whole when null', () => {
        const products: OrderCard['products'] = [
            {
                name: 'Leather Tote',
                deleted: false,
                one_size: true,
                colours: [{ name: 'Camel', units: 2, sizes: [] }],
            },
            {
                name: 'Denim Jacket',
                deleted: true,
                one_size: false,
                colours: [
                    {
                        name: 'Indigo',
                        units: 2,
                        sizes: [
                            { label: 'S', units: 1 },
                            { label: 'M', units: 1 },
                        ],
                    },
                ],
            },
            {
                name: 'Sneaker',
                deleted: false,
                one_size: false,
                colours: [
                    {
                        name: 'White',
                        units: 2,
                        sizes: [
                            { label: '38', units: 1 },
                            { label: '39', units: 1 },
                        ],
                    },
                ],
            },
        ];

        renderOrders({
            new: {
                count: 1,
                units: 6,
                more: 0,
                cards: [
                    orderCard({
                        client: 'Boutique Lina',
                        city: null,
                        units: 6,
                        products,
                        shelf: { covered: 6, ordered: 6 },
                    }),
                ],
            },
            waiting: tvBoardData.orders.waiting,
        });

        const card = cardOf('Boutique Lina');
        expect(card).toHaveTextContent('Leather Tote · Camel 2');
        expect(card).toHaveTextContent(
            'Denim Jacket (deleted) · Indigo S 1 · M 1',
        );
        expect(card).toHaveTextContent('Sneaker · White 38: 1 · 39: 1');
        expect(card.querySelector('[data-slot="city"]')).toBeNull();
        expect(card).not.toHaveTextContent('—');
    });

    it('leaves the waiting part out for an order dated today and prints no pill', () => {
        renderOrders({
            new: {
                count: 1,
                units: 2,
                more: 0,
                cards: [
                    orderCard({
                        ordered_label: 'today',
                        waiting_days: 0,
                        just_arrived: false,
                    }),
                ],
            },
            waiting: tvBoardData.orders.waiting,
        });

        const card = cardOf('Amira Ben Salah');
        expect(card).toHaveTextContent('Ordered today · recorded today 14:31');
        expect(card).not.toHaveTextContent(/waiting/i);
        expect(card.querySelector('[data-slot="just-arrived"]')).toBeNull();
    });

    it('words the three shelf lines and backs each with its tone', () => {
        renderOrders({
            new: {
                count: 3,
                units: 6,
                more: 0,
                cards: [
                    orderCard({
                        client: 'All Three',
                        shelf: { covered: 3, ordered: 3 },
                    }),
                    orderCard({
                        client: 'One of Two',
                        shelf: { covered: 1, ordered: 2 },
                    }),
                    orderCard({
                        client: 'None',
                        shelf: { covered: 0, ordered: 2 },
                    }),
                ],
            },
            waiting: tvBoardData.orders.waiting,
        });

        const shelfOf = (client: string) =>
            cardOf(client).querySelector('[data-slot="shelf"]');

        expect(shelfOf('All Three')).toHaveTextContent(
            'On the shelf: all 3 units',
        );
        expect(shelfOf('All Three')).toHaveClass('text-success-foreground');
        expect(shelfOf('One of Two')).toHaveTextContent(
            'On the shelf: 1 of 2 units',
        );
        expect(shelfOf('One of Two')).toHaveClass('text-warning-foreground');
        expect(shelfOf('None')).toHaveTextContent('On the shelf: none');
        expect(shelfOf('None')).toHaveClass('text-danger-foreground');
    });

    it('caps New orders at the cards sent, with and N more new orders and and N more products', () => {
        const product = baseCard.products[0];
        const products: OrderCard['products'] = [
            { ...product, name: 'Denim Jacket' },
            { ...product, name: 'Leather Tote' },
            { ...product, name: 'Sneaker' },
            { ...product, name: 'Belt' },
        ];

        renderOrders({
            new: {
                count: 5,
                units: 10,
                more: 2,
                cards: [
                    orderCard({
                        client: 'Order One',
                        products,
                        more_products: 2,
                    }),
                    orderCard({ client: 'Order Two' }),
                    orderCard({ client: 'Order Three' }),
                ],
            },
            waiting: tvBoardData.orders.waiting,
        });

        const newOrders = section('new-orders');
        expect(within(newOrders).getAllByRole('listitem')).toHaveLength(3);
        expect(
            within(newOrders).getByText('and 2 more new orders'),
        ).toHaveAttribute('data-slot', 'more-new-orders');

        const first = cardOf('Order One');
        expect(
            first.querySelectorAll('[data-slot="order-product"]'),
        ).toHaveLength(4);
        expect(within(first).getByText('and 2 more products')).toHaveAttribute(
            'data-slot',
            'more-products',
        );
    });

    it('caps Waiting at the lines sent and prints and N more waiting', () => {
        const lines: WaitingLine[] = [
            {
                client: 'Concept Store Nour',
                city: 'Tunis',
                units: 120,
                waiting_days: 6,
            },
            {
                client: 'Yassine Trabelsi',
                city: null,
                units: 4,
                waiting_days: 3,
            },
            {
                client: 'Boutique Lina',
                city: 'Sousse',
                units: 12,
                waiting_days: 2,
            },
        ];

        renderOrders({
            new: { count: 0, units: 0, cards: [], more: 0 },
            waiting: { count: 5, lines, more: 5 },
        });

        const waiting = section('waiting');
        expect(within(waiting).getAllByRole('listitem')).toHaveLength(3);
        expect(waitingLineOf('Concept Store Nour')).toHaveTextContent(
            'Concept Store Nour · Tunis · 120 units · 6 days',
        );
        expect(waitingLineOf('Yassine Trabelsi')).toHaveTextContent(
            'Yassine Trabelsi · 4 units · 3 days',
        );
        expect(within(waiting).getByText('and 5 more waiting')).toHaveAttribute(
            'data-slot',
            'more-waiting',
        );
    });

    it('switches the New orders cap to and 1 more new order', () => {
        renderOrders({
            new: {
                count: 2,
                units: 4,
                more: 1,
                cards: [orderCard({ just_arrived: false })],
            },
            waiting: tvBoardData.orders.waiting,
        });

        expect(screen.getByText('and 1 more new order')).toHaveAttribute(
            'data-slot',
            'more-new-orders',
        );
    });

    it('switches the products cap to and 1 more product', () => {
        renderOrders({
            new: {
                count: 1,
                units: 2,
                more: 0,
                cards: [orderCard({ more_products: 1 })],
            },
            waiting: tvBoardData.orders.waiting,
        });

        expect(
            cardOf('Amira Ben Salah').querySelector(
                '[data-slot="more-products"]',
            ),
        ).toHaveTextContent('and 1 more product');
    });

    it('switches the Waiting cap to and 1 more order waiting', () => {
        renderOrders({
            new: { count: 0, units: 0, cards: [], more: 0 },
            waiting: {
                count: 2,
                lines: [
                    {
                        client: 'Concept Store Nour',
                        city: 'Tunis',
                        units: 120,
                        waiting_days: 6,
                    },
                ],
                more: 1,
            },
        });

        expect(screen.getByText('and 1 more order waiting')).toHaveAttribute(
            'data-slot',
            'more-waiting',
        );
    });

    it('reads both empty states', () => {
        renderOrders({
            new: { count: 0, units: 0, cards: [], more: 0 },
            waiting: { count: 0, lines: [], more: 0 },
        });

        expect(
            section('new-orders').querySelector('[data-slot="new-head"]'),
        ).toHaveTextContent('0 in 48 h · 0 units');
        expect(screen.getByText('No new orders')).toBeInTheDocument();
        expect(
            screen.getByText(
                'Orders of the last 48 hours show here when they arrive.',
            ),
        ).toBeInTheDocument();

        expect(
            section('waiting').querySelector('[data-slot="waiting-head"]'),
        ).toHaveTextContent('0 older orders');
        expect(
            screen.getByText('No older order is waiting.'),
        ).toBeInTheDocument();
        expect(screen.queryAllByRole('listitem')).toHaveLength(0);
    });

    it('gives each zone an h2 and a list, a list item per card and line, nothing focusable and no forbidden fields', () => {
        const orders: Orders = {
            new: tvBoardData.orders.new,
            waiting: {
                count: 1,
                lines: [
                    {
                        client: 'Concept Store Nour',
                        city: 'Tunis',
                        units: 120,
                        waiting_days: 6,
                    },
                ],
                more: 0,
            },
        };

        renderOrders(orders);

        expect(
            screen
                .getAllByRole('heading', { level: 2 })
                .map((heading) => heading.textContent),
        ).toEqual(['New orders', 'Waiting']);
        expect(screen.getAllByRole('list')).toHaveLength(2);
        expect(screen.getAllByRole('listitem')).toHaveLength(2);

        const card = cardOf('Amira Ben Salah');
        expect(card.querySelector('[data-slot="client-name"]')).toHaveClass(
            'truncate',
        );

        for (const forbidden of [
            'Delivery',
            'Address',
            'Source',
            'Phone',
            'Total price',
            'Note',
            'Order status',
        ]) {
            expect(card).not.toHaveTextContent(forbidden);
        }

        expect(
            document.querySelector(
                'a, button, input, select, textarea, [tabindex]',
            ),
        ).toBeNull();
        expect(document.querySelector('[class*="animate-"]')).toBeNull();
    });
});
