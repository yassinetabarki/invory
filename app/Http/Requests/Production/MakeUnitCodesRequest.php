<?php

declare(strict_types=1);

namespace App\Http\Requests\Production;

use App\Models\ProductionBatch;
use App\Services\Production\ProductionMessages;
use App\Services\Production\ProductionUnits;
use Illuminate\Auth\Access\Response;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Gate;

/**
 * Print unit codes (INV-17-b, AC-3): the positions `from` and `to` of the batch's units, both or neither (neither = every unit without
 * a code), each a whole number of at least 1. Anything else reads as the range sentence on `range`; whether the range fits the batch
 * and the 100-label limit is checked by the Action under the locks.
 */
final class MakeUnitCodesRequest extends FormRequest
{
    public function authorize(): Response
    {
        $batch = $this->route('batch');

        // The Gate's own response, so a policy's `denyAsNotFound()` stays a 404 (ADR-0013 decision 5).
        return $batch instanceof ProductionBatch ? Gate::inspect('update', $batch) : Response::denyAsNotFound();
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [];
    }

    /** @return list<callable(Validator): void> */
    public function after(): array
    {
        return [function (Validator $validator): void {
            $from = self::position($this->input('from'));
            $to = self::position($this->input('to'));

            if ($from === false || $to === false || ($from === null) !== ($to === null)) {
                $validator->errors()->add('range', ProductionMessages::printLimit(ProductionUnits::PRINT_LIMIT));
            }
        }];
    }

    public function from(): ?int
    {
        $position = self::position($this->input('from'));

        return $position === false ? null : $position;
    }

    public function to(): ?int
    {
        $position = self::position($this->input('to'));

        return $position === false ? null : $position;
    }

    /** @return int|false|null a whole number of at least 1, null when empty, false when it is anything else */
    private static function position(mixed $value): int|false|null
    {
        if ($value === null || $value === '') {
            return null;
        }

        if (is_int($value)) {
            return $value >= 1 ? $value : false;
        }

        return is_string($value) && preg_match('/\A[0-9]{1,9}\z/', $value) === 1 && (int) $value >= 1 ? (int) $value : false;
    }
}
