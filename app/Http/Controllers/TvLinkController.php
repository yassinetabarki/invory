<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\TvLinks\ManageTvLink;
use App\Enums\TvLook;
use App\Http\Requests\TvLinks\StoreTvLinkRequest;
use App\Http\Requests\TvLinks\UpdateTvLinkLookRequest;
use App\Http\Resources\TvLinkResource;
use App\Models\TvLink;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;

/**
 * The authenticated lifecycle of the workshop's one TV link (INV-27-c), for the Open on TV dialog: show it, create or rotate it, save
 * its look and switch it off. JSON only, 200 on success (the dialog needs the metadata back), any member.
 *
 * The link comes from the workshop scope, never a route id: another workshop's link is simply not there (show answers
 * `{link:null}`, look/switch-off a 404), and the policy is the second layer for a model passed directly. The lifecycle conflicts
 * (active create, missing or stale version, already off) are the Action's 409s with their exact messages; only malformed input is a
 * 422. No board, client or order data is read; the token appears only inside the authenticated active URL.
 */
final class TvLinkController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        Gate::authorize('viewAny', TvLink::class);

        $link = TvLink::query()->with(['creator', 'revoker'])->first();

        return response()->json([
            'link' => $link === null ? null : (new TvLinkResource($link))->resolve($request),
        ]);
    }

    public function store(StoreTvLinkRequest $request, ManageTvLink $links): JsonResponse
    {
        /** @var array{look: string, version?: int|string|null} $validated */
        $validated = $request->validated();
        $version = isset($validated['version']) ? (int) $validated['version'] : null;

        $link = $links->create($this->actor($request), TvLook::from($validated['look']), $version);

        return $this->link($link, $request);
    }

    public function update(UpdateTvLinkLookRequest $request, ManageTvLink $links): JsonResponse
    {
        $link = TvLink::query()->first();

        abort_if($link === null, 404);

        Gate::authorize('update', $link);

        /** @var array{look: string, version?: int|string|null} $validated */
        $validated = $request->validated();

        $link = $links->updateLook(
            $this->actor($request),
            $link,
            TvLook::from($validated['look']),
            $this->version($validated['version'] ?? null),
        );

        return $this->link($link, $request);
    }

    public function destroy(Request $request, ManageTvLink $links): JsonResponse
    {
        /** @var array{version?: int|string|null} $validated */
        $validated = $request->validate([
            'version' => ['nullable', 'integer', 'min:1'],
        ]);

        $link = TvLink::query()->first();

        abort_if($link === null, 404);

        Gate::authorize('delete', $link);

        $link = $links->revoke($this->actor($request), $link, $this->version($validated['version'] ?? null));

        return $this->link($link, $request);
    }

    /** The link with the names the resource reads; strict models forbid the lazy load. */
    private function link(TvLink $link, Request $request): JsonResponse
    {
        $link->loadMissing(['creator', 'revoker']);

        return response()->json(['link' => (new TvLinkResource($link))->resolve($request)]);
    }

    /** A missing version is a stale dialog (409); only a malformed one is a 422, refused by the request. */
    private function version(int|string|null $version): int
    {
        if ($version === null) {
            throw new ConflictHttpException('The TV link changed since you opened this window.');
        }

        return (int) $version;
    }

    private function actor(Request $request): User
    {
        $user = $request->user();

        return $user instanceof User ? $user : abort(401);
    }
}
