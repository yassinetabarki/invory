import { Link } from '@inertiajs/react';
import { MoreHorizontal, QrCode, SearchX } from 'lucide-react';
import { BatchMoreSheet } from '@/components/production/batch-more-sheet';
import type { MoreItem } from '@/components/production/batch-more-sheet';
import { daysLabel, variantName } from '@/components/production/batch-names';
import { ReasonedButton } from '@/components/production/reasoned-button';
import { ColourTag } from '@/components/shared/colour-tag';
import { EmptyState } from '@/components/shared/empty-state';
import { Pagination } from '@/components/shared/pagination';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { useAppSettings } from '@/hooks/use-app-settings';
import { useIsMobile } from '@/hooks/use-mobile';
import { formatCount, formatDate } from '@/lib/format';
import { printTickets } from '@/lib/print-tickets';
import { show } from '@/routes/products';
import type { ProgressBatch, ProgressPhaseView } from '@/types/domain';

export type BatchAction =
    | { kind: 'forward'; batch: ProgressBatch }
    | { kind: 'back'; batch: ProgressBatch }
    | { kind: 'stock'; batch: ProgressBatch }
    | { kind: 'undo'; batch: ProgressBatch }
    | { kind: 'unit-codes'; batch: ProgressBatch };

type PhaseViewProps = {
    view: ProgressPhaseView;
    filtered: boolean;
    onAction: (action: BatchAction) => void;
    onClearFilters: () => void;
    showAllHref: string;
};

/** "16 units · 3 batches · 1 piece · 2 products · oldest since 26 Oct 2026"; batches and pieces only when there are some. */
function summary(view: ProgressPhaseView, locale: string): string {
    const count = (value: number, one: string, many: string) =>
        `${formatCount(value, locale)} ${value === 1 ? one : many}`;

    return [
        count(view.units, 'unit', 'units'),
        ...(view.batch_count > 0
            ? [count(view.batch_count, 'batch', 'batches')]
            : []),
        ...(view.piece_count > 0
            ? [count(view.piece_count, 'piece', 'pieces')]
            : []),
        count(view.product_count, 'product', 'products'),
        ...(view.oldest_since
            ? [`oldest since ${formatDate(view.oldest_since, locale)}`]
            : []),
    ].join(' · ');
}

/** "From In cutting. Next: Finishing." */
function pathLine(view: ProgressPhaseView): string {
    return [
        view.previous ? `From ${view.previous.name}.` : null,
        `Next: ${view.next?.name ?? 'Put in stock'}.`,
    ]
        .filter(Boolean)
        .join(' ');
}

function productName(batch: ProgressBatch): string {
    return batch.product.deleted
        ? `${batch.product.name} (deleted)`
        : batch.product.name;
}

function ForwardButton({
    batch,
    view,
    onAction,
    className,
}: {
    batch: ProgressBatch;
    view: ProgressPhaseView;
    onAction: PhaseViewProps['onAction'];
    className?: string;
}) {
    const variant = variantName(batch);
    const what = batch.piece ? 'piece' : 'batch';

    if (view.next === null) {
        return (
            <ReasonedButton
                type="button"
                className={className}
                aria-label={`Put ${what} ${batch.number} ${batch.product.name} ${variant} in stock`}
                reason={
                    batch.product.deleted
                        ? `${batch.product.name} was deleted, so it can't be put in stock. Move the ${what} back to In cutting and undo it to return its materials.`
                        : null
                }
                onClick={() => onAction({ kind: 'stock', batch })}
            >
                Put in stock
            </ReasonedButton>
        );
    }

    return (
        <Button
            type="button"
            variant="outline"
            className={className}
            aria-label={`Move ${what} ${batch.number} ${batch.product.name} ${variant} to ${view.next.name}`}
            onClick={() => onAction({ kind: 'forward', batch })}
        >
            Move to {view.next.name}
        </Button>
    );
}

/** Menu items are 48 px high on a phone (INV-17, AC-10). */
const ITEM = 'max-sm:min-h-12';

/** The "More" items, in order; the "⋯" menu and the phone's sheet both list them. */
function moreItems(
    batch: ProgressBatch,
    view: ProgressPhaseView,
    onAction: PhaseViewProps['onAction'],
): MoreItem[] {
    return [
        ...(view.previous
            ? [
                  {
                      key: 'back',
                      label: `Move back to ${view.previous.name}`,
                      run: () => onAction({ kind: 'back', batch }),
                  },
              ]
            : []),
        ...(view.phase.phase === 'cutting'
            ? [
                  {
                      key: 'undo',
                      label: batch.piece ? 'Undo one product' : 'Undo batch',
                      destructive: true,
                      run: () => onAction({ kind: 'undo', batch }),
                  },
              ]
            : []),
        // A piece has no batch number to print and no unit codes (INV-42, ADR-0034).
        ...(batch.piece
            ? []
            : [
                  {
                      key: 'ticket',
                      label: `Print ticket ${batch.number}`,
                      run: () => printTickets([batch.id]),
                  },
                  {
                      key: 'unit-codes',
                      label: `Print unit codes ${batch.number}`,
                      run: () => onAction({ kind: 'unit-codes', batch }),
                  },
              ]),
    ];
}

function MoreMenu({
    batch,
    view,
    onAction,
    className,
    sheet = false,
}: {
    batch: ProgressBatch;
    view: ProgressPhaseView;
    onAction: PhaseViewProps['onAction'];
    className?: string;
    /** On the phone card, More opens a bottom sheet instead of the menu. */
    sheet?: boolean;
}) {
    const items = moreItems(batch, view, onAction);
    const label = `More moves for ${batch.piece ? batch.number : `batch ${batch.number}`}`;

    if (sheet) {
        return (
            <BatchMoreSheet
                number={batch.number}
                piece={batch.piece}
                items={items}
                className={className}
            />
        );
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    type="button"
                    variant="ghost"
                    className={className}
                    aria-label={label}
                >
                    <MoreHorizontal aria-hidden="true" />
                    <span className="sm:sr-only">More</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                {items.map((item) => (
                    <DropdownMenuItem
                        key={item.key}
                        variant={item.destructive ? 'destructive' : 'default'}
                        className={ITEM}
                        onSelect={item.run}
                    >
                        {item.label}
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

function ProductCell({ batch }: { batch: ProgressBatch }) {
    return (
        <div className="min-w-0">
            {batch.product.deleted ? (
                <span>{productName(batch)}</span>
            ) : (
                <Link href={show(batch.product.id)} className="hover:underline">
                    {batch.product.name}
                </Link>
            )}
            <p className="font-mono text-xs text-muted-foreground">
                {batch.product.sku}
            </p>
        </div>
    );
}

/** "Unit codes" (every unit has a code) or "Unit codes: 4 of 7", in the info tone with a QR icon; the words always show (INV-17, AC-3). */
function UnitCodesBadge({ batch }: { batch: ProgressBatch }) {
    const { locale } = useAppSettings();
    const codes = batch.unit_codes;

    if (codes === null) {
        return null;
    }

    return (
        <span className="inline-flex items-center gap-1 rounded-full bg-info px-2 py-0.5 font-sans text-xs font-semibold text-info-foreground">
            <QrCode className="size-3" aria-hidden="true" />
            Unit codes
            {codes.coded < codes.units &&
                `: ${formatCount(codes.coded, locale)} of ${formatCount(codes.units, locale)}`}
        </span>
    );
}

/** The "Piece" badge, a word in the neutral tint (INV-42, ADR-0034); never colour alone. */
function PieceBadge() {
    return (
        <span className="inline-flex shrink-0 items-center rounded-full bg-neutral px-2 py-0.5 font-sans text-xs font-semibold text-neutral-foreground">
            Piece
        </span>
    );
}

/**
 * "Split from B-0147" and the grey start line the server wrote (INV-31, AC-3).
 * Table cell: under the batch number, the start line two lines at most, whole
 * text in a tooltip that opens on hover and on keyboard focus. Phone card
 * (`phone`): two full-width rows the parent places, never clamped.
 */
function StartNotes({
    batch,
    phone = false,
}: {
    batch: ProgressBatch;
    phone?: boolean;
}) {
    if (!batch.split_from && !batch.start_line) {
        return null;
    }

    if (phone) {
        return (
            <>
                {batch.split_from && (
                    <p className="text-xs text-muted-foreground">
                        Split from {batch.split_from}
                    </p>
                )}
                {batch.start_line && (
                    <p className="text-xs text-muted-foreground">
                        {batch.start_line}
                    </p>
                )}
            </>
        );
    }

    return (
        <div className="mt-0.5 max-w-56 font-sans text-xs font-normal text-muted-foreground">
            {batch.split_from && <p>Split from {batch.split_from}</p>}
            {batch.start_line && (
                <Tooltip>
                    <TooltipTrigger asChild>
                        <p
                            tabIndex={0}
                            className="line-clamp-2 rounded-sm focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                        >
                            {batch.start_line}
                        </p>
                    </TooltipTrigger>
                    <TooltipContent>{batch.start_line}</TooltipContent>
                </Tooltip>
            )}
        </div>
    );
}

function VariantCell({ batch }: { batch: ProgressBatch }) {
    return (
        <span className="inline-flex items-center gap-1">
            <ColourTag colour={batch.colour} />
            {!batch.one_size && <span>· {batch.size.label}</span>}
        </span>
    );
}

/** The view of one phase (INV-5, AC-4): its heading and a row per batch, oldest first. */
export function PhaseView({
    view,
    filtered,
    onAction,
    onClearFilters,
    showAllHref,
}: PhaseViewProps) {
    const { locale } = useAppSettings();
    const isMobile = useIsMobile();
    const name = view.phase.name;
    const batches = view.batches.data;

    let body;

    if (batches.length === 0 && filtered) {
        body = (
            <EmptyState
                icon={SearchX}
                title={`Nothing in ${name} matches these filters.`}
                action={
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onClearFilters}
                    >
                        Clear filters
                    </Button>
                }
            />
        );
    } else if (batches.length === 0) {
        body = (
            <EmptyState
                title={`Nothing in ${name}`}
                description={
                    view.previous
                        ? `Batches come here from ${view.previous.name} with Move to ${name}.`
                        : 'Batches come here with Start batch.'
                }
                action={
                    <Button asChild variant="outline">
                        <Link href={showAllHref}>Show all phases</Link>
                    </Button>
                }
            />
        );
    } else if (isMobile) {
        body = (
            <ul className="flex flex-col gap-3" aria-label={`In ${name}`}>
                {batches.map((batch) => (
                    <li
                        key={batch.id}
                        className="flex flex-col gap-2 rounded-xl border bg-card p-4 text-card-foreground"
                    >
                        <div className="flex items-start justify-between gap-2">
                            <ProductCell batch={batch} />
                            <div className="flex shrink-0 flex-col items-end gap-1">
                                <span className="font-mono text-sm">
                                    {batch.number}
                                </span>
                                {batch.piece && <PieceBadge />}
                            </div>
                        </div>
                        <VariantCell batch={batch} />
                        <p className="text-lg font-bold">
                            {formatCount(batch.units, locale)}{' '}
                            {batch.units === 1 ? 'unit' : 'units'}
                        </p>
                        {batch.unit_codes && (
                            <p>
                                <UnitCodesBadge batch={batch} />
                            </p>
                        )}
                        <StartNotes batch={batch} phone />
                        <p className="text-sm text-muted-foreground">
                            In {name} since {formatDate(batch.since, locale)} ·{' '}
                            {daysLabel(batch.since_days)}
                        </p>
                        <ForwardButton
                            batch={batch}
                            view={view}
                            onAction={onAction}
                            className="h-11 w-full"
                        />
                        <MoreMenu
                            batch={batch}
                            view={view}
                            onAction={onAction}
                            className="h-11 w-full border"
                            sheet
                        />
                    </li>
                ))}
            </ul>
        );
    } else {
        body = (
            <div className="overflow-x-auto rounded-xl border bg-card">
                <table className="w-full text-sm">
                    <caption className="sr-only">In {name}</caption>
                    <thead>
                        <tr className="border-b text-left text-muted-foreground">
                            <th scope="col" className="px-4 py-2 font-medium">
                                Since
                            </th>
                            <th scope="col" className="px-4 py-2 font-medium">
                                Batch · piece
                            </th>
                            <th scope="col" className="px-4 py-2 font-medium">
                                Product
                            </th>
                            <th scope="col" className="px-4 py-2 font-medium">
                                Colour · size
                            </th>
                            <th
                                scope="col"
                                className="px-4 py-2 text-right font-medium"
                            >
                                Units
                            </th>
                            <th scope="col" className="px-4 py-2">
                                <span className="sr-only">Moves</span>
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {batches.map((batch) => (
                            <tr
                                key={batch.id}
                                className="border-b last:border-b-0"
                            >
                                <td className="px-4 py-2">
                                    <p>{formatDate(batch.since, locale)}</p>
                                    <p className="text-xs text-muted-foreground">
                                        {daysLabel(batch.since_days)}
                                    </p>
                                </td>
                                <td className="px-4 py-2 font-mono">
                                    <span className="inline-flex flex-wrap items-center gap-1.5">
                                        {batch.number}
                                        {batch.piece && <PieceBadge />}
                                    </span>
                                    {batch.unit_codes && (
                                        <p className="mt-1">
                                            <UnitCodesBadge batch={batch} />
                                        </p>
                                    )}
                                    <StartNotes batch={batch} />
                                </td>
                                <td className="px-4 py-2">
                                    <ProductCell batch={batch} />
                                </td>
                                <td className="px-4 py-2">
                                    <VariantCell batch={batch} />
                                </td>
                                <td className="px-4 py-2 text-right font-mono font-bold tabular-nums">
                                    {formatCount(batch.units, locale)}
                                </td>
                                <td className="px-4 py-2">
                                    <div className="flex justify-end gap-1">
                                        <ForwardButton
                                            batch={batch}
                                            view={view}
                                            onAction={onAction}
                                            className="h-11 sm:h-9"
                                        />
                                        <MoreMenu
                                            batch={batch}
                                            view={view}
                                            onAction={onAction}
                                            className="size-11 sm:size-9"
                                        />
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        );
    }

    return (
        <section
            aria-labelledby="phase-heading"
            className="flex flex-col gap-3"
        >
            <div>
                <h2 id="phase-heading" className="text-lg font-semibold">
                    {name}
                </h2>
                <p className="text-sm">{summary(view, locale)}</p>
                <p className="text-sm text-muted-foreground">
                    {pathLine(view)}
                </p>
            </div>
            {body}
            {view.batches.meta.last_page > 1 && (
                <Pagination meta={view.batches.meta} only={['phase_view']} />
            )}
        </section>
    );
}
