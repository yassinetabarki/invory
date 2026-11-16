import { router, useHttp } from '@inertiajs/react';
import { ExternalLink } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import type { FormEvent } from 'react';
import { variantName } from '@/components/production/batch-names';
import { FormField } from '@/components/materials/form-field';
import { Callout } from '@/components/shared/callout';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { useAppSettings } from '@/hooks/use-app-settings';
import { formatCount } from '@/lib/format';
import {
    BLOCKED_UNIT_LABELS_TAB,
    unitLabelsRangeUrl,
    unitLabelsUrl,
} from '@/lib/print-tickets';
import { show, store } from '@/routes/progress/batches/unit-codes';
import { edit as labelSettings } from '@/routes/settings/labels';
import type {
    MakeUnitCodesFormData,
    ProgressBatch,
    UnitCodesPreview,
} from '@/types/domain';

type PrintUnitCodesDialogProps = {
    batch: ProgressBatch | null;
    onClose: () => void;
};

const FAILED = "Couldn't make the unit codes. Try again.";

/** A whole number typed in a field, or null. */
function whole(text: string): number | null {
    return /^\d+$/.test(text.trim()) ? Number(text.trim()) : null;
}

/** The window's facts, written by the server; `failed` once the request didn't come back. */
function usePreview(id: number | null) {
    const { get, cancel } = useHttp<Record<string, never>, UnitCodesPreview>();
    const [state, setState] = useState<{
        id: number;
        preview: UnitCodesPreview | null;
    } | null>(null);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        if (id === null) {
            return;
        }

        let current = true;

        get(show.url(id)).then(
            (data) =>
                current &&
                setState({
                    id,
                    preview: data && 'note' in data ? data : null,
                }),
            () => current && setState({ id, preview: null }),
        );

        return () => {
            current = false;
            cancel();
        };
    }, [get, cancel, id, attempt]);

    const mine = state !== null && state.id === id ? state : null;

    return {
        preview: mine?.preview ?? null,
        loading: mine === null,
        retry: () => {
            setState(null);
            setAttempt((count) => count + 1);
        },
    };
}

function PrintForm({
    batch,
    preview,
    onClose,
}: {
    batch: ProgressBatch;
    preview: UnitCodesPreview;
    onClose: () => void;
}) {
    const uid = useId();
    const { locale } = useAppSettings();
    const ranged = preview.units > preview.limit;
    const [fromText, setFromText] = useState('');
    const [toText, setToText] = useState('');
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const from = whole(fromText);
    const to = whole(toText);
    // The labels this press prints; null while a range is empty or isn't one, so the button never reads "Print 0 labels".
    const count = !ranged
        ? preview.units
        : from !== null && to !== null && to >= from
          ? to - from + 1
          : null;
    const label =
        count === null
            ? 'Print unit labels'
            : count === 1
              ? 'Print unit label'
              : `Print ${formatCount(count, locale)} unit labels`;

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError(null);

        // The tab opens on the click itself, so the browser lets it through; the labels follow once the codes are made.
        // A press the server is sure to refuse (over the limit) opens no tab.
        let tab: Window | null = null;

        if (count !== null && count <= preview.limit) {
            tab = window.open('', '_blank');

            if (tab === null) {
                setError(BLOCKED_UNIT_LABELS_TAB);

                return;
            }
        }

        const closeTab = () => tab?.close();
        const data: MakeUnitCodesFormData = ranged
            ? { from, to }
            : { from: null, to: null };

        setProcessing(true);
        router.post(store.url(batch.id), data, {
            preserveScroll: true,
            preserveState: true,
            // The labels to open come back as a flash, once, when the codes are made.
            onFlash: (flash) => {
                const labels = (
                    flash as {
                        unit_labels?: {
                            batch: number;
                            from: number | null;
                            to: number | null;
                        };
                    }
                ).unit_labels;

                if (labels && tab) {
                    tab.location.href =
                        labels.from === null || labels.to === null
                            ? unitLabelsUrl([labels.batch])
                            : unitLabelsRangeUrl(
                                  labels.batch,
                                  labels.from,
                                  labels.to,
                              );
                }
            },
            onSuccess: () => onClose(),
            onError: (errors) => {
                closeTab();
                setError(errors.range ?? errors.moved ?? FAILED);
            },
            onHttpException: () => {
                closeTab();
                setError(FAILED);

                return false;
            },
            onNetworkError: () => {
                closeTab();
                setError(FAILED);

                return false;
            },
            onFinish: () => setProcessing(false),
        });
    }

    return (
        <form noValidate onSubmit={submit} className="flex flex-col gap-4">
            <Callout tone="info">{preview.note}</Callout>

            {ranged && (
                <div className="grid grid-cols-2 gap-3">
                    <FormField
                        id={`${uid}-from`}
                        label="From unit"
                        hint={`1 to ${formatCount(preview.units, locale)}`}
                    >
                        {(control) => (
                            <Input
                                {...control}
                                // The form appears once the facts are loaded: the focus goes to the first thing to do, not the close X.
                                autoFocus
                                inputMode="numeric"
                                autoComplete="off"
                                value={fromText}
                                className="h-11 font-mono sm:h-9"
                                onChange={(event) =>
                                    setFromText(event.target.value)
                                }
                            />
                        )}
                    </FormField>
                    <FormField
                        id={`${uid}-to`}
                        label="To unit"
                        hint={`1 to ${formatCount(preview.units, locale)}`}
                    >
                        {(control) => (
                            <Input
                                {...control}
                                inputMode="numeric"
                                autoComplete="off"
                                value={toText}
                                className="h-11 font-mono sm:h-9"
                                onChange={(event) =>
                                    setToText(event.target.value)
                                }
                            />
                        )}
                    </FormField>
                </div>
            )}

            <div className="flex flex-col gap-1 text-sm">
                <p>{preview.total}</p>
                <a
                    href={labelSettings.url()}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Change in Settings › Labels (opens in a new tab)"
                    className="inline-flex min-h-11 w-fit items-center gap-1 text-primary underline-offset-4 hover:underline sm:min-h-0"
                >
                    Change in Settings › Labels
                    <ExternalLink className="size-3.5" aria-hidden="true" />
                </a>
            </div>

            {error && (
                <p role="alert" className="text-sm text-destructive-foreground">
                    {error}
                </p>
            )}

            <DialogFooter>
                <Button
                    type="button"
                    variant="outline"
                    disabled={processing}
                    onClick={onClose}
                    className="max-sm:h-11"
                >
                    Cancel
                </Button>
                <Button
                    type="submit"
                    // With a range, From unit takes the focus instead; either way Enter prints rather than closing.
                    autoFocus={!ranged}
                    disabled={processing}
                    className="max-sm:h-11"
                >
                    {processing && <Spinner />}
                    {label}
                </Button>
            </DialogFooter>
        </form>
    );
}

/**
 * Print unit codes B-0147 (INV-17, AC-3): the server's grey line and blue note, the total, a range past the limit, and the button
 * that makes the codes and opens their labels in a new tab (opened on the click, pointed at the labels once the codes exist).
 */
export function PrintUnitCodesDialog({
    batch,
    onClose,
}: PrintUnitCodesDialogProps) {
    const { preview, loading, retry } = usePreview(batch?.id ?? null);

    return (
        <Dialog
            open={batch !== null}
            onOpenChange={(open) => !open && onClose()}
        >
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>
                        Print unit codes · {batch?.number}
                    </DialogTitle>
                    <DialogDescription>
                        {preview?.line ??
                            (batch &&
                                `${batch.product.name} · ${variantName(batch)}`)}
                    </DialogDescription>
                </DialogHeader>
                {batch && preview && (
                    <PrintForm
                        key={batch.id}
                        batch={batch}
                        preview={preview}
                        onClose={onClose}
                    />
                )}
                {loading && (
                    <div
                        aria-busy="true"
                        aria-label="Loading the unit codes"
                        className="flex flex-col gap-2"
                    >
                        <Skeleton className="h-16 w-full" />
                        <Skeleton className="h-5 w-3/4" />
                    </div>
                )}
                {!loading && !preview && (
                    <div className="flex flex-col gap-4">
                        <p
                            role="alert"
                            className="text-sm text-destructive-foreground"
                        >
                            {FAILED}
                        </p>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={onClose}
                                className="max-sm:h-11"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="button"
                                onClick={retry}
                                className="max-sm:h-11"
                            >
                                Try again
                            </Button>
                        </DialogFooter>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
