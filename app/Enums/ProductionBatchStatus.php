<?php

declare(strict_types=1);

namespace App\Enums;

/**
 * Where a production batch is (INV-5, ADR-0023): on Progress, put in stock, undone while In cutting, or joined: all its units were
 * added to another batch of its start (INV-31, ADR-0030).
 */
enum ProductionBatchStatus: string
{
    case InProduction = 'in_production';
    case InStock = 'in_stock';
    case Undone = 'undone';
    case Joined = 'joined';
}
