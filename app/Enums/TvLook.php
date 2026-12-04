<?php

declare(strict_types=1);

namespace App\Enums;

/**
 * The look of the live production board on the TV (INV-27, AC-7): a fixed list, the same for every workshop, in this order. It is
 * stored on the workshop's TV link and rendered by INV-40's board; the dialog owns the copy around it.
 */
enum TvLook: string
{
    case Light = 'light';
    case Dark = 'dark';
    case Follow = 'follow';

    public function label(): string
    {
        return match ($this) {
            self::Light => __('Light'),
            self::Dark => __('Dark'),
            self::Follow => __('Follow the TV'),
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
}
