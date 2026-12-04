import { useHttp } from '@inertiajs/react';
import { Tv } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Callout } from '@/components/shared/callout';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { useAppearance } from '@/hooks/use-appearance';
import { useAppSettings } from '@/hooks/use-app-settings';
import { useClipboard } from '@/hooks/use-clipboard';
import { useIsMobile } from '@/hooks/use-mobile';
import { formatDate } from '@/lib/format';
import {
    destroy as destroyTvLink,
    look as updateTvLinkLook,
    show as showTvLink,
    store as storeTvLink,
} from '@/routes/progress/tv-link';
import { toast } from 'sonner';
import type {
    TvLink,
    TvLinkDestroyData,
    TvLinkLookData,
    TvLinkResponse,
    TvLinkSaved,
    TvLinkStoreData,
    TvLook,
} from '@/types/domain';

const WARNING =
    "Anyone with the link sees the board without signing in, including your clients' names and cities. Keep it inside the workshop. Nothing on the board can be changed.";
const NO_LINK =
    'Make a private link for a TV in your workshop. The TV opens it once, needs no sign-in, and the board updates by itself every 15 seconds. It shows your batches by phase and the orders that just arrived.';
const LOOK_HINT =
    'Starts as your own setting. A change applies to the TV at its next update, with the same link.';
const LOAD_FAILED = "Couldn't load the TV link. Try again.";
const CREATE_FAILED = "Couldn't create the TV link. Try again.";
const LOOK_FAILED = "Couldn't save the look. Try again.";
const SWITCH_FAILED = "Couldn't switch off the TV link. Try again.";
const COPY_FAILED = "Couldn't copy the link. Select it and copy it yourself.";
const POPUP_BLOCKED =
    "Your browser blocked the board's window. Allow pop-ups for Invory, or copy the link and open it yourself.";
const UNREADABLE =
    "This TV link can't be shown here. The TV may still use it. Switch it off and create a new one if you need to copy or open the link again.";
const ACTIVE_CONFLICT = 'This workshop already has an active TV link.';
const CHANGED_CONFLICT = 'The TV link changed since you opened this window.';

const LOOKS: { value: TvLook; label: string; hint: string }[] = [
    {
        value: 'light',
        label: 'Light',
        hint: 'Like Invory in light mode.',
    },
    {
        value: 'dark',
        label: 'Dark',
        hint: 'Easier on the eyes on a screen that stays on all day.',
    },
    {
        value: 'follow',
        label: 'Follow the TV',
        hint: "Light or dark as the TV's browser is set.",
    },
];

function parseJson(value: string): unknown {
    try {
        return JSON.parse(value) as unknown;
    } catch {
        return null;
    }
}

/** The exact conflict the server sent, read from a rejected useHttp request. */
function conflictMessage(error: unknown): string | null {
    if (typeof error !== 'object' || error === null) {
        return null;
    }

    const response = (
        error as {
            response?: { status?: number; data?: unknown };
        }
    ).response;

    if (response?.status !== 409) {
        return null;
    }

    const data =
        typeof response.data === 'string'
            ? parseJson(response.data)
            : response.data;
    const message =
        typeof data === 'object' && data !== null
            ? (data as { message?: unknown }).message
            : null;

    return message === ACTIVE_CONFLICT || message === CHANGED_CONFLICT
        ? message
        : CHANGED_CONFLICT;
}

function LookGroup({
    value,
    onChange,
    disabled,
    hint,
    saving,
}: {
    value: TvLook;
    onChange: (look: TvLook) => void;
    disabled: boolean;
    hint?: string;
    saving: boolean;
}) {
    const name = useId();

    return (
        <fieldset
            className="flex flex-col gap-2"
            disabled={disabled}
            aria-busy={saving || undefined}
        >
            <legend className="flex items-center gap-2 text-sm font-medium">
                Look of the board on the TV
                {saving && <Spinner className="size-4" />}
            </legend>
            <div className="flex flex-col gap-2">
                {LOOKS.map((option) => (
                    <label
                        key={option.value}
                        className="flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border p-3 text-sm has-checked:border-primary has-checked:bg-accent has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50"
                    >
                        <input
                            type="radio"
                            name={name}
                            value={option.value}
                            checked={value === option.value}
                            onChange={() => onChange(option.value)}
                            className="mt-0.5 size-4 shrink-0 accent-primary"
                        />
                        <span className="min-w-0">
                            <span className="block font-medium">
                                {option.label}
                            </span>
                            <span className="mt-0.5 block text-muted-foreground">
                                {option.hint}
                            </span>
                        </span>
                    </label>
                ))}
            </div>
            {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
        </fieldset>
    );
}

/**
 * Open on TV (INV-27, AC-1, AC-7, AC-8): the trigger in Progress and the link's dialog. The dialog fetches the link on open and
 * owns its create, look, copy, open and switch-off actions. No Progress props and no board data.
 */
export function OpenTvDialog() {
    const mobile = useIsMobile();
    const { locale } = useAppSettings();
    const { appearance } = useAppearance();
    const appearanceLook: TvLook =
        appearance === 'system' ? 'follow' : appearance;
    const urlId = useId();
    const mainRef = useRef<HTMLDivElement>(null);
    const switchRef = useRef<HTMLButtonElement>(null);
    const createRef = useRef<HTMLButtonElement>(null);

    const [open, setOpen] = useState(false);
    const [attempt, setAttempt] = useState(0);
    const [loading, setLoading] = useState(false);
    const [loadError, setLoadError] = useState(false);
    const [link, setLink] = useState<TvLink | null>(null);
    const [draftLook, setDraftLook] = useState<TvLook>(appearanceLook);
    const [conflict, setConflict] = useState<string | null>(null);
    const [saving, setSaving] = useState<'create' | 'look' | 'switch' | null>(
        null,
    );
    const [createError, setCreateError] = useState<string | null>(null);
    const [lookError, setLookError] = useState<string | null>(null);
    const [copyError, setCopyError] = useState<string | null>(null);
    const [openError, setOpenError] = useState<string | null>(null);
    const [switchError, setSwitchError] = useState<string | null>(null);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [, copy] = useClipboard();

    const { get: getLink, cancel: cancelLink } = useHttp<
        Record<string, never>,
        TvLinkResponse
    >();
    const { post: createLink, setData: setCreateData } = useHttp<
        TvLinkStoreData,
        TvLinkSaved
    >();
    const { patch: saveLook, setData: setLookData } = useHttp<
        TvLinkLookData,
        TvLinkSaved
    >();
    const { delete: removeLink, setData: setDestroyData } = useHttp<
        TvLinkDestroyData,
        TvLinkSaved
    >();

    useEffect(() => {
        if (!open) {
            return;
        }

        let current = true;

        setLoading(true);
        setLoadError(false);

        getLink(showTvLink.url()).then(
            (data) => {
                if (!current) {
                    return;
                }

                setLink(data.link);
                setDraftLook(
                    data.link === null ? appearanceLook : data.link.look,
                );
                setCopyError(null);
                setOpenError(null);
                setLoading(false);
            },
            () => {
                if (current) {
                    setLoading(false);
                    setLoadError(true);
                }
            },
        );

        return () => {
            current = false;
            cancelLink();
        };
    }, [open, attempt, appearanceLook, getLink, cancelLink]);

    function changeOpen(next: boolean) {
        setOpen(next);

        if (next) {
            setLoading(true);
            setLoadError(false);
            setConflict(null);
            setCreateError(null);
            setLookError(null);
            setCopyError(null);
            setOpenError(null);
            setSwitchError(null);

            return;
        }

        setConfirmOpen(false);
        setConflict(null);
        setCreateError(null);
        setLookError(null);
        setCopyError(null);
        setOpenError(null);
        setSwitchError(null);
    }

    function retry() {
        setConflict(null);
        setLoading(true);
        setLoadError(false);
        setAttempt((count) => count + 1);
    }

    function refetchAfterConflict(message: string) {
        setConflict(message);
        setLoading(true);
        setLoadError(false);
        setAttempt((count) => count + 1);
    }

    async function create() {
        if (saving !== null) {
            return;
        }

        setSaving('create');
        setCreateError(null);
        setConflict(null);
        setCreateData({
            look: draftLook,
            ...(link === null ? {} : { version: link.version }),
        });

        try {
            const saved: TvLinkSaved | undefined = await createLink(
                storeTvLink.url(),
            );

            if (!saved?.link) {
                setCreateError(CREATE_FAILED);

                return;
            }

            setLink(saved.link);
            setDraftLook(saved.link.look);
            toast.success('TV link created.');
        } catch (error) {
            const message = conflictMessage(error);

            if (message) {
                refetchAfterConflict(message);
            } else {
                setCreateError(CREATE_FAILED);
            }
        } finally {
            setSaving(null);
        }
    }

    async function chooseLook(next: TvLook) {
        if (!link?.active || next === link.look || saving !== null) {
            return;
        }

        setSaving('look');
        setLookError(null);
        setConflict(null);
        setLookData({ look: next, version: link.version });

        try {
            const saved: TvLinkSaved | undefined = await saveLook(
                updateTvLinkLook.url(),
            );

            if (!saved?.link) {
                setLookError(LOOK_FAILED);

                return;
            }

            setLink(saved.link);
            toast.success('Look of the board updated.');
        } catch (error) {
            const message = conflictMessage(error);

            if (message) {
                refetchAfterConflict(message);
            } else {
                setLookError(LOOK_FAILED);
            }
        } finally {
            setSaving(null);
        }
    }

    async function switchOff() {
        if (link === null || saving !== null) {
            return;
        }

        setSaving('switch');
        setSwitchError(null);
        setConflict(null);
        setDestroyData({ version: link.version });

        try {
            const saved: TvLinkSaved | undefined = await removeLink(
                destroyTvLink.url(),
            );

            if (!saved?.link) {
                setSwitchError(SWITCH_FAILED);

                return;
            }

            setLink(saved.link);
            setDraftLook(saved.link.look);
            setConfirmOpen(false);
            toast.success('TV link switched off.');
        } catch (error) {
            const message = conflictMessage(error);

            if (message) {
                setConfirmOpen(false);
                refetchAfterConflict(message);
            } else {
                setSwitchError(SWITCH_FAILED);
            }
        } finally {
            setSaving(null);
        }
    }

    async function copyLink() {
        const url = link?.url;

        if (!url) {
            return;
        }

        setCopyError(null);

        if (await copy(url)) {
            toast.success('Link copied.');
        } else {
            setCopyError(COPY_FAILED);
        }
    }

    function openBoard() {
        const url = link?.url;

        if (!url) {
            return;
        }

        setOpenError(null);
        const tab = window.open('', '_blank');

        if (tab === null) {
            setOpenError(POPUP_BLOCKED);

            return;
        }

        tab.opener = null;
        tab.location.href = url;
    }

    const trigger = (
        <Button
            type="button"
            variant="outline"
            aria-label="Open on TV: the live production board in a new window"
            className="max-sm:h-11 max-sm:w-full"
        >
            <Tv aria-hidden="true" />
            Open on TV
        </Button>
    );

    const conflictBanner = conflict ? (
        <p
            role="alert"
            className="text-sm font-medium text-destructive-foreground"
        >
            {conflict}
        </p>
    ) : null;

    let body: ReactNode;
    let footer: ReactNode = null;

    if (loading) {
        body = (
            <div
                aria-busy="true"
                aria-label="Loading the TV link"
                className="flex flex-col gap-3"
            >
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-11 w-full" />
                <Skeleton className="h-24 w-full" />
            </div>
        );
    } else if (loadError) {
        body = (
            <p
                role="alert"
                className="text-sm font-medium text-destructive-foreground"
            >
                {LOAD_FAILED}
            </p>
        );
        footer = (
            <DialogFooter>
                <Button
                    type="button"
                    variant="outline"
                    className="max-sm:h-11"
                    onClick={() => changeOpen(false)}
                >
                    Cancel
                </Button>
                <Button type="button" className="max-sm:h-11" onClick={retry}>
                    Try again
                </Button>
            </DialogFooter>
        );
    } else if (link === null) {
        body = (
            <div className="flex flex-col gap-4">
                <p className="text-sm">{NO_LINK}</p>
                <LookGroup
                    value={draftLook}
                    onChange={setDraftLook}
                    disabled={saving !== null}
                    hint={LOOK_HINT}
                    saving={false}
                />
                {createError && (
                    <p
                        role="alert"
                        className="text-sm font-medium text-destructive-foreground"
                    >
                        {createError}
                    </p>
                )}
                <Callout tone="warning">{WARNING}</Callout>
            </div>
        );
        footer = (
            <DialogFooter>
                <Button
                    type="button"
                    variant="outline"
                    className="max-sm:h-11"
                    onClick={() => changeOpen(false)}
                >
                    Cancel
                </Button>
                <Button
                    type="button"
                    className="max-sm:h-11"
                    disabled={saving !== null}
                    onClick={() => void create()}
                >
                    {saving === 'create' && <Spinner />}
                    Create TV link
                </Button>
            </DialogFooter>
        );
    } else if (link.active) {
        const showable = link.url !== null;

        body = (
            <div className="flex flex-col gap-4">
                {showable ? (
                    <div className="flex flex-col gap-2">
                        <Label htmlFor={urlId}>Your TV link</Label>
                        <div className="flex flex-col gap-2 sm:flex-row">
                            <Input
                                id={urlId}
                                readOnly
                                value={link.url ?? ''}
                                onFocus={(event) =>
                                    event.currentTarget.select()
                                }
                                className="h-11 font-mono"
                            />
                            <Button
                                type="button"
                                variant="outline"
                                className="max-sm:h-11"
                                onClick={() => void copyLink()}
                            >
                                Copy link
                            </Button>
                        </div>
                        {copyError && (
                            <p
                                role="alert"
                                className="text-sm font-medium text-destructive-foreground"
                            >
                                {copyError}
                            </p>
                        )}
                    </div>
                ) : (
                    <p className="rounded-lg border px-4 py-3 text-sm">
                        {UNREADABLE}
                    </p>
                )}

                <p className="text-sm text-muted-foreground">
                    Created {formatDate(link.issued_at, locale)}
                    {link.created_by ? ` by ${link.created_by}` : ''}.
                    {showable
                        ? " Paste it in the TV's browser and bookmark it there."
                        : null}
                </p>

                <LookGroup
                    value={link.look}
                    onChange={(next) => void chooseLook(next)}
                    disabled={saving !== null}
                    saving={saving === 'look'}
                />

                {lookError && (
                    <p
                        role="alert"
                        className="text-sm font-medium text-destructive-foreground"
                    >
                        {lookError}
                    </p>
                )}
                {openError && (
                    <p
                        role="alert"
                        className="text-sm font-medium text-destructive-foreground"
                    >
                        {openError}
                    </p>
                )}

                <Callout tone="warning">{WARNING}</Callout>
            </div>
        );
        footer = (
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
                <Button
                    ref={switchRef}
                    type="button"
                    variant="outline"
                    className="text-destructive-foreground hover:text-destructive-foreground max-sm:h-11"
                    disabled={saving !== null}
                    onClick={() => {
                        setSwitchError(null);
                        setConfirmOpen(true);
                    }}
                >
                    Switch off link
                </Button>
                <div className="flex flex-col-reverse gap-2 sm:flex-row">
                    <Button
                        type="button"
                        variant="outline"
                        className="max-sm:h-11"
                        onClick={() => changeOpen(false)}
                    >
                        Close
                    </Button>
                    {showable && (
                        <Button
                            type="button"
                            className="max-sm:h-11"
                            onClick={openBoard}
                        >
                            Open board
                        </Button>
                    )}
                </div>
            </div>
        );
    } else {
        body = (
            <div className="flex flex-col gap-4">
                <p className="rounded-lg bg-muted px-4 py-3 text-sm text-muted-foreground">
                    The TV link was switched off on{' '}
                    {formatDate(link.revoked_at, locale)}
                    {link.revoked_by ? ` by ${link.revoked_by}` : ''}. The TV
                    shows a notice until you create a new one.
                </p>
                <LookGroup
                    value={draftLook}
                    onChange={setDraftLook}
                    disabled={saving !== null}
                    saving={false}
                />
                {createError && (
                    <p
                        role="alert"
                        className="text-sm font-medium text-destructive-foreground"
                    >
                        {createError}
                    </p>
                )}
                <Callout tone="warning">{WARNING}</Callout>
            </div>
        );
        footer = (
            <DialogFooter>
                <Button
                    type="button"
                    variant="outline"
                    className="max-sm:h-11"
                    onClick={() => changeOpen(false)}
                >
                    Cancel
                </Button>
                <Button
                    ref={createRef}
                    type="button"
                    className="max-sm:h-11"
                    disabled={saving !== null}
                    onClick={() => void create()}
                >
                    {saving === 'create' && <Spinner />}
                    Create new link
                </Button>
            </DialogFooter>
        );
    }

    const shell = mobile ? (
        <Sheet open={open} onOpenChange={changeOpen}>
            <SheetTrigger asChild>{trigger}</SheetTrigger>
            <SheetContent
                ref={mainRef}
                tabIndex={-1}
                side="bottom"
                className="max-h-[90dvh] gap-0 p-0 max-sm:[&>button]:size-11"
            >
                <SheetHeader className="border-b p-4 pr-12 text-left">
                    <SheetTitle className="text-lg">Open on TV</SheetTitle>
                </SheetHeader>
                <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
                    {conflictBanner}
                    {body}
                </div>
                {footer && <div className="border-t p-4">{footer}</div>}
            </SheetContent>
        </Sheet>
    ) : (
        <Dialog open={open} onOpenChange={changeOpen}>
            <DialogTrigger asChild>{trigger}</DialogTrigger>
            <DialogContent
                ref={mainRef}
                tabIndex={-1}
                className="sm:max-w-lg max-sm:[&>button]:size-11"
            >
                <DialogHeader>
                    <DialogTitle>Open on TV</DialogTitle>
                </DialogHeader>
                {conflictBanner}
                {body}
                {footer}
            </DialogContent>
        </Dialog>
    );

    return (
        <>
            {shell}

            <AlertDialog
                open={confirmOpen}
                onOpenChange={(next) => {
                    if (!next && saving === 'switch') {
                        return;
                    }

                    setConfirmOpen(next);

                    if (!next) {
                        setSwitchError(null);
                    }
                }}
            >
                <AlertDialogContent
                    onCloseAutoFocus={(event) => {
                        const target = switchRef.current?.isConnected
                            ? switchRef.current
                            : createRef.current?.isConnected
                              ? createRef.current
                              : mainRef.current;

                        if (target) {
                            event.preventDefault();
                            target.focus();
                        }
                    }}
                >
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            Switch off the TV link?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            The TV shows &quot;This TV link was switched
                            off&quot; until you create a new one. The old link
                            stops working for good; it can&apos;t be switched on
                            again.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    {switchError && (
                        <p
                            role="alert"
                            className="text-sm font-medium text-destructive-foreground"
                        >
                            {switchError}
                        </p>
                    )}
                    <AlertDialogFooter>
                        <AlertDialogCancel
                            className="max-sm:h-11"
                            disabled={saving === 'switch'}
                        >
                            Keep link
                        </AlertDialogCancel>
                        <AlertDialogAction
                            variant="destructive"
                            className="max-sm:h-11"
                            disabled={saving === 'switch'}
                            onClick={(event) => {
                                event.preventDefault();
                                void switchOff();
                            }}
                        >
                            {saving === 'switch' && <Spinner />}
                            Switch off link
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
