<?php

declare(strict_types=1);

namespace App\Http\Requests\TvLinks;

use App\Enums\TvLook;
use App\Models\TvLink;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Create or rotate the workshop's TV link (INV-27-c, AC-1): the look and, when a row already exists, the version the dialog saw.
 *
 * A missing version is not a validation error: the Action answers the exact changed conflict for a switched-off row, and the active
 * conflict when a link is live. Only a malformed look or version is a 422.
 */
final class StoreTvLinkRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', TvLink::class) ?? false;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'look' => ['required', Rule::enum(TvLook::class)],
            'version' => ['nullable', 'integer', 'min:1'],
        ];
    }
}
