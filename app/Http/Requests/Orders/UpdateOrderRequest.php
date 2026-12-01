<?php

declare(strict_types=1);

namespace App\Http\Requests\Orders;

use App\Actions\Orders\SyncOrderLines;
use App\Enums\OrderStatus;
use App\Models\Client;
use App\Models\Order;
use App\Models\OrderLine;
use App\Validation\WorkshopRule;
use Illuminate\Auth\Access\Response;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Validator;

/**
 * Edit an order (S-48-c): the rules of {@see StoreOrderRequest}, and a product already on the order stays valid even once it is no
 * longer active or was deleted, and a line keeps the way it counts (S-60): a line recorded before sizes keeps its single size, also
 * when its product is removed and added back in the same visit, and the colours it holds (INV-13). A line with delivered or cancelled units
 * (INV-14) keeps its product and, per colour and size, at least those units.
 */
class UpdateOrderRequest extends StoreOrderRequest
{
    /** @var Collection<int, OrderLine>|null The order's saved lines by product id, with their product and sizes, read once per request. */
    private ?Collection $currentLines = null;

    /**
     * `{order}` is route-model bound (an unknown or other workshop's order is a 404 before anything is validated), then the policy decides.
     */
    public function authorize(): Response
    {
        $order = $this->route('order');

        // The Gate's own response, so a policy's `denyAsNotFound()` stays a 404 (ADR-0013 decision 5).
        return $order instanceof Order ? Gate::inspect('update', $order) : Response::denyAsNotFound();
    }

    /**
     * The order's saved word, so an edit that sends no status (or an empty one) keeps it and can never clear it (INV-32-c, AC-3). The
     * order is only read; the inherited rules still refuse anything that isn't one of the thirteen keys.
     */
    protected function defaultOrderStatus(): OrderStatus
    {
        $order = $this->route('order');

        return $order instanceof Order ? $order->order_status : OrderStatus::Confirme;
    }

    /**
     * The rules of a new order, with Edit order's client picker instead of the Client card (INV-4, AC-6): `client_id`, a client of the
     * workshop. The order can move to another client at any stage.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $rules = array_filter(parent::rules(), fn (string $field): bool => $field !== 'client' && ! str_starts_with($field, 'client.'), ARRAY_FILTER_USE_KEY);

        return ['client_id' => ['bail', 'required', 'integer', WorkshopRule::exists(Client::class)], ...$rules];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        $choose = __('Choose a client.');

        return [...parent::messages(), 'client_id.required' => $choose, 'client_id.integer' => $choose, 'client_id.exists' => $choose];
    }

    /**
     * The units of every line, then the delivered-and-cancelled rules once the lines themselves are valid. This runs on unlocked data, to answer early; `UpdateOrder` repeats
     * it on the counts read under the order lock, which is the check that counts.
     *
     * @return list<callable(Validator): void>
     */
    public function after(): array
    {
        return [...parent::after(), function (Validator $validator): void {
            $lines = $this->input('lines');

            if ($validator->errors()->isNotEmpty() || ! is_array($lines)) {
                return;
            }

            foreach (app(SyncOrderLines::class)->refusals($this->currentLines(), $lines) as $key => $messages) {
                foreach ($messages as $message) {
                    $validator->errors()->add($key, $message);
                }
            }
        }];
    }

    protected function savedLine(int $productId): ?OrderLine
    {
        return $this->currentLines()->get($productId);
    }

    /** @return array<int, int> */
    protected function currentProductIds(): array
    {
        return $this->currentLines()->keys()->map(intval(...))->all();
    }

    /** @return Collection<int, OrderLine> */
    private function currentLines(): Collection
    {
        $order = $this->route('order');

        return $this->currentLines ??= $order instanceof Order
            ? OrderLine::query()->where('order_id', $order->id)->with(['product', 'sizes.colour', 'sizes.size'])->get()->keyBy('product_id')
            : new Collection;
    }
}
