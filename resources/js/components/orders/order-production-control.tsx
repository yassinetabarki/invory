import { ChevronDown, Plus } from 'lucide-react';
import { useId, useRef } from 'react';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAppSettings } from '@/hooks/use-app-settings';
import { formatCount } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { TrackerLine } from '@/types/domain';

type OrderProductionControlProps = {
    line: TrackerLine;
    /** INV-42: Mark delivered can take units off the shelf (the card's `deliverableUnits(line) > 0`): the split stays outline. */
    markDeliveredCanTake: boolean;
    /** INV-42-j: the Start batch window; the split's main segment is the opener, so focus returns there when it closes. */
    onStartBatch: (line: TrackerLine, opener: HTMLElement | null) => void;
    /** INV-42-k: the Start one product window; the split's main segment is the opener too. */
    onStartPiece: (line: TrackerLine, opener: HTMLElement | null) => void;
};

/**
 * The order card's shortcut into production (INV-42, AC-1): one group holding Start batch and its chevron, with the server's shortfall
 * under it. It shows only when the line may start (`can_start`) and hides rather than disables. The row keeps one primary action: when
 * Mark delivered can take units off the shelf, Start batch is outline; when nothing on the shelf covers the line, both segments are
 * primary. The caption is the server's `short_total`, linked to both segments; the plus and the chevron are decorative. Menu items are
 * 48 px on touch; both segments are 36 px on a fine-pointer desktop and 44 px on a phone or a coarse pointer.
 */
export function OrderProductionControl({
    line,
    markDeliveredCanTake,
    onStartBatch,
    onStartPiece,
}: OrderProductionControlProps) {
    const { locale } = useAppSettings();
    const captionId = useId();
    const mainRef = useRef<HTMLButtonElement>(null);
    const name = line.product.name;

    if (!line.can_start) {
        return null;
    }

    const primary = !markDeliveredCanTake;
    const variant = primary ? 'default' : 'outline';
    const opener = () => mainRef.current;
    const units = line.short_total === 1 ? 'unit' : 'units';
    const caption = `The shelf is short by ${formatCount(line.short_total, locale)} ${units}.`;

    return (
        <div className="flex min-w-0 flex-col gap-1">
            <div
                role="group"
                aria-label={`Start production for ${name}`}
                className="flex w-full sm:w-auto"
            >
                <Button
                    ref={mainRef}
                    type="button"
                    variant={variant}
                    aria-describedby={captionId}
                    className="min-w-0 flex-1 rounded-r-none focus-visible:relative focus-visible:z-10 max-sm:h-11 sm:flex-none pointer-coarse:h-11"
                    onClick={() => onStartBatch(line, opener())}
                >
                    <Plus aria-hidden="true" />
                    Start batch
                </Button>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            type="button"
                            variant={variant}
                            size="icon"
                            aria-label={`More ways to start production for ${name}`}
                            aria-describedby={captionId}
                            className={cn(
                                'rounded-l-none focus-visible:relative focus-visible:z-10 max-sm:size-11 pointer-coarse:size-11',
                                // The joined segments share one divider: the main's input border when outline, a card-token gap when
                                // both are primary (the input token misses 3:1 on the dark primary pair).
                                primary ? 'border-l border-card' : 'border-l-0',
                            )}
                        >
                            <ChevronDown aria-hidden="true" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem
                            className="max-sm:min-h-12 pointer-coarse:min-h-12"
                            onSelect={() => onStartBatch(line, opener())}
                        >
                            Start batch
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            className="max-sm:min-h-12 pointer-coarse:min-h-12"
                            onSelect={() => onStartPiece(line, opener())}
                        >
                            One product (1 piece)
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
            <p
                id={captionId}
                className="max-w-64 text-xs text-muted-foreground"
            >
                {caption}
            </p>
        </div>
    );
}
