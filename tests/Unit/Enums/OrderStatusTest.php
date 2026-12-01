<?php

use App\Enums\OrderStatus;

/*
|--------------------------------------------------------------------------
| The thirteen order statuses (INV-32-a, AC-1)
|--------------------------------------------------------------------------
|
| The keys are the contract, the labels are the workshop's fixed French words. `label()` never goes through `__()`, so this test needs no
| application boot. `filterValues()` is `all` then the thirteen; `filterOptions()` (with the translated "All statuses") is asserted
| app-bound in `OrdersIndexTest`.
*/

it('has the thirteen order statuses in the workshop\'s order, with their exact French labels', function () {
    $statuses = [
        ['confirme', 'Confirmé'],
        ['nrp', 'Nrp'],
        ['realisation', 'Réalisation'],
        ['pickup', 'Pickup'],
        ['en_cours_de_livraison', 'En cours de livraison'],
        ['annuler', 'Annuler'],
        ['echange', 'Échange'],
        ['en_attente', 'En attente'],
        ['numero_incorrecte', 'Numéro incorrecte'],
        ['reportee', 'Reportée'],
        ['achat_tissu', 'Achat tissu'],
        ['disponible_en_stock', 'Disponible en stock'],
        ['remboursement', 'Remboursement'],
    ];

    expect(array_map(fn (OrderStatus $case): array => [$case->value, $case->label()], OrderStatus::cases()))->toBe($statuses)
        ->and(OrderStatus::options())->toBe(array_map(
            fn (array $status): array => ['value' => $status[0], 'label' => $status[1]],
            $statuses,
        ))
        ->and(OrderStatus::filterValues())->toBe(['all', ...array_column($statuses, 0)])
        ->and(OrderStatus::tryFrom('not_a_status'))->toBeNull();
});
