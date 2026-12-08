import { cn } from '@/lib/utils';
import {
    BOARD_TYPE,
    formatProductionLine,
    formatPutInStock,
    formatTvDate,
    formatTvTime,
} from '@/components/tv/board-format';
import { formatCount } from '@/lib/format';
import type { TvBoardData } from '@/types/domain';

type BoardHeaderProps = {
    /** The last answer; `null` on the first paint. */
    data: TvBoardData | null;
    /** The TV's own clock, ticking every minute. */
    now: Date;
    locale: string;
    /** A later request failed: the figures stay and the status line turns amber. */
    lost: boolean;
    /** The TV's time of the last successful answer, for "Last update 14:32". */
    lastSuccessAt: Date | null;
    /** 5 to 7 steps trim the header edge; 1 to 4 keeps it. */
    narrow: boolean;
};

/**
 * The board's header (INV-27, INV-40-d): the small line, the headline, the
 * counter, the TV's own date and clock and the status line. The headline and the
 * status line are polite live regions; the clock is not.
 */
export function BoardHeader({
    data,
    now,
    locale,
    lost,
    lastSuccessAt,
    narrow,
}: BoardHeaderProps) {
    const statusLost = lost && lastSuccessAt !== null;
    const statusWords = statusLost
        ? `Last update ${formatTvTime(lastSuccessAt, locale)}`
        : 'Updated just now';

    return (
        <header
            className={cn(
                'border-b-2 border-border pb-4',
                narrow ? 'lg:pb-3' : 'lg:pb-6',
            )}
        >
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
                <div className="min-w-0">
                    <h1
                        className="font-medium text-muted-foreground"
                        style={{ fontSize: BOARD_TYPE.body }}
                    >
                        Live production
                    </h1>

                    {data === null ? (
                        <div className="mt-1 flex flex-wrap items-baseline gap-x-4">
                            <HeadlinePlaceholder />
                            <span style={{ fontSize: BOARD_TYPE.units }}>
                                units in production
                            </span>
                        </div>
                    ) : (
                        <div
                            role="status"
                            aria-live="polite"
                            aria-atomic="true"
                            className="mt-1 flex flex-wrap items-baseline gap-x-4"
                        >
                            <span
                                className="font-mono font-semibold tabular-nums"
                                style={{ fontSize: BOARD_TYPE.headline }}
                            >
                                {formatCount(data.production.units, locale)}
                            </span>{' '}
                            <span style={{ fontSize: BOARD_TYPE.units }}>
                                units in production
                            </span>
                        </div>
                    )}

                    {data !== null && (
                        <p
                            className="mt-1 text-muted-foreground"
                            style={{ fontSize: BOARD_TYPE.detail }}
                        >
                            {formatProductionLine(data.production, locale)}
                        </p>
                    )}
                </div>

                <div className="flex flex-wrap items-end gap-x-10 gap-y-4 lg:justify-end lg:text-right">
                    <div>
                        <p
                            className="text-muted-foreground"
                            style={{ fontSize: BOARD_TYPE.body }}
                        >
                            Put in stock today
                        </p>
                        {data === null ? (
                            <CounterPlaceholder />
                        ) : (
                            <p
                                className="font-mono font-semibold tabular-nums"
                                style={{ fontSize: BOARD_TYPE.units }}
                            >
                                {formatPutInStock(data.production, locale)}
                            </p>
                        )}
                    </div>

                    <div>
                        <p
                            className="text-muted-foreground"
                            style={{ fontSize: BOARD_TYPE.detail }}
                        >
                            {formatTvDate(now, locale)}
                        </p>
                        <p
                            className="font-mono leading-none font-semibold tabular-nums"
                            style={{ fontSize: BOARD_TYPE.units }}
                        >
                            {formatTvTime(now, locale)}
                        </p>

                        {data !== null && (
                            <p
                                role="status"
                                aria-live="polite"
                                aria-atomic="true"
                                className={cn(
                                    'mt-1',
                                    statusLost
                                        ? 'text-warning-foreground'
                                        : 'text-muted-foreground',
                                )}
                                style={{ fontSize: BOARD_TYPE.body }}
                            >
                                <span
                                    aria-hidden="true"
                                    className={cn(
                                        'mr-2 inline-block size-3 rounded-full align-middle',
                                        statusLost
                                            ? 'bg-warning-foreground'
                                            : 'bg-success-foreground',
                                    )}
                                />
                                {statusWords}
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
}

/** Static grey space for the first paint: no spinner and no animation. */
function HeadlinePlaceholder() {
    return (
        <div
            data-placeholder="headline"
            aria-hidden="true"
            className="w-44 rounded-md bg-muted"
            style={{ height: BOARD_TYPE.headline }}
        />
    );
}

function CounterPlaceholder() {
    return (
        <div
            data-placeholder="counter"
            aria-hidden="true"
            className="mt-1 w-28 rounded-md bg-muted"
            style={{ height: BOARD_TYPE.units }}
        />
    );
}
