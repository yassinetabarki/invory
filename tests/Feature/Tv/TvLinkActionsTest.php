<?php

use App\Actions\TvLinks\ManageTvLink;
use App\Enums\TvLook;
use App\Models\TvLink;
use App\Models\User;
use App\Models\Workshop;
use App\Services\Workshops\CurrentWorkshop;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;

/*
|--------------------------------------------------------------------------
| The TV link lifecycle (INV-27-a: AC-1, AC-7, AC-8)
|--------------------------------------------------------------------------
|
| One link per workshop: a 64-character secret encrypted at rest and indexed by its SHA-256; a create, a look change and a switch-off
| bump the version, so a stale caller gets a 409. The action needs no signed-in user: the workshop comes from the actor.
*/

beforeEach(function () {
    $this->travelTo('2026-12-04 10:00:00');
});

it('creates the workshop\'s link with a 64-character token, encrypted at rest and hashed for lookup (AC-1)', function () {
    $actor = User::factory()->create();

    $link = app(ManageTvLink::class)->create($actor, TvLook::Light);
    $raw = DB::table('tv_links')->where('id', $link->id)->first();

    expect($link->token)->toMatch('/^[A-Za-z0-9]{64}$/')
        ->and($raw->token)->not->toBe($link->token)
        ->and($link->fresh()->token)->toBe($link->token)
        ->and($link->token_hash)->toBe(hash('sha256', $link->token))
        ->and($raw->token_hash)->toBe(hash('sha256', $link->token))
        ->and($link->isActive())->toBeTrue()
        ->and($link->issued_at?->equalTo(now()))->toBeTrue()
        ->and($link->created_by)->toBe($actor->id)
        ->and($link->look)->toBe(TvLook::Light)
        ->and($link->version)->toBe(1)
        ->and($link->workshop_id)->toBe($actor->workshop_id)
        ->and(TvLink::query()->count())->toBe(1);
});

it('hides the token and its hash from arrays and JSON (AC-1)', function () {
    $link = app(ManageTvLink::class)->create(User::factory()->create(), TvLook::Dark);

    expect($link->toArray())->not->toHaveKeys(['token', 'token_hash'])
        ->and($link->toJson())->not->toContain($link->token)
        ->and($link->toJson())->not->toContain($link->token_hash);
});

it('refuses a second link while one is active, even with the current version (AC-1, AC-8)', function () {
    $actor = User::factory()->create();
    $link = app(ManageTvLink::class)->create($actor, TvLook::Light);

    expect(fn () => app(ManageTvLink::class)->create($actor, TvLook::Dark, $link->version))
        ->toThrow(ConflictHttpException::class, 'This workshop already has an active TV link.');

    $saved = TvLink::query()->sole();

    expect($saved->token)->toBe($link->token)
        ->and($saved->look)->toBe(TvLook::Light)
        ->and($saved->version)->toBe(1);
});

it('switches the link off with who and when, keeps the token, and refuses a second switch-off (AC-8)', function () {
    $actor = User::factory()->create();
    $link = app(ManageTvLink::class)->create($actor, TvLook::Light);
    $token = $link->token;

    $this->travelTo('2026-12-04 11:00:00');
    $revoked = app(ManageTvLink::class)->revoke($actor, $link, 1);

    expect($revoked->revoked_at?->equalTo(now()))->toBeTrue()
        ->and($revoked->revoked_by)->toBe($actor->id)
        ->and($revoked->version)->toBe(2)
        ->and($revoked->isActive())->toBeFalse()
        ->and($revoked->token)->toBe($token);

    expect(fn () => app(ManageTvLink::class)->revoke($actor, $revoked, 2))
        ->toThrow(ConflictHttpException::class, 'The TV link changed since you opened this window.');

    expect($revoked->fresh()->version)->toBe(2);
});

it('rotates the dead row in place, kills the old address and keeps one row (AC-1, AC-8)', function () {
    $actor = User::factory()->create();
    $link = app(ManageTvLink::class)->create($actor, TvLook::Light);
    $oldToken = $link->token;
    $id = $link->id;

    app(ManageTvLink::class)->revoke($actor, $link, 1);

    $this->travelTo('2026-12-04 12:00:00');
    $rotated = app(ManageTvLink::class)->create($actor, TvLook::Dark, 2);

    expect($rotated->id)->toBe($id)
        ->and($rotated->token)->not->toBe($oldToken)
        ->and($rotated->token)->toMatch('/^[A-Za-z0-9]{64}$/')
        ->and($rotated->token_hash)->toBe(hash('sha256', $rotated->token))
        ->and($rotated->revoked_at)->toBeNull()
        ->and($rotated->revoked_by)->toBeNull()
        ->and($rotated->created_by)->toBe($actor->id)
        ->and($rotated->issued_at?->equalTo(now()))->toBeTrue()
        ->and($rotated->look)->toBe(TvLook::Dark)
        ->and($rotated->version)->toBe(3)
        ->and(TvLink::findByToken($oldToken))->toBeNull()
        ->and(TvLink::findByToken($rotated->token)?->id)->toBe($id)
        ->and(TvLink::query()->count())->toBe(1);
});

it('refuses to rotate a dead row with a missing or stale version, and leaves its token alone (AC-8)', function (?int $version) {
    $actor = User::factory()->create();
    $member = User::factory()->create(['workshop_id' => $actor->workshop_id]);
    $link = app(ManageTvLink::class)->create($actor, TvLook::Light);
    $token = $link->token;

    // Another member switched it off since the owner opened the window.
    app(ManageTvLink::class)->revoke($member, $link, 1);

    expect(fn () => app(ManageTvLink::class)->create($actor, TvLook::Dark, $version))
        ->toThrow(ConflictHttpException::class, 'The TV link changed since you opened this window.');

    $saved = TvLink::query()->sole();

    expect($saved->token)->toBe($token)
        ->and($saved->version)->toBe(2)
        ->and($saved->revoked_at)->not->toBeNull()
        ->and($saved->revoked_by)->toBe($member->id);
})->with([
    'missing' => [null],
    'stale' => [1],
]);

it('saves the look and bumps the version without touching the token, its date or its author (AC-7)', function () {
    $actor = User::factory()->create();
    $link = app(ManageTvLink::class)->create($actor, TvLook::Light);
    $token = $link->token;
    $issuedAt = $link->issued_at;

    $this->travelTo('2026-12-04 13:00:00');
    $updated = app(ManageTvLink::class)->updateLook($actor, $link, TvLook::Follow, 1);

    expect($updated->look)->toBe(TvLook::Follow)
        ->and($updated->version)->toBe(2)
        ->and($updated->token)->toBe($token)
        ->and($updated->issued_at?->equalTo($issuedAt))->toBeTrue()
        ->and($updated->created_by)->toBe($actor->id)
        ->and($updated->revoked_at)->toBeNull();

    expect(fn () => app(ManageTvLink::class)->updateLook($actor, $updated, TvLook::Dark, 1))
        ->toThrow(ConflictHttpException::class, 'The TV link changed since you opened this window.');

    expect($updated->fresh()->look)->toBe(TvLook::Follow)
        ->and($updated->fresh()->version)->toBe(2);
});

it('saves the look on a switched-off row without reviving it (AC-7, AC-8)', function () {
    $actor = User::factory()->create();
    $link = app(ManageTvLink::class)->create($actor, TvLook::Light);
    $revoked = app(ManageTvLink::class)->revoke($actor, $link, 1);
    $token = $revoked->token;
    $issuedAt = $revoked->issued_at;
    $revokedAt = $revoked->revoked_at;

    $updated = app(ManageTvLink::class)->updateLook($actor, $revoked, TvLook::Dark, 2);

    expect($updated->look)->toBe(TvLook::Dark)
        ->and($updated->version)->toBe(3)
        ->and($updated->isActive())->toBeFalse()
        ->and($updated->revoked_at?->equalTo($revokedAt))->toBeTrue()
        ->and($updated->revoked_by)->toBe($actor->id)
        ->and($updated->token)->toBe($token)
        ->and($updated->issued_at?->equalTo($issuedAt))->toBeTrue()
        ->and($updated->created_by)->toBe($actor->id);
});

it('finds a link by its exact token, whatever its state, and never another token (AC-1, AC-8)', function () {
    $actor = User::factory()->create();
    $link = app(ManageTvLink::class)->create($actor, TvLook::Light);
    $token = $link->token;
    $changed = ($token[0] === 'A' ? 'B' : 'A').substr($token, 1);

    expect(TvLink::findByToken($token)?->id)->toBe($link->id)
        ->and(TvLink::findByToken($changed))->toBeNull()
        ->and(TvLink::findByToken('not-a-token'))->toBeNull();

    $revoked = app(ManageTvLink::class)->revoke($actor, $link, 1);

    expect(TvLink::findByToken($token)?->id)->toBe($link->id)
        ->and($revoked->isActive())->toBeFalse();
});

it('does not find another workshop\'s token while that workshop is the current one (ADR-0013)', function () {
    $owner = User::factory()->create();
    $link = app(ManageTvLink::class)->create($owner, TvLook::Light);
    $other = Workshop::factory()->create();
    $token = $link->token;

    expect(CurrentWorkshop::run($other, fn (): ?TvLink => TvLink::findByToken($token)))->toBeNull()
        ->and(CurrentWorkshop::run(Workshop::query()->findOrFail($owner->workshop_id), fn (): ?TvLink => TvLink::findByToken($token))?->id)->toBe($link->id);
});

it('never reads or changes another workshop\'s link: a foreign link is a 404 (ADR-0013)', function () {
    $owner = User::factory()->create();
    $link = app(ManageTvLink::class)->create($owner, TvLook::Light);
    $stranger = User::factory()->create(['workshop_id' => Workshop::factory()->create()->id]);

    expect($stranger->workshop_id)->not->toBe($owner->workshop_id)
        ->and(fn () => app(ManageTvLink::class)->updateLook($stranger, $link, TvLook::Dark, 1))->toThrow(ModelNotFoundException::class)
        ->and(fn () => app(ManageTvLink::class)->revoke($stranger, $link, 1))->toThrow(ModelNotFoundException::class)
        ->and($link->fresh()->version)->toBe(1)
        ->and($link->fresh()->isActive())->toBeTrue();
});

it('creates each workshop\'s own row from its actor, with no ambient workshop (AC-1)', function () {
    $one = User::factory()->create();
    $two = User::factory()->create(['workshop_id' => Workshop::factory()->create()->id]);

    $first = app(ManageTvLink::class)->create($one, TvLook::Light);
    $second = app(ManageTvLink::class)->create($two, TvLook::Dark);

    expect($first->id)->not->toBe($second->id)
        ->and($first->workshop_id)->toBe($one->workshop_id)
        ->and($second->workshop_id)->toBe($two->workshop_id)
        ->and(TvLink::query()->count())->toBe(2);
});
