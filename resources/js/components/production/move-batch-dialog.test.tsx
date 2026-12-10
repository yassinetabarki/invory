import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { MoveBatchDialog } from '@/components/production/move-batch-dialog';
import { jacketRef } from '@/test/fixtures/restocks';
import {
    finishing,
    p0007,
    progressBatch,
    sewing,
} from '@/test/fixtures/progress';
import { sizeListSToXl } from '@/test/fixtures/products';
import { inertiaMock, resetInertiaMock, respondToHttp } from '@/test/inertia';
import type { BatchJoin, ProgressBatch, Size } from '@/types/domain';

vi.mock('@inertiajs/react', async (importOriginal) => {
    const { createInertiaModule } = await import('@/test/inertia');

    return createInertiaModule(
        await importOriginal<typeof import('@inertiajs/react')>(),
    );
});

const [S, M] = sizeListSToXl.sizes as [Size, Size];

function batch(
    number: string,
    size: Size,
    units: number,
    join: Partial<{ forward: BatchJoin; back: BatchJoin }> = {},
): ProgressBatch {
    return progressBatch(
        number,
        jacketRef,
        'Indigo',
        size,
        units,
        '2026-10-28',
        2,
        0,
        { joins: { forward: join.forward ?? null, back: join.back ?? null } },
    );
}

/** Opens the window of a move, types `typed` in "How many units?" and returns the note it shows. */
async function noteAfterTyping(
    target: Parameters<typeof MoveBatchDialog>[0]['target'],
    typed: string,
): Promise<string | null> {
    const user = userEvent.setup();
    const { unmount } = render(
        <MoveBatchDialog target={target} onClose={() => {}} />,
    );

    if (typed !== '') {
        await user.type(screen.getByLabelText('How many units?'), typed);
    }

    const note = screen.getByRole('status').textContent || null;
    unmount();

    return note;
}

describe('move-batch-dialog, what the move will do (INV-31, AC-1)', () => {
    beforeEach(() => resetInertiaMock());

    it('says (in a live status region) when the units join a batch of their start, when part of a batch splits, and nothing otherwise', async () => {
        const b0149 = batch('B-0149', M, 6, {
            forward: { number: 'B-0153', units: 3 },
        });
        const forward = {
            batch: b0149,
            from: sewing,
            to: finishing,
            back: false,
        };

        // Part of the units join.
        expect(await noteAfterTyping(forward, '2')).toBe(
            'These 2 units join batch B-0153, already in Finishing (3 units, 5 after). 4 stay on B-0149.',
        );
        // All of them join: no "stay" sentence.
        expect(await noteAfterTyping(forward, '6')).toBe(
            'These 6 units join batch B-0153, already in Finishing (3 units, 9 after).',
        );

        // One unit moves back into the batch of its start.
        const b0153 = batch('B-0153', M, 3, {
            back: { number: 'B-0149', units: 6 },
        });
        expect(
            await noteAfterTyping(
                { batch: b0153, from: finishing, to: sewing, back: true },
                '1',
            ),
        ).toBe(
            'This unit joins batch B-0149, already in Sewing (6 units, 7 after). 2 stay on B-0153.',
        );

        // Nothing of the start in the step: part of the batch splits, a whole batch just moves.
        const b0147 = batch('B-0147', S, 10);
        const alone = {
            batch: b0147,
            from: sewing,
            to: finishing,
            back: false,
        };
        expect(await noteAfterTyping(alone, '3')).toBe(
            'Moving part of a batch splits it: the 3 units moved get their own batch and ticket; 7 stay on B-0147.',
        );
        expect(await noteAfterTyping(alone, '10')).toBeNull();

        // Nothing typed, or not a whole number from 1 to the batch's units.
        for (const typed of ['', '0', '11', 'abc', '2.5']) {
            expect(await noteAfterTyping(forward, typed)).toBeNull();
        }

        // The note sits in one polite status region that is in the form from the start, so a screen reader announces each one.
        const user = userEvent.setup();
        render(<MoveBatchDialog target={forward} onClose={() => {}} />);

        // There before anything is typed, empty.
        const status = screen.getByRole('status');
        expect(status).toBeEmptyDOMElement();

        const units = screen.getByLabelText('How many units?');
        await user.type(units, '2');
        expect(screen.getByRole('status')).toBe(status);
        expect(status).toHaveTextContent(
            'These 2 units join batch B-0153, already in Finishing (3 units, 5 after). 4 stay on B-0149.',
        );

        // The same region carries the next note.
        await user.clear(units);
        await user.type(units, '6');
        expect(screen.getByRole('status')).toBe(status);
        expect(status).toHaveTextContent(
            'These 6 units join batch B-0153, already in Finishing (3 units, 9 after).',
        );
    });
});

describe('move-batch-dialog, the unit codes a move takes (INV-17-f, AC-5)', () => {
    beforeEach(() => resetInertiaMock());

    it('says which unit numbers a coded batch moves first, asks only for a valid number, and says nothing for a batch without codes', async () => {
        const user = userEvent.setup();
        respondToHttp(({ params }) => ({
            codes:
                params.units === '5'
                    ? 'B-0147-01 to B-0147-04, and 1 unit without a code'
                    : null,
        }));
        const coded = progressBatch(
            'B-0147',
            jacketRef,
            'Indigo',
            S,
            7,
            '2026-10-28',
            2,
            0,
            { unit_codes: { coded: 4, units: 7 } },
        );
        const { unmount } = render(
            <MoveBatchDialog
                target={{
                    batch: coded,
                    from: sewing,
                    to: finishing,
                    back: false,
                }}
                onClose={() => {}}
            />,
        );
        const units = screen.getByLabelText('How many units?');

        // 8 is more than the batch holds: nothing is asked.
        await user.type(units, '8');
        expect(inertiaMock.http.requests).toHaveLength(0);

        await user.clear(units);
        await user.type(units, '5');
        expect(
            await screen.findByText(
                'Moves the lowest unit numbers: B-0147-01 to B-0147-04, and 1 unit without a code.',
            ),
        ).toBeInTheDocument();
        expect(inertiaMock.http.requests).toHaveLength(1);
        expect(inertiaMock.http.requests[0].path).toBe(
            '/progress/batches/' + String(coded.id) + '/moving',
        );
        expect(inertiaMock.http.requests[0].params).toEqual({ units: '5' });
        // INV-31's note and its live region are still there.
        expect(screen.getByRole('status')).toHaveTextContent(
            'Moving part of a batch splits it',
        );

        // The line goes when the number is no longer valid.
        await user.clear(units);
        expect(screen.queryByText(/Moves the lowest unit numbers/)).toBeNull();
        unmount();

        // A batch without codes asks nothing and says nothing.
        inertiaMock.http.requests.length = 0;
        render(
            <MoveBatchDialog
                target={{
                    batch: batch('B-0147', S, 7),
                    from: sewing,
                    to: finishing,
                    back: false,
                }}
                onClose={() => {}}
            />,
        );
        await user.type(screen.getByLabelText('How many units?'), '5');
        expect(screen.getByRole('status')).toHaveTextContent('Moving part');
        expect(screen.queryByText(/Moves the lowest unit numbers/)).toBeNull();
        expect(inertiaMock.http.requests).toHaveLength(0);
    });
});

describe('move-batch-dialog, a piece (INV-42, AC-4)', () => {
    beforeEach(() => resetInertiaMock());

    it('asks a piece no quantity, moves its one unit, and puts 1 unit in stock with the note of where the shelf goes', async () => {
        const user = userEvent.setup();
        const move = {
            batch: p0007,
            from: sewing,
            to: finishing,
            back: false,
        };
        const { unmount } = render(
            <MoveBatchDialog target={move} onClose={() => {}} />,
        );

        const dialog = within(
            screen.getByRole('dialog', {
                name: 'Move to Finishing · Denim Jacket',
            }),
        );
        expect(
            dialog.getByText('P-0007 · Indigo M · in Sewing: 1 unit'),
        ).toBeInTheDocument();
        // No quantity field, no unit codes line and no join/split note for a piece.
        expect(dialog.queryByLabelText('How many units?')).toBeNull();
        expect(dialog.queryByText(/Moves the lowest unit numbers/)).toBeNull();
        expect(screen.getByRole('status')).toBeEmptyDOMElement();

        await user.click(dialog.getByRole('button', { name: 'Move 1 unit' }));
        expect(inertiaMock.submissions[0]).toMatchObject({
            action: '/progress/batches/7/moves',
            method: 'post',
            data: { from_phase: 11, to_phase: 12, units: '1' },
        });
        unmount();

        // Put in stock: the facts, the 5 → 6 note, and its one-unit button.
        render(
            <MoveBatchDialog
                target={{
                    batch: p0007,
                    from: finishing,
                    to: null,
                    back: false,
                }}
                onClose={() => {}}
            />,
        );
        const put = within(
            screen.getByRole('dialog', {
                name: 'Put in stock · Denim Jacket',
            }),
        );
        expect(
            put.getByText('P-0007 · Indigo M · in Finishing: 1 unit'),
        ).toBeInTheDocument();
        expect(put.queryByLabelText('How many units?')).toBeNull();
        expect(
            put.getByText(
                'Adds to your finished stock: Indigo M goes from 5 to 6. Recorded as a restock "From production".',
            ),
        ).toBeInTheDocument();

        await user.click(
            put.getByRole('button', { name: 'Put 1 unit in stock' }),
        );
        expect(inertiaMock.submissions[1]).toMatchObject({
            action: '/progress/batches/7/stock',
            data: { from_phase: 12, units: '1' },
        });
    });
});
