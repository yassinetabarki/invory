import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vite-plus/test';
import { BoardSteps } from '@/components/tv/board-steps';
import { formatProductionLine } from '@/components/tv/board-format';
import {
    tvBoardCompact,
    tvBoardData,
    tvBoardNarrow,
    tvBoardPiece,
    tvBoardPieceOnly,
} from '@/test/fixtures/tv-board';
import type { TvBoardData } from '@/types/domain';

type BoardStep = TvBoardData['steps'][number];

type BoardStepsProps = Parameters<typeof BoardSteps>[0];

/** The narrow board's props, as the server sends them (compact and narrow both on). */
const narrowBoard: Pick<
    BoardStepsProps,
    'production' | 'steps' | 'compact' | 'narrow'
> = {
    production: tvBoardNarrow.production,
    steps: tvBoardNarrow.steps,
    compact: tvBoardNarrow.compact,
    narrow: tvBoardNarrow.narrow,
};

/** The compact board's props: three steps, one column over five batches. */
const compactBoard: Pick<
    BoardStepsProps,
    'production' | 'steps' | 'compact' | 'narrow'
> = {
    production: tvBoardCompact.production,
    steps: tvBoardCompact.steps,
    compact: tvBoardCompact.compact,
    narrow: tvBoardCompact.narrow,
};

function renderSteps(overrides: Partial<BoardStepsProps> = {}) {
    return render(
        <BoardSteps
            production={tvBoardData.production}
            steps={tvBoardData.steps}
            compact={false}
            narrow={false}
            locale="en"
            {...overrides}
        />,
    );
}

function column(name: string): HTMLElement {
    const heading = screen.getByRole('heading', { level: 2, name });
    const section = heading.closest('[data-slot="step"]');

    if (!(section instanceof HTMLElement)) {
        throw new Error(`No column for ${name}.`);
    }

    return section;
}

function cardOf(number: string): HTMLElement {
    const numberCell = screen.getByText(number);
    const card = numberCell.closest('li');

    if (!(card instanceof HTMLElement)) {
        throw new Error(`No card for ${number}.`);
    }

    return card;
}

describe('the board production zone (INV-40-e)', () => {
    it('draws one column per step in path order, Put in stock never, with its units and batches', () => {
        renderSteps();

        const headings = screen.getAllByRole('heading', { level: 2 });
        expect(headings.map((heading) => heading.textContent)).toEqual([
            'In cutting',
            'Sewing',
            'Finishing',
        ]);
        expect(
            screen.queryByRole('heading', { name: /put in stock/i }),
        ).toBeNull();

        expect(
            column('In cutting').querySelector('[data-slot="step-figures"]'),
        ).toHaveTextContent('7 units · 3 batches');
        expect(
            column('Sewing').querySelector('[data-slot="step-figures"]'),
        ).toHaveTextContent('15 units · 3 batches');
        expect(
            column('Finishing').querySelector('[data-slot="step-figures"]'),
        ).toHaveTextContent('4 units · 1 batch');
    });

    it('prints each batch oldest first with its number, since, photo, product, units and variant', () => {
        renderSteps();

        const cards = within(column('In cutting')).getAllByRole('listitem');
        expect(cards).toHaveLength(3);

        expect(cards[0]).toHaveTextContent('B-0150');
        expect(cards[1]).toHaveTextContent('B-0151');
        expect(cards[2]).toHaveTextContent('B-0152');

        expect(within(cards[0]).getByText('B-0150')).toBeInTheDocument();
        expect(within(cards[0]).getByText('5 days')).toBeInTheDocument();
        expect(
            cards[0].querySelector('[data-slot="product-name"]'),
        ).toHaveTextContent('Denim Jacket');
        expect(cards[0].querySelector('[data-slot="units"]')).toHaveTextContent(
            '4 units',
        );
        expect(
            cards[0].querySelector('[data-slot="variant"]'),
        ).toHaveTextContent('Indigo · M');

        const photo = cards[0].querySelector('[data-slot="photo"]');
        expect(photo).toHaveAttribute('src', '/mock/photos/prd-jkt-001.svg');
        expect(photo).toHaveAttribute('alt', '');
        expect(photo).toHaveClass('size-12');
        expect(cards[0]).toHaveClass('py-2');
        expect(within(column('In cutting')).getByRole('list')).toHaveClass(
            'gap-2',
        );

        // No photo: the product's initials on grey.
        const initials = cardOf('B-0146').querySelector('[data-slot="photo"]');
        expect(initials).toHaveTextContent('D5');
        expect(initials).toHaveClass('size-12', 'bg-muted');

        // The card's spoken sentence is the design's.
        expect(cards[0]).toHaveTextContent(
            'B-0150, Denim Jacket, Indigo M, 4 units, in In cutting since 5 days',
        );
    });

    it('words a One size, a digit size and a deleted product', () => {
        const base = tvBoardData.steps[0].cards[0];
        const cards = [
            {
                ...base,
                number: 'B-0160',
                colour: { name: 'Camel', swatch: '#B98A57' },
                size: { label: 'One size' },
                one_size: true,
                units: 2,
                just: null,
            },
            {
                ...base,
                number: 'B-0161',
                colour: { name: 'Black', swatch: '#1F1F23' },
                size: { label: '38' },
                one_size: false,
                units: 1,
                just: null,
            },
            {
                ...base,
                number: 'B-0162',
                product: { ...base.product, deleted: true },
                units: 3,
                just: null,
            },
        ];
        const steps: BoardStep[] = [
            {
                ref: 'cutting',
                name: 'In cutting',
                units: 6,
                batches: 3,
                pieces: 0,
                more: 0,
                cards,
            },
        ];

        renderSteps({
            steps,
            production: { ...tvBoardData.production, units: 6, batches: 3 },
        });

        expect(
            cardOf('B-0160').querySelector('[data-slot="variant"]'),
        ).toHaveTextContent(/^Camel$/);
        expect(
            cardOf('B-0161').querySelector('[data-slot="variant"]'),
        ).toHaveTextContent('Black · size 38');
        expect(
            cardOf('B-0162').querySelector('[data-slot="product-name"]'),
        ).toHaveTextContent('Denim Jacket (deleted)');
    });

    it('keeps an empty step as a column with Nothing in <step>', () => {
        const steps: BoardStep[] = [
            ...tvBoardData.steps,
            {
                ref: 13,
                name: 'Pressing',
                units: 0,
                batches: 0,
                pieces: 0,
                more: 0,
                cards: [],
            },
        ];

        renderSteps({ steps });

        const pressing = column('Pressing');
        expect(
            pressing.querySelector('[data-slot="step-figures"]'),
        ).toHaveTextContent('0 units');
        expect(
            within(pressing).getByText('Nothing in Pressing'),
        ).toBeInTheDocument();
        expect(within(pressing).getByRole('list')).toBeEmptyDOMElement();
        expect(within(pressing).queryAllByRole('listitem')).toHaveLength(0);
    });

    it('reads Nothing in production and the sentence when no batch is in production', () => {
        renderSteps({
            production: {
                units: 0,
                batches: 0,
                pieces: 0,
                products: 0,
                oldest_since: null,
                put_in_stock_today: 38,
            },
            steps: [],
        });

        expect(screen.getByText('Nothing in production')).toBeInTheDocument();
        expect(
            screen.getByText(
                'Batches started on Progress show here, phase by phase, as soon as they are cut.',
            ),
        ).toBeInTheDocument();
        expect(screen.queryAllByRole('heading', { level: 2 })).toHaveLength(0);
    });

    it('counts the batches a column leaves out with and N more batches', () => {
        const cutting: BoardStep = { ...tvBoardData.steps[0], more: 4 };
        const { rerender } = renderSteps({ steps: [cutting] });

        expect(screen.getByText('and 4 more batches')).toHaveAttribute(
            'data-slot',
            'more-batches',
        );

        // The narrow board's 3-card column leaves 13 out.
        rerender(<BoardSteps {...narrowBoard} locale="en" />);

        expect(screen.getByText('and 13 more batches')).toHaveAttribute(
            'data-slot',
            'more-batches',
        );
    });

    it('switches the batch cap to and 1 more batch', () => {
        const cutting: BoardStep = { ...tvBoardData.steps[0], more: 1 };

        renderSteps({ steps: [cutting] });

        expect(screen.getByText('and 1 more batch')).toHaveAttribute(
            'data-slot',
            'more-batches',
        );
    });

    it('switches every column to the compact card when a three-step column holds over five', () => {
        renderSteps(compactBoard);

        expect(document.querySelectorAll('[data-slot="photo"]')).toHaveLength(
            0,
        );
        expect(document.querySelectorAll('[data-compact="true"]')).toHaveLength(
            7,
        );
        expect(screen.getByText('and 13 more batches')).toBeInTheDocument();

        const first = cardOf('B-0150');
        const name = first.querySelector('[data-slot="product-name"]');
        const units = first.querySelector('[data-slot="units"]');

        expect(name).toHaveTextContent('Denim Jacket');
        expect(name).toHaveClass('truncate');
        expect(units).toHaveTextContent('4 units');
        expect(units).not.toHaveClass('truncate');
        expect(first).toHaveTextContent('5 days');
        expect(first.querySelector('[data-slot="variant"]')).toHaveTextContent(
            'Indigo · M',
        );
        expect(first).toHaveClass('bg-card', 'border-border');
        expect(cardOf('B-0152')).toHaveClass(
            'bg-info',
            'border-primary',
            'text-info-foreground',
        );
    });

    it('draws the dedicated three-line narrow card, with the pill on a fourth line', () => {
        renderSteps(narrowBoard);

        expect(document.querySelectorAll('[data-slot="photo"]')).toHaveLength(
            0,
        );
        expect(document.querySelectorAll('[data-compact="true"]')).toHaveLength(
            0,
        );
        expect(document.querySelectorAll('[data-narrow="true"]')).toHaveLength(
            3,
        );
        expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(5);
        expect(screen.getAllByRole('listitem')).toHaveLength(3);
        expect(screen.getByText('and 13 more batches')).toBeInTheDocument();

        const first = cardOf('B-0170');
        expect(
            first.querySelector('[data-slot="product-name"]'),
        ).toHaveTextContent('Denim Jacket');
        expect(first.querySelector('[data-slot="units"]')).toHaveTextContent(
            '4 units',
        );
        expect(first.querySelector('[data-slot="units"]')).toHaveClass(
            'whitespace-nowrap',
        );
        expect(first.querySelector('[data-slot="since"]')).toHaveTextContent(
            '6 days',
        );

        // The pill takes a fourth line; the since stays on the third.
        const moved = cardOf('B-0171');
        expect(within(moved).getByText('Just moved')).toHaveAttribute(
            'data-slot',
            'pill',
        );
        expect(moved.querySelector('[data-slot="since"]')).toHaveTextContent(
            '5 days',
        );
        expect(cardOf('B-0172').querySelector('[data-slot="pill"]')).toBeNull();
        expect(moved).toHaveClass(
            'bg-info',
            'border-primary',
            'text-info-foreground',
        );
        expect(cardOf('B-0170')).toHaveClass('bg-card', 'border-border');
    });

    it("draws the pill only for the server's just flag, moved or started", () => {
        renderSteps();

        expect(
            within(cardOf('B-0152')).getByText('Just started'),
        ).toHaveAttribute('data-slot', 'pill');
        expect(cardOf('B-0152')).toHaveTextContent(
            'in In cutting since today, Just started',
        );
        expect(
            within(cardOf('B-0148')).getByText('Just moved'),
        ).toHaveAttribute('data-slot', 'pill');

        // A join or a split sends no flag: its card carries no pill.
        expect(cardOf('B-0150').querySelector('[data-slot="pill"]')).toBeNull();

        // The whole card carries the info tint and the Denim outline; the plain cards do not.
        expect(cardOf('B-0152')).toHaveClass(
            'bg-info',
            'border-primary',
            'text-info-foreground',
        );
        expect(cardOf('B-0148')).toHaveClass(
            'bg-info',
            'border-primary',
            'text-info-foreground',
        );
        expect(cardOf('B-0151')).toHaveClass(
            'bg-card',
            'border-border',
            'text-card-foreground',
        );
    });

    it('gives every step an h2, every column a list and every batch a list item, with nothing focusable', () => {
        renderSteps();

        const headings = screen.getAllByRole('heading', { level: 2 });
        expect(headings).toHaveLength(3);

        for (const heading of headings) {
            const section = heading.closest('[data-slot="step"]');
            expect(section?.querySelector('ul')).not.toBeNull();
        }

        expect(screen.getAllByRole('list')).toHaveLength(3);
        expect(screen.getAllByRole('listitem')).toHaveLength(7);

        expect(
            document.querySelector(
                'a, button, input, select, textarea, [tabindex]',
            ),
        ).toBeNull();
        expect(document.querySelector('[class*="animate-"]')).toBeNull();
    });
});

describe('the board production zone with pieces (INV-42-m)', () => {
    it('draws a piece as a card: P-0007, 1 unit, Indigo · M and Just started', () => {
        renderSteps({
            production: tvBoardPieceOnly.production,
            steps: tvBoardPieceOnly.steps,
        });

        const piece = cardOf('P-0007');

        expect(
            piece.querySelector('[data-slot="product-name"]'),
        ).toHaveTextContent('Denim Jacket');
        expect(piece.querySelector('[data-slot="units"]')).toHaveTextContent(
            '1 unit',
        );
        expect(piece.querySelector('[data-slot="variant"]')).toHaveTextContent(
            'Indigo · M',
        );
        expect(within(piece).getByText('today')).toBeInTheDocument();
        expect(within(piece).getByText('Just started')).toHaveAttribute(
            'data-slot',
            'pill',
        );
        expect(piece).toHaveTextContent(
            'P-0007, Denim Jacket, Indigo M, 1 unit, in In cutting since today, Just started',
        );
    });

    it('counts the piece apart from the batches in its column', () => {
        renderSteps({
            production: tvBoardPiece.production,
            steps: tvBoardPiece.steps,
        });

        expect(
            column('In cutting').querySelector('[data-slot="step-figures"]'),
        ).toHaveTextContent('8 units · 3 batches · 1 piece');
        // The columns without a piece keep today's words.
        expect(
            column('Sewing').querySelector('[data-slot="step-figures"]'),
        ).toHaveTextContent('15 units · 3 batches');
        expect(
            column('Finishing').querySelector('[data-slot="step-figures"]'),
        ).toHaveTextContent('4 units · 1 batch');
    });

    it('words the overflow line without calling a piece a batch', () => {
        const { rerender } = renderSteps({
            production: tvBoardPiece.production,
            steps: tvBoardPiece.steps,
        });

        expect(screen.getByText('and 1 more')).toHaveAttribute(
            'data-slot',
            'more-batches',
        );

        const cutting: BoardStep = { ...tvBoardData.steps[0], more: 4 };

        rerender(
            <BoardSteps
                production={tvBoardData.production}
                steps={[cutting]}
                compact={false}
                narrow={false}
                locale="en"
            />,
        );

        expect(screen.getByText('and 4 more batches')).toHaveAttribute(
            'data-slot',
            'more-batches',
        );
    });

    it('keeps a piece-only board open and never says 0 batches', () => {
        renderSteps({
            production: tvBoardPieceOnly.production,
            steps: tvBoardPieceOnly.steps,
        });

        expect(screen.queryByText('Nothing in production')).toBeNull();
        expect(
            screen.getByRole('heading', { level: 2, name: 'In cutting' }),
        ).toBeInTheDocument();
        expect(
            column('In cutting').querySelector('[data-slot="step-figures"]'),
        ).toHaveTextContent('1 unit · 1 piece');
        expect(document.body).not.toHaveTextContent('0 batches');

        // An empty column names no batch either; its units and its sentence say it.
        expect(
            column('Sewing').querySelector('[data-slot="step-figures"]'),
        ).toHaveTextContent('0 units');
        expect(
            within(column('Sewing')).getByText('Nothing in Sewing'),
        ).toBeInTheDocument();

        const piece = cardOf('P-0007');
        expect(piece).toHaveClass(
            'bg-info',
            'border-primary',
            'text-info-foreground',
        );
        expect(piece.querySelector('[data-slot="pill"]')).toHaveTextContent(
            'Just started',
        );
    });

    it('names the piece on the production line and keeps No batch in production for nothing at all', () => {
        expect(formatProductionLine(tvBoardPiece.production, 'en')).toBe(
            '7 batches · 1 piece · 2 products · oldest since 25 Oct 2026',
        );
        expect(formatProductionLine(tvBoardPieceOnly.production, 'en')).toBe(
            '1 piece · 1 product · oldest since 30 Oct 2026',
        );
        // No piece: today's line, word for word.
        expect(formatProductionLine(tvBoardData.production, 'en')).toBe(
            '7 batches · 2 products · oldest since 25 Oct 2026',
        );
        expect(
            formatProductionLine(
                {
                    units: 0,
                    batches: 0,
                    pieces: 0,
                    products: 0,
                    oldest_since: null,
                    put_in_stock_today: 0,
                },
                'en',
            ),
        ).toBe('No batch in production');
    });
});
