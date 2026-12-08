<?php

use App\Actions\Orders\RecordOrder;
use App\Actions\TvLinks\ManageTvLink;
use App\Enums\ClientSource;
use App\Enums\OrderStatus;
use App\Enums\ProductionBatchMoveKind;
use App\Enums\ProductionBatchMoveOutcome;
use App\Enums\TvLook;
use App\Models\Order;
use App\Models\Product;
use App\Models\ProductionBatch;
use App\Models\ProductionBatchMove;
use App\Models\ProductionUnit;
use App\Models\ProductRestock;
use App\Models\TvLink;
use App\Models\User;
use App\Models\Workshop;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;
use Inertia\Testing\AssertableInertia as Assert;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\get;

/*
|--------------------------------------------------------------------------
| The public TV surface of the board (INV-40-g: AC-6, AC-10)
|--------------------------------------------------------------------------
|
| The TV page and its data address are the only public application routes; both are GET/HEAD, uncacheable, unthrottled beyond 60 requests
| a minute and resolve the link by the token's SHA-256 only. The data address answers an active link with the board and every dead one
| (unknown, malformed, revoked, rotated, changed, deleted workshop, another workshop) with one identical 404 and no board data. Reading
| writes no row, the page carries no board or client data, and the answer holds nothing beyond the allow-list.
*/

/** The workshop's link, made through the real Action (INV-27-a). */
function securityTvLink(User $actor, TvLook $look = TvLook::Dark): TvLink
{
    return app(ManageTvLink::class)->create($actor, $look);
}

/**
 * An order recorded through the real Action (INV-4, INV-32, INV-39) with her own distinctive details: a phone, a note, the delivery city
 * and address, a total price, a source and the hand-set status, none of which the board may send.
 */
function securityOrder(User $actor, Product $product): Order
{
    $order = app(RecordOrder::class)->handle([
        'client' => ['phone' => '22 333 444', 'name' => 'Amira Ben Salah', 'city' => 'Tunis'],
        'ordered_on' => today()->toDateString(),
        'note' => 'ZZ-SECRET-NOTE',
        'delivery_city' => 'ZZ-SECRET-CITY',
        'delivery_address' => 'ZZ-SECRET-ADDRESS 12',
        'order_status' => OrderStatus::Annuler->value,
        'lines' => [['product_id' => $product->id, 'units' => orderUnits($product->id, ['M' => 2])]],
    ], $actor);

    $order->forceFill(['total_price' => '987654.3210'])->save();
    $order->clientRecord->update(['source' => ClientSource::Instagram]);

    return $order;
}

/** One batch history entry, dated in the past by its age in seconds (there is no move factory). */
function securityMove(int $workshopId, ProductionBatch $batch, ProductionBatchMoveKind $kind, ?ProductionBatchMoveOutcome $outcome, int $secondsAgo): ProductionBatchMove
{
    $move = new ProductionBatchMove([
        'production_batch_id' => $batch->id,
        'kind' => $kind,
        'outcome' => $outcome,
        'units' => $batch->units,
        'from_label' => null,
        'to_label' => null,
        'scanned' => false,
    ]);
    $move->forceFill(['workshop_id' => $workshopId, 'created_at' => now()->subSeconds($secondsAgo)])->save();

    return $move;
}

/** Every key of the answer at any depth: the allow-list has no id, no phone, no price and no hand-set status. */
function securityKeys(array $data): array
{
    $keys = [];

    foreach ($data as $key => $value) {
        $keys[] = (string) $key;

        if (is_array($value)) {
            $keys = [...$keys, ...securityKeys($value)];
        }
    }

    return $keys;
}

/** Every row of these tables, in id order: a write on a read would show here. */
function securitySnapshot(array $tables): array
{
    $rows = [];

    foreach ($tables as $table) {
        $rows[$table] = DB::table($table)->orderBy('id')->get()->map(static fn (object $row): array => (array) $row)->all();
    }

    return $rows;
}

beforeEach(function () {
    $example = progressExample($this);
    $this->user = $example['user'];
    $this->jacket = $example['jacket'];
    $this->batches = $example['batches'];

    Cache::flush();
});

it('keeps only the TV page and its data public, GET or HEAD, and accepts no public write (AC-6, AC-10)', function () {
    $link = securityTvLink($this->user);
    $public = [];

    foreach (Route::getRoutes()->getRoutes() as $route) {
        $action = $route->getActionName();
        $isApplicationRoute = str_starts_with($action, 'App\\Http\\Controllers\\') || ($action === 'Inertia\\Controller' && $route->getName() !== 'home');
        $behindAuth = array_filter($route->gatherMiddleware(), static fn (mixed $middleware): bool => is_string($middleware) && preg_match('/^auth(:|$)/', $middleware) === 1);

        if ($isApplicationRoute && $behindAuth === []) {
            $public[] = $route->getName();
        }
    }

    expect($public)->toEqualCanonicalizing(['tv.show', 'tv.data']);

    foreach (['tv.show', 'tv.data'] as $name) {
        $route = Route::getRoutes()->getByName($name);

        expect($route)->not->toBeNull()
            ->and($route->gatherMiddleware())->not->toContain('auth')
            ->and($route->methods())->toBe(['GET', 'HEAD']);

        foreach (['post', 'put', 'patch', 'delete'] as $method) {
            $this->{$method}(route($name, $link->token))->assertStatus(405);
        }
    }

    // Every other page sends a guest to the login form.
    get(route('progress.index'))->assertRedirect(route('login'));
});

it('finds the link by the SHA-256 of the path token and never decrypts it (AC-6)', function () {
    $link = securityTvLink($this->user);
    $token = $link->token;

    expect(DB::table('tv_links')->where('id', $link->id)->value('token_hash'))->toBe(hash('sha256', $token));

    // The encrypted column is unreadable: the data route must still serve the board from the hash alone.
    DB::table('tv_links')->where('id', $link->id)->update(['token' => 'not-a-valid-ciphertext']);

    get(route('tv.data', $token))->assertOk();
});

it('serves the board to the active link and one identical 404 for every dead token (AC-6)', function () {
    $owner = $this->user;
    $active = securityTvLink($owner);
    $rotatedFrom = $active->token;

    app(ManageTvLink::class)->revoke($owner, $active, 1);
    app(ManageTvLink::class)->create($owner, TvLook::Light, 2);
    $rotated = TvLink::query()->where('workshop_id', $owner->workshop_id)->sole();
    $changed = ($rotated->token[0] === 'A' ? 'B' : 'A').substr($rotated->token, 1);

    $revokedOwner = User::factory()->create(['workshop_id' => Workshop::factory()->create()->id]);
    $revoked = securityTvLink($revokedOwner);
    app(ManageTvLink::class)->revoke($revokedOwner, $revoked, 1);

    get(route('tv.show', $rotated->token))->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('tv/board')
        ->where('state', 'active')
        ->where('token', $rotated->token)
        ->where('data_url', '/tv/'.$rotated->token.'/data'));

    $board = get(route('tv.data', $rotated->token))->assertOk();

    expect($board->json('look'))->toBe('light')
        ->and($board->json('steps'))->not->toBeEmpty();

    $bodies = [];

    foreach ([str_repeat('a', 64), 'not-a-token', $changed, $revoked->token, $rotatedFrom] as $token) {
        $dead = get(route('tv.data', $token))->assertNotFound();

        expect($dead->json())->toBe([]);
        $bodies[] = $dead->getContent();

        get(route('tv.show', $token))->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('tv/board')
            ->where('state', 'dead')
            ->where('token', null)
            ->where('data_url', null)
            ->missing('batches')
            ->missing('orders'));
    }

    expect(array_unique($bodies))->toHaveCount(1);
});

it('serves the dead page and the same 404 when the link workshop was deleted (SQLite only, AC-6)', function () {
    if (DB::getDriverName() === 'pgsql') {
        $this->markTestSkipped('The tv_links workshop FK makes an orphaned link impossible on PostgreSQL; this guard is defensive.');
    }

    $link = securityTvLink($this->user);
    $token = $link->token;
    $unknown = get(route('tv.data', 'not-a-token'))->assertNotFound();

    DB::statement('PRAGMA defer_foreign_keys = ON');
    DB::table('workshops')->where('id', $this->user->workshop_id)->delete();

    $dead = get(route('tv.data', $token))->assertNotFound();

    expect($dead->json())->toBe([])
        ->and($dead->getContent())->toBe($unknown->getContent());

    get(route('tv.show', $token))->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('tv/board')
        ->where('state', 'dead')
        ->where('token', null));
});

it('gives another workshop nothing and lets a same-workshop member read the link (ADR-0013)', function () {
    $link = securityTvLink($this->user);
    $stranger = User::factory()->create(['workshop_id' => Workshop::factory()->create()->id]);
    $teammate = User::factory()->create(['workshop_id' => $this->user->workshop_id]);
    $unknown = get(route('tv.data', 'not-a-token'))->assertNotFound();

    $strangerData = actingAs($stranger)->get(route('tv.data', $link->token))->assertNotFound();

    expect($strangerData->json())->toBe([])
        ->and($strangerData->getContent())->toBe($unknown->getContent());

    actingAs($stranger)->get(route('tv.show', $link->token))->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('tv/board')
        ->where('state', 'dead')
        ->where('token', null));

    actingAs($teammate)->get(route('tv.data', $link->token))->assertOk();
    actingAs($teammate)->get(route('tv.show', $link->token))->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('tv/board')
        ->where('state', 'active')
        ->where('token', $link->token));
});

it('marks the page and the data no-store and no-referrer in both states, and keeps the secret out of the data (AC-6)', function () {
    $link = securityTvLink($this->user);
    $token = $link->token;
    $hash = hash('sha256', $token);

    $activePage = get(route('tv.show', $token))->assertOk()->assertHeader('Referrer-Policy', 'no-referrer');
    $deadPage = get(route('tv.show', 'not-a-token'))->assertOk()->assertHeader('Referrer-Policy', 'no-referrer');
    $activeData = get(route('tv.data', $token))->assertOk()->assertHeader('Referrer-Policy', 'no-referrer');
    $deadData = get(route('tv.data', 'not-a-token'))->assertNotFound()->assertHeader('Referrer-Policy', 'no-referrer');

    foreach ([$activePage, $deadPage, $activeData, $deadData] as $response) {
        // Symfony's response header bag appends `private` to a no-store response: both still mean no store.
        expect($response->headers->get('Cache-Control'))->toContain('no-store')->not->toContain('public');
    }

    expect($activeData->getContent())->not->toContain($token)
        ->not->toContain($hash)
        ->and($deadData->getContent())->not->toContain($hash)
        ->and($deadPage->getContent())->not->toContain($hash);

    // The active page carries the token of its own address (the capability), never its hash.
    expect($activePage->getContent())->toContain($token)->not->toContain($hash);
});

it('refuses the 61st data request in a minute with no board data (AC-6)', function () {
    $link = securityTvLink($this->user);

    for ($request = 1; $request <= 60; $request++) {
        get(route('tv.data', $link->token))->assertOk();
    }

    $refused = get(route('tv.data', $link->token))->assertStatus(429);

    expect($refused->getContent())->not->toContain('"steps"')
        ->not->toContain('"orders"')
        ->not->toContain('"production"');
});

it('writes nothing on a read: stock, units, batches, moves, orders, lines, statuses, prices and restocks stay as they are (AC-6, AC-10)', function () {
    $link = securityTvLink($this->user);
    $batch = $this->batches['B-0146'];

    ProductionUnit::factory()->create(['production_batch_id' => $batch->id]);
    $move = securityMove($this->user->workshop_id, $batch, ProductionBatchMoveKind::Forward, ProductionBatchMoveOutcome::Moved, 90);
    ProductRestock::factory()
        ->create(['workshop_id' => $this->user->workshop_id, 'units' => 4])
        ->forceFill(['production_batch_move_id' => $move->id])
        ->save();
    securityOrder($this->user, $this->jacket);

    $tables = ['product_size_stocks', 'production_units', 'production_batches', 'production_batch_moves', 'orders', 'order_lines',
        'order_line_sizes', 'product_restocks', 'products', 'clients', 'tv_links'];
    $before = securitySnapshot($tables);

    get(route('tv.show', $link->token))->assertOk();
    get(route('tv.show', 'not-a-token'))->assertOk();
    get(route('tv.data', $link->token))->assertOk();
    get(route('tv.data', 'not-a-token'))->assertNotFound();
    get(route('tv.show', $link->token))->assertOk();
    get(route('tv.data', $link->token))->assertOk();

    expect(securitySnapshot($tables))->toBe($before);
});

it('sends no phone, address, note, price, source, hand-set status or identity, and the page carries no board data (AC-6)', function () {
    $link = securityTvLink($this->user);
    securityOrder($this->user, $this->jacket);

    $data = get(route('tv.data', $link->token))->assertOk();
    $json = json_encode($data->json(), JSON_THROW_ON_ERROR);

    // Her name, her own city and the product names are allowed; nothing else of the order is.
    expect($json)->toContain('Amira Ben Salah')
        ->toContain('Tunis')
        ->toContain('Denim Jacket')
        ->not->toContain('22 333 444')
        ->not->toContain('ZZ-SECRET-NOTE')
        ->not->toContain('ZZ-SECRET-CITY')
        ->not->toContain('ZZ-SECRET-ADDRESS')
        ->not->toContain('987654')
        ->not->toContain('instagram')
        ->not->toContain('annuler');

    // The workshop has no name yet (S-46): its identity is proven absent by the key allow-list below.
    expect(securityKeys($data->json()))->not->toContain('id')
        ->not->toContain('order_id')
        ->not->toContain('client_id')
        ->not->toContain('product_id')
        ->not->toContain('colour_id')
        ->not->toContain('size_id')
        ->not->toContain('phone')
        ->not->toContain('note')
        ->not->toContain('total_price')
        ->not->toContain('delivery_city')
        ->not->toContain('delivery_address')
        ->not->toContain('source')
        ->not->toContain('order_status')
        ->not->toContain('workshop')
        ->not->toContain('workshop_name');

    // The page is the bare shell: the board fetches its data, so no client or product is in the HTML.
    $page = get(route('tv.show', $link->token))->assertOk();

    expect($page->getContent())->not->toContain('Amira Ben Salah')
        ->not->toContain('22 333 444')
        ->not->toContain('Denim Jacket');

    $deadPage = get(route('tv.show', 'not-a-token'))->assertOk();

    expect($deadPage->getContent())->not->toContain('Amira Ben Salah')
        ->not->toContain('Denim Jacket');
});
