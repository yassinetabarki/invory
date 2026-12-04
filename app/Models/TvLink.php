<?php

declare(strict_types=1);

namespace App\Models;

use App\Actions\TvLinks\ManageTvLink;
use App\Enums\TvLook;
use App\Models\Concerns\BelongsToWorkshop;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * The workshop's one private TV link (INV-27): a secret in the address of a page that opens without signing in.
 *
 * One row per workshop. `revoked_at` null means the link is active; switched off keeps the row dead and a new link rotates it in place.
 * The token is encrypted at rest (readable only with APP_KEY) and its SHA-256 `token_hash` is how a lookup finds the row; neither is
 * ever mass-assignable, and both are hidden from arrays and JSON. Only {@see ManageTvLink} writes the row.
 *
 * @property int $id
 * @property int $workshop_id Never mass-assignable: the Action sets it from the actor.
 * @property string $token The secret, decrypted by the `encrypted` cast; never sent in an array or JSON.
 * @property string $token_hash The SHA-256 of the token, unique; the only column a lookup reads.
 * @property TvLook $look
 * @property CarbonInterface $issued_at When the current token was made.
 * @property int|null $created_by Who made it; null once that account is deleted.
 * @property CarbonInterface|null $revoked_at Null while active; set when the link was switched off.
 * @property int|null $revoked_by Who switched it off; null once that account is deleted.
 * @property int $version The lifecycle counter, incremented by every create/rotate, look change and switch-off.
 * @property CarbonInterface $created_at
 * @property CarbonInterface $updated_at
 */
#[Fillable([])]
class TvLink extends Model
{
    use BelongsToWorkshop;

    /** @var list<string> */
    protected $hidden = ['token', 'token_hash'];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'look' => TvLook::class,
            'token' => 'encrypted',
            'issued_at' => 'datetime',
            'revoked_at' => 'datetime',
            'version' => 'integer',
        ];
    }

    /** @return BelongsTo<User, $this> */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /** @return BelongsTo<User, $this> */
    public function revoker(): BelongsTo
    {
        return $this->belongsTo(User::class, 'revoked_by');
    }

    /** Whether the link is live: switched-off rows are kept but never resolve to the board. */
    public function isActive(): bool
    {
        return $this->revoked_at === null;
    }

    /**
     * The link a path token names, by its SHA-256 only. It never reads the encrypted column, so the public route needs no APP_KEY to
     * find the row; a switched-off link is found too (the page shows its dead notice). With no signed-in user the workshop scope adds
     * nothing; while a member is signed in, another workshop's hash is simply not found.
     */
    public static function findByToken(string $token): ?self
    {
        return self::query()->where('token_hash', hash('sha256', $token))->first();
    }
}
