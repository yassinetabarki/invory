import { MoreHorizontal } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { cn } from '@/lib/utils';

export type MoreItem = {
    key: string;
    label: string;
    destructive?: boolean;
    run: () => void;
};

/**
 * The phone card's "More": a bottom sheet with the menu's items, one full-width
 * 48 px row each, titled with the batch or piece number (INV-17, AC-10; INV-42).
 * Choosing a row closes the sheet, then runs it. Focus is trapped while open,
 * Esc closes it and focus returns to More.
 */
export function BatchMoreSheet({
    number,
    piece = false,
    items,
    className,
}: {
    number: string;
    /** A piece (INV-42): "More moves for P-0007", never "batch". */
    piece?: boolean;
    items: MoreItem[];
    className?: string;
}) {
    const [open, setOpen] = useState(false);

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                <Button
                    type="button"
                    variant="ghost"
                    className={className}
                    aria-label={`More moves for ${piece ? number : `batch ${number}`}`}
                >
                    <MoreHorizontal aria-hidden="true" />
                    <span>More</span>
                </Button>
            </SheetTrigger>
            <SheetContent
                side="bottom"
                className="gap-0 rounded-t-xl pb-4"
                aria-describedby={undefined}
            >
                <SheetHeader>
                    <SheetTitle>{number}</SheetTitle>
                </SheetHeader>
                <ul className="flex flex-col">
                    {items.map((item) => (
                        <li key={item.key}>
                            <button
                                type="button"
                                className={cn(
                                    'flex min-h-12 w-full items-center px-4 text-left text-base outline-none hover:bg-accent focus-visible:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset',
                                    item.destructive &&
                                        'text-destructive-foreground',
                                )}
                                onClick={() => {
                                    setOpen(false);
                                    item.run();
                                }}
                            >
                                {item.label}
                            </button>
                        </li>
                    ))}
                </ul>
            </SheetContent>
        </Sheet>
    );
}
