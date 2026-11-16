import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vite-plus/test';
import PrintUnitLabels from '@/pages/progress/unit-labels';
import { resetInertiaMock } from '@/test/inertia';
import type { UnitLabel } from '@/types/domain';

vi.mock('@inertiajs/react', async (importOriginal) => {
    const { createInertiaModule } = await import('@/test/inertia');

    return createInertiaModule(
        await importOriginal<typeof import('@inertiajs/react')>(),
    );
});

const qr = { size: 29, path: 'M4 4h7v1h-7zM4 5h1v1h-1z' };

const label03: UnitLabel = {
    code: 'B-0157-03',
    product: 'Denim Jacket',
    variant: 'Indigo · L',
    qr,
};
const label112: UnitLabel = {
    code: 'B-0158-112',
    product: 'Leather Tote',
    variant: 'Camel',
    qr,
};

describe('progress/unit-labels (INV-17, AC-2)', () => {
    let print: ReturnType<typeof vi.fn>;

    beforeEach(() => {
        resetInertiaMock();
        print = vi.fn();
        vi.stubGlobal('print', print);
        vi.spyOn(window, 'requestAnimationFrame').mockImplementation((done) => {
            done(0);

            return 1;
        });
    });

    afterEach(() => {
        vi.unstubAllGlobals();
        vi.restoreAllMocks();
    });

    it('lays labels in order on A4 sheets of 24, with the QR, code, product and variant and nothing else', async () => {
        const many = Array.from({ length: 25 }, (_, index) => ({
            ...label03,
            code: `B-0157-${String(index + 1).padStart(2, '0')}`,
        }));
        const { container } = render(
            <PrintUnitLabels labels={many} size="a4_24" />,
        );

        const articles = screen.getAllByRole('article');

        expect(articles).toHaveLength(25);
        expect(articles[0]).toHaveAccessibleName('Unit label B-0157-01');
        expect(articles[24]).toHaveAccessibleName('Unit label B-0157-25');
        expect(container.querySelector('style')?.textContent).toBe(
            '@page { size: A4; margin: 0; }',
        );
        // The 25th label starts a second sheet.
        expect(container.querySelectorAll('div.grid-cols-3')).toHaveLength(2);

        const text = articles[2].textContent ?? '';

        expect(text).toBe('B-0157-03Denim JacketIndigo · L');
        expect(text).not.toMatch(/TND|price|client|phone/i);
        expect(
            within(articles[2])
                .getByRole('img', { name: 'QR code' })
                .querySelector('path'),
        ).toHaveAttribute('d', qr.path);
        expect(
            screen.getByRole('heading', { name: '25 unit labels' }),
        ).toBeInTheDocument();
    });

    it('prints one label per 50 × 30 mm page, a three-digit code on one line', () => {
        const { container } = render(
            <PrintUnitLabels labels={[label112, label03]} size="label_50x30" />,
        );

        expect(container.querySelector('style')?.textContent).toBe(
            '@page { size: 50mm 30mm; margin: 0; }',
        );
        expect(container.querySelector('div.grid-cols-3')).toBeNull();

        const [first, second] = screen.getAllByRole('article');

        expect(first).toHaveAccessibleName('Unit label B-0158-112');
        expect(second).toHaveAccessibleName('Unit label B-0157-03');
        expect(within(first).getByText('B-0158-112')).toHaveClass(
            'font-mono',
            'font-bold',
            'whitespace-nowrap',
        );
        expect(within(first).getByText('Camel')).toBeInTheDocument();
    });

    it("opens the browser's print window once drawn, and Print tries again", async () => {
        render(<PrintUnitLabels labels={[label03]} size="a4_24" />);

        expect(print).toHaveBeenCalledTimes(1);
        await userEvent
            .setup()
            .click(screen.getByRole('button', { name: 'Print' }));
        expect(print).toHaveBeenCalledTimes(2);
    });

    it('prints nothing when there are no labels', () => {
        render(<PrintUnitLabels labels={[]} size="a4_24" />);

        expect(screen.queryByRole('button', { name: 'Print' })).toBeNull();
        expect(print).not.toHaveBeenCalled();
    });
});
