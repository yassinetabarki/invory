import { formatCount } from '@/lib/format';
import type { BatchJoin, ProgressBatch } from '@/types/domain';

/** "Indigo M", "Black, size 38", "Camel" (a "One size" product): how the messages name a batch's variant. */
export function variantName(batch: ProgressBatch): string {
    if (batch.one_size) {
        return batch.colour.name;
    }

    return /^\d+$/.test(batch.size.label)
        ? `${batch.colour.name}, size ${batch.size.label}`
        : `${batch.colour.name} ${batch.size.label}`;
}

/** "today", "1 day", "4 days": the server counts the days, the page only words them. */
export function daysLabel(days: number): string {
    if (days === 0) {
        return 'today';
    }

    return days === 1 ? '1 day' : `${days} days`;
}

type MoveNoteInput = {
    batch: ProgressBatch;
    /** The text typed in "How many units?". */
    typed: string;
    /** The step the units go to ("Finishing"). */
    stepName: string;
    /** The batch of the same start already in that step; null when there is none. */
    join: BatchJoin | null;
    locale: string;
};

/**
 * What a Move to … / Move back to … will do with the units typed (INV-31, AC-1):
 * join the batch of its start already in the step, or split the batch. Null when
 * nothing is typed or it isn't a whole number from 1 to the batch's units, and
 * when a whole batch just moves. The server wrote the numbers; this only words them.
 */
export function moveNote({
    batch,
    typed,
    stepName,
    join,
    locale,
}: MoveNoteInput): string | null {
    const text = typed.trim();
    const units = /^\d+$/.test(text) ? Number(text) : 0;

    if (units < 1 || units > batch.units) {
        return null;
    }

    const count = (value: number) => formatCount(value, locale);
    const remaining = batch.units - units;
    const stay =
        remaining === 0
            ? ''
            : remaining === 1
              ? ` 1 stays on ${batch.number}.`
              : ` ${count(remaining)} stay on ${batch.number}.`;

    if (join) {
        const there = `${count(join.units)} ${join.units === 1 ? 'unit' : 'units'}, ${count(join.units + units)} after`;

        return units === 1
            ? `This unit joins batch ${join.number}, already in ${stepName} (${there}).${stay}`
            : `These ${count(units)} units join batch ${join.number}, already in ${stepName} (${there}).${stay}`;
    }

    if (remaining === 0) {
        return null;
    }

    return units === 1
        ? `Moving part of a batch splits it: the unit moved gets its own batch and ticket;${stay}`
        : `Moving part of a batch splits it: the ${count(units)} units moved get their own batch and ticket;${stay}`;
}
