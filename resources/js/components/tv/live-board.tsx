import { TriangleAlert } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { BOARD_TYPE, formatTvTime } from '@/components/tv/board-format';
import { BoardHeader } from '@/components/tv/board-header';
import { BoardOrders } from '@/components/tv/board-orders';
import { BoardSteps } from '@/components/tv/board-steps';
import { useTvLook } from '@/hooks/use-tv-look';
import { formatCount } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { TvBoardData, TvLook } from '@/types/domain';

/** The card's refresh: one answer every 15 seconds. */
const POLL_MS = 15_000;

/** A hung request fails before the next tick (the card asks for 12 s). */
const REQUEST_TIMEOUT_MS = 12_000;

/** The TV's own clock changes every minute, so a frozen page shows. */
const CLOCK_MS = 60_000;

/** After two minutes without an answer the band says how long it has been. */
const LONG_LOST_MINUTES = 2;

type LiveBoardProps = {
    /** The active link's data address (a path); null never reaches here. */
    dataUrl: string;
    /** The link's look on the page prop; each answer may change it. */
    initialLook: TvLook;
    locale: string;
    /** A 404: the link is dead, so the page swaps to INV-27's notice. */
    onDead: () => void;
};

/**
 * The live board (INV-40-d): fetches the whole board on mount and every 15
 * seconds, keeps the last answer when the Wi-Fi drops, and shows the first
 * paint, the first-load failure, the normal board or the connection band.
 *
 * The page never adds up: every figure, label and cap is the server's. The
 * header's date and clock are the TV's own `Date`, never the server's.
 */
export function LiveBoard({
    dataUrl,
    initialLook,
    locale,
    onDead,
}: LiveBoardProps) {
    const [data, setData] = useState<TvBoardData | null>(null);
    const [look, setLook] = useState<TvLook>(initialLook);
    const [now, setNow] = useState(() => new Date());
    const [failed, setFailed] = useState(false);
    const [lost, setLost] = useState(false);
    const [lastSuccessAt, setLastSuccessAt] = useState<Date | null>(null);

    // A success makes every later failure "connection lost", even if the polling
    // effect is restarted for a new callback.
    const answered = useRef(false);
    const onDeadRef = useRef(onDead);

    useTvLook(look);

    useEffect(() => {
        onDeadRef.current = onDead;
    }, [onDead]);

    useEffect(() => {
        let interval: number | null = null;

        const tick = (): void => setNow(new Date());

        // Change the clock on the wall's next minute, then every minute.
        const timeout = window.setTimeout(
            () => {
                tick();
                interval = window.setInterval(tick, CLOCK_MS);
            },
            CLOCK_MS - (Date.now() % CLOCK_MS),
        );

        return () => {
            window.clearTimeout(timeout);

            if (interval !== null) {
                window.clearInterval(interval);
            }
        };
    }, []);

    useEffect(() => {
        let stopped = false;
        let inFlight = false;
        let interval: number | null = null;
        let controller: AbortController | null = null;
        let timeout: number | null = null;

        async function poll(): Promise<void> {
            if (stopped || inFlight) {
                return;
            }

            inFlight = true;
            controller = new AbortController();
            timeout = window.setTimeout(
                () => controller?.abort(),
                REQUEST_TIMEOUT_MS,
            );

            try {
                const response = await fetch(dataUrl, {
                    headers: { Accept: 'application/json' },
                    cache: 'no-store',
                    signal: controller.signal,
                });

                if (stopped) {
                    return;
                }

                if (response.status === 404) {
                    stopped = true;

                    if (interval !== null) {
                        window.clearInterval(interval);
                    }

                    onDeadRef.current();

                    return;
                }

                if (!response.ok) {
                    throw new Error(`The board answered ${response.status}.`);
                }

                const answer = (await response.json()) as TvBoardData;

                if (stopped) {
                    return;
                }

                answered.current = true;
                setData(answer);
                setLook(answer.look);
                setLastSuccessAt(new Date());
                setFailed(false);
                setLost(false);
            } catch {
                if (stopped) {
                    return;
                }

                if (answered.current) {
                    setLost(true);
                } else {
                    setFailed(true);
                }
            } finally {
                if (timeout !== null) {
                    window.clearTimeout(timeout);
                    timeout = null;
                }

                inFlight = false;
            }
        }

        interval = window.setInterval(() => {
            void poll();
        }, POLL_MS);
        void poll();

        return () => {
            stopped = true;

            if (interval !== null) {
                window.clearInterval(interval);
            }

            if (timeout !== null) {
                window.clearTimeout(timeout);
            }

            controller?.abort();
        };
    }, [dataUrl]);

    const lostMinutes =
        lastSuccessAt === null
            ? 0
            : Math.max(
                  0,
                  Math.floor(
                      (now.getTime() - lastSuccessAt.getTime()) / 60_000,
                  ),
              );

    // 5 to 7 steps trim the page edges (PO 2026-12-09); 1 to 4 keeps the 40 px room.
    const narrow = data?.narrow === true;

    if (data === null && failed) {
        return (
            <main
                data-look={look}
                className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background p-4 text-center text-foreground"
            >
                <h1
                    className="font-semibold"
                    style={{ fontSize: BOARD_TYPE.step }}
                >
                    Couldn't load the board.
                </h1>
                <p
                    className="max-w-3xl text-muted-foreground"
                    style={{ fontSize: BOARD_TYPE.body }}
                >
                    Trying again every 15 seconds. Check the Wi-Fi of this
                    screen if this stays.
                </p>
            </main>
        );
    }

    return (
        <main
            data-look={look}
            className={cn(
                'min-h-screen bg-background p-4 text-foreground',
                narrow ? 'lg:p-6' : 'lg:p-10',
            )}
        >
            <BoardHeader
                data={data}
                now={now}
                locale={locale}
                lost={lost}
                lastSuccessAt={lastSuccessAt}
                narrow={narrow}
            />

            {lost && lastSuccessAt !== null && (
                <ConnectionBand
                    minutes={lostMinutes}
                    at={formatTvTime(lastSuccessAt, locale)}
                    locale={locale}
                />
            )}

            <div
                className={cn(
                    'mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1280fr_520fr] lg:gap-10',
                    narrow ? 'lg:mt-8' : 'lg:mt-10',
                )}
            >
                <section aria-label="Production" className="min-w-0">
                    {data === null ? (
                        <LoadingColumns />
                    ) : (
                        <BoardSteps
                            production={data.production}
                            steps={data.steps}
                            compact={data.compact}
                            narrow={data.narrow}
                            locale={locale}
                        />
                    )}
                </section>
                <section aria-label="Orders" className="min-w-0">
                    {data === null ? null : (
                        <BoardOrders orders={data.orders} locale={locale} />
                    )}
                </section>
            </div>
        </main>
    );
}

type ConnectionBandProps = {
    minutes: number;
    /** The TV's time of the last successful answer, already formatted. */
    at: string;
    locale: string;
};

/** The warning band under the header: a sentence, an icon and one alert. */
function ConnectionBand({ minutes, at, locale }: ConnectionBandProps) {
    return (
        <div
            role="alert"
            data-slot="connection-band"
            className="mt-4 flex items-start gap-3 rounded-lg bg-warning px-4 py-3 text-warning-foreground lg:mt-6 lg:gap-4 lg:px-6 lg:py-4"
            style={{ fontSize: BOARD_TYPE.body }}
        >
            <TriangleAlert
                aria-hidden="true"
                className="mt-0.5 size-6 shrink-0 lg:size-8"
            />
            <p>
                {minutes >= LONG_LOST_MINUTES
                    ? `Connection lost for ${formatCount(minutes, locale)} minutes. Last update ${at}. Check the Wi-Fi of this screen, or reload the page.`
                    : `Connection lost. This board shows what was happening at ${at}. It tries again every 15 seconds.`}
            </p>
        </div>
    );
}

/**
 * The first paint's three placeholder columns, replaced by the first answer.
 * Static grey blocks: no spinner, no animation and no words.
 */
function LoadingColumns() {
    return (
        <div className="grid grid-cols-3 gap-4 lg:gap-6">
            {[0, 1, 2].map((column) => (
                <div key={column} className="flex flex-col gap-4">
                    <div
                        data-placeholder="column-head"
                        aria-hidden="true"
                        className="h-9 rounded-md bg-muted lg:h-12"
                    />
                    <div
                        data-placeholder="card"
                        aria-hidden="true"
                        className="h-44 rounded-lg border border-border bg-muted lg:h-56"
                    />
                </div>
            ))}
        </div>
    );
}
