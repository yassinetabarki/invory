import { Deferred, Head, useHttp } from '@inertiajs/react';
import { ScanQrCode } from 'lucide-react';
import { useRef, useState } from 'react';
import { CameraReader, canUseCamera } from '@/components/scan/camera-reader';
import {
    FastScanSwitch,
    useFastScan,
} from '@/components/scan/fast-scan-switch';
import {
    postUnitAtOnce,
    ScanResultCard,
} from '@/components/scan/scan-result-card';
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

/** The line a unit's confirm gets when the switch is On but the unit was just moved (INV-17, AC-8). */
const JUST_MOVED =
    '"Move units as soon as I scan" is on, but this unit was just moved, so Invory asks first.';

/** A unit label's link, or a unit typed as B-0147-03, b-0147-3, B147-3 or 147-3: the lookup failure then names a unit, not a ticket. */
function isUnitEntry(typed: string): boolean {
    return /\/scan\/u\//i.test(typed) || /^b?-?\d+-\d+$/i.test(typed);
}

/**
 * Scan (INV-15, INV-17, AC-3 to AC-7, AC-9, ADR-0024, ADR-0031): a phone's camera, a USB or Bluetooth scanner (which types like a
 * keyboard, ending with Enter) or a typed batch or unit number finds a ticket's batch or one unit; one confirm moves it to its next
 * phase or puts it in stock. Opened from a ticket's or a unit label's QR link, the page starts with that confirm. After a move the
 * field is empty and ready for the next scan.
 */
export default function Scan(props: ScanIndexProps) {
    const { scans_today: scansToday } = props;
    const isMobile = useIsMobile();
    const { get } = useHttp<Record<string, never>, ScanLookupResult>();
    const [entry, setEntry] = useState('');
    const [confirm, setConfirm] = useState<ScanConfirm | null>(props.confirm);
    const [finding, setFinding] = useState(false);
    const [processing, setProcessing] = useState(false);
    const [refusal, setRefusal] = useState<string | null>(null);
    const [failure, setFailure] = useState<string | null>(null);
    const [notice, setNotice] = useState<string | null>(null);
    const [camera, setCamera] = useState(() => canUseCamera());
    const [fast, setFast] = useFastScan();
    const [outcome, setOutcome] = useState<ScanOutcome>(() => initial(props));
    const field = useRef<HTMLInputElement>(null);
    const showCamera = isMobile && camera;
    // The unit's confirm names the switch when it is the warning (not the switch) that asks first.
    const dialogConfirm =
        confirm && fast && confirm.kind === 'unit' && confirm.warning
            ? {
                  ...confirm,
                  note: [confirm.note, JUST_MOVED].filter(Boolean).join(' '),
              }
            : confirm;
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

    /** `keepNotice` keeps the phases notice; `ask` opens the confirm even when the switch is On (the unit was just moved). */
    function find(raw: string, { keepNotice = false, ask = false } = {}) {
        const typed = raw.trim();

        if (typed === '') {
            field.current?.focus();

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

                    setEntry('');

                    // On, a unit label with nothing to warn about moves at once; anything else asks first.
                    if (
                        fast &&
                        !ask &&
                        next?.kind === 'unit' &&
                        !next.warning
                    ) {
                        setConfirm(null);
                        moveAtOnce(next);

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
                },
                () => {
                    setConfirm(null);
                    setOutcome({
                        kind: 'error',
                        text: `Couldn't load ${isUnitEntry(typed) ? 'unit' : 'ticket'} ${typed}. Try again.`,
                        entry: typed,
                    });
                },
            )
            .finally(() => setFinding(false));
    }

    /** The switch is On and the unit has nothing to warn about: post it with no confirm and show the result card. */
    function moveAtOnce(next: ScanConfirm) {
        const code = scanCode(next);

        setOutcome({ kind: 'waiting', code });
        postUnitAtOnce(next, {
            onMoved: (result) =>
                setOutcome({ kind: 'done', result, to: next.to_name }),
            onRefused: (text) => setOutcome({ kind: 'refused', text }),
            // Looks it up again: the server's warning then opens the confirm.
            onRecent: () => {
                setOutcome({ kind: 'idle' });
                find(code, { ask: true });
            },
            onFailed: () =>
                setOutcome({
                    kind: 'error',
                    text: `Couldn't move ${code}. Check the connection and try again.`,
                    entry: code,
                }),
            onFinish: () => {
                setOutcome((last) =>
                    last.kind === 'waiting' ? { kind: 'idle' } : last,
                );

                if (!showCamera) {
                    field.current?.focus();
                }
            },
        });
    }

    /** Try again on a card: the code is looked up again, never posted again, so a move that did go through then asks first. */
    function retryFind(code: string) {
        if (!finding) {
            find(code);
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
                    <FastScanSwitch
                        on={fast}
                        onChange={(next) => {
                            setFast(next);
                            setOutcome({ kind: 'idle' });
                        }}
                    />

                    {showCamera && (
                        <>
                            <CameraReader
                                paused={confirm !== null}
                                onRead={(value) => find(value)}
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
                            find(entry);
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
                                disabled={finding}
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
                                ? 'A scanner works like typing. Unit labels move at once; a ticket opens its move to confirm.'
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
                confirm={dialogConfirm}
                refusal={refusal}
                notice={notice}
                failure={failure}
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
