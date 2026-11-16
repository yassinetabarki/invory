<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Production\ScanUnit;
use App\Http\Requests\Production\ScanUnitRequest;
use App\Models\ProductionUnit;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

/**
 * The scan confirm's button of one unit (INV-17-i, AC-4, AC-7, AC-8): moves the unit one step on, or puts it in stock, then goes to
 * `/scan`, never back to the unit's link (ADR-0024 decision 5). Confirmed: a toast. Fast (the device moves at once): the result for the
 * card under the field (`scan_result`). A refusal is an error on `moved`, `phases` or `recent`.
 */
final class ScanUnitController extends Controller
{
    public function store(ScanUnitRequest $request, ProductionUnit $unit, ScanUnit $scan): RedirectResponse
    {
        $user = $request->user();
        $done = $scan->handle($unit, $request->fromStep(), $request->toStep(), $request->fast(), $user instanceof User ? $user : abort(401));

        if ($request->fast()) {
            Inertia::flash('scan_result', $done['result']);
        } else {
            Inertia::flash('toast', ['type' => 'success', 'message' => $done['message']]);
        }

        return to_route('scan.index');
    }
}
