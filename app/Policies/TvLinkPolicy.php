<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\TvLink;
use App\Models\User;
use Illuminate\Auth\Access\Response;

/**
 * Any member of a workshop manages that workshop's one TV link (INV-27-c, ADR-0013): there are no roles. A link of another workshop
 * answers 404, never 403: through HTTP the workshop scope already hides it, this is the second layer for a model passed directly.
 */
class TvLinkPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function create(User $user): bool
    {
        return true;
    }

    public function view(User $user, TvLink $link): Response
    {
        return $this->sameWorkshop($user, $link);
    }

    public function update(User $user, TvLink $link): Response
    {
        return $this->sameWorkshop($user, $link);
    }

    public function delete(User $user, TvLink $link): Response
    {
        return $this->sameWorkshop($user, $link);
    }

    private function sameWorkshop(User $user, TvLink $link): Response
    {
        return $user->workshop_id === $link->workshop_id ? Response::allow() : Response::denyAsNotFound();
    }
}
