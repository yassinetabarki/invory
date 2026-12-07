import { Head } from '@inertiajs/react';
import { useEffect } from 'react';

type TvBoardProps = {
    state: 'active' | 'dead';
    token: string | null;
    look: 'light' | 'dark' | 'follow';
};

/**
 * The public TV page (INV-27). A bare document: no app frame, no controls and no data. INV-40 fills the active board later.
 * The link's look owns this page, so it never reads or writes the app appearance.
 */
export default function TvBoard({ state, look }: TvBoardProps) {
    useEffect(() => {
        const query = window.matchMedia('(prefers-color-scheme: dark)');

        const apply = () => {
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

    return (
        <>
            <Head title="Live production" />

            {state === 'active' ? (
                <main
                    data-look={look}
                    className="min-h-screen bg-background p-6 text-foreground"
                >
                    <h1 className="text-2xl font-semibold">Live production</h1>
                </main>
            ) : (
                <main
                    data-look={look}
                    className="flex min-h-screen flex-col items-center justify-center gap-3 bg-background p-6 text-center text-foreground"
                >
                    <h1 className="text-2xl font-semibold md:text-5xl">
                        This TV link was switched off.
                    </h1>
                    <p className="text-xl md:text-3xl">
                        Ask the owner for a new one.
                    </p>
                </main>
            )}
        </>
    );
}
