import { useHttp } from '@inertiajs/react';
import { Check, ChevronDown } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { Spinner } from '@/components/ui/spinner';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import { update } from '@/routes/orders/status';
import type {
    Option,
    Order,
    OrderStatus,
    OrderStatusChange,
} from '@/types/domain';

type OrderStatusPillProps = {
    order: Pick<Order, 'id' | 'order_status' | 'order_status_label'>;
    /** The thirteen words, in order. Without them the pill is read-only (the client page and the order page). */
    orderStatuses?: Option<OrderStatus>[];
    /** "Boutique Lina's order of 15 Oct 2026": the pill's accessible name. */
    orderLabel?: string;
    className?: string;
};

/** The neutral pill: the word carries the meaning, the border no tone. 44 px on touch, 28 px on a mouse. */
const PILL =
    'h-7 rounded-full border-transparent bg-muted px-2.5 text-xs font-semibold text-foreground whitespace-nowrap shadow-none hover:bg-muted/80 focus-visible:ring-[3px] max-lg:h-11 max-lg:px-3 max-lg:text-sm [@media(pointer:coarse)]:h-11';

/** The word only: the client page and the order page never open a list. */
function ReadOnlyPill({
    label,
    className,
}: {
    label: string;
    className?: string;
}) {
    return (
        <Badge
            variant="outline"
            className={cn(
                'rounded-full border-transparent bg-muted px-2.5 py-1 text-xs font-semibold text-foreground',
                className,
            )}
        >
            {label}
        </Badge>
    );
}

/** "Réalisation" without its accents, for the type-ahead. */
function fold(value: string): string {
    return value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
}

/** The first option at or after `from` (wrapping) whose word starts with what is typed. */
function findOption(
    options: Option<OrderStatus>[],
    typed: string,
    from: number,
    first: boolean,
): number {
    const needle = fold(typed);
    const start = first ? from + 1 : from;

    for (let step = 0; step < options.length; step += 1) {
        const index = (start + step) % options.length;

        if (fold(options[index].label).startsWith(needle)) {
            return index;
        }
    }

    return -1;
}

/** A 404 on the one-click save means the order went meanwhile (never a 403, ADR-0013). */
function isNotFound(error: unknown): boolean {
    if (!(error instanceof Error) || !('response' in error)) {
        return false;
    }

    const { response } = error as Error & { response?: { status?: number } };

    return response?.status === 404;
}

type EditablePillProps = {
    order: Pick<Order, 'id' | 'order_status' | 'order_status_label'>;
    options: Option<OrderStatus>[];
    orderLabel?: string;
    className?: string;
};

/**
 * The Orders list's status pill (INV-32, AC-2 and AC-7): a shadcn Select on a laptop, a bottom sheet on a phone. Choosing saves
 * at once through `PATCH orders/{order}/status`; the row keeps its new word until the list loads again, never a full visit.
 */
function EditablePill({
    order,
    options,
    orderLabel,
    className,
}: EditablePillProps) {
    const mobile = useIsMobile();
    const [saved, setSaved] = useState({
        value: order.order_status,
        label: order.order_status_label,
    });
    const [seen, setSeen] = useState({
        value: order.order_status,
        label: order.order_status_label,
    });
    const [saving, setSaving] = useState(false);
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(0);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const rowRefs = useRef<(HTMLButtonElement | null)[]>([]);
    const refocus = useRef(false);
    const typed = useRef('');
    const typedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const { patch, setData } = useHttp<
        { order_status: OrderStatus },
        OrderStatusChange
    >({ order_status: order.order_status });

    // The list has loaded again: adopt the server's word.
    if (
        seen.value !== order.order_status ||
        seen.label !== order.order_status_label
    ) {
        setSeen({
            value: order.order_status,
            label: order.order_status_label,
        });
        setSaved({
            value: order.order_status,
            label: order.order_status_label,
        });
    }

    const selectedIndex = Math.max(
        0,
        options.findIndex((option) => option.value === saved.value),
    );

    // Focus returns to the pill once it is enabled again: a disabled trigger cannot take it.
    useEffect(() => {
        if (!saving && refocus.current) {
            refocus.current = false;
            triggerRef.current?.focus();
        }
    }, [saving]);

    useEffect(
        () => () => {
            if (typedTimer.current) {
                clearTimeout(typedTimer.current);
            }
        },
        [],
    );

    function resetTypeahead() {
        typed.current = '';

        if (typedTimer.current) {
            clearTimeout(typedTimer.current);
            typedTimer.current = null;
        }
    }

    async function save(option: Option<OrderStatus>) {
        setSaving(true);
        refocus.current = true;
        setData('order_status', option.value);

        try {
            const change = await patch(update.url(order.id));

            setSaved({
                value: change.order_status,
                label: change.order_status_label,
            });
            toast.success(`Status changed to ${change.order_status_label}.`);
        } catch (error) {
            toast.error(
                isNotFound(error)
                    ? 'This order was deleted. Refresh the list.'
                    : "Couldn't change the status. Try again.",
            );
        } finally {
            setSaving(false);
        }
    }

    function choose(option: Option<OrderStatus>) {
        setOpen(false);
        resetTypeahead();

        if (option.value === saved.value) {
            triggerRef.current?.focus();

            return;
        }

        void save(option);
    }

    function changeOpen(next: boolean) {
        if (saving) {
            return;
        }

        resetTypeahead();
        setActive(selectedIndex);
        setOpen(next);
    }

    function moveTo(index: number) {
        setActive(index);
        rowRefs.current[index]?.focus();
    }

    function handleOptionKeyDown(
        event: KeyboardEvent<HTMLButtonElement>,
        index: number,
    ) {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            moveTo(
                (index +
                    (event.key === 'ArrowDown' ? 1 : -1) +
                    options.length) %
                    options.length,
            );

            return;
        }

        if (event.key === 'Home' || event.key === 'End') {
            event.preventDefault();
            moveTo(event.key === 'Home' ? 0 : options.length - 1);

            return;
        }

        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            choose(options[index]);

            return;
        }

        if (event.key.length === 1) {
            const first = typed.current === '';
            typed.current += event.key;

            if (typedTimer.current) {
                clearTimeout(typedTimer.current);
            }

            typedTimer.current = setTimeout(resetTypeahead, 500);

            const match = findOption(options, typed.current, index, first);

            if (match !== -1) {
                moveTo(match);
            }
        }
    }

    const name = orderLabel ? `Order status of ${orderLabel}` : 'Order status';

    if (mobile) {
        return (
            <Sheet open={open} onOpenChange={changeOpen}>
                <SheetTrigger asChild>
                    <Button
                        ref={triggerRef}
                        type="button"
                        variant="outline"
                        disabled={saving}
                        aria-label={name}
                        aria-haspopup="dialog"
                        aria-expanded={open}
                        className={cn(
                            PILL,
                            'justify-between gap-1.5',
                            className,
                        )}
                        onClick={() => changeOpen(true)}
                    >
                        <span className="min-w-0">{saved.label}</span>
                        {saving ? (
                            <Spinner className="size-3.5" />
                        ) : (
                            <ChevronDown
                                aria-hidden="true"
                                className="size-3.5"
                            />
                        )}
                    </Button>
                </SheetTrigger>
                <SheetContent
                    side="bottom"
                    className="h-dvh gap-0 [&>button]:hidden"
                    onOpenAutoFocus={(event) => {
                        event.preventDefault();
                        setActive(selectedIndex);
                        rowRefs.current[selectedIndex]?.focus();
                    }}
                >
                    <SheetHeader className="border-b py-3">
                        <SheetTitle>Order status</SheetTitle>
                        <SheetDescription className="sr-only">
                            Choose the status of this order.
                        </SheetDescription>
                    </SheetHeader>
                    <div
                        role="listbox"
                        aria-label="Order status"
                        aria-orientation="vertical"
                        className="flex-1 overflow-y-auto p-2"
                    >
                        {options.map((option, index) => {
                            const checked = option.value === saved.value;

                            return (
                                <button
                                    key={option.value}
                                    ref={(element) => {
                                        rowRefs.current[index] = element;
                                    }}
                                    type="button"
                                    role="option"
                                    aria-selected={checked}
                                    tabIndex={index === active ? 0 : -1}
                                    className={cn(
                                        'flex h-11 w-full items-center justify-between gap-3 rounded-md px-3 text-left text-sm font-medium outline-none hover:bg-accent focus-visible:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50',
                                        checked && 'bg-accent',
                                    )}
                                    onClick={() => choose(option)}
                                    onKeyDown={(event) =>
                                        handleOptionKeyDown(event, index)
                                    }
                                >
                                    <span>{option.label}</span>
                                    {checked && (
                                        <Check
                                            aria-hidden="true"
                                            className="size-4 shrink-0"
                                        />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                    <SheetFooter className="border-t">
                        <SheetClose asChild>
                            <Button
                                type="button"
                                variant="outline"
                                className="h-11 w-full"
                            >
                                Close
                            </Button>
                        </SheetClose>
                    </SheetFooter>
                </SheetContent>
            </Sheet>
        );
    }

    return (
        <Select
            value={saved.value}
            onValueChange={(value) => {
                const option = options.find((entry) => entry.value === value);

                if (option) {
                    choose(option);
                }
            }}
            disabled={saving}
        >
            <SelectTrigger
                ref={triggerRef}
                size="sm"
                aria-label={name}
                className={cn(
                    PILL,
                    'data-[size=sm]:h-7 max-lg:data-[size=sm]:h-11 [&>svg]:hidden [@media(pointer:coarse)]:data-[size=sm]:h-11',
                    className,
                )}
            >
                <SelectValue />
                <span
                    aria-hidden={saving ? undefined : 'true'}
                    className="flex size-3.5 shrink-0 items-center justify-center"
                >
                    {saving ? (
                        <Spinner className="size-3" />
                    ) : (
                        <ChevronDown className="size-3.5" />
                    )}
                </span>
            </SelectTrigger>
            <SelectContent>
                {options.map((option) => (
                    <SelectItem
                        key={option.value}
                        value={option.value}
                        // Radix's type-ahead, folded like the phone sheet: "rea" finds "Réalisation".
                        textValue={fold(option.label)}
                    >
                        {option.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}

/** An order's hand-set status: the thirteen-word pill, read-only without `orderStatuses`. */
export function OrderStatusPill({
    order,
    orderStatuses,
    orderLabel,
    className,
}: OrderStatusPillProps) {
    if (!orderStatuses) {
        return (
            <ReadOnlyPill
                label={order.order_status_label}
                className={className}
            />
        );
    }

    return (
        <EditablePill
            order={order}
            options={orderStatuses}
            orderLabel={orderLabel}
            className={className}
        />
    );
}
