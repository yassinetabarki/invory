<?php

declare(strict_types=1);

namespace App\Enums;

/** How unit labels print (INV-17, ADR-0031): an A4 sheet of 24 (the default) or one per 50 × 30 mm label. */
enum UnitLabelSize: string
{
    case A4Sheet = 'a4_24';
    case Label50x30 = 'label_50x30';

    /** The words of Settings › Labels. */
    public function label(): string
    {
        return match ($this) {
            self::A4Sheet => 'A4 sheet, 24 labels (3 × 8)',
            self::Label50x30 => '50 × 30 mm, one per label (label printer)',
        };
    }
}
