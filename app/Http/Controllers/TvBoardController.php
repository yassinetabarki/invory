<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\TvLook;
use App\Http\Resources\TvBoardResource;
use App\Models\TvLink;
use App\Services\Production\LiveBoard;
use App\Services\Workshops\CurrentWorkshop;
use Illuminate\Http\JsonResponse;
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
 *
 * `tv/{token}/data` (INV-40-b) is the second public address: the whole board in one uncacheable JSON answer for an active link, and one
 * indistinguishable 404 without board data for every dead one.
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
            // The board's JSON address, a path: the page fetches it on mount and every 15 seconds. Null on the dead page.
            'data_url' => $active ? route('tv.data', ['token' => $token], false) : null,
        ])
            ->withViewData('appearance', $appearance)
            ->toResponse($request);

        $response->headers->set('Cache-Control', 'no-store');
        $response->headers->set('Referrer-Policy', 'no-referrer');

        return $response;
    }

    /**
     * The whole board as one flat JSON object (INV-40-b and INV-40-c): the batches by step, the day's Put in stock counter, the open
     * orders of the last 48 hours with their shelf lines and the older ones still waiting, with the link's look. An unknown, malformed,
     * revoked, rotated or deleted-workshop token gets the same 404 with no board data. No auth, no write, no cache and no referrer.
     */
    public function __invoke(Request $request, string $token, LiveBoard $board): JsonResponse
    {
        $link = TvLink::findByToken($token);

        if ($link === null || ! $link->isActive() || $link->workshop === null) {
            return $this->publicJson($request, [], 404);
        }

        /** @var array<string, mixed> $data */
        $data = CurrentWorkshop::run($link->workshop_id, static fn (): array => $board->data());
        $data['look'] = $link->look->value;

        return $this->publicJson($request, $data, 200);
    }

    /**
     * @param  array<string, mixed>  $payload
     */
    private function publicJson(Request $request, array $payload, int $status): JsonResponse
    {
        /** @var JsonResponse $response */
        $response = (new TvBoardResource($payload))->response($request)->setStatusCode($status);

        $response->headers->set('Cache-Control', 'no-store');
        $response->headers->set('Referrer-Policy', 'no-referrer');

        return $response;
    }
}
