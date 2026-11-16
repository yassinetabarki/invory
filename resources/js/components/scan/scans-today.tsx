import { router } from '@inertiajs/react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { Callout } from '@/components/shared/callout';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useAppSettings } from '@/hooks/use-app-settings';
import { formatCount } from '@/lib/format';
import type { ScanToday } from '@/types/domain';

/** The newest scans listed before "Show all N scans". */
const SHOWN = 10;

/** "09:05": the time of a scan, in the reader's clock. */
function time(iso: string, locale: string): string {
    return new Intl.DateTimeFormat(locale, {
        hour: '2-digit',
        minute: '2-digit',
    }).format(new Date(iso));
}

function Frame({ count, children }: { count?: number; children: ReactNode }) {
    const { locale } = useAppSettings();

    return (
        <section aria-labelledby="scans-today" className="flex flex-col gap-2">
            <h2 id="scans-today" className="font-semibold">
                Your scans today
                {count !== undefined && ` · ${formatCount(count, locale)}`}
            </h2>
            {children}
        </section>
    );
}

/**
 * "Your scans today · 4" (INV-15, INV-17, AC-4): this member's scans since midnight, newest first, each with the units it moved
 * ("1 unit" for a unit label, "5 units" for a ticket). The newest 10, then **Show all 37 scans** (the rest of the lines the server sent).
 */
export function ScansToday({
    scans,
}: {
    scans: { count: number; lines: ScanToday[] };
}) {
    const { locale } = useAppSettings();
    const [all, setAll] = useState(false);
    const lines = all ? scans.lines : scans.lines.slice(0, SHOWN);

    return (
        <Frame count={scans.count}>
            {scans.lines.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                    No scan yet today.
                </p>
            ) : (
                <>
                    <div className="rounded-xl border">
                        <table className="w-full text-sm">
                            <thead className="text-left text-muted-foreground">
                                <tr className="border-b">
                                    <th scope="col" className="p-3 font-medium">
                                        Scan
                                    </th>
                                    <th scope="col" className="p-3 font-medium">
                                        Units
                                    </th>
                                    <th
                                        scope="col"
                                        className="p-3 text-right font-medium"
                                    >
                                        Time
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {lines.map((scan, index) => (
                                    <tr
                                        key={`${scan.number}-${scan.at}-${index}`}
                                    >
                                        <td className="min-w-0 p-3 break-words">
                                            <span className="font-mono">
                                                {scan.number}
                                            </span>{' '}
                                            · {scan.product}{' '}
                                            <span className="text-muted-foreground">
                                                → {scan.to}
                                            </span>
                                        </td>
                                        <td className="p-3 whitespace-nowrap tabular-nums">
                                            {formatCount(scan.units, locale)}{' '}
                                            {scan.units === 1
                                                ? 'unit'
                                                : 'units'}
                                        </td>
                                        <td className="p-3 text-right">
                                            <time
                                                dateTime={scan.at}
                                                className="text-muted-foreground tabular-nums"
                                            >
                                                {time(scan.at, locale)}
                                            </time>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {!all && scans.lines.length > SHOWN && (
                        <Button
                            type="button"
                            variant="outline"
                            className="w-fit max-sm:h-11"
                            onClick={() => setAll(true)}
                        >
                            Show all {formatCount(scans.lines.length, locale)}{' '}
                            scans
                        </Button>
                    )}
                </>
            )}
        </Frame>
    );
}

/** While the deferred list loads: the heading and 3 placeholder lines. */
export function ScansTodayLoading() {
    return (
        <Frame>
            <div
                role="status"
                aria-label="Loading your scans"
                className="flex flex-col gap-2"
            >
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
            </div>
        </Frame>
    );
}

/** "Couldn't load your scans. Try again.": reads the list again (the focus stays on the button while it reloads). */
export function ScansTodayError({ reloading }: { reloading: boolean }) {
    return (
        <Frame>
            <Callout
                tone="danger"
                action={
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="aria-disabled:opacity-50 max-sm:h-11"
                        aria-disabled={reloading ? 'true' : undefined}
                        onClick={() => {
                            if (!reloading) {
                                router.reload({ only: ['scans_today'] });
                            }
                        }}
                    >
                        Try again
                    </Button>
                }
            >
                Couldn't load your scans. Try again.
            </Callout>
        </Frame>
    );
}
