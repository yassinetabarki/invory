import { Link, router, useHttp } from '@inertiajs/react';
import { TriangleAlert } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import type { FormEvent } from 'react';
import { progressUrl } from '@/components/production/progress-address';
import { ColourTag } from '@/components/shared/colour-tag';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { useAppSettings } from '@/hooks/use-app-settings';
import { useIsMobile } from '@/hooks/use-mobile';
import { formatCount, formatQuantity } from '@/lib/format';
import { cn } from '@/lib/utils';
import { show as pieceShow } from '@/routes/orders/lines/production/piece';
import { store as pieceStore } from '@/routes/orders/lines/production/pieces';
import type {
    OrderPieceOption,
    OrderPieceStart,
    PieceStarted,
} from '@/types/domain';

/** The order line this window was opened from (INV-42-k): the product is fixed and only its short rows are offered. */
type PieceTarget = { orderId: number; lineId: number };
type Pair = { colourId: number; sizeId: number };
type PieceErrors = { units?: string; submit?: string };

const NOTHING_TO_MAKE =
    'The shelf covers this unit now, or the order changed. Close and check the order.';
const LINE_GONE =
    'This product is no longer on the order. Close and check the order.';
const START_FAILED = "Couldn't start it. Try again.";

const optionKey = (option: OrderPieceOption) =>
    `${option.colour.id}:${option.size.id}`;

type StartPieceDialogProps = {
    open: boolean;
    /** INV-42-k: the order line this window was opened from. */
    fromOrder: PieceTarget | null;
    /** The line's product name (the order card has it; h does not send it); the title carries it. */
    productName: string;
    onClose: () => void;
};

/**
 * The line's short rows and the selected variant's 1-unit materials (`GET orders.lines.production.piece`): read when the window opens
 * and again for each pair chosen. The last answer stays on screen while the chosen pair is read; a stale answer is cancelled and
 * ignored. The start re-checks the line and the stock; its refusals keep the pair chosen.
 */
function usePieceOptions(
    orderId: number | null,
    lineId: number | null,
    pair: Pair | null,
) {
    const { get, cancel } = useHttp<Record<string, never>, OrderPieceStart>();
    const [state, setState] = useState<{
        key: string;
        data: OrderPieceStart | null;
        failed: boolean;
    } | null>(null);
    const [attempt, setAttempt] = useState(0);
    const colourId = pair?.colourId ?? null;
    const sizeId = pair?.sizeId ?? null;
    const key =
        orderId === null || lineId === null
            ? null
            : `${orderId}:${lineId}:${colourId === null || sizeId === null ? 'first' : `${colourId}:${sizeId}`}`;

    useEffect(() => {
        if (orderId === null || lineId === null) {
            return;
        }

        let current = true;
        const askedKey = `${orderId}:${lineId}:${colourId === null || sizeId === null ? 'first' : `${colourId}:${sizeId}`}`;

        get(
            pieceShow.url(
                { order: orderId, line: lineId },
                colourId === null || sizeId === null
                    ? undefined
                    : { query: { colour: colourId, size: sizeId } },
            ),
        ).then(
            (data) =>
                current && setState({ key: askedKey, data, failed: false }),
            () =>
                current &&
                setState({ key: askedKey, data: null, failed: true }),
        );

        return () => {
            current = false;
            cancel();
        };
    }, [get, cancel, orderId, lineId, colourId, sizeId, attempt]);

    const settled = state !== null && state.key === key ? state : null;

    return {
        /** The last answer, kept while the chosen pair is being read. */
        last: state?.data ?? null,
        /** The answer to the pair now chosen, when it has landed. */
        settled: settled?.data ?? null,
        failed: settled?.failed ?? false,
        retry: () => setAttempt((count) => count + 1),
    };
}

function NoStock({ className }: { className?: string }) {
    return (
        <span
            className={cn(
                'font-sans font-semibold text-warning-foreground',
                className,
            )}
        >
            No stock
        </span>
    );
}

/** The one-unit table (INV-42-k): Material · Taken · In stock · After, with "Short by" on the short rows; compact on a phone. */
function PieceMaterials({
    start,
    compact,
}: {
    start: OrderPieceStart;
    compact: boolean;
}) {
    const { locale } = useAppSettings();
    const short = start.rows.some((row) => row.short_by !== null);

    if (!start.has_composition) {
        return (
            <p className="text-sm text-muted-foreground">
                This product has no composition: no material is taken out of
                stock.
            </p>
        );
    }

    return (
        <table className="w-full text-sm">
            <caption className="mb-2 text-left font-medium">
                Materials for {formatCount(start.units, locale)}{' '}
                {start.units === 1 ? 'unit' : 'units'}
            </caption>
            <thead>
                <tr className="border-b text-left text-muted-foreground">
                    <th scope="col" className="py-1 pr-2 font-medium">
                        Material
                    </th>
                    <th
                        scope="col"
                        className="px-2 py-1 text-right font-medium"
                    >
                        Taken
                    </th>
                    {!compact && (
                        <th
                            scope="col"
                            className="px-2 py-1 text-right font-medium"
                        >
                            In stock
                        </th>
                    )}
                    <th
                        scope="col"
                        className="py-1 pl-2 text-right font-medium"
                    >
                        {short ? 'After · Short by' : 'After'}
                    </th>
                </tr>
            </thead>
            <tbody>
                {start.rows.map((row) => (
                    <tr
                        key={`${row.material.id}-${row.colour?.id ?? 0}`}
                        className="border-b last:border-b-0"
                    >
                        <th
                            scope="row"
                            className="py-1 pr-2 text-left font-normal"
                        >
                            {row.material.name}
                            {row.colour && (
                                <>
                                    {' · '}
                                    <ColourTag
                                        colour={row.colour}
                                        className="align-middle"
                                    />
                                </>
                            )}
                            {row.missing && compact && (
                                <NoStock className="block" />
                            )}
                        </th>
                        <td className="px-2 py-1 text-right font-mono tabular-nums">
                            {formatQuantity(row.quantity, {
                                locale,
                                unit: row.material.unit,
                            })}
                        </td>
                        {!compact && (
                            <td className="px-2 py-1 text-right font-mono tabular-nums">
                                {row.missing ? (
                                    <NoStock />
                                ) : (
                                    formatQuantity(row.in_stock, {
                                        locale,
                                        unit: row.material.unit,
                                    })
                                )}
                            </td>
                        )}
                        <td className="py-1 pl-2 text-right font-mono tabular-nums">
                            {row.short_by !== null ? (
                                <span className="inline-flex items-center gap-1 font-sans font-medium text-destructive-foreground">
                                    <TriangleAlert
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                    Short by{' '}
                                    {formatQuantity(row.short_by, {
                                        locale,
                                        unit: row.material.unit,
                                    })}
                                </span>
                            ) : (
                                formatQuantity(row.after, {
                                    locale,
                                    unit: row.material.unit,
                                })
                            )}
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}

/** INV-42-k: nothing can be made now (the opening flag, or the server's POST refusal). */
function NothingToMake({
    sentence,
    onClose,
}: {
    sentence: string;
    onClose: () => void;
}) {
    return (
        <div className="flex flex-col gap-3">
            <h3 className="text-base font-semibold">Nothing to make</h3>
            <p className="text-sm text-muted-foreground">{sentence}</p>
            <DialogFooter>
                <Button type="button" onClick={onClose} className="max-sm:h-11">
                    Close
                </Button>
            </DialogFooter>
        </div>
    );
}

/** The end screen of one piece (INV-42-k): its number, the 1 unit made, and the way back to Progress. No ticket, print or QR code. */
function Started({
    started,
    onClose,
}: {
    started: PieceStarted;
    onClose: () => void;
}) {
    const { locale } = useAppSettings();
    const href = progressUrl(
        { product: started.product.id, colour: null },
        null,
    );

    return (
        <div className="flex flex-col gap-3">
            <p role="status" className="text-base font-semibold">
                {started.number} started
            </p>
            <p className="text-sm [overflow-wrap:anywhere]">
                {formatCount(started.units, locale)}{' '}
                {started.units === 1 ? 'unit' : 'units'} of{' '}
                {started.product.name} · {started.variant}. Materials taken out
                of stock.
            </p>
            <p className="text-sm text-muted-foreground">
                The order is served from the shelf: put it in stock, then mark
                the unit delivered.
            </p>
            <DialogFooter className="max-sm:flex-col">
                <Button
                    asChild
                    variant="link"
                    className="max-sm:h-11 max-sm:w-full"
                >
                    <Link href={href}>See it on Progress</Link>
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    onClick={onClose}
                    className="max-sm:h-11 max-sm:w-full"
                >
                    Done
                </Button>
            </DialogFooter>
        </div>
    );
}

function LoadError({ retry }: { retry: () => void }) {
    return (
        <div role="alert" className="flex items-center gap-3 text-sm">
            <p>Couldn&apos;t load the product. Try again.</p>
            <Button type="button" variant="outline" size="sm" onClick={retry}>
                Try again
            </Button>
        </div>
    );
}

function PieceForm({
    fromOrder,
    onClose,
}: {
    fromOrder: PieceTarget;
    onClose: () => void;
}) {
    const uid = useId();
    const compact = useIsMobile();
    const [asked, setAsked] = useState<OrderPieceOption | null>(null);
    const [errors, setErrors] = useState<PieceErrors>({});
    const [nothing, setNothing] = useState<string | null>(null);
    const [processing, setProcessing] = useState(false);
    const [started, setStarted] = useState<PieceStarted | null>(null);
    const pair = asked
        ? { colourId: asked.colour.id, sizeId: asked.size.id }
        : null;
    const { last, settled, failed, retry } = usePieceOptions(
        fromOrder.orderId,
        fromOrder.lineId,
        pair,
    );
    const chosen = settled?.selected ?? asked ?? last?.selected ?? null;
    const chosenKey = chosen === null ? undefined : optionKey(chosen);
    const shortMessage = errors.units ?? last?.short_message ?? null;
    const message = errors.submit ?? shortMessage;
    const alertId = `${uid}-message`;

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (shortMessage !== null || chosen === null) {
            return;
        }

        setProcessing(true);
        router.post(
            pieceStore.url({
                order: fromOrder.orderId,
                line: fromOrder.lineId,
            }),
            {
                colour_id: chosen.colour.id,
                size_id: chosen.size.id,
            },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => setErrors({}),
                onFlash: (flash) => {
                    const done = (flash as { piece_started?: PieceStarted })
                        .piece_started;

                    if (done) {
                        setStarted(done);
                    }
                },
                onError: (next) => {
                    if (next.variant) {
                        setNothing(next.variant);

                        return;
                    }

                    if (next.units) {
                        setErrors({ units: next.units });

                        return;
                    }

                    setErrors({ submit: START_FAILED });
                },
                onHttpException: (response) => {
                    setErrors({
                        submit:
                            response.status === 404 ? LINE_GONE : START_FAILED,
                    });

                    return false;
                },
                onNetworkError: () => {
                    setErrors({ submit: START_FAILED });

                    return false;
                },
                onFinish: () => setProcessing(false),
            },
        );
    }

    if (started) {
        return <Started started={started} onClose={onClose} />;
    }

    // INV-42-k: the opening flag, or the server's POST variant refusal: nothing can be made.
    if (nothing !== null) {
        return <NothingToMake sentence={nothing} onClose={onClose} />;
    }

    if (failed) {
        return <LoadError retry={retry} />;
    }

    if (last !== null && !last.can_start) {
        return <NothingToMake sentence={NOTHING_TO_MAKE} onClose={onClose} />;
    }

    if (last === null) {
        return null;
    }

    return (
        <form
            noValidate
            onSubmit={submit}
            className="flex min-h-0 flex-1 flex-col gap-4"
        >
            <div className="-mx-1 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-1">
                <div className="flex flex-col gap-1.5">
                    <Label htmlFor={`${uid}-variant`}>Colour and size</Label>
                    <Select
                        value={chosenKey}
                        onValueChange={(next) => {
                            const option = last.options.find(
                                (entry) => optionKey(entry) === next,
                            );

                            if (option) {
                                setAsked(option);
                                setErrors({});
                            }
                        }}
                    >
                        <SelectTrigger
                            id={`${uid}-variant`}
                            className="w-full max-sm:h-11"
                        >
                            <SelectValue placeholder="Choose a colour and size" />
                        </SelectTrigger>
                        <SelectContent>
                            {last.options.map((option) => (
                                <SelectItem
                                    key={optionKey(option)}
                                    value={optionKey(option)}
                                >
                                    {option.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <PieceMaterials start={last} compact={compact} />
            </div>

            {message !== null && (
                <p
                    id={alertId}
                    role="alert"
                    className="shrink-0 text-sm text-destructive-foreground"
                >
                    {message}
                </p>
            )}

            <DialogFooter className="shrink-0 max-sm:sticky max-sm:bottom-0 max-sm:flex-col max-sm:bg-background max-sm:pt-2">
                <Button
                    type="button"
                    variant="outline"
                    disabled={processing}
                    onClick={onClose}
                    className="max-sm:h-11 max-sm:w-full"
                >
                    Cancel
                </Button>
                <Button
                    type="submit"
                    disabled={processing}
                    aria-disabled={shortMessage !== null ? true : undefined}
                    aria-describedby={
                        shortMessage !== null ? alertId : undefined
                    }
                    onClick={(event) => {
                        if (shortMessage !== null) {
                            event.preventDefault();
                        }
                    }}
                    className="aria-disabled:cursor-not-allowed aria-disabled:opacity-50 max-sm:h-11 max-sm:w-full"
                >
                    {processing && <Spinner />}
                    Start one product
                </Button>
            </DialogFooter>
        </form>
    );
}

/**
 * Start one product (INV-42-k, AC-3): one piece of an order line's product, in one short colour and size, taking one unit's materials
 * out of stock. The product is the line's, never a choice; the window opens on its first short row and re-reads each pair chosen. It
 * creates one piece only: no ticket, unit label, QR code or batch number.
 */
export function StartPieceDialog({
    open,
    fromOrder,
    productName,
    onClose,
}: StartPieceDialogProps) {
    return (
        <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
            <DialogContent className="flex max-h-[90vh] flex-col max-sm:h-full max-sm:max-h-full max-sm:max-w-full max-sm:rounded-none">
                <DialogHeader>
                    <DialogTitle className="leading-tight [overflow-wrap:anywhere]">
                        Start one product · {productName}
                    </DialogTitle>
                    <DialogDescription>
                        One piece, followed on its own from In cutting to your
                        finished stock. Materials are taken out of stock now.
                    </DialogDescription>
                </DialogHeader>
                {open && fromOrder !== null && (
                    <PieceForm
                        key={`${fromOrder.orderId}-${fromOrder.lineId}`}
                        fromOrder={fromOrder}
                        onClose={onClose}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}
