<?php

declare(strict_types=1);

namespace App\Http\Requests\TvLinks;

use App\Enums\TvLook;
use App\Models\TvLink;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Save the look of the workshop's TV link (INV-27-c, AC-7): the look and the version the dialog saw. Any member passes here; the
 * controller checks `update` on the link and turns a missing version into the exact changed conflict (409), never a 422.
 */
final class UpdateTvLinkLookRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('viewAny', TvLink::class) ?? false;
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
