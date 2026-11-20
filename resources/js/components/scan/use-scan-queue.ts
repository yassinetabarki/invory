import { useEffect, useRef, useState } from 'react';

/**
 * The one first-in, first-out pipeline of the Scan page with the switch On (INV-34, AC-8). `push(job)` appends a scan; the jobs run one
 * at a time, in the order scanned, and the next starts only after the previous called its `done`, so no request can come between a
 * move's post and the redirect that carries its result. Nothing is dropped, replaced or merged. While `paused` (a confirm is open) it
 * waits, and goes on when the confirm is closed or confirmed. `run` is always the latest render's, so a job sees the current switch.
 */
export function useScanQueue<Job>(
    run: (job: Job, done: () => void) => void,
    paused: boolean,
): (job: Job) => void {
    const waiting = useRef<Job[]>([]);
    const running = useRef(false);
    const [, wake] = useState(0);

    useEffect(() => {
        if (running.current || paused) {
            return;
        }

        const job = waiting.current.shift();

        if (job === undefined) {
            return;
        }

        let finished = false;

        running.current = true;
        run(job, () => {
            if (!finished) {
                finished = true;
                running.current = false;
                wake((count) => count + 1);
            }
        });
    });

    return (job) => {
        waiting.current.push(job);
        wake((count) => count + 1);
    };
}
