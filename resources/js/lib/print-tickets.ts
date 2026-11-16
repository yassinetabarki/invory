import { toast } from 'sonner';
import { tickets, unitLabels } from '@/routes/progress';

/** What the page says when the browser blocks the tickets' tab (INV-15, AC-2). */
export const BLOCKED_TAB =
    "Your browser blocked the tickets' tab. Allow pop-ups for Invory, then print again.";

/** The address of the page that prints the tickets of these batches, in this order. */
export function ticketsUrl(batchIds: number[]): string {
    return tickets.url({ query: { batches: batchIds } });
}

/** What the page says when the browser blocks the unit labels' tab (INV-17, AC-1). */
export const BLOCKED_UNIT_LABELS_TAB =
    "Your browser blocked the unit labels' tab. Allow pop-ups for Invory, then print again.";

/** The address of the page that prints the unit labels of these batches (INV-17), in this order. */
export function unitLabelsUrl(batchIds: number[]): string {
    return unitLabels.url({ query: { batches: batchIds } });
}

/** The address of the page that prints the unit labels in positions `from` to `to` of one batch (INV-17, AC-3's range). */
export function unitLabelsRangeUrl(
    batchId: number,
    from: number,
    to: number,
): string {
    return unitLabels.url({ query: { batch: batchId, from, to } });
}

/**
 * Opens an address in a new tab, from the click itself so pop-up blockers let it through. When the browser still blocks it, the toast
 * says so; nothing is lost, the button can be pressed again. Returns whether the tab opened.
 */
export function openInNewTab(
    href: string,
    blockedMessage: string = BLOCKED_TAB,
): boolean {
    const tab = window.open(href, '_blank');

    if (tab === null) {
        toast.error(blockedMessage);

        return false;
    }

    return true;
}

/** Print tickets (INV-15, AC-2): opens the tickets' page in a new tab, which calls the browser's print window once drawn. */
export function printTickets(batchIds: number[]): boolean {
    return openInNewTab(ticketsUrl(batchIds));
}

/** Print unit labels (INV-17, AC-1): opens the unit labels' page of these batches in a new tab. */
export function printUnitLabels(batchIds: number[]): boolean {
    return openInNewTab(unitLabelsUrl(batchIds), BLOCKED_UNIT_LABELS_TAB);
}
