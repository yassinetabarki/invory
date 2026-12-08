<?php

use App\Actions\TvLinks\ManageTvLink;
use App\Enums\TvLook;
use App\Models\Client;
use App\Models\Order;
use App\Models\TvLink;
use App\Models\User;
use App\Models\Workshop;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Route;
use Inertia\Testing\AssertableInertia as Assert;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\get;

/*
|--------------------------------------------------------------------------
| The public TV surface (INV-27-e: AC-1, AC-8, AC-9)
|--------------------------------------------------------------------------
|
| tv/{token} is the only public application route. It resolves the link by its SHA-256, serves the bare shell or the same dead notice
| for every dead token, exposes no board/client data, accepts no write, is uncacheable and unthrottled beyond 60 requests a minute.
| The four authenticated endpoints stay behind auth/verified; another workshop gets nothing.
*/

/** The workshop's link, made through the real Action (INV-27-a). */
function makeTvLinkForSecurity(User $actor, TvLook $look = TvLook::Dark): TvLink
{
    return app(ManageTvLink::class)->create($actor, $look);
}

beforeEach(function () {
    $this->travelTo('2026-12-04 10:00:00');
    Cache::flush();
});

it('keeps every application route behind auth, except the public TV page, and guards the link endpoints (AC-1, AC-8)', function () {
    $unprotected = [];

    // The same invariant as WorkshopLeakScanTest: an App controller route without `auth` is a leak, except the TV page itself.
    foreach (Route::getRoutes()->getRoutes() as $route) {
        $action = $route->getActionName();
        $isApplicationRoute = str_starts_with($action, 'App\\Http\\Controllers\\') || ($action === 'Inertia\Controller' && $route->getName() !== 'home');
        $behindAuth = array_filter($route->gatherMiddleware(), static fn (mixed $middleware): bool => is_string($middleware) && preg_match('/^auth(:|$)/', $middleware) === 1);

        if ($isApplicationRoute && $behindAuth === [] && ! in_array($route->getName(), ['tv.show', 'tv.data'], true)) {
            $unprotected[] = implode('|', $route->methods()).' /'.$route->uri();
        }
    }

    expect($unprotected)->toBe([]);

    foreach (['progress.tv-link.show', 'progress.tv-link.store', 'progress.tv-link.look', 'progress.tv-link.destroy'] as $name) {
        $route = Route::getRoutes()->getByName($name);

        expect($route)->not->toBeNull()
            ->and($route->gatherMiddleware())->toContain('auth', 'verified');
    }

    $public = Route::getRoutes()->getByName('tv.show');

    expect($public)->not->toBeNull()
        ->and($public->gatherMiddleware())->not->toContain('auth')
        ->and($public->methods())->toBe(['GET', 'HEAD']);

    $data = Route::getRoutes()->getByName('tv.data');

    expect($data)->not->toBeNull()
        ->and($data->gatherMiddleware())->not->toContain('auth')
        ->and($data->methods())->toBe(['GET', 'HEAD']);
});

it('refuses guests and unverified members on the link endpoints (AC-1, AC-8)', function () {
    $routes = [
        ['get', 'progress.tv-link.show'],
        ['post', 'progress.tv-link.store'],
        ['patch', 'progress.tv-link.look'],
        ['delete', 'progress.tv-link.destroy'],
    ];

    foreach ($routes as [$method, $name]) {
        $this->{$method}(route($name))->assertRedirect(route('login'));
        $this->{$method.'Json'}(route($name))->assertUnauthorized();
    }

    $unverified = User::factory()->unverified()->create();

    foreach ($routes as [$method, $name]) {
        actingAs($unverified)->{$method}(route($name))->assertRedirect(route('verification.notice'));
        actingAs($unverified)->{$method.'Json'}(route($name))->assertForbidden();
    }
});

it('accepts no public write on either TV route (AC-1, AC-8)', function () {
    $link = makeTvLinkForSecurity(User::factory()->create());

    foreach (['tv.show', 'tv.data'] as $name) {
        foreach (['post', 'put', 'patch', 'delete'] as $method) {
            $this->{$method}(route($name, $link->token))->assertStatus(405);
        }
    }

    get(route('tv.data', $link->token))->assertOk();
});

it('serves the same dead page for unknown, revoked, rotated and changed tokens (AC-1, AC-8)', function () {
    $owner = User::factory()->create();
    $link = makeTvLinkForSecurity($owner, TvLook::Dark);
    $rotatedFrom = $link->token;

    app(ManageTvLink::class)->revoke($owner, $link, 1);
    app(ManageTvLink::class)->create($owner, TvLook::Dark, 2);

    $active = TvLink::query()->where('workshop_id', $owner->workshop_id)->sole();
    $changed = ($active->token[0] === 'A' ? 'B' : 'A').substr($active->token, 1);

    $revokedOwner = User::factory()->create(['workshop_id' => Workshop::factory()->create()->id]);
    $revoked = makeTvLinkForSecurity($revokedOwner, TvLook::Light);
    app(ManageTvLink::class)->revoke($revokedOwner, $revoked, 1);

    foreach ([str_repeat('a', 64), $changed, $revoked->token, $rotatedFrom] as $token) {
        get(route('tv.show', $token))->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('tv/board')
            ->where('state', 'dead')
            ->where('token', null)
            ->missing('batches')
            ->missing('orders')
            ->missing('clients')
            ->missing('counts')
            ->missing('units'));
    }
});

it('serves the dead page for a link whose workshop was deleted (SQLite only, AC-8)', function () {
    if (DB::getDriverName() === 'pgsql') {
        $this->markTestSkipped('The tv_links workshop FK makes an orphaned link impossible on PostgreSQL; this guard is defensive.');
    }

    $owner = User::factory()->create();
    $link = makeTvLinkForSecurity($owner);
    $token = $link->token;

    DB::statement('PRAGMA defer_foreign_keys = ON');
    DB::table('workshops')->where('id', $owner->workshop_id)->delete();

    expect(TvLink::query()->findOrFail($link->id)->workshop)->toBeNull();

    get(route('tv.show', $token))->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('tv/board')
        ->where('state', 'dead')
        ->where('token', null)
        ->missing('batches')
        ->missing('orders'));
});

it('shows the dead page to another workshop, and its policy is a 404 (ADR-0013)', function () {
    $owner = User::factory()->create();
    $link = makeTvLinkForSecurity($owner, TvLook::Dark);
    $stranger = User::factory()->create(['workshop_id' => Workshop::factory()->create()->id]);

    actingAs($stranger)->get(route('tv.show', $link->token))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('tv/board')
            ->where('state', 'dead')
            ->where('token', null)
            ->missing('batches')
            ->missing('orders'));

    expect(Gate::forUser($stranger)->inspect('update', $link)->status())->toBe(404)
        ->and(Gate::forUser($stranger)->inspect('delete', $link)->status())->toBe(404);
});

it('marks the public page and its data no-store and no-referrer in both states (AC-1, AC-8)', function () {
    $link = makeTvLinkForSecurity(User::factory()->create());

    $active = get(route('tv.show', $link->token))->assertOk()->assertHeader('Referrer-Policy', 'no-referrer');
    $dead = get(route('tv.show', 'not-a-token'))->assertOk()->assertHeader('Referrer-Policy', 'no-referrer');
    $data = get(route('tv.data', $link->token))->assertOk()->assertHeader('Referrer-Policy', 'no-referrer');
    $noData = get(route('tv.data', 'not-a-token'))->assertNotFound()->assertHeader('Referrer-Policy', 'no-referrer');

    // Symfony's response header bag appends `private` to a no-store response (its conservative default): both still mean no store.
    expect($active->headers->get('Cache-Control'))->toContain('no-store')->not->toContain('public')
        ->and($dead->headers->get('Cache-Control'))->toContain('no-store')->not->toContain('public')
        ->and($data->headers->get('Cache-Control'))->toContain('no-store')->not->toContain('public')
        ->and($noData->headers->get('Cache-Control'))->toContain('no-store')->not->toContain('public');
});

it('allows 60 requests a minute and refuses the 61st with no data (AC-8)', function () {
    $link = makeTvLinkForSecurity(User::factory()->create());

    for ($request = 1; $request <= 60; $request++) {
        get(route('tv.show', $link->token))->assertOk();
    }

    $refused = get(route('tv.show', $link->token));

    $refused->assertStatus(429);
    expect($refused->getContent())->not->toContain('Live production');
});

it('never writes the link on a public visit (AC-1)', function () {
    $link = makeTvLinkForSecurity(User::factory()->create());
    $token = $link->token;
    $version = $link->version;

    get(route('tv.show', $token))->assertOk();
    get(route('tv.show', $token))->assertOk();
    get(route('tv.show', 'not-a-token'))->assertOk();

    expect($link->fresh()->token)->toBe($token)
        ->and($link->fresh()->version)->toBe($version)
        ->and($link->fresh()->isActive())->toBeTrue();
});

it('exposes no board data or client details on the public page (AC-1, AC-9)', function () {
    $user = User::factory()->create();
    $link = makeTvLinkForSecurity($user);

    $client = Client::factory()->create(['name' => 'Zed Secret Client', 'phone' => '20 000 999']);
    Order::factory()->create(['client_id' => $client->id, 'client' => $client->name, 'note' => 'Zed secret note']);

    $response = get(route('tv.show', $link->token))->assertOk();
    $props = $response->inertiaProps();
    $keys = array_keys($props);
    sort($keys);

    expect($keys)->toBe(['app', 'auth', 'data_url', 'errors', 'look', 'name', 'sidebarOpen', 'state', 'token'])
        ->and($props['state'])->toBe('active')
        ->and($props['token'])->toBe($link->token)
        ->and($props['look'])->toBe('dark')
        ->and($props['data_url'])->toBe('/tv/'.$link->token.'/data')
        ->and(json_encode($props))->not->toContain('Zed Secret Client')
        ->and(json_encode($props))->not->toContain('Zed secret note')
        ->and(json_encode($props))->not->toContain($client->phone)
        ->and($response->getContent())->not->toContain('Zed Secret Client')
        ->and($response->getContent())->not->toContain('Zed secret note')
        ->and($props)->not->toHaveKeys(['token_hash', 'workshop_id', 'batches', 'orders', 'clients', 'counts', 'prices']);
});
