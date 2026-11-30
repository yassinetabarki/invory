<?php

declare(strict_types=1);

use App\Models\Order;
use App\Models\User;
use Database\Seeders\DemoCatalogSeeder;
use Illuminate\Support\Facades\DB;
use Tests\Browser\Support\GoldenPathStep;

/*
|--------------------------------------------------------------------------
| Golden path of INV-4, INV-13 and INV-14: record an order from the New order page to the Orders list
|--------------------------------------------------------------------------
|
| A signed-in user with the demo products opens "New order", types a new client's phone first (the Client card answers "New client"),
| finds the Denim Jacket and the Denim Jeans 5-pocket with "Search products", counts 50 and 30 units on their grids of quantity per
| colour and size, writes the note and saves. The order's page opens with the toast, the Order tracker at 0 of 80 units delivered
| and the two product cards; the new order is then the first row of the Orders list. Runs on the throwaway database of
| RefreshDatabase, like the other browser tests.
*/

it('records an order through Search products and the colour grid, then finds it first on the Orders list', function () {
    GoldenPathStep::run('database: throwaway', function () {
        expect(DB::connection()->getDatabaseName())->toBe(':memory:');
    });

    $this->seed(DemoCatalogSeeder::class);
    $user = User::factory()->create();

    $page = visit('/login');
    $browser = $page->page();

    GoldenPathStep::run('sign in', function () use ($page, $browser, $user) {
        $browser->getByLabel('Email address', true)->fill($user->email);
        $browser->getByLabel('Password', true)->fill('password');
        $browser->getByRole('button', ['name' => 'Log in', 'exact' => true])->click();
        $page->assertPathIs('/dashboard');
    }, $page);

    GoldenPathStep::run('new order: the three cards, the client found by phone', function () use ($page, $browser) {
        $page->navigate(route('orders.create', absolute: false));
        $page->assertSee('New order');

        // INV-4: Client, Products and Details, in that order; the Client card opens with Phone, before Name and City.
        $page->assertScript(<<<'JS'
        (() => {
            const form = document.querySelector('form');
            const cards = Array.from(form.querySelectorAll('h2')).map((heading) => heading.innerText.trim());
            const client = Array.from(form.querySelectorAll('section'))
                .find((section) => section.querySelector('h2')?.innerText.trim() === 'Client');
            const first = client?.querySelector('input');
            return [cards.join(' | '), first?.type, first?.labels?.[0]?.innerText.trim()].join(' ; ');
        })()
        JS, 'Client | Products | Details ; tel ; Phone');

        // INV-12: the phone finds the client; a number that isn't one of yours says so, and Name and City stay.
        $browser->getByLabel('Phone', true)->fill('71 234 567');
        $browser->getByLabel('Name', true)->focus();
        $page->assertSee("New client. 71 234 567 isn't one of your clients yet.");
        $browser->getByLabel('Name', true)->fill('Boutique Lina');
        $browser->getByLabel('City', true)->fill('Tunis');

        $page->assertSee('No products on this order yet');
    }, $page);

    GoldenPathStep::run('new order: add the Denim Jacket and count 50 units', function () use ($page, $browser) {
        // INV-13, AC-1: Search products finds it, "Add to order" puts it on the order.
        $browser->getByRole('searchbox', ['name' => 'Search products', 'exact' => true])->fill('Denim Jacket');
        $page->assertSee('1 product found');
        $browser->getByRole('button', ['name' => 'Add Denim Jacket to this order', 'exact' => true])->click();

        $page->assertSee('On this order · 1 product');

        // INV-13, AC-2: a field per colour and size, the demo shelf empty, White S 10 · M 20 · L 15 · XL 5.
        $grid = $browser->getByRole('table', ['name' => 'Quantity per colour and size · Denim Jacket', 'exact' => true]);
        expect($grid->getByRole('columnheader')->allTextContents())->toBe(['Colour', 'XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', 'Total']);
        expect($grid->getByRole('rowheader', ['name' => 'White', 'exact' => true])->isVisible())->toBeTrue();
        expect($grid->getByText('Out of stock', true)->count())->toBe(7);

        foreach (['S' => '10', 'M' => '20', 'L' => '15', 'XL' => '5'] as $size => $units) {
            $grid->getByLabel("White {$size}", true)->fill($units);
        }

        $page->assertSee('Total 50 units');
    }, $page);

    GoldenPathStep::run('new order: add the Denim Jeans 5-pocket and count 30 units', function () use ($page, $browser) {
        $browser->getByRole('searchbox', ['name' => 'Search products', 'exact' => true])->fill('Denim Jeans 5-pocket');
        $page->assertSee('1 product found');
        $browser->getByRole('button', ['name' => 'Add Denim Jeans 5-pocket to this order', 'exact' => true])->click();

        $grid = $browser->getByRole('table', ['name' => 'Quantity per colour and size · Denim Jeans 5-pocket', 'exact' => true]);

        foreach (['S' => '5', 'M' => '10', 'L' => '10', 'XL' => '5'] as $size => $units) {
            $grid->getByLabel("White {$size}", true)->fill($units);
        }

        $page->assertSee('Total 30 units')
            ->assertSee('On this order · 2 products')
            ->assertSee('Total on this order · 80 units · 2 products');
    }, $page);

    GoldenPathStep::run('new order: the note, then Save order', function () use ($page, $browser) {
        $browser->getByLabel('Note (optional)', true)->fill('Deliver before 30 Oct, in 2 boxes');
        $browser->getByRole('button', ['name' => 'Save order', 'exact' => true])->click();

        $page->assertSee('Order recorded. Boutique Lina is now one of your clients.');
        $page->assertPathIs(route('orders.show', Order::query()->firstOrFail(), false));
    }, $page);

    GoldenPathStep::run('order page: the tracker and the two product cards at nothing delivered', function () use ($page) {
        // INV-14, AC-1: the deferred tracker lands at 0 of 80; its four tiles and the two cards hold the server's figures.
        $page->assertSee('Ordered ')
            ->assertSee('2 products · 80 units')
            ->assertSee('0 of 80 units delivered');

        // The tiles are read as one innerText each: their label and figure are two elements with no whitespace between them in the DOM.
        $page->assertScript(<<<'JS'
        Array.from(document.querySelectorAll('ul[aria-label="Units of this order"] > li'))
            .map((tile) => tile.innerText.replace(/\s+/g, ' ').trim())
            .join(' | ')
        JS, 'To deliver 80 units | Delivered 0 units | Cancelled 0 units | Total 80 units ordered');

        $page->assertSee('0 of 50 delivered')
            ->assertSee('0 of 30 delivered');
    }, $page);

    GoldenPathStep::run('orders list: the new order is the first row', function () use ($page) {
        $page->navigate(route('orders.index', absolute: false));

        // The client cell (name and note) and the row's five figures: Products, Ordered, To deliver, Delivered, Status.
        // The date is left out, so the test runs on any day whatever the locale's date format.
        $page->assertScript(<<<'JS'
        (() => {
            const row = document.querySelector('table tbody tr');
            if (!row) {
                return '';
            }

            const cells = Array.from(row.querySelectorAll('td'));
            const client = cells[0];
            const name = client?.querySelector('p')?.innerText.trim() ?? '';
            const note = client?.querySelector('p[title]')?.innerText.trim() ?? '';
            const figures = cells.slice(1, 6).map((cell) => cell.innerText.replace(/\s+/g, ' ').trim());

            return `${name} || ${note} || ${figures.join(' | ')}`;
        })()
        JS, 'Boutique Lina || Deliver before 30 Oct, in 2 boxes || 50 × Denim Jacket (White S 10 · M 20 · L 15 · XL 5) 30 × Denim Jeans 5-pocket (White S 5 · M 10 · L 10 · XL 5) | 80 | 80 | 0 | Not started');

        $page->assertNoJavaScriptErrors();
    }, $page);
});
