import { router } from '@inertiajs/react';
import { Check, TriangleAlert } from 'lucide-react';
import { Fragment, useRef } from 'react';
import type { ReactNode } from 'react';
import { Callout } from '@/components/shared/callout';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { Spinner } from '@/components/ui/spinner';
import { useAppSettings } from '@/hooks/use-app-settings';
import { useIsMobile } from '@/hooks/use-mobile';
import { formatCount, formatDate } from '@/lib/format';
import { store } from '@/routes/scan/batches';
import { store as storeUnit } from '@/routes/scan/units';
import type {
    ScanBatchFormData,
    ScanConfirm,
    ScanUnitFormData,
} from '@/types/domain';

/** "Move to Finishing?" · "Put 4 units in stock?" · "Put 1 unit in stock?" */
export function confirmTitle(confirm: ScanConfirm, locale: string): string {
    return confirm.to === 'stock'
        ? `Put ${units(confirm.units, locale)} in stock?`
        : `Move to ${confirm.to_name}?`;
}

/** "Move 4 units to Finishing" · "Move 1 unit to Sewing" · "Put 1 unit in stock" */
export function confirmButton(confirm: ScanConfirm, locale: string): string {
    return confirm.to === 'stock'
        ? `Put ${units(confirm.units, locale)} in stock`
        : `Move ${units(confirm.units, locale)} to ${confirm.to_name}`;
}

function units(count: number, locale: string): string {
    return `${formatCount(count, locale)} ${count === 1 ? 'unit' : 'units'}`;
}

/** "In cutting ✓ · Sewing (now) · **Finishing** · Put in stock" */
function PathLine({ confirm }: { confirm: ScanConfirm }) {
    return (
        <p className="text-sm text-muted-foreground">
            {confirm.path.map((step, index) => (
                <Fragment key={step.name}>
                    {index > 0 && ' · '}
                    {step.state === 'next' ? (
                        <strong className="text-foreground">{step.name}</strong>
                    ) : (
                        step.name
                    )}
                    {step.state === 'done' && (
                        <>
                            {' '}
                            <Check
                                aria-label="done"
                                className="inline size-3.5"
                            />
                        </>
                    )}
                    {step.state === 'now' && ' (now)'}
                </Fragment>
            ))}
        </p>
    );
}

type ScanConfirmProps = {
    confirm: ScanConfirm | null;
    /** The server's refusal of this confirm ("B-0147 has moved since you scanned it: …"), shown in place of the move. */
    refusal: string | null;
    /** A notice that keeps the button: "The phases have changed since you scanned. B-0147 now goes to Quality check." */
    notice: string | null;
    /** "Couldn't move B-0147-04. Check the connection and try again.": the move button gives way to Try again, which looks the code up again. */
    failure: string | null;
    /** With the switch On, the line saying why it asks anyway; its own part, after the warning and before the batch note (INV-34, AC-4). */
    switchLine?: string | null;
    processing: boolean;
    onConfirm: () => void;
    onRetry: () => void;
    onClose: () => void;
};

/**
 * The scan confirm (INV-15, INV-17, AC-4): one per scan, a ticket's or one unit's, it never moves anything by itself and never times
 * out. A dialog on a laptop, a sheet from the bottom on a phone with its buttons one under another.
 */
export function ScanConfirmWindow({
    confirm,
    refusal,
    notice,
    failure,
    switchLine,
    processing,
    onConfirm,
    onRetry,
    onClose,
}: ScanConfirmProps) {
    const { locale } = useAppSettings();
    const isMobile = useIsMobile();
    const open = confirm !== null;
    const titleRef = useRef<HTMLHeadingElement>(null);

    if (!confirm) {
        return null;
    }

    // The just-moved confirm (INV-34, AC-4) opens with the keyboard on its title, not on the move button: a scanner's next keys and
    // Enter then press nothing. Any other confirm keeps the dialog's own first focus.
    const onOpenAutoFocus = switchLine
        ? (event: Event) => {
              event.preventDefault();
              titleRef.current?.focus();
          }
        : undefined;

    const title = confirmTitle(confirm, locale);
    const description =
        confirm.kind === 'unit' && confirm.unit ? (
            <>
                {confirm.unit.code} ·{' '}
                <strong>{units(confirm.units, locale)}</strong> ·{' '}
                {confirm.product} · {confirm.variant} · from batch{' '}
                {confirm.number}
            </>
        ) : (
            <>
                {confirm.number} ·{' '}
                <strong>{units(confirm.units, locale)}</strong> ·{' '}
                {confirm.product} · {confirm.variant} · started{' '}
                {formatDate(confirm.started_on, locale)}
            </>
        );
    const problem = refusal ?? failure ?? notice;
    // Only the middle scrolls on a short screen: the title and both buttons stay in view.
    const body: ReactNode = (
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto">
            <PathLine confirm={confirm} />
            {confirm.warning && !refusal && (
                <p
                    role="status"
                    className="flex items-start gap-2 rounded-md bg-amber-50 p-2 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-100"
                >
                    <TriangleAlert
                        aria-hidden="true"
                        className="mt-0.5 size-4 shrink-0"
                    />
                    {confirm.warning}
                </p>
            )}
            {switchLine && !refusal && (
                <p className="text-sm text-muted-foreground">{switchLine}</p>
            )}
            {confirm.note && <Callout tone="info">{confirm.note}</Callout>}
            {confirm.shelf && (
                <p className="text-sm">
                    Adds to your finished stock:{' '}
                    {confirm.variant.replace(' · ', ' ')} goes from{' '}
                    {formatCount(confirm.shelf.now, locale)} to{' '}
                    {formatCount(confirm.shelf.after, locale)}.
                </p>
            )}
            {problem && <Callout tone="danger">{problem}</Callout>}
        </div>
    );
    const buttons = refusal ? (
        <Button type="button" className="h-14 w-full" onClick={onClose}>
            Scan another
        </Button>
    ) : (
        <>
            {failure ? (
                <Button
                    type="button"
                    className="h-14 w-full text-base"
                    onClick={onRetry}
                >
                    Try again
                </Button>
            ) : (
                <Button
                    type="button"
                    className="h-14 w-full text-base"
                    disabled={processing}
                    onClick={onConfirm}
                >
                    {processing && <Spinner />}
                    {confirmButton(confirm, locale)}
                </Button>
            )}
            <Button
                type="button"
                variant="outline"
                className="h-11 w-full"
                disabled={processing}
                onClick={onClose}
            >
                Not now
            </Button>
        </>
    );

    if (isMobile) {
        return (
            <Sheet open={open} onOpenChange={(next) => !next && onClose()}>
                <SheetContent
                    side="bottom"
                    className="max-h-[100dvh] gap-4 p-4"
                    onOpenAutoFocus={onOpenAutoFocus}
                >
                    <SheetHeader className="shrink-0 p-0">
                        <SheetTitle
                            ref={titleRef}
                            tabIndex={-1}
                            className="outline-none"
                        >
                            {title}
                        </SheetTitle>
                        <SheetDescription>{description}</SheetDescription>
                    </SheetHeader>
                    {body}
                    <SheetFooter className="shrink-0 flex-col gap-2 p-0">
                        {buttons}
                    </SheetFooter>
                </SheetContent>
            </Sheet>
        );
    }

    return (
        <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
            <DialogContent
                className="flex max-h-[calc(100dvh-2rem)] flex-col"
                onOpenAutoFocus={onOpenAutoFocus}
            >
                <DialogHeader className="shrink-0">
                    <DialogTitle
                        ref={titleRef}
                        tabIndex={-1}
                        className="outline-none"
                    >
                        {title}
                    </DialogTitle>
                    <DialogDescription>{description}</DialogDescription>
                </DialogHeader>
                {body}
                <DialogFooter className="shrink-0 flex-col gap-2 sm:flex-col">
                    {buttons}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

/** What was scanned: "B-0147-04" for a unit, "B-0147" for a ticket. */
export function scanCode(confirm: ScanConfirm): string {
    return confirm.unit?.code ?? confirm.number;
}

/** "Couldn't move B-0147-04. Check the connection and try again." */
export function couldntMove(confirm: ScanConfirm): string {
    return `Couldn't move ${scanCode(confirm)}. Check the connection and try again.`;
}

/** What a ticket's button posts: what the confirm showed, so the server refuses anything that changed since. */
export function scanBody(confirm: ScanConfirm): ScanBatchFormData {
    return {
        from: confirm.from,
        to: confirm.to,
        units: confirm.units,
        fast: false,
    };
}

/**
 * Posts the confirm: a ticket moves its whole batch (`scan.batches.store`), a unit label moves that unit alone (`scan.units.store`;
 * `fast` says the device moved it without asking), either one a step on or into stock; then the page is `/scan` again. `onError` gets
 * the server's sentence and which kind it is: `moved` (nothing can move: Scan another), `phases` (look the code up again: the button
 * relabels) or `failed` (the move could not be sent: Try again).
 */
export function postScan(
    confirm: ScanConfirm,
    handlers: {
        fast?: boolean;
        onSuccess: () => void;
        onError: (kind: 'moved' | 'phases' | 'failed', message: string) => void;
        onFinish: () => void;
    },
): void {
    const unit = confirm.kind === 'unit' ? confirm.unit : null;
    const body: ScanBatchFormData | ScanUnitFormData = unit
        ? { from: confirm.from, to: confirm.to, fast: handlers.fast ?? false }
        : scanBody(confirm);

    router.post(
        unit ? storeUnit.url(unit.id) : store.url(confirm.batch_id),
        body,
        {
            preserveScroll: true,
            preserveState: true,
            onSuccess: handlers.onSuccess,
            onError: (errors) => {
                if (errors.phases) {
                    handlers.onError('phases', errors.phases);
                } else if (errors.moved ?? errors.units) {
                    handlers.onError('moved', errors.moved ?? errors.units);
                } else {
                    handlers.onError('failed', couldntMove(confirm));
                }
            },
            onNetworkError: () => {
                handlers.onError('failed', couldntMove(confirm));

                return false;
            },
            onHttpException: () => {
                handlers.onError('failed', couldntMove(confirm));

                return false;
            },
            onFinish: handlers.onFinish,
        },
    );
}
