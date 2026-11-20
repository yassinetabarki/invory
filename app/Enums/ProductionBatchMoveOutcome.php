<?php

declare(strict_types=1);

namespace App\Enums;

/**
 * What a forward or back move did to the batch it is written on (INV-34, ADR-0032): the whole batch changed step and kept its number
 * (`moved`), the units became a new batch (`split`), or they were added to a batch already in the step (`joined`). The entry sits on the
 * batch that holds the units afterwards, so only `moved` says that batch itself changed step. Other entries have none.
 */
enum ProductionBatchMoveOutcome: string
{
    case Moved = 'moved';
    case Split = 'split';
    case Joined = 'joined';
}
