<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\TvLook;
use App\Models\TvLink;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

/**
 * The public TV page (INV-27-b, AC-1 and AC-8): a guest opens the workshop's private `tv/{token}` address and gets a bare
 * **Live production** shell for an active link, or the same **This TV link was switched off.** page for an unknown, malformed,
 * revoked, rotated or deleted-workshop token.
 *
 * The hash is the only way in: {@see TvLink::findByToken()} reads `token_hash`, so no sign-in, no APP_KEY and no decryption are
 * needed, and the encrypted token is never touched. Dead is a normal 200 so the TV can show the notice; nothing here queries
 * board data, clients, orders, batches or counts, and neither the workshop nor its name is exposed. Both states are uncacheable and
 * send no referrer, because the address is the secret.
 */
final class TvBoardController extends Controller
{
    public function show(Request $request, string $token): Response
    {
        $link = TvLink::findByToken($token);

        // A dead row keeps its look; an unknown or malformed token starts on Follow. The root Blade reads `system`, not `follow`.
        $look = TvLook::Follow;

        if ($link !== null) {
            $look = $link->look;
        }

        $appearance = $look === TvLook::Follow ? 'system' : $look->value;

        $active = $link !== null && $link->isActive() && $link->workshop !== null;

        /** @var Response $response */
        $response = Inertia::render('tv/board', [
            'state' => $active ? 'active' : 'dead',
            // The path token, never the decrypted model attribute; the dead page carries no secret.
            'token' => $active ? $token : null,
            'look' => $look->value,
        ])
            ->withViewData('appearance', $appearance)
            ->toResponse($request);

        $response->headers->set('Cache-Control', 'no-store');
        $response->headers->set('Referrer-Policy', 'no-referrer');

        return $response;
    }
}
