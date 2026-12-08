<?php

declare(strict_types=1);

namespace Tests\Browser\Support;

use Pest\Browser\Api\AwaitableWebpage;
use Pest\Browser\Playwright\Browser;
use Pest\Browser\Playwright\Client as PlaywrightClient;
use Pest\Browser\Playwright\Context;
use Pest\Browser\Playwright\InitScript;
use ReflectionProperty;

/**
 * A brand-new public context for the TV page and its board (INV-27, INV-40-g): no inherited session or storage, UTC and Light like
 * the workshop's TV, an optional fixed TV clock, and the checks every public page shares (headers, no sideways scroll). The INV-27
 * test and the board's golden path both use it; the dead/rotate/phone helpers stay in the INV-27 test.
 */
final class PublicTvPage
{
    /** The scheme, host and port of `$url`, without its path. */
    public static function origin(string $url): string
    {
        $parts = parse_url($url);
        $scheme = $parts['scheme'] ?? 'http';
        $host = $parts['host'] ?? '127.0.0.1';
        $port = isset($parts['port']) ? ':'.$parts['port'] : '';

        return $scheme.'://'.$host.$port;
    }

    /**
     * A context with no inherited session or storage. The plugin's launch-server allows one browser, so this is a new context of the
     * running browser, not a second browser; clearing its cookies removes anything the browser copied from the signed-in context. The
     * context is cookie-free before its first public document. A `$clock` (an ISO-8601 instant) fixes the TV's own `Date` and
     * `Date.now` before any app script runs, so the header reads the clock the test chose.
     *
     * @return array{0: AwaitableWebpage, 1: Context}
     */
    public static function cleanContext(Browser $browser, string $url, ?string $clock = null): array
    {
        $context = $browser->newContext([
            'storageState' => ['cookies' => [], 'origins' => []],
            'viewport' => ['width' => 1280, 'height' => 900],
            'locale' => 'en-US',
            'timezoneId' => 'UTC',
            'colorScheme' => 'light',
            'bypassCSP' => true,
        ]);

        $guid = new ReflectionProperty($context, 'guid');
        $guid->setAccessible(true);

        $response = PlaywrightClient::instance()->execute((string) $guid->getValue($context), 'clearCookies');

        foreach ($response as $message) {
            // Consume the protocol response before navigating.
        }

        $context->addInitScript(InitScript::get());
        $context->addInitScript('try { window.localStorage.clear(); window.sessionStorage.clear(); } catch (error) {}');

        if ($clock !== null) {
            $context->addInitScript(self::clockInit($clock));
        }

        $page = new AwaitableWebpage($context->newPage()->goto($url), $url);

        return [$page, $context];
    }

    /** The public page's headers: no-store and no-referrer, read from a HEAD of the same address. */
    public static function headers(): string
    {
        return <<<'JS'
        (async () => {
            const response = await fetch(location.href, { method: 'HEAD', cache: 'no-store' });
            const cache = response.headers.get('cache-control') ?? '';
            const referrer = response.headers.get('referrer-policy') ?? '';

            if (response.status !== 200) return 'status ' + response.status;
            if (!cache.includes('no-store') || cache.includes('public')) return 'cache ' + cache;
            if (referrer !== 'no-referrer') return 'referrer ' + referrer;

            return 'ok';
        })()
        JS;
    }

    /** Nothing scrolls sideways: the root and the body fit the window. */
    public static function noSideways(): string
    {
        return <<<'JS'
        (() => {
            const root = document.documentElement;
            if (root.scrollWidth > window.innerWidth) return 'root ' + root.scrollWidth + ' > ' + window.innerWidth;
            if (document.body.scrollWidth > window.innerWidth) return 'body ' + document.body.scrollWidth + ' > ' + window.innerWidth;

            return 'ok';
        })()
        JS;
    }

    /** Fix `Date` and `Date.now` at `$clock` before any app script runs: the TV's clock, never the server's. */
    private static function clockInit(string $clock): string
    {
        return str_replace(
            '__CLOCK__',
            json_encode($clock, JSON_THROW_ON_ERROR),
            <<<'JS'
            (() => {
                const fixed = Date.parse(__CLOCK__);
                if (Number.isNaN(fixed)) return;

                const NativeDate = Date;
                class FixedDate extends NativeDate {
                    constructor(...args) {
                        args.length === 0 ? super(fixed) : super(...args);
                    }

                    static now() {
                        return fixed;
                    }
                }

                FixedDate.parse = NativeDate.parse;
                FixedDate.UTC = NativeDate.UTC;
                window.Date = FixedDate;
            })()
            JS,
        );
    }
}
