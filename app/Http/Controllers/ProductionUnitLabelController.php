<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\ProductionItemKind;
use App\Http\Requests\Production\PrintUnitLabelsRequest;
use App\Models\ProductionBatch;
use App\Services\Labels\LabelSettings;
use App\Services\Production\UnitLabelSheet;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Print unit labels (INV-17-d, AC-2, ADR-0031): the page that prints the QR labels of some batches' coded units, opened in a new tab
 * from Progress. A batch of another workshop is a 404, like one that doesn't exist (ADR-0013). A piece has no unit label (INV-42,
 * ADR-0034), so its id is a 404 like an unknown one.
 */
final class ProductionUnitLabelController extends Controller
{
    public function index(PrintUnitLabelsRequest $request, UnitLabelSheet $sheet, LabelSettings $settings): Response
    {
        $ids = $request->ids();

        abort_if(
            ProductionBatch::query()->where('kind', ProductionItemKind::Batch->value)->whereIn('id', $ids)->count() !== count($ids),
            404,
        );

        $range = $request->range();

        return Inertia::render('progress/unit-labels', [
            'labels' => $range === null ? $sheet->ofBatches($ids) : $sheet->ofRange($ids[0], $range[0], $range[1]),
            'size' => $settings->unitLabelSize(),
        ]);
    }
}
