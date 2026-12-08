import { ColourSwatch } from '@/components/shared/colour-tag';
import { formatUnits } from '@/components/orders/stage-figure';
import { daysLabel } from '@/components/production/batch-names';
import { BoardProductPhoto } from '@/components/tv/board-product-photo';
import {
    BOARD_TYPE,
    JUST_LABELS,
    formatBatchProduct,
    formatBatchVariant,
    formatBatchWords,
} from '@/components/tv/board-format';
import { formatCount } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { TvBoardData } from '@/types/domain';

/** The 2-minute cue on the whole card: the info tint and a Denim outline, with the word still in the pill. */
const JUST_CARD = 'border-primary bg-info text-info-foreground';

type BoardBatch = TvBoardData['steps'][number]['cards'][number];

type BoardBatchCardProps = {
    card: BoardBatch;
    /** The column's step name, for the card's spoken sentence. */
    stepName: string;
    locale: string;
    /** A column holds more than 5 batches: every column switches to compact cards. */
    compact: boolean;
    /** 5 to 7 steps: every card is the dedicated narrow card (no photo). */
    narrow: boolean;
};

/**
 * One batch on the TV board (INV-40-e), oldest first in its column. Normal:
 * number and since, the 48 px photo or initials, the product's name and units,
 * the swatch with colour · size, and the 2-minute pill. Narrow (5 to 7 steps):
 * a dedicated three-line card, with the pill on a fourth line, no photo.
 * Compact (3 to 4 steps, over five batches): the one-line card, no photo.
 * Every figure is the server's; nothing is added up here.
 */
export function BoardBatchCard({
    card,
    stepName,
    locale,
    compact,
    narrow,
}: BoardBatchCardProps) {
    const spoken = formatBatchWords(card, stepName, locale);
    const tone =
        card.just === null
            ? 'border-border bg-card text-card-foreground'
            : JUST_CARD;

    if (narrow) {
        return (
            <li
                data-slot="batch-card"
                data-narrow="true"
                className={cn(
                    'min-h-24 rounded-lg border px-2 py-2 leading-none',
                    tone,
                )}
            >
                <span className="sr-only">{spoken}</span>

                <div aria-hidden="true" className="flex flex-col gap-0.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-1">
                        <span
                            className="shrink-0 font-mono whitespace-nowrap text-muted-foreground"
                            style={{ fontSize: BOARD_TYPE.pill }}
                        >
                            {card.number}
                        </span>
                        <span
                            data-slot="units"
                            className="shrink-0 whitespace-nowrap"
                        >
                            <span
                                className="font-mono font-semibold tabular-nums"
                                style={{ fontSize: BOARD_TYPE.body }}
                            >
                                {formatCount(card.units, locale)}
                            </span>{' '}
                            <span style={{ fontSize: BOARD_TYPE.pill }}>
                                {card.units === 1 ? 'unit' : 'units'}
                            </span>
                        </span>
                    </div>

                    <p
                        data-slot="product-name"
                        className="truncate font-semibold"
                        style={{ fontSize: BOARD_TYPE.body }}
                    >
                        {formatBatchProduct(card.product)}
                    </p>

                    <div className="flex min-w-0 flex-wrap items-center gap-x-1.5">
                        <ColourSwatch
                            swatch={card.colour.swatch}
                            className="size-5"
                        />
                        <span
                            data-slot="variant"
                            className="min-w-0 [overflow-wrap:anywhere]"
                            style={{ fontSize: BOARD_TYPE.pill }}
                        >
                            {formatBatchVariant(card)}
                        </span>
                        <span
                            data-slot="since"
                            className="shrink-0 whitespace-nowrap text-muted-foreground"
                            style={{ fontSize: BOARD_TYPE.pill }}
                        >
                            {daysLabel(card.since_days)}
                        </span>
                    </div>

                    {card.just !== null && (
                        <div className="mt-1">
                            <JustPill label={JUST_LABELS[card.just]} />
                        </div>
                    )}
                </div>
            </li>
        );
    }

    if (compact) {
        return (
            <li
                data-slot="batch-card"
                data-compact="true"
                className={cn('rounded-lg border px-3 py-2', tone)}
            >
                <span className="sr-only">{spoken}</span>

                <div
                    aria-hidden="true"
                    className="flex flex-wrap items-center gap-x-2 gap-y-0.5"
                >
                    <span
                        className="shrink-0 font-mono text-muted-foreground"
                        style={{ fontSize: BOARD_TYPE.body }}
                    >
                        {card.number}
                    </span>

                    <span
                        data-slot="product-name"
                        className="min-w-0 grow basis-40 truncate font-semibold"
                        style={{ fontSize: BOARD_TYPE.name }}
                    >
                        {formatBatchProduct(card.product)}
                    </span>

                    <span className="flex min-w-0 items-center gap-1.5">
                        <ColourSwatch
                            swatch={card.colour.swatch}
                            className="size-5"
                        />
                        <span
                            data-slot="variant"
                            className="min-w-0 [overflow-wrap:anywhere]"
                            style={{ fontSize: BOARD_TYPE.detail }}
                        >
                            {formatBatchVariant(card)}
                        </span>
                    </span>

                    <span
                        data-slot="units"
                        className="shrink-0 font-semibold whitespace-nowrap"
                        style={{ fontSize: BOARD_TYPE.body }}
                    >
                        {formatUnits(card.units, locale)}
                    </span>

                    <span
                        className="shrink-0 whitespace-nowrap text-muted-foreground"
                        style={{ fontSize: BOARD_TYPE.body }}
                    >
                        {daysLabel(card.since_days)}
                    </span>

                    {card.just !== null && (
                        <JustPill label={JUST_LABELS[card.just]} />
                    )}
                </div>
            </li>
        );
    }

    return (
        <li
            data-slot="batch-card"
            className={cn('rounded-lg border px-4 py-2', tone)}
        >
            <span className="sr-only">{spoken}</span>

            <div aria-hidden="true">
                <div className="flex items-baseline justify-between gap-3">
                    <span
                        className="font-mono text-muted-foreground"
                        style={{ fontSize: BOARD_TYPE.body }}
                    >
                        {card.number}
                    </span>
                    <span
                        className="shrink-0 text-muted-foreground"
                        style={{ fontSize: BOARD_TYPE.body }}
                    >
                        {daysLabel(card.since_days)}
                    </span>
                </div>

                <div className="mt-2 flex items-center gap-3">
                    <BoardProductPhoto product={card.product} />

                    <p
                        data-slot="product-name"
                        className="line-clamp-2 min-w-0 flex-1 font-semibold [overflow-wrap:anywhere]"
                        style={{ fontSize: BOARD_TYPE.name }}
                    >
                        {formatBatchProduct(card.product)}
                    </p>

                    <p data-slot="units" className="shrink-0 whitespace-nowrap">
                        <span
                            className="font-mono font-semibold tabular-nums"
                            style={{ fontSize: BOARD_TYPE.units }}
                        >
                            {formatCount(card.units, locale)}
                        </span>{' '}
                        <span style={{ fontSize: BOARD_TYPE.body }}>
                            {card.units === 1 ? 'unit' : 'units'}
                        </span>
                    </p>
                </div>

                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="flex min-w-0 items-center gap-2">
                        <ColourSwatch
                            swatch={card.colour.swatch}
                            className="size-[22px]"
                        />
                        <span
                            data-slot="variant"
                            className="min-w-0 [overflow-wrap:anywhere]"
                            style={{ fontSize: BOARD_TYPE.detail }}
                        >
                            {formatBatchVariant(card)}
                        </span>
                    </span>

                    {card.just !== null && (
                        <JustPill label={JUST_LABELS[card.just]} />
                    )}
                </div>
            </div>
        </li>
    );
}

/**
 * The 2-minute change pill: the info tint, a Denim outline and the word at the
 * board's smallest size. No icon and no animation: the tint never carries the
 * meaning alone, the word does.
 */
function JustPill({ label }: { label: string }) {
    return (
        <span
            data-slot="pill"
            className="inline-flex shrink-0 items-center rounded-full border border-primary bg-info px-3 py-0.5 font-semibold text-info-foreground"
            style={{ fontSize: BOARD_TYPE.pill }}
        >
            {label}
        </span>
    );
}
