<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Production\MakeUnitCodes;
use App\Http\Requests\Production\MakeUnitCodesRequest;
use App\Models\ProductionBatch;
use App\Models\User;
use App\Services\Production\ProductionUnits;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;

/**
 * Print unit codes (INV-17-b, AC-3): `show` is the window's facts and blue note (JSON, read without locks; ADR-0009 rule 5), `store`
 * makes the codes and flashes the labels to print (`unit_labels`: the batch and the range, which the page opens the labels from).
 * `{batch}` is route-model bound: another workshop's batch is a 404, and so is one that left Progress. A piece has no unit codes
 * (INV-42, ADR-0034), so its id is a 404 on both routes, before the status is read.
 */
final class ProductionUnitCodeController extends Controller
{
    public function show(ProductionBatch $batch, ProductionUnits $units): JsonResponse
    {
        Gate::authorize('view', $batch);
        abort_if($batch->isPiece(), 404);
        abort_unless($batch->isInProduction(), 404);

        return response()->json($units->preview($batch));
    }

    public function store(MakeUnitCodesRequest $request, ProductionBatch $batch, MakeUnitCodes $make): RedirectResponse
    {
        $user = $request->user();
        abort_if($batch->isPiece(), 404);
        $result = $make->handle($batch, $request->from(), $request->to(), $user instanceof User ? $user : abort(401));

        Inertia::flash('unit_labels', ['batch' => $result['batch'], 'from' => $result['from'], 'to' => $result['to']]);

        return back();
    }
}
