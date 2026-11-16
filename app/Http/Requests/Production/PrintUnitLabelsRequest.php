<?php

declare(strict_types=1);

namespace App\Http\Requests\Production;

use App\Models\ProductionBatch;
use App\Services\Production\ProductionMessages;
use App\Services\Production\ProductionUnits;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

/**
 * Print unit labels (INV-17-d, AC-2): either `batches[]` (1 to 50 batch ids, every coded unit of each, in the order given) or `batch`
 * with `from` and `to` (that batch's positions, at most 100 of them). Whether each batch belongs to the workshop is checked by the
 * controller through the workshop scope, so another workshop's batch is a 404 (ADR-0013).
 */
final class PrintUnitLabelsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('viewAny', ProductionBatch::class) ?? false;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'batches' => ['required_without:batch', 'prohibits:batch', 'array', 'min:1', 'max:'.PrintTicketsRequest::MAX],
            'batches.*' => ['required', 'regex:/\A[0-9]{1,18}\z/'],
            'batch' => ['required_without:batches', 'regex:/\A[0-9]{1,18}\z/'],
            'from' => ['required_with:batch', 'integer', 'min:1', 'max:1000000'],
            'to' => ['required_with:batch', 'integer', 'gte:from', 'max:1000000'],
        ];
    }

    /** @return list<\Closure(Validator): void> */
    public function after(): array
    {
        return [static function (Validator $validator): void {
            $data = $validator->getData();

            if (is_numeric($data['from'] ?? null) && is_numeric($data['to'] ?? null) && (int) $data['to'] - (int) $data['from'] + 1 > ProductionUnits::PRINT_LIMIT) {
                $validator->errors()->add('to', ProductionMessages::printLimit(ProductionUnits::PRINT_LIMIT));
            }
        }];
    }

    /** @return list<int> the batches to print, in the order asked, each once */
    public function ids(): array
    {
        if ($this->filled('batch')) {
            return [(int) $this->string('batch')->value()];
        }

        /** @var list<string> $ids */
        $ids = $this->array('batches');

        return array_values(array_unique(array_map('intval', $ids)));
    }

    /** @return array{int, int}|null the positions of one batch, or null when whole batches are asked for */
    public function range(): ?array
    {
        return $this->filled('batch') ? [$this->integer('from'), $this->integer('to')] : null;
    }
}
