<?php

declare(strict_types=1);

namespace App\Enums;

/** Where a unit with its own code is (INV-17, ADR-0031): in a batch on Progress, or put in stock. */
enum ProductionUnitStatus: string
{
    case InProduction = 'in_production';
    case InStock = 'in_stock';
}
