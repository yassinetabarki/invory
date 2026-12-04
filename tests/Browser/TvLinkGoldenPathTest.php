<?php

declare(strict_types=1);

use App\Models\Client;
use App\Models\Order;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Pest\Browser\Api\AwaitableWebpage;
use Pest\Browser\Playwright\Browser;
use Pest\Browser\Playwright\Client as PlaywrightClient;
use Pest\Browser\Playwright\Context;
use Pest\Browser\Playwright\InitScript;
use Tests\Browser\Support\GoldenPathStep;

/*
|--------------------------------------------------------------------------
| Golden path of INV-27 (AC-1, AC-8, AC-9): create the private TV link, open its
| public page without a session, switch it off and rotate it
|--------------------------------------------------------------------------
|
| A member creates a Dark link from Open on TV, copies it, opens its board popup, and opens the same address in a brand-new
| Playwright context with no storage. That clean context sees only the bare Live production shell (no app frame, no controls,
| no board data/PII, no app appearance), and /progress still redirects it to /login. The link is switched off, the clean page
| shows the dead notice, and Create new link rotates it: the old address stays dead while the new address opens the active
| shell. Runs on the throwaway database of RefreshDatabase, like the other browser tests.
*/

function tvLinkOrigin(string $url): string
{
    $parts = parse_url($url);
    $scheme = $parts['scheme'] ?? 'http';
    $host = $parts['host'] ?? '127.0.0.1';
    $port = isset($parts['port']) ? ':'.$parts['port'] : '';

    return $scheme.'://'.$host.$port;
}

/**
 * A context with no inherited session or storage. The plugin's launch-server allows one browser, so this is a new
 * context of the running browser, not a second browser; clearing its cookies removes anything the browser copied
 * from the signed-in context. The context is cookie-free before its first public document.
 *
 * @return array{0: AwaitableWebpage, 1: Context}
 */
function tvLinkCleanContext(Browser $browser, string $url): array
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

    $page = new AwaitableWebpage($context->newPage()->goto($url), $url);

    return [$page, $context];
}

/** The body, frame, theme, storage and PII checks shared by every public page state. */
function tvLinkShell(string $expected, string $look = 'dark'): string
{
    return str_replace(
        ['__EXPECTED__', '__MARKERS__', '__LOOK__', '__DARK__'],
        [
            json_encode($expected, JSON_THROW_ON_ERROR),
            json_encode(
                ['Zed Secret Client', '20 000 999', 'Zed secret note'],
                JSON_THROW_ON_ERROR,
            ),
            json_encode($look, JSON_THROW_ON_ERROR),
            $look === 'dark' ? 'true' : 'false',
        ],
        <<<'JS'
        (() => {
            const text = document.body.innerText.replace(/\s+/g, ' ').trim();
            if (text !== __EXPECTED__) return 'text: ' + text;

            const controls = document.querySelectorAll('a,button,input,select,textarea,form,nav,aside,header');
            if (controls.length > 0) return 'controls: ' + controls.length;

            const dark = document.documentElement.classList.contains('dark');
            if (dark !== __DARK__) return 'dark: ' + dark;
            const main = document.querySelector('main');
            if (main?.getAttribute('data-look') !== __LOOK__) return 'look: ' + main?.getAttribute('data-look');
            if (localStorage.getItem('appearance') !== null) return 'app appearance';

            const html = document.documentElement.outerHTML;
            const found = __MARKERS__.filter((marker) => html.includes(marker));

            return found.length === 0 ? 'ok' : 'markers: ' + found.join(', ');
        })()
        JS,
    );
}

function tvLinkHeaders(): string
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

function tvLinkNoSideways(): string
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

/** The 375 trigger: a 44 px row that fills the header actions. */
function tvLinkPhoneTrigger(): string
{
    return <<<'JS'
    (() => {
        if (window.innerWidth !== 375) return 'width ' + window.innerWidth;
        const trigger = document.querySelector('button[aria-label="Open on TV: the live production board in a new window"]');
        if (!trigger) return 'no trigger';
        const parent = trigger.parentElement;
        const rect = trigger.getBoundingClientRect();

        if (rect.height < 43.5) return 'height ' + rect.height;
        if (!parent || rect.width < parent.clientWidth - 1) return 'width ' + rect.width + ' / ' + parent?.clientWidth;

        const root = document.documentElement;
        if (root.scrollWidth > window.innerWidth) return 'root ' + root.scrollWidth + ' > ' + window.innerWidth;
        if (document.body.scrollWidth > window.innerWidth) return 'body ' + document.body.scrollWidth + ' > ' + window.innerWidth;

        return 'ok';
    })()
    JS;
}

/** The 375 active dialog: bottom sheet, 44 px controls, Open board / Close / Switch off. */
function tvLinkPhoneDialog(): string
{
    return <<<'JS'
    (() => {
        if (window.innerWidth !== 375) return 'width ' + window.innerWidth;
        const dialog = document.querySelector('[role="dialog"]');
        if (!dialog) return 'no dialog';
        if (!dialog.className.includes('data-[state=open]:slide-in-from-bottom')) return 'not a bottom sheet';
        if (dialog.scrollWidth > dialog.clientWidth + 1) return 'dialog sideways';

        const root = document.documentElement;
        if (root.scrollWidth > window.innerWidth) return 'root sideways';
        if (document.body.scrollWidth > window.innerWidth) return 'body sideways';

        const buttons = Array.from(dialog.querySelectorAll('button')).filter((button) => {
            const rect = button.getBoundingClientRect();
            return rect.width > 0 && rect.height > 0;
        });
        const small = buttons.filter((button) => button.getBoundingClientRect().height < 43.5);
        if (small.length > 0) return 'small buttons: ' + small.map((button) => button.textContent.trim() + ' ' + Math.round(button.getBoundingClientRect().height)).join(' | ');

        const radios = Array.from(dialog.querySelectorAll('input[type="radio"]'));
        const smallRadio = radios.filter((radio) => {
            const label = radio.closest('label');
            return !label || label.getBoundingClientRect().height < 43.5;
        });
        if (smallRadio.length > 0) return 'small radios';

        const open = buttons.find((button) => button.textContent.trim() === 'Open board');
        const close = buttons.find((button) => button.textContent.trim() === 'Close' && button.classList.contains('max-sm:h-11'));
        const off = buttons.find((button) => button.textContent.trim() === 'Switch off link');
        if (!open || !close || !off) return 'footer buttons missing';

        const tops = [open, close, off].map((button) => button.getBoundingClientRect().top);
        if (!(tops[0] < tops[1] && tops[1] < tops[2])) return 'footer order ' + tops.join(',');

        return 'ok';
    })()
    JS;
}

/** The Open board popup: a real popup tab, read from the wrapper installed on the authenticated page. */
function tvLinkPopup(string $path): string
{
    return str_replace(
        '__PATH__',
        json_encode($path, JSON_THROW_ON_ERROR),
        <<<'JS'
        (() => {
            try {
                const tab = window.__tvPopup;
                if (!tab) return 'no popup';
                if (tab.location.pathname !== __PATH__) return 'waiting ' + tab.location.pathname;
                if (!tab.document.documentElement.classList.contains('dark')) return 'popup not dark';

                const text = tab.document.body.innerText.replace(/\s+/g, ' ').trim();
                if (text !== 'Live production') return 'popup text: ' + text;

                const controls = tab.document.querySelectorAll('a,button,input,select,textarea,form,nav,aside,header');
                if (controls.length > 0) return 'popup controls: ' + controls.length;

                const html = tab.document.documentElement.outerHTML;
                const markers = ['Zed Secret Client', '20 000 999', 'Zed secret note'];
                const found = markers.filter((marker) => html.includes(marker));
                if (found.length > 0) return 'popup markers: ' + found.join(', ');

                const errors = tab.__pestBrowser?.jsErrors ?? [];

                return errors.length === 0 ? 'ok' : 'popup JS: ' + errors.map((error) => error.message).join(' | ');
            } catch (error) {
                return 'waiting';
            }
        })()
        JS,
    );
}

it('creates, opens, switches off and rotates the TV link with no public session', function () {
    GoldenPathStep::run('database: throwaway', function () {
        expect(DB::connection()->getDatabaseName())->toBe(':memory:');
    });

    $user = User::factory()->create();
    $client = Client::factory()->create([
        'name' => 'Zed Secret Client',
        'phone' => '20 000 999',
    ]);
    Order::factory()->create([
        'client_id' => $client->id,
        'client' => $client->name,
        'note' => 'Zed secret note',
    ]);

    $page = visit('/login', [
        'permissions' => ['clipboard-read', 'clipboard-write'],
    ]);
    $browser = $page->page();

    GoldenPathStep::run('sign in', function () use ($page, $browser, $user) {
        $browser->getByLabel('Email address', true)->fill($user->email);
        $browser->getByLabel('Password', true)->fill('password');
        $browser->getByRole('button', ['name' => 'Log in', 'exact' => true])->click();
        $page->assertPathIs('/dashboard');
    }, $page);

    $trigger = 'Open on TV: the live production board in a new window';
    $noLink = 'Make a private link for a TV in your workshop. The TV opens it once, needs no sign-in, and the board updates by itself every 15 seconds. It shows your batches by phase and the orders that just arrived.';
    $switchBody = 'The TV shows "This TV link was switched off" until you create a new one. The old link stops working for good; it can\'t be switched on again.';

    $dialog = GoldenPathStep::run('open on TV: create a Dark link', function () use ($page, $browser, $trigger, $noLink) {
        $page->resize(1280, 900);
        $page->navigate(route('progress.index', absolute: false));

        $browser->getByRole('button', ['name' => $trigger, 'exact' => true])->click();
        $page->assertSee($noLink);

        $dialog = $browser->getByRole('dialog', ['name' => 'Open on TV', 'exact' => true]);
        $dialog->locator('input[type="radio"][value="dark"]')->check();
        $dialog->getByRole('button', ['name' => 'Create TV link', 'exact' => true])->click();

        $page->assertSee('TV link created.');
        $page->assertSee('Your TV link');

        return $dialog;
    }, $page);

    $linkUrl = GoldenPathStep::run('active link: copy it and open the board popup', function () use ($page, $dialog) {
        $url = $dialog->getByLabel('Your TV link', true)->inputValue();

        $dialog->getByRole('button', ['name' => 'Copy link', 'exact' => true])->click();
        $page->assertSee('Link copied.');

        $page->assertScript(<<<'JS'
        (() => {
            const open = window.open.bind(window);
            window.__tvPopup = null;
            window.open = (...args) => {
                const tab = open(...args);
                window.__tvPopup = tab;

                return tab;
            };

            return 'installed';
        })()
        JS, 'installed');

        $dialog->getByRole('button', ['name' => 'Open board', 'exact' => true])->click();
        $page->assertScript(tvLinkPopup((string) parse_url($url, PHP_URL_PATH)), 'ok');

        $page->assertScript(<<<'JS'
        (() => {
            window.__tvPopup?.close();

            return 'closed';
        })()
        JS, 'closed');

        return $url;
    }, $page);

    $origin = tvLinkOrigin($page->url());
    $linkPath = (string) parse_url($linkUrl, PHP_URL_PATH);
    $publicUrl = $origin.$linkPath;

    GoldenPathStep::run('switch off: the dialog shows the dead state', function () use ($page, $dialog, $switchBody) {
        $dialog->getByRole('button', ['name' => 'Switch off link', 'exact' => true])->click();
        $confirm = $page->page()->getByRole('alertdialog', ['name' => 'Switch off the TV link?', 'exact' => true]);
        $page->assertSee('Switch off the TV link?');
        $confirm->getByText($switchBody)->waitFor();
        $confirm->getByRole('button', ['name' => 'Switch off link', 'exact' => true])->click();
        $page->assertSee('TV link switched off.');
        $dialog->getByRole('button', ['name' => 'Create new link', 'exact' => true])->waitFor();
    }, $page);

    $newLinkUrl = GoldenPathStep::run('create new link: a different address', function () use ($page, $dialog, $linkPath) {
        $dialog->getByRole('button', ['name' => 'Create new link', 'exact' => true])->click();
        $page->assertSee('Your TV link');

        $newUrl = $dialog->getByLabel('Your TV link', true)->inputValue();
        $newPath = (string) parse_url($newUrl, PHP_URL_PATH);
        expect($newPath)->not->toBe($linkPath);

        return $newUrl;
    }, $page);

    $newPath = (string) parse_url($newLinkUrl, PHP_URL_PATH);
    $newPublicUrl = $origin.$newPath;

    GoldenPathStep::run('375: the active sheet fits the phone', function () use ($page, $browser, $dialog, $trigger) {
        $dialog->getByRole('button', ['name' => 'Close', 'exact' => true])->first()->click();
        $page->resize(375, 812);
        $page->assertScript(tvLinkPhoneTrigger(), 'ok');

        $browser->getByRole('button', ['name' => $trigger, 'exact' => true])->click();
        $page->assertSee('Your TV link');
        $page->assertScript(tvLinkPhoneDialog(), 'ok');
        $page->assertNoJavaScriptErrors();
    }, $page);

    // Forget the signed-in guard before the public acceptance: the test HTTP server shares one Laravel app, so a
    // clean context alone would still see the cached member. Logout clears that guard and the session for good.
    GoldenPathStep::run('sign out: clear the signed-in session', function () use ($page) {
        $page->assertScript(<<<'JS'
        (async () => {
            const token = document.cookie.split('; ').find((cookie) => cookie.startsWith('XSRF-TOKEN='))?.split('=')[1] ?? '';
            const response = await fetch('/logout', {
                method: 'POST',
                credentials: 'same-origin',
                headers: {
                    'X-XSRF-TOKEN': decodeURIComponent(token),
                    'Accept': 'text/html',
                },
            });

            return response.ok || response.redirected ? 'ok' : response.status + ' ' + response.url;
        })()
        JS, 'ok');
    }, $page);

    // A clean context of the same browser: empty storage state, cleared cookies and cleared local/session storage
    // before every public document. Logging out means no session is left to inherit.
    $cleanContext = null;
    $clean = GoldenPathStep::run('public: a clean context shows the active new shell', function () use ($page, $newPublicUrl, $newPath, $publicUrl, &$cleanContext) {
        [$clean, $cleanContext] = tvLinkCleanContext($page->page()->context()->browser(), $newPublicUrl);

        $clean->assertPathIs($newPath);
        $clean->assertSee('Live production');
        $clean->assertScript(tvLinkShell('Live production'), 'ok');
        $clean->assertScript(tvLinkHeaders(), 'ok');

        app('auth')->forgetGuards();
        $clean->navigate('/progress');
        $clean->assertPathIs('/login');
        $clean->navigate($newPublicUrl);
        $clean->assertPathIs($newPath);
        $clean->assertScript(tvLinkShell('Live production'), 'ok');
        $clean->assertScript(tvLinkHeaders(), 'ok');

        // The pre-rotation address is now unknown: the dead notice, Follow look, no data.
        $clean->navigate($publicUrl);
        $clean->assertSee('This TV link was switched off.');
        $clean->assertSee('Ask the owner for a new one.');
        $clean->assertScript(tvLinkShell('This TV link was switched off. Ask the owner for a new one.', 'follow'), 'ok');
        $clean->assertScript(tvLinkHeaders(), 'ok');

        $clean->navigate($newPublicUrl);
        $clean->assertPathIs($newPath);
        $clean->assertScript(tvLinkShell('Live production'), 'ok');
        $clean->assertScript(tvLinkHeaders(), 'ok');

        $clean->resize(375, 812);
        $clean->assertScript(tvLinkShell('Live production'), 'ok');
        $clean->assertScript(tvLinkNoSideways(), 'ok');
        $clean->assertNoJavaScriptErrors();

        return $clean;
    }, $page);

    $cleanContext?->close();

    expect($newLinkUrl)->not->toBe($linkUrl);
});
