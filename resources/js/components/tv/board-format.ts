import { formatUnits } from '@/components/orders/stage-figure';
import { daysLabel } from '@/components/production/batch-names';
import { formatCount, formatDate } from '@/lib/format';
import { formatSizes } from '@/lib/sizes';
import type { TvBoardData } from '@/types/domain';

/**
 * The board's type scale (INV-40-d): every size is exact at 1920 px and keeps its
 * proportion on a smaller window, with a readable floor on a phone. Nothing on
 * the 1920 board is below 20 px.
 */
export const BOARD_TYPE = {
    /** The headline figure: 88 px at 1920. */
    headline: 'clamp(3rem, calc(100vw * 88 / 1920), 7rem)',
    /** Units, the clock and the counter: 48 px at 1920. */
    units: 'clamp(1.875rem, calc(100vw * 48 / 1920), 3.25rem)',
    /** A step's name (INV-40-e): 36 px at 1920. */
    step: 'clamp(1.5rem, calc(100vw * 36 / 1920), 2.5rem)',
    /** A product's or client's name (INV-40-e/f): 30 px at 1920. */
    name: 'clamp(1.25rem, calc(100vw * 30 / 1920), 2rem)',
    /** Colour · size (INV-40-e/f): 26 px at 1920. */
    detail: 'clamp(1.125rem, calc(100vw * 26 / 1920), 1.75rem)',
    /** Every other word: 24 px at 1920. */
    body: 'clamp(1rem, calc(100vw * 24 / 1920), 1.75rem)',
    /** A highlight pill (INV-40-e/f): 20 px at 1920, the smallest size. */
    pill: 'clamp(0.875rem, calc(100vw * 20 / 1920), 1.5rem)',
} as const;

function dateParts(date: Date, locale: string): Intl.DateTimeFormatPart[] {
    return new Intl.DateTimeFormat(locale, {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    }).formatToParts(date);
}

/**
 * The TV's own date, in the room's timezone: `Fri 30 Oct 2026`. Day first, as
 * on the board, whatever the locale's usual order.
 */
export function formatTvDate(date: Date, locale: string): string {
    const part = (type: Intl.DateTimeFormatPartTypes) =>
        dateParts(date, locale).find((piece) => piece.type === type)?.value ??
        '';

    return `${part('weekday')} ${part('day')} ${part('month')} ${part('year')}`;
}

/** The TV's own clock: `14:32` (24-hour, as the workshop reads it). */
export function formatTvTime(date: Date, locale: string): string {
    return new Intl.DateTimeFormat(locale, {
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
    }).format(date);
}

/**
 * "7 batches · 1 piece · 2 products · oldest since 25 Oct 2026", "1 piece · 1
 * product · oldest since 30 Oct 2026" for a piece-only board (INV-42-m), or
 * "No batch in production" when there is neither a batch nor a piece. Batches
 * and pieces are named only when above 0, so a board holding only a piece never
 * reads "0 batches". Every figure is the server's.
 */
export function formatProductionLine(
    production: TvBoardData['production'],
    locale: string,
): string {
    if (production.batches === 0 && production.pieces === 0) {
        return 'No batch in production';
    }

    const parts: string[] = [];

    if (production.batches > 0) {
        parts.push(
            `${formatCount(production.batches, locale)} ${
                production.batches === 1 ? 'batch' : 'batches'
            }`,
        );
    }

    if (production.pieces > 0) {
        parts.push(
            `${formatCount(production.pieces, locale)} ${
                production.pieces === 1 ? 'piece' : 'pieces'
            }`,
        );
    }

    parts.push(
        `${formatCount(production.products, locale)} ${
            production.products === 1 ? 'product' : 'products'
        }`,
    );

    if (production.oldest_since !== null) {
        parts.push(
            `oldest since ${formatDate(production.oldest_since, locale)}`,
        );
    }

    return parts.join(' · ');
}

/** "38 units", from the server's whole count. */
export function formatPutInStock(
    production: TvBoardData['production'],
    locale: string,
): string {
    return formatUnits(production.put_in_stock_today, locale);
}

/** The empty production zone's words (INV-40-e), verbatim from the UI card. */
export const NOTHING_IN_PRODUCTION = 'Nothing in production';
export const NOTHING_IN_PRODUCTION_SENTENCE =
    'Batches started on Progress show here, phase by phase, as soon as they are cut.';

/** A column with no batch: "Nothing in Pressing". */
export function formatNothingIn(stepName: string): string {
    return `Nothing in ${stepName}`;
}

/**
 * A column's left-out records (INV-42-m): "and 4 more" when the column holds a
 * piece, so a piece is never called a batch, and "and 4 more batches" when it
 * does not. The count is the server's.
 */
export function formatMore(
    more: number,
    pieces: number,
    locale: string,
): string {
    if (pieces > 0) {
        return `and ${formatCount(more, locale)} more`;
    }

    return `and ${formatCount(more, locale)} more ${
        more === 1 ? 'batch' : 'batches'
    }`;
}

/**
 * The 2-minute pill's words: the server sends `just`, the page only words it.
 * A join or a split sends null, so it carries no pill.
 */
export const JUST_LABELS = {
    moved: 'Just moved',
    started: 'Just started',
} as const;

/** A batch's product: "Denim Jacket", or "Denim Jacket (deleted)" once deleted. */
export function formatBatchProduct(
    product: Pick<
        TvBoardData['steps'][number]['cards'][number]['product'],
        'name' | 'deleted'
    >,
): string {
    return product.deleted ? `${product.name} (deleted)` : product.name;
}

type BoardBatchVariant = Pick<
    TvBoardData['steps'][number]['cards'][number],
    'colour' | 'size' | 'one_size'
>;

/**
 * The colour and size as the card prints them: "Indigo · M", "Indigo" for a
 * One size product, "Indigo · size 38" for a digit label. Every card is read
 * with its colour beside its swatch.
 */
export function formatBatchVariant(card: BoardBatchVariant): string {
    if (card.one_size) {
        return card.colour.name;
    }

    return /^\d+$/.test(card.size.label)
        ? `${card.colour.name} · size ${card.size.label}`
        : `${card.colour.name} · ${card.size.label}`;
}

/** The variant as a spoken line, without the middle dot: "Indigo M", "Indigo size 38", "Indigo". */
export function formatBatchVariantSpoken(card: BoardBatchVariant): string {
    if (card.one_size) {
        return card.colour.name;
    }

    return /^\d+$/.test(card.size.label)
        ? `${card.colour.name} size ${card.size.label}`
        : `${card.colour.name} ${card.size.label}`;
}

/**
 * A whole card as screen readers hear it (the design spec's sentence):
 * "B-0150, Denim Jacket, Indigo M, 4 units, in In cutting since 5 days", with
 * the pill's word when the batch just moved or started.
 */
export function formatBatchWords(
    card: TvBoardData['steps'][number]['cards'][number],
    stepName: string,
    locale: string,
): string {
    const words = [
        card.number,
        formatBatchProduct(card.product),
        formatBatchVariantSpoken(card),
        formatUnits(card.units, locale),
        `in ${stepName} since ${daysLabel(card.since_days)}`,
    ];

    if (card.just !== null) {
        words.push(JUST_LABELS[card.just]);
    }

    return words.join(', ');
}

/** The orders zone's own pill (INV-40-f): a new order recorded in the last 2 minutes. */
export const JUST_ARRIVED = 'Just arrived';

/** The orders zone's empty words (INV-40-f), verbatim from the UI card. */
export const NO_NEW_ORDERS = 'No new orders';
export const NO_NEW_ORDERS_SENTENCE =
    'Orders of the last 48 hours show here when they arrive.';
export const NO_OLDER_ORDER_WAITING = 'No older order is waiting.';

type BoardOrder = TvBoardData['orders']['new']['cards'][number];
type BoardOrderProduct = BoardOrder['products'][number];

/**
 * A product's line on a new-order card: "Denim Jacket · Indigo S 1 · M 1";
 * a One size product "Leather Tote · Camel 2"; a digit size keeps the app's
 * colon ("38: 1"); a deleted product reads "Denim Jacket (deleted)". The
 * server's per-colour and per-size units are only formatted, never added up.
 */
export function formatOrderProductLine(
    product: BoardOrderProduct,
    locale: string,
): string {
    const name = product.deleted ? `${product.name} (deleted)` : product.name;

    const parts = product.colours.flatMap((colour) => {
        if (product.one_size) {
            return colour.units > 0
                ? [`${colour.name} ${formatCount(colour.units, locale)}`]
                : [];
        }

        const sizes = formatSizes(colour.sizes, locale);

        return sizes === '' ? [] : [`${colour.name} ${sizes}`];
    });

    return [name, ...parts].join(' · ');
}

/** "Ordered 28 Oct · recorded today 14:31 · waiting 2 days", with no waiting part when 0. */
export function formatOrderTimes(card: BoardOrder): string {
    const parts = [
        `Ordered ${card.ordered_label}`,
        `recorded ${card.recorded_label}`,
    ];

    if (card.waiting_days > 0) {
        parts.push(`waiting ${daysLabel(card.waiting_days)}`);
    }

    return parts.join(' · ');
}

/**
 * The shelf line: "On the shelf: all 3 units", "On the shelf: 1 of 2 units" or
 * "On the shelf: none". The server's covered and ordered counts decide; the
 * page only words and formats them.
 */
export function formatShelfWords(
    shelf: BoardOrder['shelf'],
    locale: string,
): string {
    if (shelf.covered === 0) {
        return 'On the shelf: none';
    }

    if (shelf.covered === shelf.ordered) {
        return `On the shelf: all ${formatUnits(shelf.ordered, locale)}`;
    }

    return `On the shelf: ${formatCount(shelf.covered, locale)} of ${formatUnits(
        shelf.ordered,
        locale,
    )}`;
}

/** "and 2 more new orders" (the server's count), or "and 1 more new order". */
export function formatMoreNewOrders(more: number, locale: string): string {
    return `and ${formatCount(more, locale)} more new ${
        more === 1 ? 'order' : 'orders'
    }`;
}

/** "and 2 more products" (the server's count), or "and 1 more product". */
export function formatMoreProducts(more: number, locale: string): string {
    return `and ${formatCount(more, locale)} more ${
        more === 1 ? 'product' : 'products'
    }`;
}

/**
 * "and 5 more waiting", or "and 1 more order waiting" when one is left (the
 * product-owner's singular). The cap itself is the server's.
 */
export function formatMoreWaiting(more: number, locale: string): string {
    return `and ${formatCount(more, locale)} more ${
        more === 1 ? 'order waiting' : 'waiting'
    }`;
}

/** "1 in 48 h · 2 units": the New orders head, both figures the server's. */
export function formatNewOrdersHead(
    newOrders: TvBoardData['orders']['new'],
    locale: string,
): string {
    return `${formatCount(newOrders.count, locale)} in 48 h · ${formatUnits(
        newOrders.units,
        locale,
    )}`;
}

/** "0 older orders": the Waiting head, the server's count. */
export function formatWaitingHead(
    waiting: TvBoardData['orders']['waiting'],
    locale: string,
): string {
    return `${formatCount(waiting.count, locale)} older ${
        waiting.count === 1 ? 'order' : 'orders'
    }`;
}
