import { useState } from 'react';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';

const STORAGE_KEY = 'invory.scan.fast';

/** The help sentence under the label, for Off and for On. */
const HELP = {
    off: 'Off: every scan asks you to confirm first. Remembered on this device.',
    on: 'On: a ticket or a unit label moves at once, with no confirm. Remembered on this device.',
};

/** Read when the page opens: On unless this device saved Off; On too when the browser can't be read (private window, blocked storage). */
function remembered(): boolean {
    try {
        return window.localStorage.getItem(STORAGE_KEY) !== 'off';
    } catch {
        return true;
    }
}

/**
 * "Move units as soon as I scan" (INV-17, AC-8; INV-34, AC-1, AC-6): On at first, Off only where someone turned it Off, kept on this
 * device only. Changing it moves nothing. Every read and write of the storage is guarded: the switch works for the visit even when
 * nothing can be kept.
 */
export function useFastScan(): [boolean, (on: boolean) => void] {
    const [on, setOn] = useState(remembered);

    function change(next: boolean) {
        setOn(next);

        try {
            window.localStorage.setItem(STORAGE_KEY, next ? 'on' : 'off');
        } catch {
            // Not kept on this device; it still applies until the page is left.
        }
    }

    return [on, change];
}

type FastScanSwitchProps = {
    on: boolean;
    onChange: (on: boolean) => void;
};

/**
 * The first row of the Scan page: a real switch, the whole 64 px row its target (a label around it). Named "Move units as soon as I
 * scan", it reads on or off and its help sentence; the word Off / On in the pill and the polite announcement say it without colour.
 */
export function FastScanSwitch({ on, onChange }: FastScanSwitchProps) {
    const [announcement, setAnnouncement] = useState('');

    return (
        <>
            <label
                htmlFor="fast-scan"
                className={cn(
                    'flex min-h-16 cursor-pointer items-center gap-3 rounded-xl border px-4 py-3',
                    on ? 'border-primary bg-info' : 'bg-background',
                )}
            >
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="flex flex-wrap items-center gap-2">
                        <span id="fast-scan-label" className="font-medium">
                            Move units as soon as I scan
                        </span>
                        <span
                            className={cn(
                                'rounded-full px-2 py-0.5 text-xs font-semibold',
                                on
                                    ? 'bg-primary text-primary-foreground'
                                    : 'border bg-muted text-muted-foreground',
                            )}
                        >
                            {on ? 'On' : 'Off'}
                        </span>
                    </span>
                    <span
                        id="fast-scan-help"
                        className="text-sm text-muted-foreground"
                    >
                        {on ? HELP.on : HELP.off}
                    </span>
                </span>
                <Switch
                    id="fast-scan"
                    checked={on}
                    aria-labelledby="fast-scan-label"
                    aria-describedby="fast-scan-help"
                    onCheckedChange={(next) => {
                        onChange(next);
                        setAnnouncement(
                            next
                                ? 'Scans now move units at once.'
                                : 'Scans now ask first.',
                        );
                    }}
                />
            </label>
            <p role="status" className="sr-only">
                {announcement}
            </p>
        </>
    );
}
