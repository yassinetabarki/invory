<?php

declare(strict_types=1);

namespace App\Enums;

/**
 * The hand-set status of an order (INV-32, AC-1): the thirteen French words the workshop uses, in the human's order. It is a label only:
 * it never moves stock, marks units delivered, cancels or blocks an order action, and `Order::progress()` stays the automatic delivery
 * state. The words are fixed for every workshop and never translated: `label()` is the single place they live.
 */
enum OrderStatus: string
{
    case Confirme = 'confirme';
    case Nrp = 'nrp';
    case Realisation = 'realisation';
    case Pickup = 'pickup';
    case EnCoursDeLivraison = 'en_cours_de_livraison';
    case Annuler = 'annuler';
    case Echange = 'echange';
    case EnAttente = 'en_attente';
    case NumeroIncorrecte = 'numero_incorrecte';
    case Reportee = 'reportee';
    case AchatTissu = 'achat_tissu';
    case DisponibleEnStock = 'disponible_en_stock';
    case Remboursement = 'remboursement';

    public function label(): string
    {
        return match ($this) {
            self::Confirme => 'Confirmé',
            self::Nrp => 'Nrp',
            self::Realisation => 'Réalisation',
            self::Pickup => 'Pickup',
            self::EnCoursDeLivraison => 'En cours de livraison',
            self::Annuler => 'Annuler',
            self::Echange => 'Échange',
            self::EnAttente => 'En attente',
            self::NumeroIncorrecte => 'Numéro incorrecte',
            self::Reportee => 'Reportée',
            self::AchatTissu => 'Achat tissu',
            self::DisponibleEnStock => 'Disponible en stock',
            self::Remboursement => 'Remboursement',
        };
    }

    /** @return list<array{value: string, label: string}> */
    public static function options(): array
    {
        return array_map(
            fn (self $case): array => ['value' => $case->value, 'label' => $case->label()],
            self::cases(),
        );
    }

    /**
     * The keys the Orders list's Order status filter accepts (INV-32-e): `all` first, then the thirteen in order.
     *
     * @return list<string>
     */
    public static function filterValues(): array
    {
        return ['all', ...array_map(fn (self $case): string => $case->value, self::cases())];
    }

    /**
     * The Order status filter's options (INV-32-e): "All statuses" first, then the thirteen. "All statuses" is interface copy and may
     * be translated; the thirteen labels never are.
     *
     * @return list<array{value: string, label: string}>
     */
    public static function filterOptions(): array
    {
        return [['value' => 'all', 'label' => __('All statuses')], ...self::options()];
    }
}
