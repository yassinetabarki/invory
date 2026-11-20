import { router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import type { ScanConfirm, ScanIndexProps } from '@/types/domain';

/**
 * A QR link opened with the switch On (INV-34, AC-5): the page says "Scanned B-0147-04." and moves the unit or batch at once, with no
 * confirm. A link whose confirm warns (it was just moved) opens the confirm instead, with no toast; a refusal gets the toast too.
 */
export function arrival(
    props: ScanIndexProps,
    fast: boolean,
): { code: string; move: ScanConfirm | null } | null {
    return fast && props.scanned && !props.confirm?.warning
        ? { code: props.scanned, move: props.confirm }
        : null;
}

/**
 * True while the deferred read `prop` of this page is still on its way. A move that redirects back to the page carries its result as a
 * session flash, and the server hands that flash to the first page response that follows: a deferred read that reaches it before the
 * redirect takes the flash away (Inertia drops the flash of a deferred read), so the result card never shows. A move therefore waits
 * for this to be false. `loaded` says the prop is already here; the page's own start and finish events keep it up to date, whatever way
 * the read ends (answered, rescued, cancelled or failed).
 */
export function useDeferredInFlight(prop: string, loaded: boolean): boolean {
    const [inFlight, setInFlight] = useState(!loaded);

    useEffect(() => {
        const stopStart = router.on('start', (event) => {
            if (event.detail.visit.only.includes(prop)) {
                setInFlight(true);
            }
        });
        const stopFinish = router.on('finish', (event) => {
            if (event.detail.visit.only.includes(prop)) {
                setInFlight(false);
            }
        });

        return () => {
            stopStart();
            stopFinish();
        };
    }, [prop]);

    return inFlight && !loaded;
}

/** The longest a move waits for the deferred read (INV-34, AC-8): after this it is sent anyway. */
export const DEFERRED_WAIT_MS = 5000;

/**
 * Sends a move once the deferred read `prop` is over (see `useDeferredInFlight`), but after `DEFERRED_WAIT_MS` at most, counted from
 * the moment the move is ready: a read that never answers must not hold a scan for ever. Returns `hold(send)`; one move is held at a
 * time (the scan queue sends the next only after this one finished). A page that is left sends nothing.
 */
export function useHoldUntilLoaded(
    prop: string,
    loaded: boolean,
): (send: () => void) => void {
    const inFlight = useDeferredInFlight(prop, loaded);
    const quiet = useRef(!inFlight);
    const held = useRef<(() => void) | null>(null);
    const timer = useRef<number | undefined>(undefined);
    const mounted = useRef(false);

    function release() {
        window.clearTimeout(timer.current);

        const send = held.current;

        held.current = null;

        if (send && mounted.current) {
            send();
        }
    }

    useEffect(() => {
        mounted.current = true;

        return () => {
            mounted.current = false;
        };
    }, []);

    useEffect(() => {
        quiet.current = !inFlight;

        if (!inFlight) {
            release();
        }
    });

    return (send) => {
        if (quiet.current) {
            send();

            return;
        }

        held.current = send;
        timer.current = window.setTimeout(release, DEFERRED_WAIT_MS);
    };
}
