import { Link, router } from '@inertiajs/react';
import { Callout } from '@/components/shared/callout';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useAppSettings } from '@/hooks/use-app-settings';
import { index as restocks } from '@/routes/restocks';
import { store as storeBatch } from '@/routes/scan/batches';
import { store as storeUnit } from '@/routes/scan/units';
import { progressUrl } from '@/components/production/progress-address';
import type {
    ScanBatchFormData,
    ScanConfirm,
    ScanResult,
    ScanUnitFormData,
} from '@/types/domain';

/**
 * What the one result slot of the Scan page shows (INV-17, AC-8, AC-9; INV-34), whatever the switch says: a unit or a batch moving at
 * once, its result, a refusal, or an error with the code to look up again.
 */
export type ScanOutcome =
    | { kind: 'idle' }
    | { kind: 'waiting'; code: string }
    /** The move was sent and finished, but no result came back (AC-8): "B-0147-04 may have moved. Check Your scans today." */
    | { kind: 'unsure'; code: string }
    /** `to` is the name of the step moved to ("Finishing"): the server's result names the step by id only. */
    | { kind: 'done'; result: ScanResult; to: string }
    | { kind: 'refused'; text: string }
    /** "Couldn't move …" / "Couldn't load …": **Try again** looks `entry` up again. */
    | { kind: 'error'; text: string; entry: string };

/** "09:05": the time of the move, in the reader's clock. */
function time(iso: string, locale: string): string {
    return new Intl.DateTimeFormat(locale, {
        hour: '2-digit',
        minute: '2-digit',
    }).format(new Date(iso));
}

const LINK =
    'inline-flex min-h-11 items-center underline underline-offset-2 sm:min-h-0';

/**
 * The one result slot, under the camera (under the field with no camera), in both switch modes: each outcome replaces the last. The
 * waiting, moved and idle cards are read politely from a region that exists before the first result; a refusal and an error are
 * alerts. An icon and words carry every outcome, never the colour alone. With the switch On a refusal is titled "Not moved" and the
 * field is already ready; with it Off the refusal offers **Scan another** (`onDismiss`).
 */
export function ScanResultCard({
    outcome,
    fast,
    onRetry,
    onDismiss,
}: {
    outcome: ScanOutcome;
    fast: boolean;
    onRetry: (entry: string) => void;
    onDismiss: () => void;
}) {
    const { locale } = useAppSettings();

    return (
        <div className="contents">
            {/* Empty, the region takes no room of its own (it cancels one flex gap) but stays in the page for screen readers. */}
            <div role="status" aria-live="polite" className="empty:-mt-4">
                {outcome.kind === 'idle' && fast && (
                    <p className="px-1 text-sm text-muted-foreground">
                        Ready. Scan the next ticket or unit label.
                    </p>
                )}
                {outcome.kind === 'waiting' && (
                    <div className="flex items-center gap-3 rounded-lg bg-info px-4 py-3 text-sm text-info-foreground">
                        <Spinner
                            role="presentation"
                            aria-hidden="true"
                            className="size-5 shrink-0"
                        />
                        Moving {outcome.code} …
                    </div>
                )}
                {outcome.kind === 'unsure' && (
                    <Callout tone="info" role="note">
                        {outcome.code} may have moved. Check Your scans today.
                    </Callout>
                )}
                {outcome.kind === 'done' && (
                    <Callout
                        tone="success"
                        role="note"
                        title={outcome.result.title}
                    >
                        <div className="mt-1 flex flex-col gap-1">
                            <span>{outcome.result.line}</span>
                            <time
                                dateTime={outcome.result.at}
                                className="tabular-nums opacity-80"
                            >
                                {time(outcome.result.at, locale)}
                            </time>
                            {outcome.result.kind === 'moved' &&
                                outcome.result.phase !== null && (
                                    <Link
                                        className={LINK}
                                        href={progressUrl(
                                            { product: null, colour: null },
                                            outcome.result.phase,
                                        )}
                                    >
                                        Wrong{' '}
                                        {outcome.result.subject === 'batch'
                                            ? 'batch'
                                            : 'unit'}
                                        ? Move it back on Progress ›{' '}
                                        {outcome.to}.
                                    </Link>
                                )}
                            {outcome.result.kind === 'stocked' &&
                                outcome.result.restock_id !== null && (
                                    <>
                                        <Link
                                            className={LINK}
                                            href={restocks({
                                                query: {
                                                    restock:
                                                        outcome.result
                                                            .restock_id,
                                                },
                                            })}
                                        >
                                            See the restock
                                        </Link>
                                        <Link
                                            className={LINK}
                                            href={restocks({
                                                query: {
                                                    restock:
                                                        outcome.result
                                                            .restock_id,
                                                },
                                            })}
                                        >
                                            Wrong{' '}
                                            {outcome.result.subject === 'batch'
                                                ? 'batch'
                                                : 'unit'}
                                            ? Undo the restock.
                                        </Link>
                                    </>
                                )}
                        </div>
                    </Callout>
                )}
            </div>
            {outcome.kind === 'refused' && (
                <Callout
                    tone="danger"
                    title={fast ? 'Not moved' : undefined}
                    action={
                        fast ? undefined : (
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="max-sm:h-11"
                                onClick={onDismiss}
                            >
                                Scan another
                            </Button>
                        )
                    }
                >
                    {outcome.text}
                </Callout>
            )}
            {outcome.kind === 'error' && (
                <Callout
                    tone="danger"
                    action={
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="max-sm:h-11"
                            onClick={() => onRetry(outcome.entry)}
                        >
                            Try again
                        </Button>
                    }
                >
                    {outcome.text}
                </Callout>
            )}
        </div>
    );
}

type AtOnceHandlers = {
    /** The server moved the unit or batch and sent its `scan_result`. */
    onMoved: (result: ScanResult) => void;
    /** Nothing moved, and the sentence says why (`moved`, `phases` or `units`). */
    onRefused: (text: string) => void;
    /** The unit or batch moved less than 2 minutes ago: the page asks first. */
    onRecent: () => void;
    /** The move could not be sent. */
    onFailed: () => void;
    onFinish: () => void;
};

/**
 * Moves a unit or a whole batch at once (`fast: true`, no confirm): what its confirm showed is posted, and the server answers with the
 * result card's data as a flash, or refuses. A unit label goes to `scan.units.store`, a ticket to `scan.batches.store`. `replace`
 * takes the place of the QR link in the browser history (a link that moves on arrival), so going back never moves it again.
 */
export function postAtOnce(
    confirm: ScanConfirm,
    handlers: AtOnceHandlers,
    replace = false,
): void {
    const unit = confirm.unit;
    const body: ScanUnitFormData | ScanBatchFormData = unit
        ? { from: confirm.from, to: confirm.to, fast: true }
        : {
              from: confirm.from,
              to: confirm.to,
              units: confirm.units,
              fast: true,
          };
    const failed = () => {
        handlers.onFailed();

        return false;
    };

    router.post(
        unit ? storeUnit.url(unit.id) : storeBatch.url(confirm.batch_id),
        body,
        {
            preserveScroll: true,
            preserveState: true,
            replace,
            onFlash: (flash) => {
                const result = (flash as { scan_result?: ScanResult })
                    .scan_result;

                if (result) {
                    handlers.onMoved(result);
                }
            },
            onError: (errors) => {
                const refusal = errors.moved ?? errors.phases ?? errors.units;

                if (errors.recent) {
                    handlers.onRecent();
                } else if (refusal) {
                    handlers.onRefused(refusal);
                } else {
                    handlers.onFailed();
                }
            },
            onNetworkError: failed,
            onHttpException: failed,
            onFinish: handlers.onFinish,
        },
    );
}
