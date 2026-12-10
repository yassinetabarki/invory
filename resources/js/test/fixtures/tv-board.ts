/**
 * INV-40's board example, Friday 30 Oct 2026 at 14:32: the Progress card's
 * seven batches (26 units: In cutting 7 · Sewing 15 · Finishing 4), the day's
 * Put in stock counter and the one new order (Amira Ben Salah). Every figure is
 * what the server sends; nothing here is derived, so tests prove the page only
 * formats.
 */
import { colourNamed } from '@/test/fixtures/colours';
import type { TvBoardData } from '@/types/domain';

const indigo = { name: 'Indigo', swatch: colourNamed('Indigo').swatch };
const lightWash = {
    name: 'Light wash',
    swatch: colourNamed('Light wash').swatch,
};

const denimJacket = {
    name: 'Denim Jacket',
    deleted: false,
    photo_url: '/mock/photos/prd-jkt-001.svg',
} as const;
const denimJeans = {
    name: 'Denim Jeans 5-pocket',
    deleted: false,
    photo_url: null,
} as const;

export const tvBoardData: TvBoardData = {
    look: 'dark',
    production: {
        units: 26,
        batches: 7,
        pieces: 0,
        products: 2,
        oldest_since: '2026-10-25',
        put_in_stock_today: 38,
    },
    steps: [
        {
            ref: 'cutting',
            name: 'In cutting',
            units: 7,
            batches: 3,
            pieces: 0,
            more: 0,
            cards: [
                {
                    number: 'B-0150',
                    piece: false,
                    product: denimJacket,
                    colour: indigo,
                    size: { label: 'M' },
                    one_size: false,
                    units: 4,
                    since_days: 5,
                    just: null,
                },
                {
                    number: 'B-0151',
                    piece: false,
                    product: denimJacket,
                    colour: lightWash,
                    size: { label: 'L' },
                    one_size: false,
                    units: 2,
                    since_days: 1,
                    just: null,
                },
                {
                    number: 'B-0152',
                    piece: false,
                    product: denimJacket,
                    colour: lightWash,
                    size: { label: 'XL' },
                    one_size: false,
                    units: 1,
                    since_days: 0,
                    just: 'started',
                },
            ],
        },
        {
            ref: 11,
            name: 'Sewing',
            units: 15,
            batches: 3,
            pieces: 0,
            more: 0,
            cards: [
                {
                    number: 'B-0146',
                    piece: false,
                    product: denimJeans,
                    colour: indigo,
                    size: { label: 'S' },
                    one_size: false,
                    units: 5,
                    since_days: 4,
                    just: null,
                },
                {
                    number: 'B-0147',
                    piece: false,
                    product: denimJacket,
                    colour: indigo,
                    size: { label: 'S' },
                    one_size: false,
                    units: 4,
                    since_days: 3,
                    just: null,
                },
                {
                    number: 'B-0149',
                    piece: false,
                    product: denimJacket,
                    colour: indigo,
                    size: { label: 'M' },
                    one_size: false,
                    units: 6,
                    since_days: 2,
                    just: null,
                },
            ],
        },
        {
            ref: 12,
            name: 'Finishing',
            units: 4,
            batches: 1,
            pieces: 0,
            more: 0,
            cards: [
                {
                    number: 'B-0148',
                    piece: false,
                    product: denimJacket,
                    colour: indigo,
                    size: { label: 'M' },
                    one_size: false,
                    units: 4,
                    since_days: 0,
                    just: 'moved',
                },
            ],
        },
    ],
    compact: false,
    narrow: false,
    orders: {
        new: {
            count: 1,
            units: 2,
            cards: [
                {
                    client: 'Amira Ben Salah',
                    city: 'Tunis',
                    units: 2,
                    products: [
                        {
                            name: 'Denim Jacket',
                            deleted: false,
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
                    ],
                    more_products: 0,
                    ordered_label: '28 Oct',
                    recorded_label: 'today 14:31',
                    waiting_days: 2,
                    just_arrived: true,
                    shelf: { covered: 1, ordered: 2 },
                },
            ],
            more: 0,
        },
        waiting: {
            count: 0,
            lines: [],
            more: 0,
        },
    },
};

/**
 * The narrow board (INV-40-e): five steps, so every card is the dedicated
 * narrow card, and the server's 3-card cap in one 16-batch column with 13 more
 * left out. One card carries the pill's fourth line. The default board above
 * stays at 3 steps / 7 cards / narrow false; the orders are the same.
 */
const narrowCards: TvBoardData['steps'][number]['cards'] = [
    {
        ...tvBoardData.steps[0].cards[0],
        number: 'B-0170',
        units: 4,
        since_days: 6,
        just: null,
    },
    {
        ...tvBoardData.steps[0].cards[0],
        number: 'B-0171',
        units: 2,
        since_days: 5,
        just: 'moved',
    },
    {
        ...tvBoardData.steps[0].cards[0],
        number: 'B-0172',
        units: 1,
        since_days: 4,
        just: null,
    },
];

export const tvBoardNarrow: TvBoardData = {
    ...tvBoardData,
    production: {
        units: 7,
        batches: 16,
        pieces: 0,
        products: 1,
        oldest_since: '2026-10-24',
        put_in_stock_today: 38,
    },
    steps: [
        {
            ref: 'cutting',
            name: 'In cutting',
            units: 7,
            batches: 16,
            pieces: 0,
            more: 13,
            cards: narrowCards,
        },
        {
            ref: 11,
            name: 'Sewing',
            units: 0,
            batches: 0,
            pieces: 0,
            more: 0,
            cards: [],
        },
        {
            ref: 12,
            name: 'Finishing',
            units: 0,
            batches: 0,
            pieces: 0,
            more: 0,
            cards: [],
        },
        {
            ref: 13,
            name: 'Pressing',
            units: 0,
            batches: 0,
            pieces: 0,
            more: 0,
            cards: [],
        },
        {
            ref: 14,
            name: 'Packing',
            units: 0,
            batches: 0,
            pieces: 0,
            more: 0,
            cards: [],
        },
    ],
    compact: true,
    narrow: true,
};

/**
 * The compact board (INV-40-e): three steps, so the columns keep their width,
 * and the server's 3-card cap in one 16-batch column with 13 more left out:
 * every column switches to the compact card. The default board stays normal.
 */
export const tvBoardCompact: TvBoardData = {
    ...tvBoardData,
    production: {
        units: 26,
        batches: 20,
        pieces: 0,
        products: 2,
        oldest_since: '2026-10-25',
        put_in_stock_today: 38,
    },
    steps: [
        {
            ref: 'cutting',
            name: 'In cutting',
            units: 7,
            batches: 16,
            pieces: 0,
            more: 13,
            cards: tvBoardData.steps[0].cards,
        },
        tvBoardData.steps[1],
        tvBoardData.steps[2],
    ],
    compact: true,
    narrow: false,
};

/**
 * P-0007, the one Start one product created (INV-42-m): one unit of Denim
 * Jacket in Indigo M, in its first minutes In cutting, so the server sends
 * "Just started".
 */
const pieceCard: TvBoardData['steps'][number]['cards'][number] = {
    number: 'P-0007',
    piece: true,
    product: denimJacket,
    colour: indigo,
    size: { label: 'M' },
    one_size: false,
    units: 1,
    since_days: 0,
    just: 'started',
};

/**
 * The default board with one piece (INV-42-m): P-0007 is In cutting's fourth
 * record, and B-0152 has the lower production id on the same day, so the
 * server keeps B-0150, B-0151 and B-0152 as cards and leaves the piece in
 * `more`. The unit rises to 27, the column reads "8 units · 3 batches · 1
 * piece" and the overflow "and 1 more". The orders are the default board's;
 * the piece's own card is the piece-only board below.
 */
export const tvBoardPiece: TvBoardData = {
    ...tvBoardData,
    production: {
        units: 27,
        batches: 7,
        pieces: 1,
        products: 2,
        oldest_since: '2026-10-25',
        put_in_stock_today: 38,
    },
    steps: [
        {
            ref: 'cutting',
            name: 'In cutting',
            units: 8,
            batches: 3,
            pieces: 1,
            more: 1,
            cards: tvBoardData.steps[0].cards,
        },
        tvBoardData.steps[1],
        tvBoardData.steps[2],
    ],
};

/**
 * A board holding one piece and nothing else (INV-42-m): the zone is not
 * empty, the column reads "1 unit · 1 piece" (never "0 batches") and the
 * production line "1 piece · 1 product · oldest since 30 Oct 2026".
 */
export const tvBoardPieceOnly: TvBoardData = {
    ...tvBoardData,
    production: {
        units: 1,
        batches: 0,
        pieces: 1,
        products: 1,
        oldest_since: '2026-10-30',
        put_in_stock_today: 38,
    },
    steps: [
        {
            ref: 'cutting',
            name: 'In cutting',
            units: 1,
            batches: 0,
            pieces: 1,
            more: 0,
            cards: [pieceCard],
        },
        {
            ref: 11,
            name: 'Sewing',
            units: 0,
            batches: 0,
            pieces: 0,
            more: 0,
            cards: [],
        },
        {
            ref: 12,
            name: 'Finishing',
            units: 0,
            batches: 0,
            pieces: 0,
            more: 0,
            cards: [],
        },
    ],
};
