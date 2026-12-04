<?php

declare(strict_types=1);

namespace App\Http\Resources;

use App\Models\TvLink;
use Illuminate\Contracts\Encryption\DecryptException;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * `TvLink` in resources/js/types/domain.ts (INV-27-c): the workshop's one link, exactly what the Open on TV dialog reads. The full
 * public URL appears only while the link is active and is built from the decrypted token; an APP_KEY rotation makes the token
 * unreadable, and that answers `url: null` rather than a 500. A dead row never decrypts. No id (the link is a singleton), no token,
 * token_hash or workshop id, and no board or client data.
 *
 * @mixin TvLink
 */
final class TvLinkResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        $active = $this->isActive();
        $url = null;

        if ($active) {
            try {
                $url = route('tv.show', ['token' => $this->token]);
            } catch (DecryptException) {
                // The encrypted token no longer opens with APP_KEY: keep the active metadata, leave the address out.
                $url = null;
            }
        }

        return [
            'active' => $active,
            'url' => $url,
            'look' => $this->look->value,
            'issued_at' => $this->issued_at->toIso8601String(),
            'created_by' => $this->creator?->name,
            'revoked_at' => $this->revoked_at?->toIso8601String(),
            'revoked_by' => $this->revoker?->name,
            'version' => $this->version,
        ];
    }
}
