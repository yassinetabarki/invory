import { Head, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { LiveBoard } from '@/components/tv/live-board';
import { useTvLook } from '@/hooks/use-tv-look';
import type { TvBoardPageProps, TvLook } from '@/types/domain';

/**
 * The public TV page (INV-27, INV-40-d). A bare document: no app frame, no
 * controls and no app appearance. The active page fetches INV-40's board; the
 * dead page keeps INV-27's notice and makes no request.
 */
export default function TvBoard({ state, look, data_url }: TvBoardPageProps) {
    const [dead, setDead] = useState(state === 'dead');
    const locale = usePage().props.app.locale;

    return (
        <>
            <Head title="Live production" />

            {dead || data_url === null ? (
                <DeadNotice look={look} />
            ) : (
                <LiveBoard
                    dataUrl={data_url}
                    initialLook={look}
                    locale={locale}
                    onDead={() => setDead(true)}
                />
            )}
        </>
    );
}

/**
 * INV-27's notice, in the link's look: a switched-off link and an address that
 * never existed read the same, and the page says nothing about a workshop.
 */
function DeadNotice({ look }: { look: TvLook }) {
    useTvLook(look);

    return (
        <main
            data-look={look}
            className="flex min-h-screen flex-col items-center justify-center gap-3 bg-background p-6 text-center text-foreground"
        >
            <h1 className="text-2xl font-semibold md:text-5xl">
                This TV link was switched off.
            </h1>
            <p className="text-xl md:text-3xl">Ask the owner for a new one.</p>
        </main>
    );
}
