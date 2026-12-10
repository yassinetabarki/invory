import { render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { UndoBatchDialog } from '@/components/production/undo-batch-dialog';
import { colourNamed } from '@/test/fixtures/colours';
import { b0147, p0007 } from '@/test/fixtures/progress';
import { resetInertiaMock, respondToHttp } from '@/test/inertia';
import type { UndoBatchPreview } from '@/types/domain';

vi.mock('@inertiajs/react', async (importOriginal) => {
    const { createInertiaModule } = await import('@/test/inertia');

    return createInertiaModule(
        await importOriginal<typeof import('@inertiajs/react')>(),
    );
});

const denim = { id: 5, sku: 'MAT-5', name: 'Denim 12oz', unit: 'm' } as const;

const preview: UndoBatchPreview = {
    nothing_taken: false,
    unit_codes: 0,
    rows: [
        {
            material: denim,
            colour: colourNamed('Indigo'),
            missing: false,
            quantity: '7.9200',
            in_stock: '0.0000',
            after: '224.0400',
            short_by: null,
            not_returned: null,
        },
        {
            material: denim,
            colour: colourNamed('Light wash'),
            missing: false,
            quantity: '3.0000',
            in_stock: '0.0000',
            after: null,
            short_by: null,
            not_returned: 'colour_missing',
        },
    ],
};

describe('UndoBatchDialog (INV-21-q, AC-14)', () => {
    beforeEach(() => {
        resetInertiaMock();
        respondToHttp(() => preview);
    });

    it('gives back to the colour and says which colour gets nothing back', async () => {
        render(<UndoBatchDialog batch={b0147} onClose={vi.fn()} />);

        const dialog = within(
            await screen.findByRole('alertdialog', {
                name: 'Undo batch B-0147?',
            }),
        );

        expect(
            await dialog.findByText(
                /gives back what was cut: 7\.92 m Denim 12oz · Indigo\./,
            ),
        ).toBeInTheDocument();
        expect(
            dialog.getByText('Light wash not on this material, not returned'),
        ).toBeInTheDocument();
    });

    it('warns that the unit codes of a coded batch stop working, in the singular for one, and not at all for none (INV-17, AC-9)', async () => {
        for (const [codes, sentence] of [
            [
                4,
                'Its 4 unit codes stop working. Scanning one will say the batch was undone.',
            ],
            [
                1,
                'Its 1 unit code stops working. Scanning one will say the batch was undone.',
            ],
            [0, null],
        ] as const) {
            respondToHttp(() => ({ ...preview, unit_codes: codes }));
            const { unmount } = render(
                <UndoBatchDialog batch={b0147} onClose={vi.fn()} />,
            );
            const dialog = within(
                await screen.findByRole('alertdialog', {
                    name: 'Undo batch B-0147?',
                }),
            );

            // The materials line only shows once the preview has landed.
            await dialog.findByText(/gives back what was cut: 7.92 m/);

            if (sentence === null) {
                expect(dialog.queryByText(/unit codes? stops?/)).toBeNull();
            } else {
                expect(dialog.getByText(sentence)).toBeInTheDocument();
            }

            unmount();
        }
    });
});

/** P-0007's four materials, as the server's undo preview sends them: the material carries its colour in its name. */
const piecePreview: UndoBatchPreview = {
    nothing_taken: false,
    unit_codes: 0,
    rows: [
        {
            material: {
                id: 5,
                sku: 'MAT-DEN-012',
                name: 'Denim 12oz Indigo',
                unit: 'm',
            },
            colour: null,
            missing: false,
            quantity: '1.9800',
            in_stock: '0.0000',
            after: '248.0200',
            short_by: null,
            not_returned: null,
        },
        {
            material: {
                id: 6,
                sku: 'MAT-6',
                name: 'Metal shank button 17mm',
                unit: 'pc',
            },
            colour: null,
            missing: false,
            quantity: '8.0000',
            in_stock: '0.0000',
            after: '892.0000',
            short_by: null,
            not_returned: null,
        },
        {
            material: {
                id: 7,
                sku: 'MAT-7',
                name: 'Polyester thread',
                unit: 'm',
            },
            colour: null,
            missing: false,
            quantity: '126.0000',
            in_stock: '0.0000',
            after: '19874.0000',
            short_by: null,
            not_returned: null,
        },
        {
            material: {
                id: 8,
                sku: 'MAT-8',
                name: 'Woven brand label',
                unit: 'pc',
            },
            colour: null,
            missing: false,
            quantity: '1.0000',
            in_stock: '0.0000',
            after: '399.0000',
            short_by: null,
            not_returned: null,
        },
    ],
};

describe('UndoBatchDialog, a piece (INV-42, AC-4)', () => {
    beforeEach(() => {
        resetInertiaMock();
        respondToHttp(() => piecePreview);
    });

    it('asks "Undo P-0007?", gives back its unit\'s materials, and keeps it or undoes it without a batch or unit-codes word', async () => {
        render(<UndoBatchDialog batch={p0007} onClose={vi.fn()} />);

        const dialog = within(
            await screen.findByRole('alertdialog', { name: 'Undo P-0007?' }),
        );

        expect(
            await dialog.findByText(
                'Takes the 1 unit of Denim Jacket · Indigo M off Progress and gives back what was cut: 1.98 m Denim 12oz Indigo, 8 pc Metal shank button 17mm, 126 m Polyester thread and 1 pc Woven brand label.',
            ),
        ).toBeInTheDocument();
        expect(
            dialog.getByRole('button', { name: 'Keep it' }),
        ).toBeInTheDocument();
        expect(
            dialog.getByRole('button', { name: 'Undo it' }),
        ).toBeInTheDocument();
        expect(dialog.queryByRole('button', { name: /batch/i })).toBeNull();
        expect(dialog.queryByText(/unit codes? stops?/)).toBeNull();
    });
});
