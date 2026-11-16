import { Head } from '@inertiajs/react';
import { Printer } from 'lucide-react';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useAppSettings } from '@/hooks/use-app-settings';
import { formatCount } from '@/lib/format';
import { cn } from '@/lib/utils';
import type {
    PrintUnitLabelsProps,
    TicketQr,
    UnitLabel,
    UnitLabelSize,
} from '@/types/domain';

/**
 * The page's own print rules: an A4 sheet of 24 slots (3 × 8 of 70 × 37 mm) or one unit label per 50 × 30 mm page, no margins, and
 * nothing but the labels on paper.
 */
const PAGE_RULES: Record<UnitLabelSize, string> = {
    a4_24: '@page { size: A4; margin: 0; }',
    label_50x30: '@page { size: 50mm 30mm; margin: 0; }',
};

/** Labels on one A4 sheet (3 × 8). */
const SHEET_LABELS = 24;

/** The QR code of a unit label: the server's path of dark modules (quiet zone included), black on white. */
function QrCode({ qr, className }: { qr: TicketQr; className: string }) {
    return (
        <svg
            viewBox={`0 0 ${qr.size} ${qr.size}`}
            className={cn('shrink-0 bg-white', className)}
            shapeRendering="crispEdges"
            role="img"
            aria-label="QR code"
        >
            <path d={qr.path} fill="#000" />
        </svg>
    );
}

/** The code's font: it stays on one line, so the three-digit "B-0158-112" is a little smaller than "B-0157-03". */
function codeFont(code: string, small: boolean): string {
    const long = code.length > 9;

    if (small) {
        return long ? 'text-[9pt]' : 'text-[10pt]';
    }

    return long ? 'text-[11pt]' : 'text-[12pt]';
}

/** One unit label (INV-17, AC-2): the QR code, the code, the product and the variant. No price, client, phone or barcode. */
function Label({ label, size }: { label: UnitLabel; size: UnitLabelSize }) {
    const small = size === 'label_50x30';

    return (
        <article
            aria-label={`Unit label ${label.code}`}
            className={cn(
                'flex items-center overflow-hidden bg-white text-black',
                small
                    ? 'h-[30mm] w-[50mm] break-after-page gap-[2mm] p-[2mm] last:break-after-auto'
                    : 'h-[37mm] w-[70mm] gap-[3mm] border border-dashed border-neutral-300 p-[4mm] print:border-transparent',
            )}
        >
            <QrCode
                qr={label.qr}
                className={small ? 'size-[22mm]' : 'size-[28mm]'}
            />
            <div className="flex min-w-0 flex-1 flex-col gap-[1mm]">
                <p
                    className={cn(
                        'font-mono leading-none font-bold whitespace-nowrap',
                        codeFont(label.code, small),
                    )}
                >
                    {label.code}
                </p>
                <p
                    className={cn(
                        'line-clamp-2 leading-tight font-bold',
                        small ? 'text-[8pt]' : 'text-[10pt]',
                    )}
                >
                    {label.product}
                </p>
                <p className={small ? 'text-[7pt]' : 'text-[9pt]'}>
                    {label.variant}
                </p>
            </div>
        </article>
    );
}

/** The labels in sheets of 24, so a 25th label starts a second sheet. */
function sheetsOf(labels: UnitLabel[]): UnitLabel[][] {
    const sheets: UnitLabel[][] = [];

    for (let start = 0; start < labels.length; start += SHEET_LABELS) {
        sheets.push(labels.slice(start, start + SHEET_LABELS));
    }

    return sheets;
}

/**
 * Print unit labels (INV-17, AC-2, ADR-0031): opened in a new tab from Progress, with no app frame. It calls the browser's print window
 * once drawn; **Print** tries again.
 */
export default function PrintUnitLabels({
    labels,
    size,
}: PrintUnitLabelsProps) {
    const { locale } = useAppSettings();
    const count = labels.length;
    const title = `${formatCount(count, locale)} ${count === 1 ? 'unit label' : 'unit labels'}`;

    useEffect(() => {
        if (count === 0) {
            return;
        }

        // After the first paint, so the sheet is drawn before the print window takes a picture of it.
        const frame = window.requestAnimationFrame(() => window.print());

        return () => window.cancelAnimationFrame(frame);
    }, [count]);

    return (
        <>
            <Head title={title} />
            <style>{PAGE_RULES[size]}</style>

            <div className="min-h-screen bg-neutral-100 text-black print:bg-white">
                <div className="flex items-center justify-between gap-4 p-4 print:hidden">
                    <h1 className="text-lg font-semibold">{title}</h1>
                    {count > 0 && (
                        <Button type="button" onClick={() => window.print()}>
                            <Printer aria-hidden="true" />
                            Print
                        </Button>
                    )}
                </div>

                {count === 0 ? (
                    <p className="p-4 text-sm">
                        These batches have left Progress, so there is nothing to
                        print.
                    </p>
                ) : size === 'a4_24' ? (
                    <div className="mx-auto flex w-[210mm] flex-col gap-4 print:w-auto print:gap-0">
                        {sheetsOf(labels).map((sheet) => (
                            <div
                                key={sheet[0].code}
                                className="grid h-[296mm] break-after-page grid-cols-3 grid-rows-[repeat(8,37mm)] bg-white last:break-after-auto"
                            >
                                {sheet.map((label) => (
                                    <Label
                                        key={label.code}
                                        label={label}
                                        size={size}
                                    />
                                ))}
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="mx-auto flex w-[50mm] flex-col gap-4 print:gap-0">
                        {labels.map((label) => (
                            <Label key={label.code} label={label} size={size} />
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}
