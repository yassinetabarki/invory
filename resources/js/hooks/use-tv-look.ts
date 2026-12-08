import { useEffect } from 'react';
import type { TvLook } from '@/types/domain';

const DARK_QUERY = '(prefers-color-scheme: dark)';

/**
 * Applies the TV link's look (INV-27, INV-40-d) to the document and keeps it in
 * step with the TV's browser when the link follows it.
 *
 * This page owns its look, so the hook only toggles the `dark` class and the
 * colour scheme: it never reads or writes the app's `appearance` key or cookie.
 */
export function useTvLook(look: TvLook): void {
    useEffect(() => {
        const query = window.matchMedia(DARK_QUERY);

        const apply = (): void => {
            const dark =
                look === 'dark' || (look === 'follow' && query.matches);

            document.documentElement.classList.toggle('dark', dark);
            document.documentElement.style.colorScheme = dark
                ? 'dark'
                : 'light';
        };

        apply();

        if (look !== 'follow') {
            return;
        }

        query.addEventListener('change', apply);

        return () => query.removeEventListener('change', apply);
    }, [look]);
}
