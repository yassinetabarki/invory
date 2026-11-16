<?php

declare(strict_types=1);

namespace App\Http\Requests\Production;

use App\Models\ProductionUnit;
use App\Services\Production\ProductionMessages;
use App\Services\Production\ProductionPath;
use Illuminate\Auth\Access\Response;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Gate;

/**
 * The scan confirm's button of one unit (INV-17-i, AC-4): what the confirm showed: the step the unit's batch was in (`from`: 'cutting'
 * or a phase id), the step it offered (`to`: 'cutting', a phase id or 'stock') and whether the device moves at once (`fast`). Whether
 * they still hold is checked by ScanUnit under the locks.
 */
final class ScanUnitRequest extends FormRequest
{
    public function authorize(): Response
    {
        $unit = $this->route('unit');

        // The batch's policy, as ScanBatch does, and the Gate's own response so a 404 stays a 404 (ADR-0013 decision 5).
        return $unit instanceof ProductionUnit ? Gate::inspect('update', $unit->batch) : Response::denyAsNotFound();
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'from' => ['required', 'regex:/\A(?:cutting|[0-9]{1,18})\z/'],
            'to' => ['required', 'regex:/\A(?:cutting|stock|[0-9]{1,18})\z/'],
            'fast' => ['required', 'boolean'],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return ['from.*' => ProductionMessages::movedOn(), 'to.*' => ProductionMessages::movedOn(), 'fast.*' => ProductionMessages::movedOn()];
    }

    public function fromStep(): string|int
    {
        $value = $this->string('from')->value();

        return $value === ProductionPath::CUTTING ? ProductionPath::CUTTING : (int) $value;
    }

    public function toStep(): string|int
    {
        $value = $this->string('to')->value();

        return in_array($value, [ProductionPath::CUTTING, 'stock'], true) ? $value : (int) $value;
    }

    public function fast(): bool
    {
        return $this->boolean('fast');
    }
}
