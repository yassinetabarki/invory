import { Search, SlidersHorizontal } from 'lucide-react';
import { ClientPicker } from '@/components/clients/client-picker';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { useIsMobile } from '@/hooks/use-mobile';
import type {
    ClientRef,
    Option,
    OrderStatus,
    OrderStatusFilter,
} from '@/types/domain';

type OrdersFiltersProps = {
    /** The text in the search box (controlled; the page debounces it). */
    search: string;
    /** The Delivery filter (the old Status filter, S-50). */
    status: OrderStatusFilter;
    /** "Open orders", "Delivered", "Cancelled", "All orders", from the server. */
    statuses: Option<OrderStatusFilter>[];
    /** INV-32: the hand-set Order status filter; "all" for "All statuses". */
    orderStatus: OrderStatus | 'all';
    /** "All statuses", then the thirteen words, from the server. */
    orderStatusFilters: Option<OrderStatus | 'all'>[];
    /** INV-38: Date/Status sorting. */
    sort: 'date' | 'status';
    direction: 'asc' | 'desc';
    onSearchChange: (text: string) => void;
    onStatusChange: (status: OrderStatusFilter) => void;
    onOrderStatusChange: (status: OrderStatus | 'all') => void;
    onSortChange: (sort: 'date' | 'status', direction: 'asc' | 'desc') => void;
    /** INV-4, AC-7: one client's orders; null for "All clients". */
    client: ClientRef | null;
    onClientChange: (client: ClientRef | null) => void;
};

/**
 * The search box, the Delivery and Order status filters (INV-32, AC-5) and the Client filter above the orders list. On a phone
 * (INV-14, AC-5) the search stays and **Filters** ("Filters · 2" when two are set) opens a full-height panel with all three.
 */
export function OrdersFilters({
    search,
    status,
    statuses,
    orderStatus,
    orderStatusFilters,
    sort,
    direction,
    onSearchChange,
    onStatusChange,
    onOrderStatusChange,
    onSortChange,
    client,
    onClientChange,
}: OrdersFiltersProps) {
    const mobile = useIsMobile();
    const set =
        (status === 'open' ? 0 : 1) +
        (orderStatus === 'all' ? 0 : 1) +
        (client === null ? 0 : 1);

    const deliverySelect = (
        <Select
            value={status}
            onValueChange={(value) =>
                onStatusChange(value as OrderStatusFilter)
            }
        >
            <SelectTrigger
                id="orders-status"
                className="w-full min-w-0 data-[size=default]:h-11 xl:data-[size=default]:h-9 [@media(pointer:coarse)]:data-[size=default]:h-11"
            >
                <SelectValue />
            </SelectTrigger>
            <SelectContent>
                {statuses.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                        {option.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
    const orderStatusSelect = (
        <Select
            value={orderStatus}
            onValueChange={(value) =>
                onOrderStatusChange(value as OrderStatus | 'all')
            }
        >
            <SelectTrigger
                id="orders-order-status"
                className="w-full min-w-0 data-[size=default]:h-11 xl:data-[size=default]:h-9 [@media(pointer:coarse)]:data-[size=default]:h-11"
            >
                <SelectValue />
            </SelectTrigger>
            <SelectContent>
                {orderStatusFilters.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                        {option.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
    const sortValue =
        sort === 'status'
            ? 'status'
            : direction === 'asc'
              ? 'date-asc'
              : 'date-desc';
    const sortSelect = (
        <Select
            value={sortValue}
            onValueChange={(value) => {
                if (value === 'status') {
                    onSortChange('status', 'asc');
                } else {
                    onSortChange('date', value === 'date-asc' ? 'asc' : 'desc');
                }
            }}
        >
            <SelectTrigger
                id="orders-sort"
                className="w-full min-w-0 data-[size=default]:h-11 xl:data-[size=default]:h-9 [@media(pointer:coarse)]:data-[size=default]:h-11"
            >
                <SelectValue />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="date-desc">Newest first</SelectItem>
                <SelectItem value="date-asc">Oldest first</SelectItem>
                <SelectItem value="status">Order status</SelectItem>
            </SelectContent>
        </Select>
    );
    const clientPicker = (
        <ClientPicker
            id="orders-client"
            labelledBy="orders-client-label"
            value={client}
            onSelect={onClientChange}
            clearLabel="All clients"
        />
    );

    return (
        <div
            role="search"
            aria-label="Search orders"
            className="flex flex-col gap-3 border-b p-4 md:flex-row md:flex-wrap md:items-end xl:flex-nowrap"
        >
            <div className="relative w-full md:min-w-60 xl:w-auto xl:flex-1">
                <Label htmlFor="orders-search" className="sr-only">
                    Search orders
                </Label>
                <Search
                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                />
                <Input
                    id="orders-search"
                    type="search"
                    value={search}
                    placeholder="Search client, product or note"
                    autoComplete="off"
                    className="pl-9 max-md:h-11 [@media(pointer:coarse)]:h-11"
                    onChange={(event) => onSearchChange(event.target.value)}
                />
            </div>

            {mobile ? (
                <Sheet>
                    <SheetTrigger asChild>
                        <Button
                            type="button"
                            variant="outline"
                            className="h-11"
                        >
                            <SlidersHorizontal aria-hidden="true" />
                            {set > 0 ? `Filters · ${set}` : 'Filters'}
                        </Button>
                    </SheetTrigger>
                    <SheetContent side="bottom" className="h-dvh gap-4 p-4">
                        <SheetHeader className="p-0">
                            <SheetTitle>Filters</SheetTitle>
                            <SheetDescription className="sr-only">
                                Delivery, order status, client and sort of the
                                orders shown.
                            </SheetDescription>
                        </SheetHeader>
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="orders-status">Delivery</Label>
                            {deliverySelect}
                        </div>
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="orders-order-status">
                                Order status
                            </Label>
                            {orderStatusSelect}
                        </div>
                        <div className="flex flex-col gap-2">
                            <p
                                id="orders-client-label"
                                className="text-sm font-medium"
                            >
                                Client
                            </p>
                            {clientPicker}
                        </div>
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="orders-sort">Sort</Label>
                            {sortSelect}
                        </div>
                    </SheetContent>
                </Sheet>
            ) : (
                <>
                    <div className="flex min-w-0 flex-col gap-2 md:flex-1 xl:w-44 xl:flex-none">
                        <Label htmlFor="orders-status">Delivery</Label>
                        {deliverySelect}
                    </div>

                    <div className="flex min-w-0 flex-col gap-2 md:flex-1 xl:w-52 xl:flex-none">
                        <Label htmlFor="orders-order-status">
                            Order status
                        </Label>
                        {orderStatusSelect}
                    </div>

                    <div className="flex min-w-0 flex-col gap-2 md:flex-1 xl:w-56 xl:flex-none [&_button]:h-11 xl:[&_button]:h-9 [@media(pointer:coarse)]:[&_button]:h-11">
                        <p id="orders-client-label" className="sr-only">
                            Client
                        </p>
                        {clientPicker}
                    </div>

                    <div className="flex min-w-0 flex-col gap-2 md:flex-1 xl:hidden">
                        <Label htmlFor="orders-sort">Sort</Label>
                        {sortSelect}
                    </div>
                </>
            )}
        </div>
    );
}
