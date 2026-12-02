---
id: INV-39
title: Order delivery and prices
type: feature
phase: Colour × size variants
priority: Should
size: M
status: Done
created: 2026-12-01
tags:
  - story
  - orders
---

# INV-39 · Order delivery and prices

> [!abstract] Description
> As a **workshop owner**, I want **the order to hold where it ships and what it is worth**, so that **the order page shows the delivery
> City and Address and the total price, and the wider grid can later show them without recomputing anything**.
> It adds the per-order **City** (prefilled from the client's city, then saved on the order) and **Address 1**, the **price snapshot**
> (each line's unit price at save, the stored order total and a `prices_saved_at` marker), the read-only form prices, and the order
> page price/**Deliver to**. The screens are in the approved [INV-32 UI card](INV-32-orders-grid-ui.md), amended 2026-12-02, and the
> [design record](../design/specs/INV-32-orders-grid.md).
> This is the first half of the old INV-38, split on 2026-12-01. The wider Orders grid — eleven columns, pinned scroll, sorting, phone
> card — is **INV-38**, built after this card; this card's criteria do not depend on it. INV-32's Order status pill and filters are
> already built and unchanged.
> The demo catalogue stays untouched; the tests set the card's example (Boutique Lina, Indigo, jacket **TND 89.000**, jeans
> **TND 69.000**, total **TND 6,520.000**, Instagram, Tunis/12 Rue de Marseille). It adds no typed price, discount, deposit or delivery
> fee, and changes no stock, unit, sale, note or tracker.
> The human approved this card and the length errors **City must be 60 characters or fewer.** / **Address 1 must be 200 characters or
> fewer.** on 2026-12-01; the Technical work was approved the same day. The human accepted the delivered card after the click-through on
> 2026-12-02; it is `Done`. The b step's stale-marker race was fixed under the lock with a regression test, and the seven UX findings
> were closed in `7288f51`; the screens follow the INV-32 UI card amended 2026-12-02.

> [!info] How it works today
> The order form has Client, Order date, Note and (INV-32) **Order status**; the order page has the client line and the Order tracker.
> Neither has a delivery City or Address 1, and an order has no price: products have an optional selling price, but orders store none.
> The client's city, phone and source live on the client; the order page currently shows the client's own city.
> Example: Boutique Lina, 15 Oct 2026, 2 products, 80 units, no address, no price. The demo catalogue is White with the jeans at
> 79.000; the tests set the card's Indigo/89/69 example, and the demo stays as it is.

## Acceptance criteria

- [x] **AC-1 · The delivery City and Address 1.** **New order** and **Edit order** have **City** and **Address 1** in **Details**, both
  optional. **New order** starts the City with the client's city and follows the client's city until the owner edits the City; clearing
  the phone or an unknown number leaves the last City in place; **Edit order** keeps the saved City when the client changes, and only the
  owner changes it. **City** holds up to 60 characters, **Address 1** up to 200; a longer value shows **City must be 60 characters or
  fewer.** or **Address 1 must be 200 characters or fewer.** under its field. Saving Boutique Lina with City **Tunis** and Address
  **12 Rue de Marseille** stores both; an empty value is stored empty and the order page shows no **Deliver to** line when both are empty.
  The client's own city stays on her page.
  ✅ 2026-12-02 · a 3fd791b, b 5bc2087, d 69e95b6, fix 7288f51
- [x] **AC-2 · The price snapshot.** With the Denim Jacket's selling price **TND 89.000** and the Denim Jeans 5-pocket's **TND 69.000**,
  an order of 50 + 30 units saved now stores the line prices `89.0000` and `69.0000`, and the order total **TND 6,520.000** (stored at
  scale 4; displayed with TND's 3 digits). A later product price change leaves the order at **TND 6,520.000**. A product with no selling
  price stores no line price and is left out; if no line has a price, the order has **No price**; 0 is a real price, **TND 0.000**. An
  order with some priced and some unpriced lines has the priced sum, and the unpriced line reads **No price**. A line removed from the
  order no longer contributes; the total is the sum of the lines still on it; a line added later takes its price when the order is saved
  again. Editing keeps the prices already saved; a quantity change recalculates the line from its saved unit price and the new quantity,
  and the saved unit price does not change.
  ✅ 2026-12-02 · a 3fd791b, b 5bc2087, c 78746e8
- [x] **AC-3 · The old-order marker and the saved null.** An order recorded before this card has no price and no `prices_saved_at`
  marker; its first save takes the products' prices at that moment and sets the marker. Once an order has been saved under this card, a
  line with no price stays **No price** even if the product later gets a price. There is no typed price, discount, deposit or delivery
  fee; the screen never computes money.
  ✅ 2026-12-02 · a 3fd791b, b 5bc2087, c 78746e8
- [x] **AC-4 · The form prices.** In **Edit order**, each product line shows its saved unit price (e.g. **TND 89.000**) or **No price**;
  the **Total price** in **Details** is read-only, the saved total or **No price**. In **New order**, each line shows the product's
  current selling price or **No price**, and there is no total until the order is saved. The Products band reads **Prices are saved with
  the order.** The form never adds or multiplies money and never accepts a price.
  ✅ 2026-12-02 · c 78746e8, d 69e95b6, fix 7288f51
- [x] **AC-5 · The order page price and Deliver to.** The order page's description ends with **TND 6,520.000** or **No price**. When
  some lines are priced and some are not, a muted line under the description reads **1 product has no price.** or **N products have no
  price.** (plural for more than one); each product card shows its line unit price (e.g. **TND 89.000**) or **No price** in its price
  row. The **Deliver to** line reads **Tunis · 12 Rue de Marseille** when both are set; when only one is set it shows that value alone,
  with no dangling **·**; it is absent only when both are empty. The client's own city is not on the order page (it stays on her page).
  The Order tracker is unchanged. The delivery fields and price snapshot change no stock, unit, sale, note or tracker.
  ✅ 2026-12-02 · c 78746e8, e e093725

## Technical work
> [!warning] Complex · CRITICAL · backend + frontend · 5 commits
> Tech-lead · 2026-12-01 · approved 2026-12-01 · delivered 2026-12-02 (e093725, 7288f51)
> Why complex: it adds a money snapshot and a migration, changes what every order save writes to its lines, and carries the result
> through the API, the order form and the order page. The card's **M** holds: the 2026-12-01 split left the data and money half here,
> and the five commits keep each step reviewable.

### In short
The order first gains its own delivery City and Address 1, plus a price snapshot on every line and on the order. The server takes each
product's selling price at save, stores it as the line's `unit_price`, sums the saved unit prices × the quantities on the order into
`total_price`, and refreshes `prices_saved_at` on every save; an order saved before this card takes prices on its next save, while a line
saved without a price stays **No price**. The payload then carries the delivery fields, the total and the unpriced count to the form and
the order page. The form gets City and Address 1 (City starts as the client's city and follows her until edited; a cleared or unknown
phone keeps the last City; Edit keeps the saved City), shows each line's server price or **No price**, and an Edit-only read-only total.
The order page adds the total/No price, the muted **1 product has no price.** / **N products have no price.** line, each card's line price,
and **Deliver to**; the client's own city leaves the order page. Money is always a decimal string summed with `Brick\Math\BigDecimal`;
the screens format the server's strings and never compute.

### Steps

| Step        | What it does                                               | Proves                       | Lane     | Who                | Size       |
| ----------- | ---------------------------------------------------------- | ---------------------------- | -------- | ------------------ | ---------- |
| **INV-39-a** | The delivery and price snapshot columns                    | AC-1, AC-2, AC-3             | CRITICAL | Backend            | ~200 lines |
| **INV-39-b** | The price snapshot and the delivery fields on save         | AC-1, AC-2, AC-3             | CRITICAL | Backend            | ~380 lines |
| **INV-39-c** | The delivery/price payload and the TS contract             | AC-2, AC-3, AC-4, AC-5       | CRITICAL | Backend + FE types | ~180 lines |
| **INV-39-d** | City, Address 1 and the prices in the order form           | AC-1, AC-4                   | CRITICAL | Frontend           | ~340 lines |
| **INV-39-e** | The order page price/Deliver to and the browser path       | AC-5                         | CRITICAL | Frontend + browser | ~260 lines |

Every step keeps `composer test`, `npx vp test`, `npm run check`, `npm run types:check` and `npm run build` green. The database steps
(`INV-39-a` and `INV-39-b`) and the final delivery also run `composer test:pgsql`; the browser suite runs at `INV-39-e`. Line estimates are
production code; the tests add roughly the same.

#### INV-39-a · The delivery and price snapshot columns
**Commit:** `feat(orders): delivery fields and price snapshot columns (INV-39-a)`

**Tests**
- `OrderDeliveryPriceMigrationTest`: the new columns exist with their types and are all nullable; an existing order and its line keep
  null delivery values, no price and no marker; `down()` removes the columns and the PostgreSQL checks, and `up()` restores them.
- PostgreSQL only: the database refuses a negative `total_price` or `unit_price`; null and `0.0000` are accepted.
- `OrderSchemaTest`: the full `ordersMigration()` rollback/up round trip carries the new columns; the F-60 chain keeps working.
- No browser test yet.

**What to build**
- Migration `2026_12_01_100000_add_order_delivery_and_prices.php`:
  - `orders.delivery_city` string(60) nullable; `orders.delivery_address` string(200) nullable.
  - `orders.total_price` decimal(20,4) nullable; `orders.prices_saved_at` timestamp nullable. The marker distinguishes an order saved
    before this card (null → its next save takes prices) from an order whose saved line truly has no price.
  - `order_lines.unit_price` decimal(12,4) nullable (the product's selling price at save; null means **No price**).
  - PostgreSQL checks `orders_total_price_check (total_price IS NULL OR total_price >= 0)` and
    `order_lines_unit_price_check (unit_price IS NULL OR unit_price >= 0)`. No defaults, no backfill: every existing order and line stays
    null. No new index: this card adds no sort or filter on delivery or money.
  - `down()` drops the checks first (PostgreSQL), then the columns: lines, then orders.
- `App\Models\Order`: `delivery_city` and `delivery_address` in `#[Fillable]` (the Actions set them from validated input);
  `total_price` cast `decimal:4`, `prices_saved_at` cast `datetime`. `total_price`, `prices_saved_at` and `OrderLine.unit_price` are never
  mass-assignable: only `SnapshotOrderPrices` writes them. Document all five properties in the model docblocks.
- `App\Models\OrderLine`: cast `unit_price` to `decimal:4`; no fillable entry.
- `tests/Pest.php`: add `orderDeliveryPriceMigration()`; make `ordersMigration()` carry it after the order-status migration — `up()`
  orders → status → delivery/prices, `down()` delivery/prices → status → orders — so every hand-kept F-60 rollback caller keeps working.
  Update the helper's comment. Update `OrderSchemaTest`.

> [!example]- Files (6)
> - `database/migrations/2026_12_01_100000_add_order_delivery_and_prices.php`
> - `app/Models/Order.php`
> - `app/Models/OrderLine.php`
> - `tests/Pest.php`
> - `tests/Feature/Orders/OrderSchemaTest.php`
> - `tests/Feature/Orders/OrderDeliveryPriceMigrationTest.php`

#### INV-39-b · The price snapshot and the delivery fields on save
**Commit:** `feat(orders): snapshot the prices and save the delivery fields (INV-39-b)`

**Tests**
- `OrderPricesTest` (unit, pure PHP): 50 × `89.0000` + 30 × `69.0000` = `6520.0000`; a null line is left out; all null → null; one null
  beside one priced line → the priced sum; `0.0000` is a real price (`0.0000`, not null); the result is always scale 4; a malformed or
  negative price throws.
- `OrderPriceSnapshotTest` (feature, posting the order routes with the demo jacket at 89 and the jeans set to 69 in the test): the saved
  lines hold `89.0000` / `69.0000` and the order holds `6520.0000`; a later product price change leaves both unchanged; `prices_saved_at`
  is set. A product with no selling price stores null and is left out; an all-unpriced order has a null total; a partial order has the
  priced sum; a new line added on Edit takes the current price while the existing line keeps its saved price; a removed line no longer
  contributes; a quantity change recalculates from the saved unit price and the new quantity, and the saved unit price does not change; an
  order created before this card (`prices_saved_at` null, line prices null) takes the current prices on its next save and gets the marker;
  a line saved with null stays null even if the product later gets a price, including after a quantity change; `prices_saved_at` is
  refreshed on every save, including a note/address-only save with no money movement.
- `OrderWriteTest`: City and Address 1 are stored; an empty value is stored null; 60/200 characters pass; 61/201 fail with exactly **City
  must be 60 characters or fewer.** / **Address 1 must be 200 characters or fewer.**; a tampered `total_price`, `prices_saved_at` or
  `unit_price` in the payload is ignored; changing the client on Edit does not change the saved City.
- `OrdersNeverTouchStockTest` and the existing write tests stay green: the snapshot writes order data only.

**What to build**
- `app/Domain/Orders/OrderPrices.php` (new, pure PHP): `lineTotal(?string $unitPrice, int $quantity): ?string` and
  `total(iterable $lines): ?string` (`unit_price` + `quantity`). Null prices are skipped; no priced line → null; the sum keeps scale 4;
  `Brick\Math\BigDecimal` only, no floats and no `round()`. It reuses `App\Domain\Costing\Decimals::parseNonNegative()` so a malformed
  or negative value is refused. A quantity below 1 is refused.
- `app/Actions/Orders/SnapshotOrderPrices.php` (new): called inside the order transaction after `SyncOrderLines`. It receives the saved
  line prices keyed by product id and whether the order already had the marker (captured before the sync), reloads the current lines with
  their products (soft-deleted included), and for each line keeps the saved `unit_price` when the marker was set and the product was
  already on the order; otherwise (first snapshot, or a new line) it takes the product's current `selling_price`. A saved null stays null.
  It writes `order_lines.unit_price`, computes `orders.total_price` through `OrderPrices`, and stamps `prices_saved_at` with the save's
  moment: every save refreshes it, including a save that only changes the note or the address.
- `RecordOrder`: carry `delivery_city`/`delivery_address` with `Arr::only`, then call the snapshot after the lines are synced.
- `UpdateOrder`: capture the saved line prices and the marker *before* `SyncOrderLines`, carry the delivery fields, sync the lines, then
  call the snapshot. The product rows are already locked by the sync; the snapshot reads the locked selling prices.
- `StoreOrderRequest` (inherited by `UpdateOrderRequest`): `delivery_city` nullable string max 60, `delivery_address` nullable string
  max 200, with the card's exact messages. No price field is accepted from the client.
- No stock, unit, sale, note or tracker write.

> [!example]- Files (8)
> - `app/Domain/Orders/OrderPrices.php`
> - `app/Actions/Orders/SnapshotOrderPrices.php`
> - `app/Actions/Orders/RecordOrder.php`
> - `app/Actions/Orders/UpdateOrder.php`
> - `app/Http/Requests/Orders/StoreOrderRequest.php`
> - `tests/Unit/Domain/Orders/OrderPricesTest.php`
> - `tests/Feature/Orders/OrderPriceSnapshotTest.php`
> - `tests/Feature/Orders/OrderWriteTest.php`

#### INV-39-c · The delivery/price payload and the TS contract
**Commit:** `feat(orders): the delivery and price payload and types (INV-39-c)`

**Tests**
- `OrderPageTest`/`OrdersIndexTest`: an order carries `delivery_city`, `delivery_address`, `total_price` and `unpriced_lines`; each line
  carries `unit_price`; the values are the stored strings (a `0.0000` total is a string, not null), and the unpriced count is read from
  the loaded lines with no extra query.
- `OrderPagesTest`: every `line_products` entry's product carries `selling_price` (string or null), so New/Edit can show a new line's
  price without a search.
- `npm run types:check` and `npx vp test`: every `Order`/`OrderLine` fixture compiles; the existing pages render unchanged.
- This is the contract commit. The eight fixture files are mechanical additions of the four new `Order` fields, `unit_price` and the
  product's `selling_price`; the four PHP files and `domain.ts` are the real change. Kept whole so the API and the types never disagree
  between commits.

**What to build**
- `OrderResource`: add `delivery_city`, `delivery_address`, `total_price`, `unpriced_lines` (count of loaded lines whose `unit_price` is
  null). No query: the order already carries its lines. `client_details` stays show-only and null on the lists.
- `OrderLineResource`: add `unit_price` (string|null).
- `OrderStockProductResource`: add `selling_price` (string|null) inside `product`, beside `photo_url`; `OrderBook::PRODUCT_COLUMNS` adds
  `selling_price` so Edit order's lines and the search carry it without a query. `OrderProductResource` itself is unchanged (tracker and
  order products do not need the price).
- `resources/js/types/domain.ts`: `Order` gains `delivery_city: string | null`, `delivery_address: string | null`,
  `total_price: string | null`, `unpriced_lines: number`; `OrderLine` gains `unit_price: string | null`; `OrderStockProduct.product` gains
  `selling_price: string | null`. `prices_saved_at` stays server-only and is not exposed. The 13 `OrderStatus` keys and the rest of the
  contract are untouched.
- Update the `Order`/`OrderLine` fixtures mechanically: `test/fixtures.ts` (the shared `stockProduct` adds `selling_price`),
  `delete-order-dialog.test`, `order-form.test`, `orders-table.test`, `orders/index.test`, `orders/show.test`, `orders/edit.test`,
  `clients/show.test` (null delivery/total, `unpriced_lines` 0, `unit_price` null, and `selling_price` null or the fixture's price). No page
  behaviour changes in this commit.

> [!example]- Files (16 — 8 are mechanical fixtures)
> - `app/Http/Resources/OrderResource.php`
> - `app/Http/Resources/OrderLineResource.php`
> - `app/Http/Resources/OrderStockProductResource.php`
> - `app/Services/Orders/OrderBook.php`
> - `resources/js/types/domain.ts`
> - `tests/Feature/Orders/OrderPageTest.php`
> - `tests/Feature/Orders/OrderPagesTest.php`
> - `tests/Feature/Orders/OrdersIndexTest.php`
> - `resources/js/test/fixtures.ts`
> - `resources/js/components/orders/delete-order-dialog.test.tsx`
> - `resources/js/components/orders/order-form.test.tsx`
> - `resources/js/components/orders/orders-table.test.tsx`
> - `resources/js/pages/orders/index.test.tsx`
> - `resources/js/pages/orders/show.test.tsx`
> - `resources/js/pages/orders/edit.test.tsx`
> - `resources/js/pages/clients/show.test.tsx`

#### INV-39-d · City, Address 1 and the prices in the order form
**Commit:** `feat(orders): City, Address 1 and the prices in the order form (INV-39-d)`

**Tests**
- `order-form.test`: **City** and **Address 1** sit above **Note**, are optional, and are 44 px on a phone. New order starts City with
  the preselected client's city and follows a client found by phone until the owner edits City; once edited it never changes again, and
  clearing the phone or an unknown number leaves the last City in place. Edit order shows the saved City and Address; changing the client
  does not re-prefill City. Clearing either saves an empty value. A 61-character City and a 201-character Address show the card's exact
  messages under their fields.
- Prices: a new line shows the product's server `selling_price` or **No price**; an Edit line shows its saved `unit_price`, not the
  product's later price; no line computes a price in TS. Edit's **Total price** in Details is read-only, the server's saved total or **No
  price**; New has no total field or total until the order is saved. The Products band reads **Prices are saved with the order.**; on Edit
  it shows the saved total and, when partial, the muted **1 product has no price.** / **N products have no price.** The form never adds or
  multiplies money.
- `edit.test`: the page passes the order's saved delivery fields and each line's `unit_price` to the form; `create.test` stays green.
- `OrderPagesTest` (server side of the same payload) stays green; no stock or sale movement.

**What to build**
- `resources/js/types/domain.ts`: `OrderFormData` gains `delivery_city: string` and `delivery_address: string`.
- `OrderForm`: seed New with `delivery_city: clientPreset?.city ?? ''` and an empty Address; Edit from `order.delivery_city` /
  `order.delivery_address`. Track `city_touched`; pass an optional `onClientFound(client)` to `ClientCard` and update City from
  `client.city` only on New and only while `city_touched` is false; a missing client (cleared phone or unknown number) leaves the last
  City in place. City uses the existing `cities` datalist; Address 1 is one line. Edit adds a read-only **Total price** in Details
  (`order.total_price` or **No price**) with the card's help. Both fields go above Note.
- `ClientCard`: optional `onClientFound?: (client: ClientSummary) => void` fired from an effect when the found client changes; no
  behaviour change when the prop is absent (the client page and its tests are untouched).
- `OrderLineEntry`/`newOrderLine` carry the line's `unitPrice`: New takes `product.product.selling_price`; Edit takes `line.unit_price`.
  `QuantityGrid` shows **TND 89.000** or **No price** under the line's name/SKU. `OrderLinesEditor` adds the **Prices are saved with the
  order.** line and, on Edit, the saved total/partial note from props; it never sums prices itself. The read-only total formatting uses
  `formatMoney` and `useAppSettings()`, like every other screen.

> [!example]- Files (7)
> - `resources/js/components/orders/order-form.tsx`
> - `resources/js/components/orders/order-lines-editor.tsx`
> - `resources/js/components/orders/quantity-grid.tsx`
> - `resources/js/components/clients/client-card.tsx`
> - `resources/js/types/domain.ts`
> - `resources/js/components/orders/order-form.test.tsx`
> - `resources/js/pages/orders/edit.test.tsx`

#### INV-39-e · The order page price/Deliver to and the browser path
**Commit:** `feat(orders): the order page price and Deliver to, and the browser path (INV-39-e)`

**Tests**
- `page-header.test`: the optional muted note renders under the description and is absent when not given.
- `show.test`: the description ends `· TND 6,520.000` or `· No price`; a partial order shows **1 product has no price.** and, with two
  unpriced lines, **2 products have no price.**; a fully unpriced order shows **No price** and no partial note; each product card shows
  `TND 89.000` or **No price**; **Deliver to** reads `Tunis · 12 Rue de Marseille` when set, one value alone when only one is set, and
  is absent when both are empty; the client line no longer shows the client's city; the Order tracker and its delivery badge are
  unchanged.
- Browser `OrderGoldenPathTest`: before the visit, set the demo jacket/jeans selling prices to 89/69 and link Indigo (no seeder or demo
  data change), then record the order in Indigo, fill City **Tunis** and Address **12 Rue de Marseille**, choose Instagram, and save.
  The order page asserts **TND 6,520.000**, **Deliver to Tunis · 12 Rue de Marseille**, the line prices and that the client's own city is
  gone; the existing INV-4/INV-13/INV-14 assertions and `assertNoJavaScriptErrors` stay; `composer test:browser` 8/8.
- No stock, unit or sale change; the client page's compact table and its tests stay green.

**What to build**
- `PageHeader`: optional `descriptionNote?: ReactNode`, rendered as a muted `<p>` inside the same description block (one shared
  component, used only by the order page here).
- `OrderHeader`: description adds ` · ${formatMoney(order.total_price)}` or ` · No price`; the partial note (when `total_price !== null`
  and `unpriced_lines > 0`) goes in `descriptionNote`: **1 product has no price.** / **N products have no price.** Remove the client's
  own city from the client line and add **Deliver to** under it from the order's own City · Address; absent when both are empty. No
  money maths: `formatMoney` only.
- `OrderProductCard`: optional `unitPrice: string | null` prop; render it in the card's header row, beside the units and status
  (`TND 89.000` or **No price**). The tracker payload is unchanged; the order page passes each card its `order.lines` price by line id.
- `orders/show.tsx`: map `order.lines` by id and pass `unitPrice` to the card; everything else (deferred tracker, dialogs, focus return)
  stays.
- Update `tests/Browser/OrderGoldenPathTest.php` only; no new browser file. The demo seeder and the demo database stay untouched.

> [!example]- Files (7)
> - `resources/js/components/shared/page-header.tsx`
> - `resources/js/components/shared/page-header.test.tsx`
> - `resources/js/components/orders/order-header.tsx`
> - `resources/js/components/orders/order-product-card.tsx`
> - `resources/js/pages/orders/show.tsx`
> - `resources/js/pages/orders/show.test.tsx`
> - `tests/Browser/OrderGoldenPathTest.php`

### Contract (frozen before dispatch)

**Schema**
- `orders.delivery_city` string(60) nullable; `orders.delivery_address` string(200) nullable; `orders.total_price` decimal(20,4)
  nullable; `orders.prices_saved_at` timestamp nullable; `order_lines.unit_price` decimal(12,4) nullable.
- No default and no backfill: every existing order/line is null (No price, — for City/Address, no marker). PostgreSQL checks the two
  prices are null or non-negative. No new index: this card adds no sort or filter. The existing Date and Order status indexes are
  untouched.

**Data**
- `Order` carries `delivery_city`, `delivery_address`, `total_price`, `prices_saved_at`; `OrderLine` carries `unit_price`.
- `total_price` and `unit_price` are decimal strings scale 4; null means **No price**; `0.0000` is a real zero price.
- The total is the saved unit price × the current quantity, summed over the lines on the order, stored as a snapshot; the line unit price
  is the product's `selling_price` at save and never changes on Edit. `prices_saved_at` marks that a snapshot has happened and is refreshed
  on every save.

**Resources and TS**
- `OrderResource` adds `delivery_city`, `delivery_address`, `total_price`, `unpriced_lines`; `client_details` stays show-only.
  `OrderLineResource` adds `unit_price`. `OrderStockProductResource` adds `product.selling_price`. `OrderBook::PRODUCT_COLUMNS` adds
  `selling_price`; no new relation and no N+1.
- `resources/js/types/domain.ts`: `Order` gains the four fields, `OrderLine` `unit_price`, `OrderStockProduct.product` `selling_price`,
  `OrderFormData` `delivery_city`/`delivery_address`. `prices_saved_at` is server-only. The 13 `OrderStatus` keys, `status`/
  `order_status` and the options stay as INV-32.

**Routes and requests**
- No new route. `POST/PUT orders` keep their existing routes and accept optional `delivery_city` (max 60) and `delivery_address`
  (max 200); they never accept a price. `orders.create/edit` already carry `cities`/`order_statuses`; their `Order` carries the delivery
  and total fields. `orders.show` carries the same `Order`/`OrderLine` fields; the Order tracker and the status endpoint are untouched.

**Screens**
- New/Edit Details, above Note: **City** (optional, 60, starts as the client's city on New and follows her until edited; Edit keeps the
  saved City) and **Address 1** (optional, one line, 200). Edit also shows the read-only **Total price** (saved total or **No price**).
  Each line shows its server price or **No price**; the band reads **Prices are saved with the order.**
- The order page description ends with the total/No price; a muted partial note sits under it; each product card shows its line price or
  **No price**; **Deliver to** shows City · Address 1 when both are set, the one value alone with no dangling **·** when only one is set,
  and is absent when both are empty; the client's own city is not on the order page.

### Decisions
- **Size M confirmed; the work is Complex.** The split left this card the schema, the snapshot, the contract, the form prices and the
  order page; the grid, sorting and phone card stay in INV-38. The five commits are each reviewable.
- **A stored total plus a line price and a snapshot marker.** `order_lines.unit_price` is the product price at save;
  `orders.total_price` is the stored sum; `prices_saved_at` distinguishes a never-snapshotted old order (null → next save takes current
  prices) from a saved order whose product genuinely has no price (null unit price, preserved). Computing the total on every screen would
  repeat the snapshot and make old/new null indistinguishable.
- **Scale 4, no rounding at save.** `unit_price` follows the product's 4-decimal price; `unit_price × quantity` and the sum stay exact at
  scale 4; the order total is `decimal(20,4)` (the maximum 50 lines of 1 000 000 units at a 12,4 price fit). The screen's `formatMoney`
  applies the currency's display digits (TND 3); no float or TS arithmetic. The product price is read under the existing product locks in
  the save transaction.
- **The total is always the saved unit price × the current quantity.** An existing line keeps its saved unit price; a new line takes
  the current price; a removed line no longer contributes. A quantity change recalculates the amount from the saved unit price and the new
  quantity; a note/address-only save recomputes the same amount and still refreshes `prices_saved_at`.
- **A saved null stays null.** Once `prices_saved_at` is set, a line whose `unit_price` is null is never filled from a later product price;
  only a new line takes a price. An old order (marker null) takes current prices for all its current lines on its first save.
- **New City follows the client; Edit never does.** New starts with the preselected client's city and follows a client found by phone
  until the owner edits City (`city_touched`); clearing the phone or an unknown number keeps the last City. Edit shows the saved City and
  changing the client does not touch it. The client's own city stays on her page.
- **Empty is null.** Laravel's empty-string conversion plus `nullable` store an empty City/Address as null; the order page hides
  **Deliver to** when both are null. `0.0000` is never treated as empty.
- **The partial note is driven by the server's count.** `unpriced_lines` is the count of loaded lines with a null `unit_price`; the note
  appears only when the total is non-null and the count is at least 1, so an all-unpriced order reads **No price** with no note.
- **The order tracker is reused unchanged.** Its delivery badge and counts stay the automatic state; the order's price and delivery
  fields are order data and never feed the tracker.
- **No stock, sale, unit or note write.** The snapshot reads `products.selling_price` and writes order data only; existing order tests and
  `OrdersNeverTouchStockTest` stay green.

### Order
`INV-39-a` first; then `INV-39-b` and `INV-39-c` can run in parallel after a (disjoint files: b owns the snapshot action/Actions/requests,
c owns the Resources/OrderBook/types and the mechanical fixtures; c's contract tests set the new columns directly). If the tech-lead
prefers c's tests to use real snapshot data, run c after b instead. `INV-39-d` starts after c; `INV-39-e` starts after d because its
browser path fills the new form fields. Each step keeps all gates green. `composer test:pgsql` runs at a, at b and before delivery;
`composer test:browser` at e. The contract fixtures in c are mechanical and change no page behaviour.

### Risks
- **Snapshot semantics are fixed and must be tested.** The saved unit price × the current quantity, the marker refreshed on every save, a
  saved null staying null after a quantity change, and an all-unpriced order reading **No price** with no partial note are the rules;
  `SnapshotOrderPrices` and `OrderPriceSnapshotTest` cover each one.
- **Money precision and null vs zero.** Scale-4 strings, `0.0000` as a real price, null as **No price**, partial sums and the marker are
  tested with exact strings; no floats or TS maths. If the precision is ever changed, the migration and tests change together.
- **Old orders vs saved-without-price orders.** `prices_saved_at` is the guard: a missing marker is "never snapshotted", a set marker
  with a null line is a real **No price**. Tests must cover the first save, the second edit, and a product price added later.
- **The contract commit is large by design.** Eight frontend fixtures are mechanical; splitting them from the Resources would leave
  `npm run types:check` red between commits. The 16-file box is the one deliberate exception to the 3–8 guideline.
- **The migration chain (F-60).** The new columns must ride `ordersMigration()` after the status migration; `OrderSchemaTest`, the
  delivery/price migration test and every older rollback caller must stay green. PostgreSQL parity is the authority for the checks.
- **City follow in the form.** The `ClientCard` callback must not loop or re-prefill after the owner edits City; tests cover preset,
  phone lookup, change of client and Edit. The server never re-prefills: it stores what the form sends.
- **The form's total is the saved total.** Removing a line or changing a quantity does not move the read-only total until Save order; the
  card fixes it as the saved total, never a live preview.
- **The order page tracker is deferred.** The line price is passed from `order.lines` by id, so it renders before the tracker lands; no
  tracker payload or query changes. A test must prove the card price survives the deferred load.
- **The browser example vs the demo catalogue.** The demo jeans is 79 and the products' colour is White; the browser test sets 89/69 and
  links Indigo itself, and the demo seeder stays untouched. If the demo data changes later, the test must set its own values, never rely
  on the seeder's.
- **The client page and INV-32.** The compact client table and the status pill/filters are reused unchanged; this card must not regress the
  status column, the two filters or the one-click save.
