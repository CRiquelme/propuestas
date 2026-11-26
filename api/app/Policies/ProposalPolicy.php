<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\Proposal;
use App\Models\User;
use Illuminate\Auth\Access\Response;

final class ProposalPolicy
{
    public function view(User $user, Proposal $proposal): Response
    {
        return (int) $user->id === (int) $proposal->user_id
            ? Response::allow()
            : Response::denyAsNotFound();
    }

    public function update(User $user, Proposal $proposal): Response
    {
        return $this->view($user, $proposal);
    }

    public function delete(User $user, Proposal $proposal): Response
    {
        return $this->view($user, $proposal);
    }
}
