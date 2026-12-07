<?php

use App\Actions\TvLinks\ManageTvLink;
use App\Enums\TvLook;
use App\Models\Client;
use App\Models\Order;
use App\Models\TvLink;
use App\Models\User;
use App\Models\Workshop;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Route;

use function Pest\Laravel\actingAs;

/*
|--------------------------------------------------------------------------
| The TV link endpoints (INV-27-c: AC-1, AC-7, AC-8)
|--------------------------------------------------------------------------
|
| Four authenticated JSON endpoints on Progress manage the workshop's one link: show it or null, create/rotate, save the look and
| switch it off. Success is 200 everywhere; the lifecycle conflicts are the Action's 409s, malformed input is a 422, and another
| workshop's link is simply not there. The token appears only inside the authenticated active URL.
*/

/** The current workshop's link, made through the real Action (INV-27-a). */
function makeTvLink(User $actor, TvLook $look = TvLook::Dark): TvLink
{
    return app(ManageTvLink::class)->create($actor, $look);
}

/** Row counts of every table the TV link endpoints must not touch (INV-27-e). */
function tvLinkWriteCounts(): array
{
    return collect([
        'products', 'materials', 'orders', 'order_lines', 'production_batches',
        'product_size_stocks', 'stock_movements', 'sales', 'product_restocks', 'clients',
    ])->mapWithKeys(fn (string $table): array => [$table => DB::table($table)->count()])->all();
}

beforeEach(function () {
    $this->travelTo('2026-12-04 10:00:00');
});

it('shows null for a workshop that has no link (AC-1)', function () {
    actingAs(User::factory()->create())->getJson(route('progress.tv-link.show'))
        ->assertOk()
        ->assertExactJson(['link' => null]);
});

it('shows the current link with its exact metadata and full URL (AC-1, AC-7)', function () {
    $user = User::factory()->create();
    $link = makeTvLink($user, TvLook::Dark);

    $response = actingAs($user)->getJson(route('progress.tv-link.show'))->assertOk();

    $response->assertExactJson(['link' => [
        'active' => true,
        'url' => route('tv.show', ['token' => $link->token]),
        'look' => 'dark',
        'issued_at' => $link->issued_at->toIso8601String(),
        'created_by' => $user->name,
        'revoked_at' => null,
        'revoked_by' => null,
        'version' => 1,
    ]]);

    expect($response->json('link'))->not->toHaveKeys(['id', 'token', 'token_hash', 'workshop_id']);
});

it('creates the first link and answers 200 with its metadata (AC-1)', function () {
    $user = User::factory()->create();

    $response = actingAs($user)->postJson(route('progress.tv-link.store'), ['look' => 'dark'])->assertOk();
    $link = TvLink::query()->sole();

    $response->assertExactJson(['link' => [
        'active' => true,
        'url' => route('tv.show', ['token' => $link->token]),
        'look' => 'dark',
        'issued_at' => now()->toIso8601String(),
        'created_by' => $user->name,
        'revoked_at' => null,
        'revoked_by' => null,
        'version' => 1,
    ]]);

    expect(TvLink::query()->count())->toBe(1)
        ->and($link->isActive())->toBeTrue()
        ->and($link->created_by)->toBe($user->id);
});

it('refuses a second link while one is active, with or without the version (AC-1, AC-8)', function (?int $version) {
    $user = User::factory()->create();
    $link = makeTvLink($user);
    $token = $link->token;
    $body = ['look' => 'light'];

    if ($version !== null) {
        $body['version'] = $version;
    }

    actingAs($user)->postJson(route('progress.tv-link.store'), $body)
        ->assertStatus(409)
        ->assertJson(['message' => 'This workshop already has an active TV link.']);

    expect($link->fresh()->token)->toBe($token)
        ->and($link->fresh()->version)->toBe(1);
})->with([
    'missing version' => [null],
    'current version' => [1],
]);

it('switches the link off with who and when, and no URL (AC-8)', function () {
    $user = User::factory()->create();
    $link = makeTvLink($user);

    $this->travelTo('2026-12-04 11:00:00');

    actingAs($user)->deleteJson(route('progress.tv-link.destroy'), ['version' => 1])
        ->assertOk()
        ->assertExactJson(['link' => [
            'active' => false,
            'url' => null,
            'look' => 'dark',
            'issued_at' => $link->issued_at->toIso8601String(),
            'created_by' => $user->name,
            'revoked_at' => now()->toIso8601String(),
            'revoked_by' => $user->name,
            'version' => 2,
        ]]);

    expect(TvLink::query()->count())->toBe(1)
        ->and($link->fresh()->isActive())->toBeFalse();
});

it('rotates a switched-off link into a new one in the same row (AC-1, AC-8)', function () {
    $user = User::factory()->create();
    $link = makeTvLink($user, TvLook::Light);
    $oldToken = $link->token;
    $id = $link->id;
    $oldIssuedAt = $link->issued_at;

    actingAs($user)->deleteJson(route('progress.tv-link.destroy'), ['version' => 1])->assertOk();

    $this->travelTo('2026-12-04 12:00:00');

    $response = actingAs($user)->postJson(route('progress.tv-link.store'), ['look' => 'dark', 'version' => 2])->assertOk();
    $rotated = TvLink::query()->sole();

    expect($rotated->id)->toBe($id)
        ->and($rotated->token)->not->toBe($oldToken)
        ->and($rotated->isActive())->toBeTrue()
        ->and($rotated->revoked_at)->toBeNull()
        ->and($rotated->revoked_by)->toBeNull()
        ->and($rotated->issued_at?->equalTo(now()))->toBeTrue()
        ->and($rotated->issued_at?->equalTo($oldIssuedAt))->toBeFalse()
        ->and($rotated->created_by)->toBe($user->id)
        ->and($rotated->look)->toBe(TvLook::Dark)
        ->and($rotated->version)->toBe(3)
        ->and(TvLink::findByToken($oldToken))->toBeNull();

    $response->assertJsonPath('link.url', route('tv.show', ['token' => $rotated->token]))
        ->assertJsonPath('link.version', 3);
});

it('refuses to rotate a dead row without the current version (AC-8)', function (?int $version) {
    $user = User::factory()->create();
    $link = makeTvLink($user);

    actingAs($user)->deleteJson(route('progress.tv-link.destroy'), ['version' => 1])->assertOk();
    $before = TvLink::query()->sole();

    $body = ['look' => 'light'];

    if ($version !== null) {
        $body['version'] = $version;
    }

    actingAs($user)->postJson(route('progress.tv-link.store'), $body)
        ->assertStatus(409)
        ->assertJson(['message' => 'The TV link changed since you opened this window.']);

    $after = TvLink::query()->sole();

    expect($after->version)->toBe($before->version)
        ->and($after->token)->toBe($before->token)
        ->and($after->isActive())->toBeFalse();
})->with([
    'missing version' => [null],
    'stale version' => [1],
]);

it('refuses a look change without the current version on an active or a dead row (AC-7, AC-8)', function (bool $dead, ?int $version) {
    $user = User::factory()->create();
    $link = makeTvLink($user, TvLook::Dark);

    if ($dead) {
        actingAs($user)->deleteJson(route('progress.tv-link.destroy'), ['version' => 1])->assertOk();
        $link = $link->fresh() ?? $link;
    }

    $body = ['look' => 'light'];

    if ($version !== null) {
        $body['version'] = $version;
    }

    actingAs($user)->patchJson(route('progress.tv-link.look'), $body)
        ->assertStatus(409)
        ->assertJson(['message' => 'The TV link changed since you opened this window.']);

    $saved = TvLink::query()->sole();

    expect($saved->look)->toBe(TvLook::Dark)
        ->and($saved->version)->toBe($dead ? 2 : 1)
        ->and($saved->isActive())->toBe(! $dead);
})->with([
    'active, missing version' => [false, null],
    'active, stale version' => [false, 2],
    'dead, missing version' => [true, null],
    'dead, stale version' => [true, 1],
]);

it('refuses to switch off without the current version (AC-8)', function (?int $version) {
    $user = User::factory()->create();
    $link = makeTvLink($user);
    $body = $version === null ? [] : ['version' => $version];

    actingAs($user)->deleteJson(route('progress.tv-link.destroy'), $body)
        ->assertStatus(409)
        ->assertJson(['message' => 'The TV link changed since you opened this window.']);

    expect($link->fresh()->isActive())->toBeTrue()
        ->and($link->fresh()->version)->toBe(1);
})->with([
    'missing version' => [null],
    'stale version' => [2],
]);

it('saves the look on an active link, bumping the version only (AC-7)', function () {
    $user = User::factory()->create();
    $link = makeTvLink($user, TvLook::Light);
    $token = $link->token;
    $issuedAt = $link->issued_at;

    actingAs($user)->patchJson(route('progress.tv-link.look'), ['look' => 'follow', 'version' => 1])
        ->assertOk()
        ->assertJsonPath('link.look', 'follow')
        ->assertJsonPath('link.version', 2)
        ->assertJsonPath('link.active', true)
        ->assertJsonPath('link.url', route('tv.show', ['token' => $token]));

    $saved = TvLink::query()->sole();

    expect($saved->token)->toBe($token)
        ->and($saved->issued_at?->equalTo($issuedAt))->toBeTrue()
        ->and($saved->created_by)->toBe($user->id)
        ->and($saved->isActive())->toBeTrue();
});

it('saves the look on a switched-off link without reviving it (AC-7, AC-8)', function () {
    $user = User::factory()->create();
    $link = makeTvLink($user, TvLook::Light);

    actingAs($user)->deleteJson(route('progress.tv-link.destroy'), ['version' => 1])->assertOk();
    $revoked = TvLink::query()->sole();

    actingAs($user)->patchJson(route('progress.tv-link.look'), ['look' => 'dark', 'version' => 2])
        ->assertOk()
        ->assertJsonPath('link.look', 'dark')
        ->assertJsonPath('link.active', false)
        ->assertJsonPath('link.url', null)
        ->assertJsonPath('link.version', 3)
        ->assertJsonPath('link.revoked_by', $user->name);

    $saved = TvLink::query()->sole();

    expect($saved->isActive())->toBeFalse()
        ->and($saved->revoked_at?->equalTo($revoked->revoked_at))->toBeTrue()
        ->and($saved->token)->toBe($revoked->token);
});

it('refuses a second switch-off and 404s look/switch-off when there is no link (AC-8)', function () {
    $user = User::factory()->create();

    makeTvLink($user);

    actingAs($user)->deleteJson(route('progress.tv-link.destroy'), ['version' => 1])->assertOk();
    actingAs($user)->deleteJson(route('progress.tv-link.destroy'), ['version' => 2])
        ->assertStatus(409)
        ->assertJson(['message' => 'The TV link changed since you opened this window.']);

    expect(TvLink::query()->sole()->version)->toBe(2);

    $other = User::factory()->create(['workshop_id' => Workshop::factory()->create()->id]);

    actingAs($other)->patchJson(route('progress.tv-link.look'), ['look' => 'light', 'version' => 1])->assertNotFound();
    actingAs($other)->deleteJson(route('progress.tv-link.destroy'), ['version' => 1])->assertNotFound();
});

it('refuses a malformed look or version with a 422 (AC-7, AC-8)', function (string $method, string $route, array $body, string $field) {
    actingAs(User::factory()->create())->{$method}(route($route), $body)
        ->assertStatus(422)
        ->assertJsonValidationErrors([$field]);
})->with([
    'store, unknown look' => ['postJson', 'progress.tv-link.store', ['look' => 'neon'], 'look'],
    'store, version 0' => ['postJson', 'progress.tv-link.store', ['look' => 'light', 'version' => 0], 'version'],
    'store, negative version' => ['postJson', 'progress.tv-link.store', ['look' => 'light', 'version' => -1], 'version'],
    'store, version text' => ['postJson', 'progress.tv-link.store', ['look' => 'light', 'version' => 'abc'], 'version'],
    'look, unknown look' => ['patchJson', 'progress.tv-link.look', ['look' => 'neon', 'version' => 1], 'look'],
    'look, version 0' => ['patchJson', 'progress.tv-link.look', ['look' => 'light', 'version' => 0], 'version'],
    'destroy, version 0' => ['deleteJson', 'progress.tv-link.destroy', ['version' => 0], 'version'],
    'destroy, version text' => ['deleteJson', 'progress.tv-link.destroy', ['version' => 'abc'], 'version'],
]);

it('answers an active link with no URL when the encrypted token cannot be decrypted (AC-1)', function () {
    $user = User::factory()->create();
    $link = makeTvLink($user);

    // APP_KEY rotation: the hash still finds the row, but reading the encrypted token throws.
    DB::table('tv_links')->where('id', $link->id)->update(['token' => 'not-a-valid-ciphertext']);

    $show = actingAs($user)->getJson(route('progress.tv-link.show'))->assertOk();

    expect($show->json('link.active'))->toBeTrue()
        ->and($show->json('link.url'))->toBeNull()
        ->and($show->json('link'))->not->toHaveKeys(['token', 'token_hash']);

    $look = actingAs($user)->patchJson(route('progress.tv-link.look'), ['look' => 'light', 'version' => 1])->assertOk();

    expect($look->json('link.active'))->toBeTrue()
        ->and($look->json('link.url'))->toBeNull()
        ->and($look->json('link.look'))->toBe('light');
});

it('keeps another workshop\'s link invisible and unchangeable (ADR-0013)', function () {
    $owner = User::factory()->create();
    $link = makeTvLink($owner);

    $stranger = User::factory()->create(['workshop_id' => Workshop::factory()->create()->id]);

    actingAs($stranger)->getJson(route('progress.tv-link.show'))->assertOk()->assertExactJson(['link' => null]);
    actingAs($stranger)->patchJson(route('progress.tv-link.look'), ['look' => 'light', 'version' => 1])->assertNotFound();
    actingAs($stranger)->deleteJson(route('progress.tv-link.destroy'), ['version' => 1])->assertNotFound();

    expect($link->fresh()->version)->toBe(1)
        ->and($link->fresh()->isActive())->toBeTrue()
        ->and(Gate::forUser($stranger)->inspect('update', $link)->status())->toBe(404)
        ->and(Gate::forUser($stranger)->inspect('delete', $link)->status())->toBe(404);

    // The stranger's own link is the only one they see.
    $own = makeTvLink($stranger, TvLook::Light);

    actingAs($stranger)->getJson(route('progress.tv-link.show'))
        ->assertOk()
        ->assertJsonPath('link.look', 'light')
        ->assertJsonPath('link.url', route('tv.show', ['token' => $own->token]));
});

it('keeps the endpoints behind auth and verified (AC-1, AC-8)', function () {
    $routes = [
        ['get', 'progress.tv-link.show'],
        ['post', 'progress.tv-link.store'],
        ['patch', 'progress.tv-link.look'],
        ['delete', 'progress.tv-link.destroy'],
    ];

    foreach ($routes as [$method, $name]) {
        $route = Route::getRoutes()->getByName($name);

        expect($route)->not->toBeNull()
            ->and($route->gatherMiddleware())->toContain('auth', 'verified');

        $this->{$method}(route($name))->assertRedirect(route('login'));
        $this->{$method.'Json'}(route($name))->assertUnauthorized();
    }

    $unverified = User::factory()->unverified()->create();

    foreach ($routes as [$method, $name]) {
        actingAs($unverified)->{$method}(route($name))->assertRedirect(route('verification.notice'));
        actingAs($unverified)->{$method.'Json'}(route($name))->assertForbidden();
    }

    // b's public page is still the only public route of the feature.
    expect(Route::getRoutes()->getByName('tv.show')->gatherMiddleware())->not->toContain('auth');
});

it('sends only the link metadata, with no board data or client details (AC-1)', function () {
    $user = User::factory()->create();
    makeTvLink($user);

    $client = Client::factory()->create(['name' => 'Zed Secret Client', 'phone' => '20 000 999']);
    Order::factory()->create(['client_id' => $client->id, 'client' => $client->name, 'note' => 'Zed secret note']);

    $response = actingAs($user)->getJson(route('progress.tv-link.show'))->assertOk();
    $json = $response->getContent();

    expect(array_keys($response->json('link')))->toBe(['active', 'url', 'look', 'issued_at', 'created_by', 'revoked_at', 'revoked_by', 'version'])
        ->and($json)->not->toContain('Zed Secret Client')
        ->and($json)->not->toContain($client->phone)
        ->and($json)->not->toContain('Zed secret note')
        ->and($response->json('link'))->not->toHaveKeys(['token', 'token_hash', 'workshop_id', 'batches', 'orders', 'clients', 'counts']);
});

it('writes only tv_links through the authenticated lifecycle (AC-1, AC-7, AC-8)', function () {
    $user = User::factory()->create();
    $before = tvLinkWriteCounts();

    actingAs($user)->postJson(route('progress.tv-link.store'), ['look' => 'dark'])->assertOk();
    actingAs($user)->patchJson(route('progress.tv-link.look'), ['look' => 'light', 'version' => 1])->assertOk();
    actingAs($user)->deleteJson(route('progress.tv-link.destroy'), ['version' => 2])->assertOk();

    expect(tvLinkWriteCounts())->toBe($before)
        ->and(TvLink::query()->count())->toBe(1)
        ->and(TvLink::query()->sole()->version)->toBe(3);
});

it('carries no token, hash or workshop in its error bodies (AC-1, AC-8)', function () {
    $user = User::factory()->create();
    $link = makeTvLink($user);
    $token = $link->token;
    $hash = $link->token_hash;

    $conflict = actingAs($user)->postJson(route('progress.tv-link.store'), ['look' => 'light'])->assertStatus(409);
    $stale = actingAs($user)->patchJson(route('progress.tv-link.look'), ['look' => 'light', 'version' => 99])->assertStatus(409);
    $invalid = actingAs($user)->patchJson(route('progress.tv-link.look'), ['look' => 'neon', 'version' => 1])->assertStatus(422);

    $stranger = User::factory()->create(['workshop_id' => Workshop::factory()->create()->id]);
    $notFound = actingAs($stranger)->patchJson(route('progress.tv-link.look'), ['look' => 'light', 'version' => 1])->assertNotFound();

    foreach ([$conflict, $stale, $invalid, $notFound] as $response) {
        $body = $response->json();

        expect(array_diff(array_keys($body), ['message', 'errors', 'exception', 'file', 'line', 'trace']))->toBe([])
            ->and($body)->not->toHaveKeys(['token', 'token_hash', 'workshop_id', 'link', 'batches', 'orders', 'clients', 'counts'])
            ->and($response->getContent())->not->toContain($token)
            ->and($response->getContent())->not->toContain($hash)
            ->and($response->getContent())->not->toContain('token_hash');
    }
});

it('reads a deleted author and revoker as a former member (AC-1, AC-8)', function () {
    $author = User::factory()->create();
    $admin = User::factory()->create(['workshop_id' => $author->workshop_id]);

    $link = makeTvLink($author, TvLook::Dark);
    actingAs($author)->deleteJson(route('progress.tv-link.destroy'), ['version' => 1])->assertOk();

    // A hard delete: both FKs are nullOnDelete, so the link keeps no user and the resource falls back to the approved copy.
    $author->delete();
    $link->refresh();

    $response = actingAs($admin)->getJson(route('progress.tv-link.show'))->assertOk();

    $response->assertExactJson(['link' => [
        'active' => false,
        'url' => null,
        'look' => 'dark',
        'issued_at' => $link->issued_at->toIso8601String(),
        'created_by' => 'a former member',
        'revoked_at' => $link->revoked_at->toIso8601String(),
        'revoked_by' => 'a former member',
        'version' => 2,
    ]]);

    expect($response->json('link'))->not->toHaveKeys(['id', 'token', 'token_hash', 'workshop_id', 'batches', 'orders', 'clients'])
        ->and($response->getContent())->not->toContain($link->token)
        ->and($response->getContent())->not->toContain($link->token_hash);
});
