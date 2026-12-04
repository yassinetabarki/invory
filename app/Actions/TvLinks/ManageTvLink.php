<?php

declare(strict_types=1);

namespace App\Actions\TvLinks;

use App\Enums\TvLook;
use App\Models\TvLink;
use App\Models\User;
use App\Models\Workshop;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;

/**
 * The lifecycle of a workshop's one private TV link (INV-27-a): create it, rotate the switched-off row into a new link, change its look
 * and switch it off. Every method runs in one transaction; the token is a 64-character secret, stored encrypted and indexed by its
 * SHA-256 only. Nothing here writes outside `tv_links`, logs a token or returns one to a public caller.
 *
 * Lock order: the workshop row (create only) then the link row, so two first creations take turns and a rotation never races a
 * switch-off. Stale callers get a 409 with {@see self::CHANGED_MESSAGE}; a foreign workshop's link is a 404 (ADR-0013).
 */
final readonly class ManageTvLink
{
    private const ACTIVE_MESSAGE = 'This workshop already has an active TV link.';

    private const CHANGED_MESSAGE = 'The TV link changed since you opened this window.';

    /**
     * Creates the workshop's link, or rotates its switched-off row into a new one with a fresh token.
     *
     * An active link is always refused. A dead row is only rotated with the version the caller saw: a missing version counts as stale,
     * never as "rotate anyway". The old token's hash is replaced, so its address is dead for good.
     *
     * @throws ConflictHttpException an active link exists, or the dead row changed since the caller opened the window
     */
    public function create(User $actor, TvLook $look, ?int $expectedVersion = null): TvLink
    {
        return DB::transaction(function () use ($actor, $look, $expectedVersion): TvLink {
            // The workshop row serialises the "no link yet" race: two first creations take turns.
            Workshop::query()->lockForUpdate()->findOrFail($actor->workshop_id);

            $link = TvLink::query()
                ->where('workshop_id', $actor->workshop_id)
                ->lockForUpdate()
                ->first();

            if ($link?->isActive() === true) {
                throw new ConflictHttpException(self::ACTIVE_MESSAGE);
            }

            if ($link !== null && $link->version !== $expectedVersion) {
                throw new ConflictHttpException(self::CHANGED_MESSAGE);
            }

            $token = Str::random(64);

            $link ??= new TvLink;
            // Never mass-assignable: the workshop comes from the actor, not from a request.
            $link->workshop_id = $actor->workshop_id;
            $link->token = $token;
            $link->token_hash = hash('sha256', $token);
            $link->look = $look;
            $link->issued_at = now();
            $link->created_by = $actor->id;
            $link->revoked_at = null;
            $link->revoked_by = null;
            $link->version = $link->exists ? $link->version + 1 : 1;
            $link->save();

            return $link;
        });
    }

    /**
     * The Action convention's entry point: the same as {@see create()}, which is the lifecycle name the TV link endpoints use.
     * Keeping it means every class under App\Actions answers `handle()` (tests/Arch/ArchTest.php) without changing the frozen contract.
     *
     * @throws ConflictHttpException an active link exists, or the dead row changed since the caller opened the window
     */
    public function handle(User $actor, TvLook $look, ?int $expectedVersion = null): TvLink
    {
        return $this->create($actor, $look, $expectedVersion);
    }

    /**
     * Saves the look of the link, active or switched off; it never revives a link and never touches the token, its dates or its authors.
     *
     * @throws ModelNotFoundException the link belongs to another workshop (ADR-0013)
     * @throws ConflictHttpException the link changed since the caller opened the window
     */
    public function updateLook(User $actor, TvLink $link, TvLook $look, int $expectedVersion): TvLink
    {
        return DB::transaction(function () use ($actor, $link, $look, $expectedVersion): TvLink {
            $this->ensureOwned($link, $actor);

            $saved = TvLink::query()->lockForUpdate()->findOrFail($link->id);

            if ($saved->version !== $expectedVersion) {
                throw new ConflictHttpException(self::CHANGED_MESSAGE);
            }

            $saved->look = $look;
            $saved->version++;
            $saved->save();

            return $saved;
        });
    }

    /**
     * Switches the link off: it keeps its row and encrypted token, and the old address shows the dead notice for good.
     *
     * @throws ModelNotFoundException the link belongs to another workshop (ADR-0013)
     * @throws ConflictHttpException the link changed since the caller opened the window, or was already switched off
     */
    public function revoke(User $actor, TvLink $link, int $expectedVersion): TvLink
    {
        return DB::transaction(function () use ($actor, $link, $expectedVersion): TvLink {
            $this->ensureOwned($link, $actor);

            $saved = TvLink::query()->lockForUpdate()->findOrFail($link->id);

            if ($saved->version !== $expectedVersion || ! $saved->isActive()) {
                throw new ConflictHttpException(self::CHANGED_MESSAGE);
            }

            $saved->revoked_at = now();
            $saved->revoked_by = $actor->id;
            $saved->version++;
            $saved->save();

            return $saved;
        });
    }

    /**
     * ADR-0013, second layer: a link of another workshop behaves as if it doesn't exist, also when the Action is called directly with
     * no signed-in member and the ambient scope therefore adds nothing.
     *
     * @throws ModelNotFoundException
     */
    private function ensureOwned(TvLink $link, User $actor): void
    {
        if ($link->workshop_id !== $actor->workshop_id) {
            throw (new ModelNotFoundException)->setModel(TvLink::class, [$link->id]);
        }
    }
}
