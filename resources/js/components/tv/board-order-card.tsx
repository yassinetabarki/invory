import { formatUnits } from '@/components/orders/stage-figure';
import { daysLabel } from '@/components/production/batch-names';
import {
    BOARD_TYPE,
    JUST_ARRIVED,
    formatMoreProducts,
    formatOrderProductLine,
    formatOrderTimes,
    formatShelfWords,
} from '@/components/tv/board-format';
import { formatCount } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { TvBoardData } from '@/types/domain';

/** The 2-minute cue on the whole card: the info tint and a Denim outline, with the word still in the pill. */
const JUST_CARD = 'border-primary bg-info text-info-foreground';

type BoardOrder = TvBoardData['orders']['new']['cards'][number];
type BoardWaitingLine = TvBoardData['orders']['waiting']['lines'][number];

/** The shelf's tone; the line's word always says it, so the colour never carries it alone. */
function shelfTone(shelf: BoardOrder['shelf']): string {
    if (shelf.covered === 0) {
        return 'text-danger-foreground';
    }

    return shelf.covered === shelf.ordered
        ? 'text-success-foreground'
        : 'text-warning-foreground';
}

/**
 * One new order on the TV board (INV-40-f): the client's own name and city, the
 * units still to deliver, one line per product, the ordered/recorded/waiting
 * line, the shelf line and the 2-minute "Just arrived" pill. It shows nothing
 * the server does not send; the hand-set status, delivery address, source,
 * phone, price and note never reach the board.
 */
export function BoardOrderCard({
    card,
    locale,
}: {
    card: BoardOrder;
    locale: string;
}) {
    return (
        <li
            data-slot="order-card"
            className={cn(
                'rounded-lg border px-4 py-3',
                card.just_arrived
                    ? JUST_CARD
                    : 'border-border bg-card text-card-foreground',
            )}
        >
            <div className="flex items-baseline justify-between gap-3">
                <p className="flex min-w-0 items-baseline">
                    <span
                        data-slot="client-name"
                        className="min-w-0 truncate font-semibold"
                        style={{ fontSize: BOARD_TYPE.name }}
                    >
                        {card.client}
                    </span>
                    {card.city !== null && (
                        <span
                            data-slot="city"
                            className="min-w-0 truncate text-muted-foreground"
                            style={{ fontSize: BOARD_TYPE.body }}
                        >
                            {' · '}
                            {card.city}
                        </span>
                    )}
                </p>

                <p className="shrink-0 whitespace-nowrap">
                    <span
                        className="font-mono font-semibold tabular-nums"
                        style={{ fontSize: BOARD_TYPE.name }}
                    >
                        {formatCount(card.units, locale)}
                    </span>{' '}
                    <span style={{ fontSize: BOARD_TYPE.body }}>
                        {card.units === 1 ? 'unit' : 'units'}
                    </span>
                </p>
            </div>

            <div className="mt-1">
                {card.products.map((product, index) => (
                    <p
                        key={`${product.name}-${index}`}
                        data-slot="order-product"
                        className="[overflow-wrap:anywhere]"
                        style={{ fontSize: BOARD_TYPE.body }}
                    >
                        {formatOrderProductLine(product, locale)}
                    </p>
                ))}

                {card.more_products > 0 && (
                    <p
                        data-slot="more-products"
                        className="text-muted-foreground"
                        style={{ fontSize: BOARD_TYPE.body }}
                    >
                        {formatMoreProducts(card.more_products, locale)}
                    </p>
                )}
            </div>

            <p
                data-slot="order-times"
                className="mt-1 text-muted-foreground"
                style={{ fontSize: BOARD_TYPE.body }}
            >
                {formatOrderTimes(card)}
            </p>

            {card.just_arrived && (
                <span
                    data-slot="just-arrived"
                    className="mt-1 inline-flex shrink-0 items-center rounded-full border border-primary bg-info px-3 py-0.5 font-semibold text-info-foreground"
                    style={{ fontSize: BOARD_TYPE.pill }}
                >
                    {JUST_ARRIVED}
                </span>
            )}

            <p
                data-slot="shelf"
                className={`mt-1 font-semibold ${shelfTone(card.shelf)}`}
                style={{ fontSize: BOARD_TYPE.body }}
            >
                {formatShelfWords(card.shelf, locale)}
            </p>
        </li>
    );
}

/**
 * One waiting line (INV-40-f): "<client> · <city> · 120 units · 6 days". The
 * city is left out whole when the order has no client record, and a long
 * client name shortens on one line while its units and days stay whole.
 */
export function BoardWaitingLineRow({
    line,
    locale,
}: {
    line: BoardWaitingLine;
    locale: string;
}) {
    return (
        <li
            data-slot="waiting-line"
            className="flex min-w-0 items-baseline"
            style={{ fontSize: BOARD_TYPE.body }}
        >
            <span className="min-w-0 truncate">{line.client}</span>

            {line.city !== null && (
                <span className="min-w-0 truncate text-muted-foreground">
                    {' · '}
                    {line.city}
                </span>
            )}

            <span className="shrink-0">
                {' · '}
                {formatUnits(line.units, locale)}
            </span>

            <span className="shrink-0 text-muted-foreground">
                {' · '}
                {daysLabel(line.waiting_days)}
            </span>
        </li>
    );
}
