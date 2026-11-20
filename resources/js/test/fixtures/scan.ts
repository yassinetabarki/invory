import { vi } from 'vite-plus/test';

const KEY = 'invory.scan.fast';

const spies: { mockRestore: () => void }[] = [];

/**
 * Sets what this device remembers of the Scan page's switch before the page renders (INV-34, AC-6): nothing (`null`: On), `'on'`,
 * `'off'`, or `'blocked'`, a browser whose storage throws on every read and write (a private window: On for the visit).
 */
export function setFastScan(saved: 'on' | 'off' | 'blocked' | null): void {
    if (saved === 'blocked') {
        const blocked = () => {
            throw new Error('Storage is blocked.');
        };

        spies.push(
            vi.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked),
            vi.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked),
        );
    } else if (saved) {
        window.localStorage.setItem(KEY, saved);
    }
}

/** Back to a device that never used the switch: call it before each test. */
export function clearFastScan(): void {
    spies.splice(0).forEach((spy) => spy.mockRestore());
    window.localStorage.clear();
}

/** What this device saved under the switch's key, or `null`. */
export function savedFastScan(): string | null {
    return window.localStorage.getItem(KEY);
}
