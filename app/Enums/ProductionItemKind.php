<?php

declare(strict_types=1);

namespace App\Enums;

/**
 * What a production record is (INV-42, ADR-0034): a batch made for the shelf, or a piece: one unit started from an order card and followed
 * on its own. A piece has no work ticket, no unit codes, no scan and never joins or splits. It is never shown as a choice, so it has no
 * label() or options().
 */
enum ProductionItemKind: string
{
    case Batch = 'batch';
    case Piece = 'piece';
}
