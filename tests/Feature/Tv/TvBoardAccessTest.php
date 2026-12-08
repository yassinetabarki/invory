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
use Inertia\Testing\AssertableInertia as Assert;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\get;
use function Pest\Laravel\post;

/*
|--------------------------------------------------------------------------
| The public TV page (INV-27-b: AC-1, AC-8)
|--------------------------------------------------------------------------
|
| A guest opens tv/{token}: an active link serves the bare shell, and an unknown, malformed, revoked, rotated or deleted-workshop
| token serves the same dead notice with a 200 and no data. The page resolves the SHA-256 only; it never reads the encrypted token,
| never needs a signed-in user and never queries board data or client details.
*/

/** The workshop's link, created through the real Action (INV-27-a). */
function createTvLinkFor(User $actor, TvLook $look = TvLook::Dark): TvLink
{
    return app(ManageTvLink::class)->create($actor, $look);
}

beforeEach(function () {
    // The 60 rpm limiter must start empty in every test, whatever the previous one did.
    Cache::flush();
});

it('serves the bare active shell with the link look, overriding the appearance cookie (AC-1, AC-2, AC-7)', function () {
    $actor = User::factory()->create();
    $link = createTvLinkFor($actor, TvLook::Dark);
    $client = Client::factory()->create(['name' => 'Zed Secret Client', 'phone' => '20 000 999']);

    $response = $this->withUnencryptedCookie('appearance', 'light')->get(route('tv.show', $link->token));

    $response->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('tv/board')
        ->where('state', 'active')
        ->where('token', $link->token)
        ->where('look', 'dark')
        ->where('data_url', '/tv/'.$link->token.'/data')
        ->missing('batches')
        ->missing('orders')
        ->missing('clients')
        ->missing('counts')
        ->missing('units')
        ->missing('put_in_stock_today'));

    // The link's look wins over the owner's appearance cookie; the client stays off the public page.
    expect($response->getContent())->toMatch('/<html[^>]*class="dark"/')
        ->and($response->getContent())->not->toContain($client->name)
        ->and($response->getContent())->not->toContain($client->phone);
});

it('serves the dead page with a 200 for an unknown, malformed, revoked or rotated token (AC-1, AC-8)', function () {
    $owner = User::factory()->create();
    $link = createTvLinkFor($owner, TvLook::Dark);
    $rotatedFrom = $link->token;

    app(ManageTvLink::class)->revoke($owner, $link, 1);
    app(ManageTvLink::class)->create($owner, TvLook::Dark, 2);

    $revokedOwner = User::factory()->create(['workshop_id' => Workshop::factory()->create()->id]);
    $revoked = createTvLinkFor($revokedOwner, TvLook::Light);
    app(ManageTvLink::class)->revoke($revokedOwner, $revoked, 1);

    foreach ([str_repeat('a', 64), 'not-a-token', $revoked->token, $rotatedFrom] as $token) {
        get(route('tv.show', $token))->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('tv/board')
            ->where('state', 'dead')
            ->where('token', null)
            ->where('data_url', null)
            ->missing('batches')
            ->missing('orders')
            ->missing('clients')
            ->missing('counts'));
    }
});

it('serves the dead page for a link whose workshop was deleted (SQLite only, AC-8)', function () {
    if (DB::getDriverName() === 'pgsql') {
        $this->markTestSkipped('The tv_links workshop FK makes an orphaned link impossible on PostgreSQL; this guard is defensive.');
    }

    $actor = User::factory()->create();
    $link = createTvLinkFor($actor);
    $token = $link->token;
    $workshopId = $actor->workshop_id;

    // Deferred FKs, inside RefreshDatabase's transaction: the workshop goes while its link stays, so the controller must cope.
    DB::statement('PRAGMA defer_foreign_keys = ON');
    DB::table('workshops')->where('id', $workshopId)->delete();

    expect(DB::table('workshops')->where('id', $workshopId)->exists())->toBeFalse()
        ->and(DB::table('tv_links')->where('id', $link->id)->exists())->toBeTrue()
        ->and(TvLink::query()->findOrFail($link->id)->workshop)->toBeNull();

    get(route('tv.show', $token))->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('tv/board')
        ->where('state', 'dead')
        ->where('token', null)
        ->where('data_url', null)
        ->missing('batches')
        ->missing('orders'));
});

it('marks the active and dead pages no-store and no-referrer (AC-1, AC-8)', function () {
    $link = createTvLinkFor(User::factory()->create());

    $active = get(route('tv.show', $link->token))->assertOk()->assertHeader('Referrer-Policy', 'no-referrer');
    $dead = get(route('tv.show', 'not-a-token'))->assertOk()->assertHeader('Referrer-Policy', 'no-referrer');

    // Symfony's response header bag appends `private` to a no-store response (its conservative default): both still mean no store.
    expect($active->headers->get('Cache-Control'))->toContain('no-store')->not->toContain('public')
        ->and($dead->headers->get('Cache-Control'))->toContain('no-store')->not->toContain('public');
});

it('serves the board data for an active link and a 404 with no data for every dead token (AC-2, AC-6)', function () {
    $owner = User::factory()->create();
    $link = createTvLinkFor($owner, TvLook::Dark);
    $rotatedFrom = $link->token;

    app(ManageTvLink::class)->revoke($owner, $link, 1);
    app(ManageTvLink::class)->create($owner, TvLook::Dark, 2);
    $active = TvLink::query()->where('workshop_id', $owner->workshop_id)->sole();

    $revokedOwner = User::factory()->create(['workshop_id' => Workshop::factory()->create()->id]);
    $revoked = createTvLinkFor($revokedOwner, TvLook::Light);
    app(ManageTvLink::class)->revoke($revokedOwner, $revoked, 1);

    $response = get(route('tv.data', $active->token))->assertOk()->assertHeader('Referrer-Policy', 'no-referrer');
    expect($response->headers->get('Cache-Control'))->toContain('no-store')->not->toContain('public')
        ->and($response->json('look'))->toBe('dark');

    foreach ([str_repeat('a', 64), 'not-a-token', $revoked->token, $rotatedFrom] as $token) {
        $dead = get(route('tv.data', $token))->assertNotFound()->assertHeader('Referrer-Policy', 'no-referrer');

        expect($dead->headers->get('Cache-Control'))->toContain('no-store')->not->toContain('public')
            ->and($dead->json())->toBe([])
            ->and($dead->getContent())->not->toContain('production')
            ->and($dead->getContent())->not->toContain('steps');
    }
});

it('serves 404 for the data of a link whose workshop was deleted (SQLite only, AC-6)', function () {
    if (DB::getDriverName() === 'pgsql') {
        $this->markTestSkipped('The tv_links workshop FK makes an orphaned link impossible on PostgreSQL; this guard is defensive.');
    }

    $actor = User::factory()->create();
    $link = createTvLinkFor($actor);
    $token = $link->token;
    $workshopId = $actor->workshop_id;

    DB::statement('PRAGMA defer_foreign_keys = ON');
    DB::table('workshops')->where('id', $workshopId)->delete();

    $dead = get(route('tv.data', $token))->assertNotFound();

    expect($dead->getContent())->not->toContain('production')
        ->and($dead->getContent())->not->toContain('steps');
});

it('allows 60 requests a minute and refuses the 61st with no data (AC-8)', function () {
    $link = createTvLinkFor(User::factory()->create());

    for ($request = 1; $request <= 60; $request++) {
        get(route('tv.show', $link->token))->assertOk();
    }

    $refused = get(route('tv.show', $link->token));

    $refused->assertStatus(429);
    expect($refused->getContent())->not->toContain('Live production');
});

it('never reads the encrypted token, so unreadable ciphertext still serves the shell (AC-1)', function () {
    $actor = User::factory()->create();
    $link = createTvLinkFor($actor);
    $token = $link->token;

    // The public path must not decrypt the model attribute; the real token hash still finds the row.
    DB::table('tv_links')->where('id', $link->id)->update(['token' => 'not-a-valid-ciphertext']);

    get(route('tv.show', $token))->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('tv/board')
        ->where('state', 'active')
        ->where('token', $token));
});

it('shows the dead page to a signed-in member of another workshop (ADR-0013)', function () {
    $owner = User::factory()->create();
    $link = createTvLinkFor($owner, TvLook::Dark);
    $stranger = User::factory()->create(['workshop_id' => Workshop::factory()->create()->id]);

    actingAs($stranger)->get(route('tv.show', $link->token))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('tv/board')
            ->where('state', 'dead')
            ->where('token', null));
});

it('keeps the TV page public and the rest of the app signed in (AC-1, AC-8)', function () {
    $link = createTvLinkFor(User::factory()->create());
    $token = $link->token;

    get(route('tv.show', $token))->assertOk();
    get(route('progress.index'))->assertRedirect(route('login'));
    get(route('tv.data', $token))->assertOk();
    post(route('tv.show', $token))->assertStatus(405);
    post(route('tv.data', $token))->assertStatus(405);
});

it('serves exactly the state, token and look, with no board data or client details (AC-1, AC-9)', function () {
    $actor = User::factory()->create();
    $link = createTvLinkFor($actor);

    $client = Client::factory()->create(['name' => 'Zed Secret Client', 'phone' => '20 000 999']);
    Order::factory()->create(['client_id' => $client->id, 'client' => $client->name, 'note' => 'Zed secret note']);

    $response = get(route('tv.show', $link->token));
    $response->assertOk();

    $props = $response->inertiaProps();
    $keys = array_keys($props);
    sort($keys);

    expect($keys)->toBe(['app', 'auth', 'data_url', 'errors', 'look', 'name', 'sidebarOpen', 'state', 'token'])
        ->and(json_encode($props))->not->toContain('Zed Secret Client')
        ->and(json_encode($props))->not->toContain('Zed secret note')
        ->and(json_encode($props))->not->toContain($client->phone)
        ->and($response->getContent())->not->toContain('Zed Secret Client')
        ->and($response->getContent())->not->toContain('Zed secret note');
});
