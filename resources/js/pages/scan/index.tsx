import { Deferred, Head, useHttp } from '@inertiajs/react';
import { ScanQrCode } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { CameraReader, canUseCamera } from '@/components/scan/camera-reader';
import {
    FastScanSwitch,
    useFastScan,
} from '@/components/scan/fast-scan-switch';
import { postAtOnce, ScanResultCard } from '@/components/scan/scan-result-card';
import type { ScanOutcome } from '@/components/scan/scan-result-card';
import {
    postScan,
    ScanConfirmWindow,
    scanCode,
} from '@/components/scan/scan-confirm';
import {
    ScansToday,
    ScansTodayError,
    ScansTodayLoading,
} from '@/components/scan/scans-today';
import {
    arrival,
    useHoldUntilLoaded,
} from '@/components/scan/use-link-arrival';
import { useScanQueue } from '@/components/scan/use-scan-queue';
import { PageHeader } from '@/components/shared/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { useIsMobile } from '@/hooks/use-mobile';
import { index, lookup } from '@/routes/scan';
import type {
    ScanConfirm,
    ScanIndexProps,
    ScanLookupResult,
} from '@/types/domain';

/** The refusal the page opened with (a link to a code that can't move anything), or an idle slot. */
function initial(props: ScanIndexProps): ScanOutcome {
    return props.refusal
        ? { kind: 'refused', text: props.refusal }
        : { kind: 'idle' };
}

/** The line a confirm gets when the switch is On but the unit or batch was just moved (INV-34, AC-4). */
const JUST_MOVED =
    '"Move units as soon as I scan" is on, but this was just moved, so Invory asks first.';

/** A scan waiting its turn on the switch-On path (AC-8): a code typed or read, or the move a QR link opened the page with. */
type Job = { typed: string } | { move: ScanConfirm };

/** A unit label's link, or a unit typed as B-0147-03, b-0147-3, B147-3 or 147-3: the lookup failure then names a unit, not a ticket. */
function isUnitEntry(typed: string): boolean {
    return /\/scan\/u\//i.test(typed) || /^b?-?\d+-\d+$/i.test(typed);
}

/**
 * Scan (INV-15, INV-17, INV-34, ADR-0024, ADR-0031, ADR-0032): a phone's camera, a USB or Bluetooth scanner (which types like a
 * keyboard, ending with Enter) or a typed batch or unit number finds a ticket's batch or one unit. With the switch On (the device's
 * first state) it moves to its next phase or into stock at once, unless it was just moved; with it Off, one confirm does. Opened from
 * a ticket's or a unit label's QR link, the page starts with that confirm. After a move the field is empty and ready for the next scan.
 */
export default function Scan(props: ScanIndexProps) {
    const { scans_today: scansToday } = props;
    const isMobile = useIsMobile();
    const { get } = useHttp<Record<string, never>, ScanLookupResult>();
    const [fast, setFast] = useFastScan();
    // Read once, as the page opens: the confirm of a link that moves on arrival never opens, not even for a frame.
    const [arriving] = useState(() => arrival(props, fast));
    const [entry, setEntry] = useState('');
    const [confirm, setConfirm] = useState<ScanConfirm | null>(
        arriving?.move ? null : props.confirm,
    );
    const [finding, setFinding] = useState(false);
    const [processing, setProcessing] = useState(false);
    const [refusal, setRefusal] = useState<string | null>(null);
    const [failure, setFailure] = useState<string | null>(null);
    const [notice, setNotice] = useState<string | null>(null);
    const [camera, setCamera] = useState(() => canUseCamera());
    const [outcome, setOutcome] = useState<ScanOutcome>(() =>
        arriving?.move
            ? { kind: 'waiting', code: scanCode(arriving.move) }
            : initial(props),
    );
    const field = useRef<HTMLInputElement>(null);
    const arrived = useRef(false);
    // A move is held until the page's deferred read is over, 5 seconds at most (see useHoldUntilLoaded).
    const hold = useHoldUntilLoaded('scans_today', scansToday !== undefined);
    // Every scan with the switch On goes through this one queue, one at a time; it waits while a confirm is open.
    const enqueue = useScanQueue<Job>(runJob, confirm !== null);
    const showCamera = isMobile && camera;
    // The one slot for every outcome, in both modes: under the camera, or under the field with no camera.
    const slot = (
        <ScanResultCard
            outcome={outcome}
            fast={fast}
            onRetry={retryFind}
            onDismiss={dismiss}
        />
    );

    function ready() {
        setEntry('');
        setRefusal(null);
        setFailure(null);
        setNotice(null);
        window.setTimeout(() => field.current?.focus(), 0);
    }

    /**
     * `keepNotice` keeps the phases notice; `ask` opens the confirm even when the switch is On (the unit or batch was just moved).
     * `done` says the lookup is a job of the queue: with the switch On it moves a clear code at once, and it calls `done` when the job
     * is over (the post's finish, or here when nothing moves).
     */
    function find(
        raw: string,
        {
            keepNotice = false,
            ask = false,
            done,
        }: { keepNotice?: boolean; ask?: boolean; done?: () => void } = {},
    ) {
        const typed = raw.trim();

        if (typed === '') {
            field.current?.focus();
            done?.();

            return;
        }

        setFinding(true);
        setRefusal(null);
        setFailure(null);

        if (!keepNotice) {
            setNotice(null);
        }

        get(lookup.url({ query: { q: typed } }))
            .then(
                (result) => {
                    const next = result.confirm;

                    if (!done) {
                        setEntry('');
                    }

                    // On, a ticket or a unit label with nothing to warn about moves at once; anything else asks first.
                    if (done && fast && !ask && next && !next.warning) {
                        setConfirm(null);
                        moveAtOnce(next, done);

                        return;
                    }

                    // A confirm opens its window; a code that can't move anything is the slot's refusal, replacing the last card.
                    setConfirm(next);
                    setOutcome(
                        next
                            ? { kind: 'idle' }
                            : { kind: 'refused', text: result.refusal ?? '' },
                    );

                    // The field is ready again (a phone keeps the camera, and no keyboard pops up).
                    if (!next && !showCamera) {
                        field.current?.focus();
                    }

                    done?.();
                },
                () => {
                    setConfirm(null);
                    setOutcome({
                        kind: 'error',
                        text: `Couldn't load ${isUnitEntry(typed) ? 'unit' : 'ticket'} ${typed}. Try again.`,
                        entry: typed,
                    });
                    done?.();
                },
            )
            .finally(() => setFinding(false));
    }

    // One post per visit, even in React's strict-mode double effect: the ref says the link was already handled.
    useEffect(() => {
        if (!arriving || arrived.current) {
            return;
        }

        arrived.current = true;
        toast.info(`Scanned ${arriving.code}.`);

        if (arriving.move) {
            enqueue({ move: arriving.move });
        }
    });

    /** A scan: with the switch On it joins the queue and the field is free for the next one; Off, one confirm as before. */
    function scan(raw: string) {
        // A scan made while a confirm is open is not applied, and not held for later: only a tap on the confirm moves anything (AC-4).
        if (confirm !== null) {
            setEntry('');

            return;
        }

        if (!fast) {
            find(raw);
        } else if (raw.trim() === '') {
            field.current?.focus();
        } else {
            setEntry('');
            enqueue({ typed: raw });
        }
    }

    /** The queue's turn for one scan: its lookup, then its post; `done` lets the next scan start. */
    function runJob(job: Job, done: () => void) {
        if ('move' in job) {
            moveAtOnce(job.move, done, true);
        } else {
            find(job.typed, { done });
        }
    }

    /** The switch is On and the ticket or unit has nothing to warn about: show the waiting card and post, with no confirm. `replace` for a link that moves on arrival. */
    function moveAtOnce(next: ScanConfirm, done: () => void, replace = false) {
        setOutcome({ kind: 'waiting', code: scanCode(next) });
        hold(() => sendMove(next, replace, done));
    }

    function sendMove(next: ScanConfirm, replace: boolean, done: () => void) {
        const code = scanCode(next);
        let answered = false;
        let recent = false;

        postAtOnce(
            next,
            {
                onMoved: (result) => {
                    answered = true;
                    setOutcome({ kind: 'done', result, to: next.to_name });
                },
                onRefused: (text) => {
                    answered = true;
                    setOutcome({ kind: 'refused', text });
                },
                onRecent: () => {
                    answered = true;
                    recent = true;
                    setOutcome({ kind: 'idle' });
                },
                onFailed: () => {
                    answered = true;
                    setOutcome({
                        kind: 'error',
                        text: `Couldn't move ${code}. Check the connection and try again.`,
                        entry: code,
                    });
                },
                onFinish: () => {
                    // Finished with neither an error nor a result: the card can't say whether it moved (AC-8).
                    if (!answered) {
                        setOutcome((last) =>
                            last.kind === 'waiting'
                                ? { kind: 'unsure', code }
                                : last,
                        );
                    }

                    if (!showCamera) {
                        field.current?.focus();
                    }

                    if (recent) {
                        // Looks it up again: the server's warning then opens the confirm, and the queue goes on once that is closed.
                        find(code, { ask: true, done });
                    } else {
                        done();
                    }
                },
            },
            replace,
        );
    }

    /** Try again on a card: the code is looked up again, never posted again, so a move that did go through then asks first. */
    function retryFind(code: string) {
        if (fast || !finding) {
            scan(code);
        }
    }

    /** Scan another: the card goes and the field is ready. */
    function dismiss() {
        setOutcome({ kind: 'idle' });
        ready();
    }

    function move() {
        if (!confirm) {
            return;
        }

        setProcessing(true);
        setRefusal(null);
        setFailure(null);
        postScan(confirm, {
            fast: false,
            onSuccess: () => {
                setConfirm(null);
                ready();
            },
            onError: (kind, message) => {
                if (kind === 'phases') {
                    // The button relabels with the fresh next step; nothing has moved.
                    setNotice(message);
                    find(scanCode(confirm), { keepNotice: true });
                } else if (kind === 'moved') {
                    setRefusal(message);
                } else {
                    setFailure(message);
                }
            },
            onFinish: () => setProcessing(false),
        });
    }

    function retry() {
        if (confirm && !finding) {
            // Looks the code up again, never repeats the move: one that did go through then asks first, or says it is done.
            find(scanCode(confirm));
        }
    }

    function close() {
        setConfirm(null);
        ready();
    }

    return (
        <>
            <Head title="Scan" />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <PageHeader title="Scan" />

                <div className="flex max-w-xl flex-col gap-4">
                    <FastScanSwitch on={fast} onChange={setFast} />

                    {showCamera && (
                        <>
                            <CameraReader
                                paused={confirm !== null}
                                onRead={scan}
                                onUnavailable={() => setCamera(false)}
                            />
                            {slot}
                        </>
                    )}

                    <form
                        noValidate
                        className="flex flex-col gap-2"
                        onSubmit={(event) => {
                            event.preventDefault();
                            scan(entry);
                        }}
                    >
                        <Label htmlFor="scan-entry">
                            {showCamera
                                ? 'Or type the batch or unit number'
                                : 'Scan or type a batch or unit number'}
                        </Label>
                        <div className="flex flex-col gap-2 sm:flex-row">
                            <div className="relative flex-1">
                                <ScanQrCode
                                    aria-hidden="true"
                                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                                />
                                <Input
                                    ref={field}
                                    id="scan-entry"
                                    autoFocus={!showCamera}
                                    autoComplete="off"
                                    autoCapitalize="characters"
                                    spellCheck={false}
                                    className="h-11 pl-9 font-mono sm:h-9"
                                    aria-describedby="scan-hint"
                                    value={entry}
                                    onChange={(event) =>
                                        setEntry(event.target.value)
                                    }
                                />
                            </div>
                            <Button
                                type="submit"
                                variant="outline"
                                className="max-sm:h-11 max-sm:w-full"
                                disabled={finding && !fast}
                            >
                                {finding && <Spinner />}
                                Find
                            </Button>
                        </div>
                        <p
                            id="scan-hint"
                            className="text-sm text-muted-foreground"
                        >
                            {fast
                                ? 'A scanner works like typing. Each ticket or unit label moves at once.'
                                : 'A scanner works like typing. Each ticket or unit label opens its move to confirm.'}
                        </p>
                    </form>

                    {!showCamera && slot}

                    <Deferred
                        data="scans_today"
                        fallback={<ScansTodayLoading />}
                        rescue={({ reloading }) => (
                            <ScansTodayError reloading={reloading} />
                        )}
                    >
                        {({ reloading }) =>
                            scansToday ? (
                                <ScansToday scans={scansToday} />
                            ) : (
                                <ScansTodayError reloading={reloading} />
                            )
                        }
                    </Deferred>
                </div>
            </div>

            <ScanConfirmWindow
                confirm={confirm}
                refusal={refusal}
                notice={notice}
                failure={failure}
                switchLine={fast && confirm?.warning ? JUST_MOVED : null}
                processing={processing}
                onConfirm={move}
                onRetry={retry}
                onClose={close}
            />
        </>
    );
}

Scan.layout = {
    breadcrumbs: [{ title: 'Scan', href: index() }],
};
