import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vite-plus/test';
import { toast } from 'sonner';
import { OpenTvDialog } from '@/components/production/open-tv-dialog';
import { inertiaMock, resetInertiaMock, respondToHttp } from '@/test/inertia';
import type { TvLink } from '@/types/domain';

const device = vi.hoisted(() => ({
    mobile: false,
    appearance: 'system' as 'light' | 'dark' | 'system',
}));
const clipboard = vi.hoisted(() => ({
    copy: vi.fn().mockResolvedValue(true),
}));

vi.mock('@/hooks/use-mobile', () => ({ useIsMobile: () => device.mobile }));
vi.mock('@/hooks/use-appearance', () => ({
    useAppearance: () => ({
        appearance: device.appearance,
        resolvedAppearance: device.appearance === 'dark' ? 'dark' : 'light',
        updateAppearance: vi.fn(),
    }),
}));
vi.mock('@/hooks/use-clipboard', () => ({
    useClipboard: () => [null, clipboard.copy],
}));
vi.mock('sonner', () => ({
    toast: { success: vi.fn(), error: vi.fn() },
}));
vi.mock('@inertiajs/react', async (importOriginal) => {
    const { createInertiaModule } = await import('@/test/inertia');

    return createInertiaModule(
        await importOriginal<typeof import('@inertiajs/react')>(),
    );
});

const TRIGGER = 'Open on TV: the live production board in a new window';
const WARNING =
    "Anyone with the link sees the board without signing in, including your clients' names and cities. Keep it inside the workshop. Nothing on the board can be changed.";
const NO_LINK =
    'Make a private link for a TV in your workshop. The TV opens it once, needs no sign-in, and the board updates by itself every 15 seconds. It shows your batches by phase and the orders that just arrived.';
const LOOK_HINT =
    'Starts as your own setting. A change applies to the TV at its next update, with the same link.';
const LOAD_FAILED = "Couldn't load the TV link. Try again.";
const COPY_FAILED = "Couldn't copy the link. Select it and copy it yourself.";
const POPUP_BLOCKED =
    "Your browser blocked the board's window. Allow pop-ups for Invory, or copy the link and open it yourself.";
const UNREADABLE =
    "This TV link can't be shown here. The TV may still use it. Switch it off and create a new one if you need to copy or open the link again.";
const ACTIVE_CONFLICT = 'This workshop already has an active TV link.';
const CHANGED_CONFLICT = 'The TV link changed since you opened this window.';
const SWITCH_BODY =
    'The TV shows "This TV link was switched off" until you create a new one. The old link stops working for good; it can\'t be switched on again.';

const active: TvLink = {
    active: true,
    url: 'https://invory.test/tv/token-123',
    look: 'dark',
    issued_at: '2026-11-11T09:00:00+00:00',
    created_by: 'Admin',
    revoked_at: null,
    revoked_by: null,
    version: 3,
};

const dead: TvLink = {
    active: false,
    url: null,
    look: 'light',
    issued_at: '2026-11-11T09:00:00+00:00',
    created_by: 'Admin',
    revoked_at: '2026-11-12T10:00:00+00:00',
    revoked_by: 'Sam',
    version: 4,
};

const unreadable: TvLink = { ...active, url: null };

function conflict(status: number, message: string) {
    return Object.assign(new Error('Request failed'), {
        response: {
            status,
            data: JSON.stringify({ message }),
        },
    });
}

function renderDialog() {
    const user = userEvent.setup();

    render(<OpenTvDialog />);

    return { user, trigger: screen.getByRole('button', { name: TRIGGER }) };
}

async function openDialog(user: ReturnType<typeof userEvent.setup>) {
    const trigger = screen.getByRole('button', { name: TRIGGER });

    await user.click(trigger);

    return {
        trigger,
        dialog: within(
            await screen.findByRole('dialog', { name: 'Open on TV' }),
        ),
    };
}

function linkRequest(method: string) {
    return inertiaMock.http.requests.find(
        (request) => request.method === method,
    );
}

beforeEach(() => {
    resetInertiaMock();
    device.mobile = false;
    device.appearance = 'system';
    clipboard.copy.mockReset();
    clipboard.copy.mockResolvedValue(true);
    vi.mocked(toast.success).mockClear();
});

afterEach(() => vi.restoreAllMocks());

describe('OpenTvDialog (INV-27)', () => {
    it('shows the no-link explanation, look group, warning and actions (AC-1, AC-7)', async () => {
        respondToHttp(() => ({ link: null }));

        const { user } = renderDialog();
        const { dialog } = await openDialog(user);

        expect(await dialog.findByText(NO_LINK)).toBeInTheDocument();
        expect(dialog.getByText(LOOK_HINT)).toBeInTheDocument();
        expect(dialog.getByText(WARNING)).toBeInTheDocument();

        const shell = screen.getByRole('dialog', { name: 'Open on TV' });
        const describedBy = shell
            .getAttribute('aria-describedby')
            ?.split(/\s+/)
            .filter(Boolean);

        expect(describedBy).toHaveLength(2);
        expect(describedBy?.every((id) => id.length > 0)).toBe(true);

        const describedTexts = (describedBy ?? []).map(
            (id) => document.getElementById(id)?.textContent ?? '',
        );

        expect(describedTexts.some((text) => text.includes(NO_LINK))).toBe(
            true,
        );
        expect(describedTexts.some((text) => text.includes(WARNING))).toBe(
            true,
        );
        expect(
            dialog.getByRole('group', {
                name: 'Look of the board on the TV',
            }),
        ).toBeInTheDocument();
        expect(
            dialog.getByText('Like Invory in light mode.'),
        ).toBeInTheDocument();
        expect(
            dialog.getByText(
                'Easier on the eyes on a screen that stays on all day.',
            ),
        ).toBeInTheDocument();
        expect(
            dialog.getByText("Light or dark as the TV's browser is set."),
        ).toBeInTheDocument();
        expect(
            dialog.getByRole('button', { name: 'Cancel' }),
        ).toBeInTheDocument();
        expect(
            dialog.getByRole('button', { name: 'Create TV link' }),
        ).toBeInTheDocument();
    });

    it('describes the no-link sheet with the explanation and warning (AC-9)', async () => {
        device.mobile = true;
        respondToHttp(() => ({ link: null }));

        const { user } = renderDialog();
        const { dialog } = await openDialog(user);

        await dialog.findByText(NO_LINK);

        const shell = screen.getByRole('dialog', { name: 'Open on TV' });
        const describedBy = shell
            .getAttribute('aria-describedby')
            ?.split(/\s+/)
            .filter(Boolean);

        expect(shell).toHaveClass('data-[state=open]:slide-in-from-bottom');
        expect(describedBy).toHaveLength(2);

        const describedTexts = (describedBy ?? []).map(
            (id) => document.getElementById(id)?.textContent ?? '',
        );

        expect(describedTexts.some((text) => text.includes(NO_LINK))).toBe(
            true,
        );
        expect(describedTexts.some((text) => text.includes(WARNING))).toBe(
            true,
        );
    });

    it.each([
        ['light', 'Light'],
        ['dark', 'Dark'],
        ['system', 'Follow the TV'],
    ] as const)(
        'starts the no-link look on %s (AC-7)',
        async (appearance, label) => {
            device.appearance = appearance;
            respondToHttp(() => ({ link: null }));

            const { user } = renderDialog();
            const { dialog } = await openDialog(user);
            const group = await dialog.findByRole('group', {
                name: 'Look of the board on the TV',
            });

            expect(
                within(group).getByRole('radio', {
                    name: new RegExp(`^${label}`),
                }),
            ).toBeChecked();
        },
    );

    it('creates the link from the chosen look and shows the active field (AC-1)', async () => {
        respondToHttp((request) =>
            request.method === 'get' ? { link: null } : { link: active },
        );

        const { user } = renderDialog();
        const { dialog } = await openDialog(user);

        await dialog.findByText(NO_LINK);
        await user.click(dialog.getByRole('radio', { name: /^Dark/ }));
        await user.click(
            dialog.getByRole('button', { name: 'Create TV link' }),
        );

        const field = await dialog.findByLabelText('Your TV link');

        expect(field).toHaveValue(active.url);
        expect(field).toHaveAttribute('readonly');
        expect(linkRequest('post')?.data).toEqual({ look: 'dark' });
        expect(toast.success).toHaveBeenCalledWith('TV link created.');
        expect(
            dialog.getByText(
                /Created 11 Nov 2026 by Admin\. Paste it in the TV's browser and bookmark it there\./,
            ),
        ).toBeInTheDocument();
        expect(
            dialog.getByRole('button', { name: 'Copy link' }),
        ).toBeInTheDocument();
        expect(
            dialog.getByRole('button', { name: 'Open board' }),
        ).toBeInTheDocument();
        expect(
            dialog.getByRole('button', { name: 'Switch off link' }),
        ).toBeInTheDocument();
        await waitFor(() =>
            expect(
                dialog.getByRole('button', { name: 'Copy link' }),
            ).toHaveFocus(),
        );

        const activeShell = screen.getByRole('dialog', {
            name: 'Open on TV',
        });
        const activeDescribedBy = activeShell
            .getAttribute('aria-describedby')
            ?.split(/\s+/)
            .filter(Boolean);

        expect(activeDescribedBy).toHaveLength(1);
        expect(
            document.getElementById(activeDescribedBy?.[0] ?? ''),
        ).toHaveTextContent(WARNING);
    });

    it('focuses the title when a created link has no showable URL (AC-1)', async () => {
        respondToHttp((request) =>
            request.method === 'get' ? { link: null } : { link: unreadable },
        );

        const { user } = renderDialog();
        const { dialog } = await openDialog(user);

        await dialog.findByText(NO_LINK);
        await user.click(
            dialog.getByRole('button', { name: 'Create TV link' }),
        );

        expect(await dialog.findByText(UNREADABLE)).toBeInTheDocument();
        await waitFor(() =>
            expect(
                dialog.getByRole('heading', { name: 'Open on TV' }),
            ).toHaveFocus(),
        );
    });

    it('copies the link and shows a copy failure inline (AC-1)', async () => {
        respondToHttp(() => ({ link: active }));
        clipboard.copy.mockResolvedValueOnce(true).mockResolvedValueOnce(false);

        const { user } = renderDialog();
        const { dialog } = await openDialog(user);

        await dialog.findByLabelText('Your TV link');

        await user.click(dialog.getByRole('button', { name: 'Copy link' }));

        expect(clipboard.copy).toHaveBeenLastCalledWith(active.url);
        expect(toast.success).toHaveBeenCalledWith('Link copied.');

        await user.click(dialog.getByRole('button', { name: 'Copy link' }));

        expect(await dialog.findByText(COPY_FAILED)).toBeInTheDocument();
    });

    it('opens the board in a blank tab, then reports a blocked window (AC-1)', async () => {
        respondToHttp(() => ({ link: active }));
        const fakeWindow = {
            opener: {} as Window | null,
            location: { href: '' },
        };
        const open = vi
            .spyOn(window, 'open')
            .mockReturnValueOnce(fakeWindow as unknown as Window)
            .mockReturnValueOnce(null);

        const { user } = renderDialog();
        const { dialog } = await openDialog(user);

        await dialog.findByLabelText('Your TV link');
        await user.click(dialog.getByRole('button', { name: 'Open board' }));

        expect(open).toHaveBeenLastCalledWith('', '_blank');
        expect(fakeWindow.opener).toBeNull();
        expect(fakeWindow.location.href).toBe(active.url);

        await user.click(dialog.getByRole('button', { name: 'Open board' }));

        expect(await dialog.findByText(POPUP_BLOCKED)).toBeInTheDocument();
    });

    it('saves an active look with its version (AC-7)', async () => {
        respondToHttp((request) =>
            request.method === 'get'
                ? { link: active }
                : { link: { ...active, look: 'light', version: 4 } },
        );

        const { user } = renderDialog();
        const { dialog } = await openDialog(user);

        await dialog.findByLabelText('Your TV link');
        await user.click(dialog.getByRole('radio', { name: /^Light/ }));

        await waitFor(() =>
            expect(dialog.getByRole('radio', { name: /^Light/ })).toBeChecked(),
        );
        expect(linkRequest('patch')?.data).toEqual({
            look: 'light',
            version: 3,
        });
        expect(toast.success).toHaveBeenCalledWith(
            'Look of the board updated.',
        );
    });

    it('reverts a failed active look and shows its error (AC-7)', async () => {
        respondToHttp((request) => {
            if (request.method === 'get') {
                return { link: active };
            }

            throw new Error('Offline');
        });

        const { user } = renderDialog();
        const { dialog } = await openDialog(user);

        await dialog.findByLabelText('Your TV link');
        await user.click(dialog.getByRole('radio', { name: /^Light/ }));

        expect(
            await dialog.findByText("Couldn't save the look. Try again."),
        ).toBeInTheDocument();
        expect(dialog.getByRole('radio', { name: /^Dark/ })).toBeChecked();
    });

    it('shows a changed conflict on the active look and refetches (AC-7, AC-8)', async () => {
        let gets = 0;

        respondToHttp((request) => {
            if (request.method === 'get') {
                gets++;

                return {
                    link:
                        gets === 1
                            ? active
                            : { ...active, look: 'light', version: 4 },
                };
            }

            throw conflict(409, CHANGED_CONFLICT);
        });

        const { user } = renderDialog();
        const { dialog } = await openDialog(user);

        await dialog.findByLabelText('Your TV link');
        await user.click(dialog.getByRole('radio', { name: /^Light/ }));

        expect(await dialog.findByText(CHANGED_CONFLICT)).toBeInTheDocument();
        await waitFor(() =>
            expect(dialog.getByRole('radio', { name: /^Light/ })).toBeChecked(),
        );
    });

    it('asks before switching off, keeps it on Keep, then shows the dead metadata (AC-8)', async () => {
        respondToHttp((request) =>
            request.method === 'delete' ? { link: dead } : { link: active },
        );

        const { user } = renderDialog();
        const { dialog } = await openDialog(user);

        await dialog.findByLabelText('Your TV link');
        await user.click(
            dialog.getByRole('button', { name: 'Switch off link' }),
        );

        let confirm = within(
            await screen.findByRole('alertdialog', {
                name: 'Switch off the TV link?',
            }),
        );

        expect(confirm.getByText(SWITCH_BODY)).toBeInTheDocument();
        await user.click(confirm.getByRole('button', { name: 'Keep link' }));

        await waitFor(() =>
            expect(
                screen.queryByRole('alertdialog', {
                    name: 'Switch off the TV link?',
                }),
            ).not.toBeInTheDocument(),
        );
        expect(
            dialog.getByRole('button', { name: 'Switch off link' }),
        ).toBeInTheDocument();

        await user.click(
            dialog.getByRole('button', { name: 'Switch off link' }),
        );
        confirm = within(
            await screen.findByRole('alertdialog', {
                name: 'Switch off the TV link?',
            }),
        );

        await user.click(
            confirm.getByRole('button', { name: 'Switch off link' }),
        );

        expect(
            await dialog.findByText(
                /The TV link was switched off on 12 Nov 2026 by Sam\. The TV shows a notice until you create a new one\./,
            ),
        ).toBeInTheDocument();
        expect(linkRequest('delete')?.data).toEqual({ version: 3 });
        expect(toast.success).toHaveBeenCalledWith('TV link switched off.');
        expect(
            dialog.queryByText(/with the same link/),
        ).not.toBeInTheDocument();
        expect(dialog.queryByLabelText('Your TV link')).not.toBeInTheDocument();

        const deadShell = screen.getByRole('dialog', { name: 'Open on TV' });
        const deadDescribedBy = deadShell
            .getAttribute('aria-describedby')
            ?.split(/\s+/)
            .filter(Boolean);

        expect(deadDescribedBy).toHaveLength(1);
        expect(
            document.getElementById(deadDescribedBy?.[0] ?? ''),
        ).toHaveTextContent(WARNING);
        expect(
            dialog.getByRole('button', { name: 'Create new link' }),
        ).toBeInTheDocument();
        await waitFor(() =>
            expect(
                dialog.getByRole('button', { name: 'Create new link' }),
            ).toHaveFocus(),
        );
    });

    it('shows a changed conflict on switch off and refetches the dead link (AC-8)', async () => {
        let gets = 0;

        respondToHttp((request) => {
            if (request.method === 'get') {
                gets++;

                return { link: gets === 1 ? active : dead };
            }

            throw conflict(409, CHANGED_CONFLICT);
        });

        const { user } = renderDialog();
        const { dialog } = await openDialog(user);

        await dialog.findByLabelText('Your TV link');
        await user.click(
            dialog.getByRole('button', { name: 'Switch off link' }),
        );
        const confirm = within(
            await screen.findByRole('alertdialog', {
                name: 'Switch off the TV link?',
            }),
        );

        await user.click(
            confirm.getByRole('button', { name: 'Switch off link' }),
        );

        expect(await dialog.findByText(CHANGED_CONFLICT)).toBeInTheDocument();
        expect(
            await dialog.findByText(
                /The TV link was switched off on 12 Nov 2026/,
            ),
        ).toBeInTheDocument();
    });

    it('keeps the switch-off confirm open with its error on a network failure (AC-8)', async () => {
        respondToHttp((request) => {
            if (request.method === 'get') {
                return { link: active };
            }

            throw new Error('Offline');
        });

        const { user } = renderDialog();
        const { dialog } = await openDialog(user);

        await dialog.findByLabelText('Your TV link');
        await user.click(
            dialog.getByRole('button', { name: 'Switch off link' }),
        );
        const confirm = within(
            await screen.findByRole('alertdialog', {
                name: 'Switch off the TV link?',
            }),
        );

        await user.click(
            confirm.getByRole('button', { name: 'Switch off link' }),
        );

        expect(
            await confirm.findByText(
                "Couldn't switch off the TV link. Try again.",
            ),
        ).toBeInTheDocument();
        expect(
            confirm.getByRole('button', { name: 'Switch off link' }),
        ).toBeEnabled();
    });

    it('creates a new link from the switched-off row with its version (AC-8)', async () => {
        const next = {
            ...active,
            url: 'https://invory.test/tv/token-456',
            version: 5,
        };

        respondToHttp((request) =>
            request.method === 'get' ? { link: dead } : { link: next },
        );

        const { user } = renderDialog();
        const { dialog } = await openDialog(user);

        await dialog.findByText(/The TV link was switched off on 12 Nov 2026/);
        await user.click(dialog.getByRole('radio', { name: /^Dark/ }));
        expect(linkRequest('patch')).toBeUndefined();
        await user.click(
            dialog.getByRole('button', { name: 'Create new link' }),
        );

        expect(await dialog.findByLabelText('Your TV link')).toHaveValue(
            next.url,
        );
        expect(linkRequest('post')?.data).toEqual({
            look: 'dark',
            version: 4,
        });
        expect(
            dialog.queryByText(/The TV link was switched off on/),
        ).not.toBeInTheDocument();
        await waitFor(() =>
            expect(
                dialog.getByRole('button', { name: 'Copy link' }),
            ).toHaveFocus(),
        );
    });

    it('shows a changed conflict on create new and refetches the newer dead row (AC-8)', async () => {
        let gets = 0;
        const newer = {
            ...dead,
            revoked_at: '2026-11-13T10:00:00+00:00',
            revoked_by: 'Other',
            look: 'dark' as const,
            version: 5,
        };

        respondToHttp((request) => {
            if (request.method === 'get') {
                gets++;

                return { link: gets === 1 ? dead : newer };
            }

            throw conflict(409, CHANGED_CONFLICT);
        });

        const { user } = renderDialog();
        const { dialog } = await openDialog(user);

        await dialog.findByText(/The TV link was switched off on 12 Nov 2026/);
        await user.click(
            dialog.getByRole('button', { name: 'Create new link' }),
        );

        expect(await dialog.findByText(CHANGED_CONFLICT)).toBeInTheDocument();
        expect(
            await dialog.findByText(/switched off on 13 Nov 2026 by Other/),
        ).toBeInTheDocument();
        expect(dialog.getByRole('radio', { name: /^Dark/ })).toBeChecked();
    });

    it('shows the changed copy for an active conflict on create and refetches the existing link (AC-8)', async () => {
        let gets = 0;

        respondToHttp((request) => {
            if (request.method === 'get') {
                gets++;

                return { link: gets === 1 ? null : active };
            }

            throw conflict(409, ACTIVE_CONFLICT);
        });

        const { user } = renderDialog();
        const { dialog } = await openDialog(user);

        await dialog.findByText(NO_LINK);
        await user.click(
            dialog.getByRole('button', { name: 'Create TV link' }),
        );

        expect(await dialog.findByText(CHANGED_CONFLICT)).toBeInTheDocument();
        expect(dialog.queryByText(ACTIVE_CONFLICT)).not.toBeInTheDocument();
        expect(await dialog.findByLabelText('Your TV link')).toHaveValue(
            active.url,
        );
    });

    it('keeps the active metadata and Switch off but hides Copy/Open for an unreadable URL (AC-8)', async () => {
        respondToHttp((request) =>
            request.method === 'delete' ? { link: dead } : { link: unreadable },
        );

        const { user } = renderDialog();
        const { dialog } = await openDialog(user);

        expect(await dialog.findByText(UNREADABLE)).toBeInTheDocument();
        expect(
            dialog.getByText('Created 11 Nov 2026 by Admin.'),
        ).toBeInTheDocument();
        expect(
            dialog.queryByText(/Paste it in the TV's browser/),
        ).not.toBeInTheDocument();
        expect(
            dialog.getByRole('group', {
                name: 'Look of the board on the TV',
            }),
        ).toBeInTheDocument();
        expect(
            dialog.getByRole('button', { name: 'Switch off link' }),
        ).toBeInTheDocument();
        expect(dialog.queryByLabelText('Your TV link')).not.toBeInTheDocument();
        expect(
            dialog.queryByRole('button', { name: 'Copy link' }),
        ).not.toBeInTheDocument();
        expect(
            dialog.queryByRole('button', { name: 'Open board' }),
        ).not.toBeInTheDocument();

        await user.click(
            dialog.getByRole('button', { name: 'Switch off link' }),
        );

        const confirm = within(
            await screen.findByRole('alertdialog', {
                name: 'Switch off the TV link?',
            }),
        );

        await user.click(
            confirm.getByRole('button', { name: 'Switch off link' }),
        );

        expect(
            await dialog.findByText(
                /The TV link was switched off on 12 Nov 2026 by Sam\./,
            ),
        ).toBeInTheDocument();
        expect(linkRequest('delete')?.data).toEqual({ version: 3 });
        expect(dialog.queryByText(UNREADABLE)).not.toBeInTheDocument();
        expect(
            dialog.getByRole('button', { name: 'Create new link' }),
        ).toBeInTheDocument();
    });

    it('renders a former member as the author on both lines (AC-1, AC-8)', async () => {
        const formerActive = { ...active, created_by: 'a former member' };
        const formerDead = {
            ...dead,
            created_by: 'a former member',
            revoked_by: 'a former member',
        };

        respondToHttp((request) =>
            request.method === 'get'
                ? { link: formerActive }
                : { link: formerDead },
        );

        const { user } = renderDialog();
        const { dialog } = await openDialog(user);

        await dialog.findByLabelText('Your TV link');
        expect(
            dialog.getByText(
                /Created 11 Nov 2026 by a former member\. Paste it in the TV's browser and bookmark it there\./,
            ),
        ).toBeInTheDocument();

        await user.click(
            dialog.getByRole('button', { name: 'Switch off link' }),
        );
        const confirm = within(
            await screen.findByRole('alertdialog', {
                name: 'Switch off the TV link?',
            }),
        );

        await user.click(
            confirm.getByRole('button', { name: 'Switch off link' }),
        );

        expect(
            await dialog.findByText(
                /The TV link was switched off on 12 Nov 2026 by a former member\. The TV shows a notice until you create a new one\./,
            ),
        ).toBeInTheDocument();
    });

    it('shows the create error on a network failure (AC-1)', async () => {
        respondToHttp((request) => {
            if (request.method === 'get') {
                return { link: null };
            }

            throw new Error('Offline');
        });

        const { user } = renderDialog();
        const { dialog } = await openDialog(user);

        await dialog.findByText(NO_LINK);
        await user.click(
            dialog.getByRole('button', { name: 'Create TV link' }),
        );

        expect(
            await dialog.findByText("Couldn't create the TV link. Try again."),
        ).toBeInTheDocument();
        expect(
            dialog.getByRole('button', { name: 'Create TV link' }),
        ).toBeEnabled();
    });

    it('shows the load failure and retries the GET (AC-1)', async () => {
        let fail = true;

        respondToHttp(() => {
            if (fail) {
                fail = false;

                throw new Error('Offline');
            }

            return { link: active };
        });

        const { user } = renderDialog();
        const { dialog } = await openDialog(user);

        expect(await dialog.findByText(LOAD_FAILED)).toBeInTheDocument();
        expect(
            dialog.getByRole('button', { name: 'Try again' }),
        ).toBeInTheDocument();
        expect(
            dialog.getByRole('button', { name: 'Cancel' }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('dialog', { name: 'Open on TV' }),
        ).not.toHaveAttribute('aria-describedby');
        expect(
            dialog.getByRole('heading', { name: 'Open on TV' }),
        ).toHaveAttribute('tabindex', '-1');

        await user.click(dialog.getByRole('button', { name: 'Try again' }));

        expect(await dialog.findByLabelText('Your TV link')).toHaveValue(
            active.url,
        );
        await waitFor(() =>
            expect(
                dialog.getByRole('heading', { name: 'Open on TV' }),
            ).toHaveFocus(),
        );
    });

    it('cancels a pending GET when the dialog closes (AC-1)', async () => {
        const { user } = renderDialog();

        await user.click(screen.getByRole('button', { name: TRIGGER }));

        await screen.findByRole('dialog', { name: 'Open on TV' });

        const request = inertiaMock.http.requests[0];

        await user.keyboard('{Escape}');

        await waitFor(() => expect(request.status).toBe('cancelled'));
        expect(
            screen.queryByRole('dialog', { name: 'Open on TV' }),
        ).not.toBeInTheDocument();
    });

    it('uses the max-md sheet, 44 px controls and Open board / Close / Switch off (AC-9)', async () => {
        device.mobile = true;
        respondToHttp(() => ({ link: active }));

        const { user } = renderDialog();
        const { dialog } = await openDialog(user);

        await dialog.findByLabelText('Your TV link');

        const shell = screen.getByRole('dialog', { name: 'Open on TV' });
        expect(shell).toHaveClass(
            'data-[state=open]:slide-in-from-bottom',
            'max-md:[&>button]:size-11',
        );
        expect(shell.className).not.toContain('max-sm:');

        expect(dialog.getByLabelText('Your TV link')).toHaveClass(
            'h-11',
            'md:h-10',
        );
        expect(dialog.getByRole('button', { name: 'Copy link' })).toHaveClass(
            'max-md:h-11',
            'md:h-10',
        );

        const group = dialog.getByRole('group', {
            name: 'Look of the board on the TV',
        });
        expect(
            within(group)
                .getAllByRole('radio')
                .every(
                    (radio) =>
                        radio
                            .closest('label')
                            ?.classList.contains('min-h-11') &&
                        radio
                            .closest('label')
                            ?.classList.contains('md:min-h-10'),
                ),
        ).toBe(true);

        const switchButton = dialog
            .getAllByRole('button', { name: 'Switch off link' })
            .find((button) => button.classList.contains('max-md:h-11'));
        const closeButton = dialog
            .getAllByRole('button', { name: 'Close' })
            .find((button) => button.classList.contains('max-md:h-11'));
        const openButton = dialog
            .getAllByRole('button', { name: 'Open board' })
            .find((button) => button.classList.contains('max-md:h-11'));

        expect(switchButton).toBeDefined();
        expect(closeButton).toBeDefined();
        expect(openButton).toBeDefined();
        expect(switchButton).toHaveClass('md:h-10');
        expect(closeButton).toHaveClass('md:h-10');
        expect(openButton).toHaveClass('md:h-10');

        const footer = switchButton?.parentElement;

        expect(footer).toHaveClass('flex-col', 'md:flex-row');
        expect(openButton?.parentElement).toHaveClass(
            'flex-col',
            'md:flex-row-reverse',
        );
        expect(
            Array.from(footer?.querySelectorAll('button') ?? []).map((button) =>
                button.textContent?.trim(),
            ),
        ).toEqual(['Open board', 'Close', 'Switch off link']);

        await user.click(switchButton as HTMLElement);

        const confirm = within(
            await screen.findByRole('alertdialog', {
                name: 'Switch off the TV link?',
            }),
        );

        expect(
            Array.from(
                confirm
                    .getByRole('button', { name: 'Keep link' })
                    .parentElement?.querySelectorAll('button') ?? [],
            ).map((button) => button.textContent?.trim()),
        ).toEqual(['Keep link', 'Switch off link']);
        expect(confirm.getByRole('button', { name: 'Keep link' })).toHaveClass(
            'max-md:h-11',
            'md:h-10',
        );
        expect(
            confirm.getByRole('button', { name: 'Switch off link' }),
        ).toHaveClass('max-md:h-11', 'md:h-10');
        expect(
            confirm.getByRole('button', { name: 'Keep link' }).parentElement,
        ).toHaveClass('flex-col-reverse', 'md:flex-row');
    });

    it('uses 40 px controls and the desktop footer row at 1280 (AC-9)', async () => {
        device.mobile = false;
        respondToHttp(() => ({ link: active }));

        const { user } = renderDialog();
        const { dialog } = await openDialog(user);

        await dialog.findByLabelText('Your TV link');

        const shell = screen.getByRole('dialog', { name: 'Open on TV' });
        expect(shell).toHaveClass(
            'max-md:[&>button]:size-11',
            'md:[&>button]:size-10',
        );
        expect(shell.className).not.toContain('max-sm:');

        expect(dialog.getByLabelText('Your TV link')).toHaveClass(
            'h-11',
            'md:h-10',
        );
        expect(dialog.getByRole('button', { name: 'Copy link' })).toHaveClass(
            'max-md:h-11',
            'md:h-10',
        );

        const group = dialog.getByRole('group', {
            name: 'Look of the board on the TV',
        });
        expect(
            within(group)
                .getAllByRole('radio')
                .every(
                    (radio) =>
                        radio
                            .closest('label')
                            ?.classList.contains('min-h-11') &&
                        radio
                            .closest('label')
                            ?.classList.contains('md:min-h-10'),
                ),
        ).toBe(true);

        const switchButton = dialog
            .getAllByRole('button', { name: 'Switch off link' })
            .find((button) => button.classList.contains('md:h-10'));
        const closeButton = dialog
            .getAllByRole('button', { name: 'Close' })
            .find((button) => button.classList.contains('md:h-10'));
        const openButton = dialog
            .getAllByRole('button', { name: 'Open board' })
            .find((button) => button.classList.contains('md:h-10'));

        expect(switchButton).toHaveClass('max-md:h-11', 'md:order-1');
        expect(closeButton).toHaveClass('max-md:h-11');
        expect(openButton).toHaveClass('max-md:h-11');
        expect(switchButton?.parentElement).toHaveClass(
            'flex-col',
            'md:flex-row',
        );
        expect(openButton?.parentElement).toHaveClass(
            'md:order-2',
            'md:flex-row-reverse',
        );
        expect(
            Array.from(
                switchButton?.parentElement?.querySelectorAll('button') ?? [],
            ).map((button) => button.textContent?.trim()),
        ).toEqual(['Open board', 'Close', 'Switch off link']);

        await user.click(switchButton as HTMLElement);

        const confirm = within(
            await screen.findByRole('alertdialog', {
                name: 'Switch off the TV link?',
            }),
        );

        expect(confirm.getByRole('button', { name: 'Keep link' })).toHaveClass(
            'max-md:h-11',
            'md:h-10',
        );
        expect(
            confirm.getByRole('button', { name: 'Switch off link' }),
        ).toHaveClass('max-md:h-11', 'md:h-10');
    });

    it('traps focus in the confirm and returns it to Switch off and the trigger (AC-9)', async () => {
        respondToHttp(() => ({ link: active }));

        const { user, trigger } = renderDialog();
        const { dialog } = await openDialog(user);
        const switchButton = await dialog.findByRole('button', {
            name: 'Switch off link',
        });

        await user.click(switchButton);

        const confirm = await screen.findByRole('alertdialog', {
            name: 'Switch off the TV link?',
        });

        expect(confirm.contains(document.activeElement)).toBe(true);

        await user.keyboard('{Escape}');

        await waitFor(() =>
            expect(
                screen.queryByRole('alertdialog', {
                    name: 'Switch off the TV link?',
                }),
            ).not.toBeInTheDocument(),
        );
        await waitFor(() => expect(switchButton).toHaveFocus());

        await user.keyboard('{Escape}');

        await waitFor(() => expect(trigger).toHaveFocus());
    });
});
