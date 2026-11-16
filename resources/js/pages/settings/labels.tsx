import { Head, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { update } from '@/routes/settings/labels';
import type {
    LabelSettingsProps,
    TicketSize,
    UnitLabelSize,
} from '@/types/domain';

/** One list of sizes ("Ticket size", "Unit label size") with the server's error under it. */
function SizeField<T extends string>({
    id,
    label,
    value,
    options,
    error,
    onChange,
}: {
    id: string;
    label: string;
    value: T;
    options: { value: T; label: string }[];
    error: string | undefined;
    onChange: (value: T) => void;
}) {
    return (
        <div className="grid max-w-md gap-2">
            <Label htmlFor={id}>{label}</Label>
            <Select value={value} onValueChange={(next) => onChange(next as T)}>
                <SelectTrigger
                    id={id}
                    className="w-full max-sm:h-11"
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? `${id}-error` : undefined}
                >
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {options.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                            {option.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            {error && (
                <p
                    id={`${id}-error`}
                    className="text-sm text-destructive-foreground"
                >
                    {error}
                </p>
            )}
        </div>
    );
}

/**
 * Settings › Labels (INV-15-g, AC-7): how the workshop's work tickets and unit labels (INV-17) print. Any member may change it. INV-9 adds its label size and
 * the selling price to this page. On a phone **Save label settings** sits in a bar fixed at the bottom.
 */
export default function Labels({
    ticket_size: ticketSize,
    ticket_sizes: ticketSizes,
    unit_label_size: unitLabelSize,
    unit_label_sizes: unitLabelSizes,
}: LabelSettingsProps) {
    const form = useForm<{
        ticket_size: TicketSize;
        unit_label_size: UnitLabelSize;
    }>({
        ticket_size: ticketSize,
        unit_label_size: unitLabelSize,
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.submit(update(), { preserveScroll: true });
    }

    return (
        <>
            <Head title="Labels" />

            <h1 className="sr-only">Labels settings</h1>

            <form
                noValidate
                onSubmit={submit}
                className="space-y-6 pb-20 sm:pb-0"
            >
                <Heading
                    variant="small"
                    title="Labels"
                    description="How your work tickets and unit labels print."
                />

                <SizeField
                    id="ticket-size"
                    label="Ticket size"
                    value={form.data.ticket_size}
                    options={ticketSizes}
                    error={form.errors.ticket_size}
                    onChange={(value) => form.setData('ticket_size', value)}
                />

                <SizeField
                    id="unit-label-size"
                    label="Unit label size"
                    value={form.data.unit_label_size}
                    options={unitLabelSizes}
                    error={form.errors.unit_label_size}
                    onChange={(value) => form.setData('unit_label_size', value)}
                />

                <div className="max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:z-10 max-sm:border-t max-sm:bg-background max-sm:p-3">
                    <Button
                        type="submit"
                        disabled={form.processing}
                        className="max-sm:h-11 max-sm:w-full"
                    >
                        {form.processing && <Spinner />}
                        Save label settings
                    </Button>
                </div>
            </form>
        </>
    );
}
