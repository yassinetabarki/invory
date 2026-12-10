import { Link, router, useHttp } from '@inertiajs/react';
import { Printer, TriangleAlert } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import type { Ref } from 'react';
import type { FormEvent } from 'react';
import { AddMaterialColourDialog } from '@/components/materials/add-material-colour-dialog';
import { typedUnits } from '@/components/orders/order-size-fields';
import { progressUrl } from '@/components/production/progress-address';
import { AddColourLink } from '@/components/products/colour-stock-line';
import { RestockProductPicker } from '@/components/restocks/restock-product-picker';
import { variantName } from '@/components/restocks/restock-line';
import { ColourTag } from '@/components/shared/colour-tag';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { useAppSettings } from '@/hooks/use-app-settings';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { useIsMobile } from '@/hooks/use-mobile';
import { formatCount, formatQuantity } from '@/lib/format';
import { printTickets, printUnitLabels } from '@/lib/print-tickets';
import { cn } from '@/lib/utils';
import { show as productionShow } from '@/routes/orders/lines/production';
import { store } from '@/routes/progress/batches';
import {
    line as lineRoute,
    materials as materialsRoute,
} from '@/routes/progress/products';
import type {
    BatchesStarted,
    Colour,
    MaterialRef,
    OrderBatchFill,
    RestockProductRef,
    StartBatchLine,
    StartBatchPreview,
} from '@/types/domain';

type Typed = Record<number, Record<number, string>>;

/** The order line this window was opened from (INV-42-j): its product is fixed and its shortfall pre-fills the grid. */
type OrderStartTarget = { orderId: number; lineId: number };

type StartBatchDialogProps = {
    open: boolean;
    /** The product chosen already (a product card's Start batch); null from the page header or an order line. */
    preset: RestockProductRef | null;
    /** INV-42-j: opened from an order line, the Start batch window of the order card. */
    fromOrder?: OrderStartTarget | null;
    onClose: () => void;
};

/** What the grid adds up to: the whole numbers typed, per colour and size (the page adds the typed counts, as Restock does). */
function typedVariants(line: StartBatchLine, typed: Typed) {
    return line.stock.colours.flatMap(({ colour }) =>
        line.sizes.flatMap((size) => {
            const units = typedUnits(typed[colour.id]?.[size.id]);

            return units > 0
                ? [
                      {
                          colourId: colour.id,
                          sizeId: size.id,
                          name: variantName(colour.name, size, line.one_size),
                          units,
                      },
                  ]
                : [];
        }),
    );
}

/** What the materials preview is asked for: `units[colourId][sizeId]=n`, only the fields above 0. */
type Grid = Record<string, Record<string, number>>;

function gridOf(variants: ReturnType<typeof typedVariants>): Grid {
    const grid: Grid = {};

    for (const { colourId, sizeId, units } of variants) {
        grid[colourId] = { ...grid[colourId], [sizeId]: units };
    }

    return grid;
}

/** The grid as the server expects it: every colour × size, '' unless typed. */
function payloadUnits(line: StartBatchLine, typed: Typed): Typed {
    return Object.fromEntries(
        line.stock.colours.map(({ colour }) => [
            colour.id,
            Object.fromEntries(
                line.sizes.map((size) => [
                    size.id,
                    typed[colour.id]?.[size.id] ?? '',
                ]),
            ),
        ]),
    );
}

function useStartLine(productId: number | null) {
    const { get, cancel } = useHttp<Record<string, never>, StartBatchLine>();
    const [state, setState] = useState<{
        id: number;
        line: StartBatchLine | null;
        failed: boolean;
    } | null>(null);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        if (productId === null) {
            return;
        }

        let current = true;

        get(lineRoute.url(productId)).then(
            (data) =>
                current &&
                setState({ id: productId, line: data, failed: false }),
            () =>
                current &&
                setState({ id: productId, line: null, failed: true }),
        );

        return () => {
            current = false;
            cancel();
        };
    }, [get, cancel, productId, attempt]);

    const mine = state !== null && state.id === productId ? state : null;

    return {
        line: mine?.line ?? null,
        failed: mine?.failed ?? false,
        retry: () => setAttempt((count) => count + 1),
    };
}

/**
 * INV-42-j: the order line's fill (`GET orders.lines.production.show`): the product fixed, the shelf and the shortfall typed in the
 * grid, and whether anything is left to start. Read when the window opens; the submit never asks again.
 */
function useOrderFill(orderId: number | null, lineId: number | null) {
    const { get, cancel } = useHttp<Record<string, never>, OrderBatchFill>();
    const [state, setState] = useState<{
        key: string;
        fill: OrderBatchFill | null;
        failed: boolean;
    } | null>(null);
    const [attempt, setAttempt] = useState(0);
    const key =
        orderId === null || lineId === null ? null : `${orderId}:${lineId}`;

    useEffect(() => {
        if (orderId === null || lineId === null) {
            return;
        }

        let current = true;
        const askedKey = `${orderId}:${lineId}`;

        get(productionShow.url({ order: orderId, line: lineId })).then(
            (data) =>
                current &&
                setState({ key: askedKey, fill: data, failed: false }),
            () =>
                current &&
                setState({ key: askedKey, fill: null, failed: true }),
        );

        return () => {
            current = false;
            cancel();
        };
    }, [get, cancel, orderId, lineId, attempt]);

    const mine = state !== null && state.key === key ? state : null;

    return {
        fill: mine?.fill ?? null,
        failed: mine?.failed ?? false,
        retry: () => setAttempt((count) => count + 1),
    };
}

/** `refresh` asks again for the same grid (after a colour was added to a material: its row is no longer "No stock"). */
function usePreview(productId: number | null, grid: Grid, refresh: number) {
    const { get, cancel } = useHttp<Record<string, never>, StartBatchPreview>();
    // One string per grid, so the wait and the answer are tied to what was typed.
    const typedKey = JSON.stringify(grid);
    const settledKey = useDebouncedValue(typedKey, 250);
    const [state, setState] = useState<{
        key: string;
        preview: StartBatchPreview;
    } | null>(null);
    const key = `${productId}:${settledKey}`;

    useEffect(() => {
        if (productId === null || settledKey === '{}') {
            return;
        }

        let current = true;
        const units = JSON.parse(settledKey) as Grid;

        get(materialsRoute.url(productId, { query: { units } })).then(
            (data) =>
                current &&
                data &&
                Array.isArray(data.rows) &&
                setState({ key, preview: data }),
            () => undefined,
        );

        return () => {
            current = false;
            cancel();
        };
    }, [get, cancel, productId, settledKey, key, refresh]);

    return state !== null && state.key === key && settledKey === typedKey
        ? state.preview
        : null;
}

type AddColourRequest = { material: MaterialRef; colour: Colour };

/** A colour the material lacks: its stock reads "No stock" in the warning tone (words, not colour alone). */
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

function MaterialsTable({
    preview,
    compact,
    onAddColour,
    captionRef,
}: {
    preview: StartBatchPreview;
    compact: boolean;
    onAddColour: (request: AddColourRequest) => void;
    /** Where focus rests when the Add link it was on has gone. */
    captionRef: Ref<HTMLTableCaptionElement>;
}) {
    const { locale } = useAppSettings();
    const short = preview.rows.some((row) => row.short_by !== null);

    if (!preview.has_composition) {
        return (
            <p className="text-sm text-muted-foreground">
                This product has no composition: no material is taken out of
                stock.
            </p>
        );
    }

    return (
        <table className="w-full text-sm">
            <caption
                ref={captionRef}
                tabIndex={-1}
                className="mb-2 text-left font-medium outline-none"
            >
                Materials for {formatCount(preview.units, locale)}{' '}
                {preview.units === 1 ? 'unit' : 'units'}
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
                {preview.rows.map((row) => {
                    const unit = row.material.unit;
                    const colour = row.colour;

                    return (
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
                                {row.missing && colour && (
                                    <div>
                                        <AddColourLink
                                            materialName={row.material.name}
                                            colourName={colour.name}
                                            onClick={() =>
                                                onAddColour({
                                                    material: row.material,
                                                    colour,
                                                })
                                            }
                                        />
                                    </div>
                                )}
                            </th>
                            <td className="px-2 py-1 text-right font-mono tabular-nums">
                                {formatQuantity(row.quantity, { locale, unit })}
                            </td>
                            {!compact && (
                                <td className="px-2 py-1 text-right font-mono tabular-nums">
                                    {row.missing ? (
                                        <NoStock />
                                    ) : (
                                        formatQuantity(row.in_stock, {
                                            locale,
                                            unit,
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
                                            unit,
                                        })}
                                    </span>
                                ) : (
                                    formatQuantity(row.after, { locale, unit })
                                )}
                            </td>
                        </tr>
                    );
                })}
            </tbody>
        </table>
    );
}

/** "Indigo M", or "Indigo" for a "One size" product. */
function colourSize(colour: string, size: string | null) {
    return size === null ? colour : `${colour} ${size}`;
}

/** A box of the end screen (INV-17, AC-1): a heading, a list and its own main button, full width on a phone. */
function PrintBox({
    title,
    lines,
    button,
    onPrint,
}: {
    title: string;
    lines: string[];
    button: string;
    onPrint: () => void;
}) {
    const headingId = useId();

    return (
        <section
            aria-labelledby={headingId}
            className="flex flex-col gap-2 rounded-lg border p-3"
        >
            <h3 id={headingId} className="text-sm font-semibold">
                {title}
            </h3>
            <ul className="flex flex-col gap-0.5 text-sm">
                {lines.map((line) => (
                    <li key={line}>{line}</li>
                ))}
            </ul>
            <Button
                type="button"
                onClick={onPrint}
                className="mt-1 self-start max-sm:h-11 max-sm:w-full"
            >
                <Printer aria-hidden="true" />
                {button}
            </Button>
        </section>
    );
}

function Started({
    started,
    orderHref,
    onClose,
}: {
    started: BatchesStarted;
    /** INV-42-j: the order flow's way back to Progress; null on Progress (today's end screen). */
    orderHref: string | null;
    onClose: () => void;
}) {
    const { locale } = useAppSettings();
    const count = started.batches.length;
    const batchIds = started.batches.map((batch) => batch.id);
    const unitLabels = started.unit_labels;
    const tickets = started.batches.map(
        (batch) =>
            `${batch.number} · ${colourSize(batch.colour, batch.size)} · ${formatCount(batch.units, locale)} ${batch.units === 1 ? 'unit' : 'units'}`,
    );
    const ticketsButton =
        count === 1
            ? 'Print ticket'
            : `Print ${formatCount(count, locale)} tickets`;
    const orderMode = orderHref !== null;
    const done = (
        <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className={cn('max-sm:h-11', orderMode && 'max-sm:w-full')}
        >
            Done
        </Button>
    );
    const progressLink =
        orderHref === null ? null : (
            <Button
                asChild
                variant="link"
                className="max-sm:h-11 max-sm:w-full"
            >
                <Link href={orderHref}>
                    {count === 1
                        ? 'See it on Progress'
                        : 'See them on Progress'}
                </Link>
            </Button>
        );
    const orientation =
        orderHref === null ? null : (
            <p className="text-sm text-muted-foreground">
                The order is served from the shelf: put the batch in stock, then
                mark the units delivered.
            </p>
        );
    const footerClass = orderMode ? 'max-sm:flex-col' : undefined;

    return (
        <div className="flex flex-col gap-3">
            <p role="status" className="text-base font-semibold">
                {formatCount(count, locale)} {count === 1 ? 'batch' : 'batches'}{' '}
                started
            </p>
            <p className="text-sm [overflow-wrap:anywhere]">
                {formatCount(started.units, locale)}{' '}
                {started.units === 1 ? 'unit' : 'units'} of {started.product}{' '}
                started. Materials taken out of stock.
            </p>
            {unitLabels ? (
                <>
                    <PrintBox
                        title={`${formatCount(count, locale)} ${count === 1 ? 'ticket' : 'tickets'} to print`}
                        lines={tickets}
                        button={ticketsButton}
                        onPrint={() => printTickets(batchIds)}
                    />
                    <PrintBox
                        title={`${formatCount(unitLabels.count, locale)} unit ${unitLabels.count === 1 ? 'label' : 'labels'} to print`}
                        lines={unitLabels.lines.map(
                            (line) =>
                                `${line.codes} · ${colourSize(line.colour, line.size)}`,
                        )}
                        button={
                            unitLabels.count === 1
                                ? 'Print unit label'
                                : `Print ${formatCount(unitLabels.count, locale)} unit labels`
                        }
                        onPrint={() => printUnitLabels(batchIds)}
                    />
                    {orientation}
                    <DialogFooter className={footerClass}>
                        {progressLink}
                        {done}
                    </DialogFooter>
                </>
            ) : (
                <>
                    <p className="text-sm">
                        {formatCount(count, locale)}{' '}
                        {count === 1 ? 'ticket' : 'tickets'} to print:{' '}
                        {tickets.join(', ')}
                    </p>
                    {orientation}
                    <DialogFooter className={footerClass}>
                        {progressLink}
                        {done}
                        <Button
                            type="button"
                            onClick={() => printTickets(batchIds)}
                            className="max-sm:h-11"
                        >
                            <Printer aria-hidden="true" />
                            {ticketsButton}
                        </Button>
                    </DialogFooter>
                </>
            )}
        </div>
    );
}

function StartForm({
    preset,
    fromOrder,
    onClose,
}: {
    preset: RestockProductRef | null;
    fromOrder: OrderStartTarget | null;
    onClose: () => void;
}) {
    const uid = useId();
    const { locale } = useAppSettings();
    const isMobile = useIsMobile();
    const [product, setProduct] = useState<RestockProductRef | null>(preset);
    // INV-42-j: null until the first edit; the order fill applies underneath, so the first POST carries the fill, never an empty grid.
    const [typed, setTyped] = useState<Typed | null>(null);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [processing, setProcessing] = useState(false);
    const [started, setStarted] = useState<BatchesStarted | null>(null);
    // INV-17: off every time the window opens, never remembered.
    const [unitLabels, setUnitLabels] = useState(false);
    const progress = useStartLine(fromOrder ? null : (product?.id ?? null));
    const orderFillState = useOrderFill(
        fromOrder?.orderId ?? null,
        fromOrder?.lineId ?? null,
    );
    const orderFill = fromOrder ? orderFillState.fill : null;
    const line: StartBatchLine | OrderBatchFill | null = fromOrder
        ? orderFill
        : progress.line;
    const failed = fromOrder ? orderFillState.failed : progress.failed;
    const retry = fromOrder ? orderFillState.retry : progress.retry;
    // One effective grid: the owner's edits once there are any, the order fill before that.
    const grid = typed ?? orderFill?.fill ?? {};
    const variants = line ? typedVariants(line, grid) : [];
    const total = variants.reduce((sum, variant) => sum + variant.units, 0);
    const startable = orderFill?.startable ?? true;
    // "Add Light wash to Denim 12oz" opens over this window; the last one asked stays while it closes.
    const [adding, setAdding] = useState<AddColourRequest | null>(null);
    const [addingOpen, setAddingOpen] = useState(false);
    const [refresh, setRefresh] = useState(0);
    const preview = usePreview(
        line !== null && startable ? line.product.id : null,
        gridOf(variants),
        refresh,
    );
    // After a colour was added: the preview we had when its window closed, so the answer to the new request is told apart.
    const refocus = useRef<{ from: StartBatchPreview | null } | null>(null);
    const captionRef = useRef<HTMLTableCaptionElement>(null);

    // The Add link may be gone once the materials are asked again (the row no longer reads No stock): focus then
    // stays in this window, on the materials heading, never on <body>.
    useEffect(() => {
        const pending = refocus.current;

        if (pending === null || pending.from === preview) {
            return;
        }

        refocus.current = null;

        if (
            document.activeElement === null ||
            document.activeElement === document.body
        ) {
            captionRef.current?.focus();
        }
    }, [preview]);

    // A short message disables Start batch: aria-disabled, so it stays focusable and says why.
    const shortMessage = preview?.short_message ?? null;

    function setField(colourId: number, sizeId: number, value: string) {
        setTyped((current) => {
            const base = current ?? orderFill?.fill ?? {};

            return {
                ...base,
                [colourId]: { ...base[colourId], [sizeId]: value },
            };
        });
    }

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (shortMessage !== null) {
            return;
        }

        setProcessing(true);
        router.post(
            store.url(),
            {
                product_id: line?.product.id ?? product?.id ?? null,
                units: line ? payloadUnits(line, grid) : {},
                unit_labels: unitLabels,
            },
            {
                preserveScroll: true,
                // The window stays open to show the batches started.
                preserveState: true,
                onSuccess: () => setErrors({}),
                // The batches started come back as a flash, once: the window then shows them.
                onFlash: (flash) => {
                    const done = (flash as { batches_started?: BatchesStarted })
                        .batches_started;

                    if (done) {
                        setStarted(done);
                    }
                },
                onError: (next) => setErrors(next),
                onHttpException: () => {
                    setErrors({
                        units: "Couldn't start the batch. Try again.",
                    });

                    return false;
                },
                onNetworkError: () => {
                    setErrors({
                        units: "Couldn't start the batch. Try again.",
                    });

                    return false;
                },
                onFinish: () => setProcessing(false),
            },
        );
    }

    if (started) {
        return (
            <Started
                started={started}
                orderHref={
                    fromOrder !== null && line !== null
                        ? progressUrl(
                              { product: line.product.id, colour: null },
                              null,
                          )
                        : null
                }
                onClose={onClose}
            />
        );
    }

    // INV-42-j: the opening flag only. A refused start keeps its sentence and the grid as typed.
    if (orderFill !== null && !orderFill.startable) {
        return <NothingToStart onClose={onClose} />;
    }

    const shelf = (colourId: number, sizeId: number) =>
        line?.stock.colours
            .find((entry) => entry.colour.id === colourId)
            ?.sizes.find((entry) => entry.size.id === sizeId)?.units ?? 0;

    // The add-colour window has its own form: it sits beside this one, never inside it (a submit would bubble up).
    return (
        <>
            <form
                noValidate
                onSubmit={submit}
                className="flex min-h-0 flex-1 flex-col gap-4"
            >
                <div className="-mx-1 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-1">
                    {fromOrder !== null && orderFill?.startable && (
                        <p className="text-sm text-muted-foreground">
                            Filled with the units the shelf can&apos;t cover.
                            Change them before you start.
                        </p>
                    )}
                    {fromOrder !== null ? (
                        <>
                            {line && <OrderProductLine line={line} />}
                            {errors.product_id && (
                                <p
                                    className="text-sm text-destructive-foreground"
                                    role="alert"
                                >
                                    {errors.product_id}
                                </p>
                            )}
                        </>
                    ) : (
                        <div className="flex flex-col gap-1.5">
                            <span
                                id={`${uid}-product-label`}
                                className="text-sm font-medium"
                            >
                                Product
                            </span>
                            <RestockProductPicker
                                mode="filter"
                                id={`${uid}-product`}
                                labelledBy={`${uid}-product-label`}
                                value={product}
                                onSelect={(next) => {
                                    setProduct(next);
                                    setTyped({});
                                    setErrors({});
                                }}
                            />
                            {line && line.can_produce !== null && (
                                <p className="text-sm text-muted-foreground">
                                    Can produce now{' '}
                                    <span className="font-mono">
                                        {formatCount(line.can_produce, locale)}
                                    </span>
                                </p>
                            )}
                            {errors.product_id && (
                                <p
                                    className="text-sm text-destructive-foreground"
                                    role="alert"
                                >
                                    {errors.product_id}
                                </p>
                            )}
                        </div>
                    )}

                    {failed && (
                        <div
                            role="alert"
                            className="flex items-center gap-3 text-sm"
                        >
                            <p>Couldn&apos;t load the product. Try again.</p>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={retry}
                            >
                                Try again
                            </Button>
                        </div>
                    )}

                    {line && (
                        <fieldset className="flex flex-col gap-3">
                            <legend className="mb-2 text-sm font-medium">
                                How many units of each colour and size?
                            </legend>
                            {line.stock.colours.map(({ colour }) => (
                                <div
                                    key={colour.id}
                                    className="flex flex-col gap-2"
                                >
                                    <ColourTag
                                        colour={colour}
                                        className="text-sm font-medium"
                                    />
                                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-[repeat(auto-fill,minmax(5rem,1fr))]">
                                        {line.sizes.map((size) => {
                                            const name = variantName(
                                                colour.name,
                                                size,
                                                line.one_size,
                                            );
                                            const fieldId = `${uid}-c${colour.id}-s${size.id}`;
                                            const error =
                                                errors[
                                                    `units.${colour.id}.${size.id}`
                                                ];
                                            const onShelf = shelf(
                                                colour.id,
                                                size.id,
                                            );

                                            return (
                                                <div
                                                    key={size.id}
                                                    className="flex flex-col gap-1"
                                                >
                                                    <label
                                                        htmlFor={fieldId}
                                                        className="text-xs font-semibold"
                                                    >
                                                        {line.one_size
                                                            ? colour.name
                                                            : size.label}
                                                    </label>
                                                    <Input
                                                        id={fieldId}
                                                        aria-label={name}
                                                        inputMode="numeric"
                                                        autoComplete="off"
                                                        aria-invalid={
                                                            error
                                                                ? true
                                                                : undefined
                                                        }
                                                        aria-describedby={`${fieldId}-shelf`}
                                                        value={
                                                            grid[colour.id]?.[
                                                                size.id
                                                            ] ?? ''
                                                        }
                                                        className="h-11 text-center font-mono sm:h-9"
                                                        onChange={(event) =>
                                                            setField(
                                                                colour.id,
                                                                size.id,
                                                                event.target
                                                                    .value,
                                                            )
                                                        }
                                                    />
                                                    <span
                                                        id={`${fieldId}-shelf`}
                                                        className={cn(
                                                            'text-xs',
                                                            onShelf === 0
                                                                ? 'font-medium text-amber-700 dark:text-amber-400'
                                                                : 'text-muted-foreground',
                                                        )}
                                                    >
                                                        Shelf{' '}
                                                        {onShelf === 0
                                                            ? 'Out'
                                                            : formatCount(
                                                                  onShelf,
                                                                  locale,
                                                              )}
                                                    </span>
                                                    {error && (
                                                        <span className="text-xs text-destructive-foreground">
                                                            {error}
                                                        </span>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                            <div className="flex flex-col gap-1">
                                {/* The whole boxed row is the target (a label around the box, as on the Scan page's switch). */}
                                <label
                                    htmlFor={`${uid}-unit-labels`}
                                    className="flex min-h-11 cursor-pointer items-start gap-3 rounded-md border px-3 py-2.5"
                                >
                                    <Checkbox
                                        id={`${uid}-unit-labels`}
                                        checked={unitLabels}
                                        aria-labelledby={`${uid}-unit-labels-title`}
                                        aria-invalid={
                                            errors.unit_labels
                                                ? true
                                                : undefined
                                        }
                                        aria-describedby={`${uid}-unit-labels-help${errors.unit_labels ? ` ${uid}-unit-labels-error` : ''}`}
                                        onCheckedChange={(next) =>
                                            setUnitLabels(next === true)
                                        }
                                        className="mt-0.5"
                                    />
                                    <span className="flex flex-col gap-0.5">
                                        <span
                                            id={`${uid}-unit-labels-title`}
                                            className="text-sm leading-none font-medium"
                                        >
                                            Also print a QR code for each unit
                                        </span>
                                        <span
                                            id={`${uid}-unit-labels-help`}
                                            className="text-xs text-muted-foreground"
                                        >
                                            Each unit gets a label to scan on
                                            its own. The batch still gets its
                                            ticket.
                                        </span>
                                    </span>
                                </label>
                                {errors.unit_labels && (
                                    <p
                                        id={`${uid}-unit-labels-error`}
                                        role="alert"
                                        className="text-sm text-destructive-foreground"
                                    >
                                        {errors.unit_labels}
                                    </p>
                                )}
                            </div>
                            <p className="text-sm" aria-live="polite">
                                Total {formatCount(total, locale)}{' '}
                                {total === 1 ? 'unit' : 'units'} ·{' '}
                                {formatCount(variants.length, locale)}{' '}
                                {variants.length === 1 ? 'batch' : 'batches'}
                                {variants.length > 0 &&
                                    ` (${variants.map((variant) => `${variant.name} ${formatCount(variant.units, locale)}`).join(', ')})`}
                                {unitLabels &&
                                    total > 0 &&
                                    ` · ${formatCount(total, locale)} unit ${total === 1 ? 'label' : 'labels'}`}
                            </p>
                        </fieldset>
                    )}

                    {preview && total > 0 && (
                        <MaterialsTable
                            preview={preview}
                            compact={isMobile}
                            captionRef={captionRef}
                            onAddColour={(request) => {
                                setAdding(request);
                                setAddingOpen(true);
                            }}
                        />
                    )}
                </div>

                {(errors.units || shortMessage) && (
                    <p
                        id={`${uid}-message`}
                        role="alert"
                        className="shrink-0 text-sm text-destructive-foreground"
                    >
                        {errors.units ?? shortMessage}
                    </p>
                )}

                <DialogFooter className="shrink-0 max-sm:sticky max-sm:bottom-0 max-sm:bg-background max-sm:pt-2">
                    <Button
                        type="button"
                        variant="outline"
                        disabled={processing}
                        onClick={onClose}
                        className="max-sm:h-11"
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        disabled={processing}
                        aria-disabled={shortMessage !== null ? true : undefined}
                        aria-describedby={
                            shortMessage !== null ? `${uid}-message` : undefined
                        }
                        onClick={(event) => {
                            if (shortMessage !== null) {
                                event.preventDefault();
                            }
                        }}
                        className="aria-disabled:cursor-not-allowed aria-disabled:opacity-50 max-sm:h-11"
                    >
                        {processing && <Spinner />}
                        Start batch
                    </Button>
                </DialogFooter>
            </form>
            {adding && line && (
                <AddMaterialColourDialog
                    open={addingOpen}
                    onOpenChange={(next) => {
                        setAddingOpen(next);

                        // The server reloaded: ask again for the grid typed, which stays as it is.
                        if (!next) {
                            refocus.current = { from: preview };
                            setRefresh((count) => count + 1);
                        }
                    }}
                    material={adding.material}
                    colour={adding.colour}
                    productName={line.product.name}
                    fallbackFocus={() => captionRef.current}
                />
            )}
        </>
    );
}

/** The order line's fixed product (INV-42-j): "Product · Denim Jacket, PRD-JKT-001" and "Can produce now 112". */
function OrderProductLine({ line }: { line: StartBatchLine }) {
    const { locale } = useAppSettings();

    return (
        <div className="flex flex-col gap-1.5">
            <p className="text-sm">
                <span className="text-muted-foreground">Product · </span>
                <span className="font-medium [overflow-wrap:anywhere]">
                    {line.product.name}
                </span>
                <span className="text-muted-foreground">, </span>
                <span className="font-mono">{line.product.sku}</span>
            </p>
            {line.can_produce !== null && (
                <p className="text-sm text-muted-foreground">
                    Can produce now{' '}
                    <span className="font-mono">
                        {formatCount(line.can_produce, locale)}
                    </span>
                </p>
            )}
        </div>
    );
}

/** INV-42-j: the fill says nothing is left to start (covered, nothing to deliver, before sizes or a deleted product). */
function NothingToStart({ onClose }: { onClose: () => void }) {
    return (
        <div className="flex flex-col gap-3">
            <h3 className="text-base font-semibold">Nothing to start</h3>
            <p className="text-sm text-muted-foreground">
                The shelf covers these units now, or the order changed. Close
                and check the order.
            </p>
            <DialogFooter>
                <Button type="button" onClick={onClose} className="max-sm:h-11">
                    Close
                </Button>
            </DialogFooter>
        </div>
    );
}

/**
 * Start batch (INV-5, AC-2): a product, the units of each colour and size (with the shelf under each field), the materials it takes,
 * then the batches started. Full screen on a phone, its buttons in a bar at the bottom. INV-42-j adds the order mode: the product is
 * fixed, the grid is pre-filled from the line's shortfall, and the end screen links back to Progress.
 */
export function StartBatchDialog({
    open,
    preset,
    fromOrder = null,
    onClose,
}: StartBatchDialogProps) {
    // Stable per line across re-renders: the order fill is read once and the grid survives the page's re-renders.
    const formKey = fromOrder
        ? `order-${fromOrder.orderId}-${fromOrder.lineId}`
        : (preset?.id ?? 'any');

    return (
        <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
            <DialogContent className="flex max-h-[90vh] flex-col max-sm:h-full max-sm:max-h-full max-sm:max-w-full max-sm:rounded-none sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Start batch</DialogTitle>
                    <DialogDescription>
                        Make products for your shelf. Materials are taken out of
                        stock now.
                    </DialogDescription>
                </DialogHeader>
                {open && (
                    <StartForm
                        key={formKey}
                        preset={preset}
                        fromOrder={fromOrder}
                        onClose={onClose}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}
