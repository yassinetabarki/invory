<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\ProductionBatch;
use App\Services\Production\ProductionUnits;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

/**
 * The line of the Move window under "How many units?" (INV-17-c, AC-5): which unit codes a move of `?units=` takes, lowest numbers
 * first (JSON, read without locks; ADR-0009 rule 5). `codes` is null for a batch with no coded unit or a number that is not a whole
 * number from 1 to the batch's units. `{batch}` is route-model bound: another workshop's batch is a 404.
 */
final class ProductionBatchMovingController extends Controller
{
    public function show(Request $request, ProductionBatch $batch, ProductionUnits $units): JsonResponse
    {
        Gate::authorize('view', $batch);

        $typed = $request->query('units');
        $valid = is_string($typed) && preg_match('/^[0-9]{1,9}$/', $typed) === 1 && (int) $typed >= 1 && (int) $typed <= $batch->units;

        return response()->json(['codes' => $valid && $batch->isInProduction() ? $units->movingLine($batch, (int) $typed) : null]);
    }
}
