---
id: INV-19
title: The orders golden path runs against today's New order page
type: tech
phase: Colour × size variants
priority: Should
size: S
status: Done
created: 2026-11-30
tags:
  - tech
  - tests
---

# INV-19 · The orders golden path runs against today's New order page

> [!abstract] Description
> The browser test that walks the orders flow, `tests/Browser/OrderGoldenPathTest.php`, has been red since INV-13 (`39647ce`). It clicks
> an **Add product** button that the New order page no longer has: INV-13 replaced the product picker with **Search products** and a
> quantity grid per colour and size, and INV-14 replaced the order page's cutting controls with the **Order tracker** and **Mark
> delivered** / **Cancel units**. Browser tests are not part of `composer test`, so nothing in the normal local checks flagged it; the
> CI **golden path** job has simply stayed red. This item rewrites the test against the page users meet today, so it proves the orders
> path that actually exists — the phone finds or creates the client, Search products, a quantity per colour and size, save, then the
> order page and the Orders list — instead of a flow that was removed two stories ago. Nothing in the app changes: this is a test-only
> item whose point is that the end-to-end check is honest again and CI has no failing browser test.

> [!info] How it works today
> - `tests/Browser/OrderGoldenPathTest.php` fails at line 43, on `getByRole('button', ['name' => 'Add product', 'exact' => true])`.
>   The New order page has no such button: its Products card has a `Search products` box (`Search products` label, placeholder
>   `Name, SKU, colour or barcode`) and each search result has an `Add to order` button whose accessible name is
>   `Add <product> to this order`.
> - The rest of the file is stale in the same way. It fills `Line 1` and `Line 2` groups with a `Product` combobox (gone; the grid's
>   fields are named `White S`, `White M`, …), expects `0 of 80 shipped` and a `Start cutting · Denim Jacket` dialog (gone; the order
>   page now has a deferred `Order tracker` and product cards with `Mark delivered` / `Cancel units`), drives a 1024 px table check and a
>   material-stock check that depended on that cut, then reads the old Orders list columns (66 to start, 14 in cutting, 0 ready,
>   0 shipped). Fixing only line 43 would just move the failure to the next stale block.
> - Browser tests sit outside `composer test`: the Pest setup runs `tests/Feature`, `tests/Unit` and `tests/Arch`; `tests/Browser` runs
>   only through `composer test:browser` (`php artisan test tests/Browser --compact`), which is what the CI job `golden path` runs.
>   Nothing in the normal local gates flags a red browser test, so the job has stayed red without blocking a release.
> - The current New order page, in the order a user meets it: the `Client` card (hint `A phone number belongs to one client. If it is
>   already one of your clients, the order goes to them.`), with `Phone` before `Name` and `City`; a new number shows
>   `New client. 71 234 567 isn't one of your clients yet.` Then `Products` (hint `Search what the client wants, check what is in stock,
>   then add it.`), the empty state `No products on this order yet`, the `Search products` box, results (`1 product found`,
>   `In stock 0 units`, `Add to order`), then `On this order · 1 product` and the table `Quantity per colour and size · Denim Jacket`
>   (columns `Colour`, `XS`, `S`, `M`, `L`, `XL`, `XXL`, `XXXL`, `Total`; one field per colour and size, with `Out of stock` under it
>   when the shelf is empty) and `Total 50 units`. The band under the products reads `Total on this order · 80 units · 2 products`;
>   `Details` holds `Order date` and `Note (optional)`; the button is `Save order`.
> - After saving, the order page reads `Ordered <date> · 2 products · 80 units` and shows the toast
>   `Order recorded. Boutique Lina is now one of your clients.` The deferred `Order tracker` then reads `0 of 80 units delivered` and
>   its four tiles read `To deliver 80 units`, `Delivered 0 units`, `Cancelled 0 units` and `Total 80 units ordered`; each product
>   card reads `0 of 50 delivered` / `0 of 30 delivered`. The Orders list's first row holds
>   `Boutique Lina` and the note, the product lines `50 × Denim Jacket (White S 10 · M 20 · L 15 · XL 5)` and
>   `30 × Denim Jeans 5-pocket (White S 5 · M 10 · L 10 · XL 5)`, then `80` ordered, `80` to deliver, `0` delivered and `Not started`.
> - The demo seed the test uses, `DemoCatalogSeeder`, gives `Denim Jacket` (`PRD-JKT-001`) and `Denim Jeans 5-pocket` (`PRD-JNS-005`)
>   one colour (White), the Apparel sizes XS to XXXL and no finished stock. The test therefore sees `Out of stock` under every grid
>   cell and `Mark delivered` is disabled on the order page until something is produced; that is the right data for an order-recording
>   golden path and no stock needs to be seeded.

## Acceptance criteria

- [x] **AC-1 · It passes on today's `main`.** `php artisan test tests/Browser/OrderGoldenPathTest.php --compact` ends with `1 passed`,
  with no `skip`, `markTestSkipped` or commented-out test body in the file; `composer test:browser` (the CI `golden path` job's
  command) ends with `8 passed` after `npm run build`. ✅ 2026-11-30 · 704a2d1
- [x] **AC-2 · It proves the New order page as it is today.** The test signs in, opens `New order`, sees the three cards in the order
  `Client`, `Products`, `Details`, with `Phone` as the Client card's first field. It fills `Phone` `71 234 567` first and sees
  `New client. 71 234 567 isn't one of your clients yet.`, then `Name` `Boutique Lina` and `City` `Tunis`. Under `Search products` it
  finds `Denim Jacket` and `Denim Jeans 5-pocket` (`1 product found` each), presses `Add to order` on each, and sees
  `On this order · 2 products`. The jacket's grid is named `Quantity per colour and size · Denim Jacket`, has the columns `Colour`,
  `XS`, `S`, `M`, `L`, `XL`, `XXL`, `XXXL`, `Total` and a `White` row; the test fills `White S` 10, `White M` 20, `White L` 15,
  `White XL` 5 (jeans: 5, 10, 10, 5) and reads `Total 50 units`, `Total 30 units` and
  `Total on this order · 80 units · 2 products`. ✅ 2026-11-30 · 704a2d1
- [x] **AC-3 · It checks the saved order and the list, not only the click.** `Save order` lands on the order's page with the toast
  `Order recorded. Boutique Lina is now one of your clients.`, the header `Ordered … · 2 products · 80 units`, the `Order tracker`
  `0 of 80 units delivered` with its four tiles `To deliver 80 units`, `Delivered 0 units`, `Cancelled 0 units` and
  `Total 80 units ordered`, and the product cards `0 of 50 delivered` and `0 of 30 delivered`. On `Orders`, the first row holds
  `Boutique Lina` and `Deliver before 30 Oct, in 2 boxes`, the two product lines
  `50 × Denim Jacket (White S 10 · M 20 · L 15 · XL 5)` and `30 × Denim Jeans 5-pocket (White S 5 · M 10 · L 10 · XL 5)`, then `80`
  ordered, `80` to deliver, `0` delivered and `Not started`; the test ends with `assertNoJavaScriptErrors()`. ✅ 2026-11-30 · 704a2d1
- [x] **AC-4 · It is not weakened, skipped or deleted.** The file stays `tests/Browser/OrderGoldenPathTest.php`, keeps one golden-path
  `it(...)`, wraps each step in `GoldenPathStep::run`, and asserts the client lookup, the search results, both grids, the save, the
  order page and the first list row. A version that only opens the page, or skips a step, fails this criterion. ✅ 2026-11-30 · 704a2d1
- [x] **AC-5 · The CI golden-path job has nothing left to fail on from this test.** `composer test:browser` is the job's command and
  passes 8 of 8 locally; no other browser test is edited and the job has no other known red test. On the next push the `golden path`
  job is green. If another browser test fails for a reason outside this card, the delivery report names it; it is not hidden or skipped.
  ✅ 2026-11-30 · 704a2d1
- [x] **AC-6 · No app change.** Only `tests/Browser/OrderGoldenPathTest.php` changes. `composer test`, `npx vp test`, `npm run check`,
  `npm run types:check` and `npm run build` stay green; no route, prop, Resource, `resources/js/types/domain.ts` or screen wording
  changes. ✅ 2026-11-30 · 704a2d1

---

## Technical work
> [!warning] Complex · CRITICAL · frontend (browser test) · 1 commit
> Tech-lead · 2026-11-30 · approved 2026-11-30; delivered 704a2d1
> Why complex: the change is one file, but its whole value is what it asserts; the stale test is wrong in both halves, and choosing what
> the orders golden path must prove (and what belongs to the Progress test) is a coverage decision worth recording, not a mechanical
> edit.

### In short
The test is rewritten in place, not patched at line 43. It walks the screen as it is today: sign in, open New order, type the client's
phone first and see the new-client note, find each demo product with Search products, add it, fill the colour and size grid, read the
totals, save, then check the toast, the order page's tracker and the first Orders row. The old second half is not recreated: INV-14
removed Start cutting from the order page, Start batch on Progress already has its own browser test, and the demo products have no
finished stock for Mark delivered. One file, one commit, no app code; because the CI job runs the whole `tests/Browser` folder, the
review runs `composer test:browser` after a fresh build, not just the one file.

### Steps

| Step         | What it does                                   | Proves                             | Lane     | Who      | Size       |
| ------------ | ---------------------------------------------- | ---------------------------------- | -------- | -------- | ---------- |
| **INV-19-a** | Rewrite the orders golden path on today's page | AC-1, AC-2, AC-3, AC-4, AC-5, AC-6 | CRITICAL | Frontend | ~200 lines |

Every step keeps `composer test`, `npx vp test`, `npm run check`, `npm run types:check` and `npm run build` green. This step also runs
`composer test:browser` (8 tests, the CI job's command) after `npm run build`; no PostgreSQL parity run is needed (no database change).

#### INV-19-a · Rewrite the orders golden path on today's page
**Commit:** `test(orders): the golden path records an order through search and the colour grid (INV-19)`

**Tests**
- The rewritten file: 1 browser test, 1 passed (`php artisan test tests/Browser/OrderGoldenPathTest.php --compact`).
- `composer test:browser`: 8 tests, all passed (7 files; `MaterialColourStockGoldenPathTest` runs twice). This is the CI `golden path`
  job's command; run it after `npm run build`.
- The other gates: `composer test`, `npx vp test`, `npm run check`, `npm run types:check`, `npm run build`, all green.
- No PostgreSQL parity (no database change).

**What the test does** (all wording is the screen's current wording, quoted in AC-2 and AC-3)
1. Keep the throwaway-database check (`expect(DB::connection()->getDatabaseName())->toBe(':memory:')`), seed
   `DemoCatalogSeeder` and create one `User`; sign in with `Email address` / `Password` / `Log in` as the other browser tests do.
2. `navigate(route('orders.create', absolute: false))`; `assertSee('New order')`.
3. Assert the card order (`Client`, `Products`, `Details`) and that the Client card's first input is `Phone` (`type="tel"`). Fill
   `Phone` `71 234 567`, then `Name` `Boutique Lina`, then `City` `Tunis`; assert
   `New client. 71 234 567 isn't one of your clients yet.` (the phone lookup's answer).
4. In `Products`, assert `No products on this order yet`; fill the `Search products` searchbox with `Denim Jacket`; assert
   `1 product found`; click the button named `Add Denim Jacket to this order`.
5. In the `Denim Jacket` region, assert the table `Quantity per colour and size · Denim Jacket` and its column headers (`Colour`,
   `XS`, `S`, `M`, `L`, `XL`, `XXL`, `XXXL`, `Total`); assert the `White` row and at least one `Out of stock` (the demo shelf is
   empty); fill `White S` 10, `White M` 20, `White L` 15, `White XL` 5; assert `Total 50 units` and `On this order · 1 product`.
6. Search `Denim Jeans 5-pocket`; assert `1 product found`; click `Add Denim Jeans 5-pocket to this order`; in its region fill
   `White S` 5, `White M` 10, `White L` 10, `White XL` 5; assert `Total 30 units`, `On this order · 2 products` and
   `Total on this order · 80 units · 2 products`.
7. In `Details`, fill `Note (optional)` with `Deliver before 30 Oct, in 2 boxes`; press `Save order`.
8. After `Save order`, wait for the toast, then assert the path (the order exists by then, so `Order::query()->firstOrFail()` is
   safe), `2 products · 80 units`, `0 of 80 units delivered`, the four tracker tiles (`To deliver 80 units`, `Delivered 0 units`,
   `Cancelled 0 units`, `Total 80 units ordered`) and `0 of 50 delivered` / `0 of 30 delivered`.
9. Navigate to `Orders`; assert the first row's cells 1–5 (Products, Ordered, To deliver, Delivered, Status) exactly, and that the
   client cell holds `Boutique Lina` and the note; end with `assertNoJavaScriptErrors()`.

**What to remove:** the `Add product` click, the `Line 1` / `Line 2` groups and their `Product` combobox, the `Start cutting` dialog
and its 1024 px block, the material-stock-after-cutting step, and the old list slice (1–9). Update the file's header comment to the
current stories (INV-4, INV-13, INV-14) and the `it(...)` title; do not leave the old body commented out. Keep `GoldenPathStep::run`
around each step so a failure names the step and keeps the screenshot.

**Do not change:** `tests/Browser/Support/GoldenPathStep.php`, the other browser tests, app code or copy, `DemoCatalogSeeder`, or CI.
The test reads the screen as it is; if a label or accessible name it needs is missing, stop and report it rather than changing the
screen to fit the test.

> [!example]- Files (1)
> - `tests/Browser/OrderGoldenPathTest.php`

### Contract (frozen before dispatch)
No change to routes, props, `resources/js/types/domain.ts` or app code. The frozen part is the screen contract the test reads:
- `orders.create` renders the `New order` page with the `Client`, `Products` and `Details` cards, `Phone` first in the Client card,
  the `Search products` box and the colour × size grid; `orders.show` renders the header, the deferred `Order tracker` and the product
  cards; `orders.index` renders the `Orders` table.
- The test uses accessible names and visible wording, not CSS classes; the names are quoted in AC-2 and AC-3.
- The demo seed gives the two products one colour (White), the Apparel sizes XS to XXXL and no finished stock.

### Decisions
- **Rewrite in place; never skip or delete.** The file keeps its path, its one `it(...)` and the `GoldenPathStep` wrapper. A skipped
  test would make CI green without proving anything, which is worse than the current red one.
- **Keep the same two demo products and quantities** (jacket 50 + jeans 30 = 80) so the order figures stay continuous with the old
  path and no new fixtures are needed. One colour (White) is enough to prove the grid's colour column and per-size entry; the
  multi-colour grid is covered by `order-form.test.tsx` (Black, Indigo and Light wash) and the order feature tests.
- **Do not recreate the cutting half.** `Start cutting` left the order page with INV-14; `Start batch` on Progress is covered by
  `MaterialColourStockGoldenPathTest` (desktop and 375 px), and `Mark delivered` needs finished stock that the demo data does not have.
  Seeding stock just to enable it would turn an order-recording path into a second production flow.
- **Read the Orders list by column position 1–5 and the client cell, not the date**, so the test runs on any day and does not depend on
  the locale's date format.
- **CRITICAL lane.** This is the only end-to-end guard of the orders screen and the only known red browser test; the review reads the
  assertions and runs the whole browser suite, not just the focused file.
- **Coverage settled by the product-owner (2026-11-30).** The path stops at recording → order page/tracker → Orders list, and one colour
  (White) is enough; the cutting and multi-colour browser scenarios stay out, as decided above.

### Order
One wave: the frontend developer writes INV-19-a. The tech-lead runs the build, the focused test and `composer test:browser`, reviews
with the full checklist (CRITICAL), then the human commits. No backend and no second wave.

### Risks
- **A green test that checks too little.** → AC-2 and AC-3 name the client note, the search results, both grids, the totals, the toast,
  the tracker, the product cards and the list row; the review reads the test against them, not only the result line.
- **The browser test is outside `composer test`.** → Run `composer test:browser`, the CI job's exact command (8 tests), not only the
  focused file.
- **Stale built assets.** → Run `npm run build` before the browser suite; CI builds in `composer setup`. A stale bundle would test the
  old screen.
- **Async search and deferred tracker.** → Use role/label queries and `$page->assertSee(...)` on the pending page (it retries); no
  `sleep`. The search debounce is 250 ms and the tracker is a deferred prop.
- **Demo-seed assumptions** (White first, Apparel sizes XS–XXXL, no finished stock). → Use exactly those values; if the demo seeder
  changes, the test changes with it.
- **Date or locale wording.** → Assert `Ordered …` and the stable figures, never the formatted date.
- **The old cutting coverage is dropped.** → Start batch is covered by `MaterialColourStockGoldenPathTest`, and `Mark delivered` needs
  finished stock the demo data does not have; this card proves the order-recording path, not a second production flow.
- **Test copy drift.** → The screen is the source of truth; a missing label is a stop-and-report, not a reason to change the app.
