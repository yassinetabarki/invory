<?php

declare(strict_types=1);

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * The live board's public answer (INV-40-b): one flat object, no `data` wrapper. The service builds every figure and the controller adds
 * the link's `look`; this resource only documents and returns that array, which is an allow-list by construction.
 */
final class TvBoardResource extends JsonResource
{
    /** No `data` wrapper: the page reads the board's keys directly. */
    public static $wrap = null;

    /** @param  array<string, mixed>  $resource */
    public function __construct(array $resource)
    {
        parent::__construct($resource);
    }

    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        /** @var array<string, mixed> $data */
        $data = $this->resource;

        return $data;
    }
}
