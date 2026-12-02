---
id: INV-32
title: Order status with the thirteen labels
type: feature
phase: Colour × size variants
priority: Should
size: M
status: Done
created: 2026-11-30
tags:
  - story
  - orders
---

# INV-32 · Order status with the thirteen labels

> [!abstract] Description
> As a **workshop owner**, I want **to choose my own order status from the thirteen words my workshop uses**, so that **the Orders
> list, Edit order and the order page show where each order stands in my language, not only the app's delivery state**.
> The status is a hand-set label. It never moves stock, marks units delivered, cancels, or blocks Edit, Delete, Mark delivered or
> Cancel units; today's automatic **Delivery status** stays in the Order tracker and in the **Delivery** filter.
> The thirteen labels are fixed, French and in the human's order; the pills are neutral and the words carry the meaning (confirmed
> 2026-11-30). The screens are in the approved [INV-32 UI card](INV-32-orders-grid-ui.md) and the [design record](../design/specs/INV-32-orders-grid.md).
> This card is **Order status only**. The wider Orders grid — the eleven columns, the per-order City and Address 1, the Total price —
> is **INV-38**, built after this card; this card's criteria do not depend on it. It adds no status history, no Settings list, no
> per-order source, and no meaning for "Nrp".
> It doesn't change the rest of the Orders list's columns, the order page's price or delivery line, or the client's own details.
> The human approved this card on 2026-11-30 and accepted it after the click-through on 2026-12-01; it is `Done`. The acceptance fix
> round `988c166` closed the designer's S1–S4; the docs are `e7ca536`.

> [!info] How it works today
> The Orders list shows **Client** (name, date and note), **Products**, **Ordered**, **To deliver**, **Delivered**, **Status** (an
> automatic badge) and Edit/Delete; the Status filter is **Open orders** (default), **Delivered**, **Cancelled**, **All orders**.
> The badge is worked out from the units: **Not started**, **In progress**, **Delivered** or **Cancelled**. The Order tracker shows
> the same automatic state with its counts.
> An order has no hand-set status: Edit order and New order have no status field, the order page header has no status, and the client
> page's compact table shows the automatic badge. Nothing on screen says "Confirmé", "Réalisation" or "Remboursement".
> Example: Boutique Lina, 15 Oct 2026, 2 products, 80 units, 5 cancelled; the list reads **In progress** and the filter **Open orders**.

## Acceptance criteria

- [x] **AC-1 · The thirteen labels, and every order has one.** The status list is exactly **Confirmé · Nrp · Réalisation · Pickup ·
  En cours de livraison · Annuler · Échange · En attente · Numéro incorrecte · Reportée · Achat tissu · Disponible en stock ·
  Remboursement**, in that order, French, fixed for every workshop. Existing orders read **Confirmé** after the change; a new order
  starts **Confirmé**; an order cannot have no status, and the field cannot be cleared. There is no "Not set" and no Settings list.
  ✅ 2026-12-01 · a d73039a, b a1611ec, c 8b404fc, f 54593a2
- [x] **AC-2 · Choosing it from the Orders list.** On Orders, each row's **Status** cell is the order status pill, e.g. **Confirmé**
  for Boutique Lina's order of 15 Oct 2026. Pressing it opens the thirteen with the current one checked; choosing **En cours de
  livraison** closes the list, shows the new word, returns focus to the pill, and shows the toast **Status changed to En cours de
  livraison.**; the row stays, even when the new word no longer matches the Order status filter (it stays until the list is loaded
  again). While it saves, the pill shows a spinner and cannot be opened. If the save fails, the old word returns with **Couldn't change
  the status. Try again.**; if the order was deleted meanwhile, **This order was deleted. Refresh the list.** Nothing changes on focus
  alone: Enter or Space opens the list, the arrows and Home/End move, typing letters matches, Enter chooses, and Esc closes it and
  returns focus. ✅ 2026-12-01 · d 7c637b0, g d188af6, h 9b4c910, fix 988c166
- [x] **AC-3 · Choosing it in Edit order and New order.** **Edit order** and **New order** both have **Order status** in **Details**,
  above **Note**: a labelled select with the thirteen words. A new order opens with **Confirmé** preselected and the owner may choose
  another before saving; Edit order opens with the order's saved word. Choosing **Réalisation** and pressing **Save order** keeps it,
  shows **Order updated.**, and the Orders list and the order page show **Réalisation**. There is no separate save for the status, the
  field cannot be cleared, and no "Choose a status." error can appear because every order has one. The other Details fields are as
  today; the City, Address 1 and Total price fields are INV-38, not this card. ✅ 2026-12-01 · c 8b404fc, f 54593a2
- [x] **AC-4 · The order page and the client page.** The order page shows a grey **Order status** label and the pill, read-only (no
  chevron; it does not open a list), e.g. **Réalisation**. The Order tracker still shows the automatic **Delivery status** (Not
  started, In progress, Delivered, Cancelled) and its counts. A Delivered or Cancelled order keeps its order status until someone
  changes it. The client page's compact orders table keeps its columns and shows the same pill read-only.
  ✅ 2026-12-01 · b a1611ec, h 9b4c910
- [x] **AC-5 · The two filters.** On Orders, the old Status filter is labelled **Delivery** and keeps **Open orders** (the default),
  **Delivered**, **Cancelled** and **All orders**; a second filter, **Order status**, has **All statuses** first and then the thirteen.
  The two combine with the search and the Client filter (an order must match all of them); the Delivery filter still filters the units,
  and the Order status filter filters the hand-set word. The search is today's — client, product or note. The automatic status badge is
  gone from the list, but the Order tracker keeps it. On a phone the Filters sheet holds Delivery, Order status and Client; its count
  includes the Delivery choice when it is not **Open orders**, the Order status choice when it is not **All statuses**, and the client.
  With no match the list reads **No orders match your filters** · "Try a different client, delivery, order status, product or note, or
  clear the filters." · **Clear filters**. ✅ 2026-12-01 · e a6f3ba9, g d188af6, fix 988c166
- [x] **AC-6 · It is a label only.** Changing the order status changes no stock, unit, sale, note or tracker count, and never blocks
  Edit, Delete, Mark delivered or Cancel units — in any of the thirteen words, **Annuler** and **Remboursement** included. Any workshop
  member may change it; there are no roles. No history is kept: no who, when or "since". The thirteen are fixed (no Settings list) and
  "Nrp" has no explanation or tooltip. Invory never changes the word by itself when units move or an order is delivered or cancelled.
  ✅ 2026-12-01 · d 7c637b0, h 9b4c910
- [x] **AC-7 · Phone, keyboard and dark mode.** At 375 px the current Orders cards (their content is INV-38's change, not this card's)
  show the status pill at 44 px. Pressing it opens a bottom sheet titled **Order status** with the thirteen at 44 px a row, the current
  one checked, and **Close**; choosing saves, closes the sheet, returns focus to the pill and shows the toast; **Close** or Esc closes
  it without a change. The sheet is reachable by keyboard: Enter or Space opens it, the arrows and Home/End move, typing letters
  matches, Enter chooses, Esc closes. At 320 px nothing scrolls sideways and the status word is never cut. In dark mode the pill, sheet
  and words meet 4.5:1, and the word alone carries the meaning (no colour alone). ✅ 2026-12-01 · g d188af6, h 9b4c910, fix 988c166

---

## Technical work
> [!warning] Complex · CRITICAL · backend + frontend · 8 commits
> Tech-lead · 2026-11-30 · approved 2026-11-30 · delivered 2026-12-01 (988c166)
> Why complex: it adds a fixed business field and a migration, a new write route and two filters, then changes five screens; the order
> status must stay a hand-set label, never a second delivery state.

### In short
The order status is a new word on every order, chosen by hand from thirteen fixed labels. The server enum is the single source, the
database stores its stable key with **Confirmé** as the default, and the existing automatic delivery state stays exactly where it is (the
Order tracker and the Delivery filter). The Orders list gets a neutral pill that saves at once through a small JSON route; Edit order and
New order get the same list as a field; the order page and the client page show it read-only. The work is split so each commit keeps the
current app working and `composer test` / `npx vp test` green.

### Steps

| Step         | What it does                                                  | Proves                 | Lane     | Who                | Size       |
| ------------ | ------------------------------------------------------------- | ---------------------- | -------- | ------------------ | ---------- |
| **INV-32-a** | The status field: enum, migration, model, factory             | AC-1                   | CRITICAL | Backend            | ~220 lines |
| **INV-32-b** | The status on every order payload and the TS contract         | AC-1, AC-4             | CRITICAL | Backend + FE types | ~160 lines |
| **INV-32-c** | Saving the status with New order and Edit order               | AC-1, AC-3             | CRITICAL | Backend            | ~180 lines |
| **INV-32-d** | The one-click status endpoint                                 | AC-2, AC-6             | CRITICAL | Backend            | ~180 lines |
| **INV-32-e** | The Order status filter on the server                        | AC-5                   | CRITICAL | Backend            | ~180 lines |
| **INV-32-f** | The Order status field on New order and Edit order              | AC-3                   | CRITICAL | Frontend           | ~180 lines |
| **INV-32-g** | The status pill, picker, filters and phone sheet              | AC-2, AC-5, AC-7       | CRITICAL | Frontend           | ~360 lines |
| **INV-32-h** | Read-only pills, the order and client pages, the browser path | AC-2, AC-4, AC-6, AC-7 | CRITICAL | Frontend + browser | ~160 lines |

Every step keeps `composer test`, `npx vp test`, `npm run check`, `npm run types:check` and `npm run build` green. The database steps
(`INV-32-a`) and the final delivery also run `composer test:pgsql`; the browser suite runs at `INV-32-h`. Every line estimate is
production code, not tests.

#### INV-32-a · The status field: enum, migration, model, factory
**Commit:** `feat(orders): the thirteen order statuses, Confirmé by default (INV-32-a)`

**Tests**
- 1 enum unit dataset: the 13 keys, labels and order exactly; `options()` returns them in that order.
- 1 migration test: an existing order reads **Confirmé** after the column is added; a row without a status takes the database default; the
  index exists; `down()` removes the column and index.
- `OrderSchemaTest`: `orders.order_status` and the new index are asserted in the full rollback/up round trip.
- No browser test yet.

**What to build**
- `app/Enums/OrderStatus.php`: the 13 cases, in the human's order, with ASCII keys (`confirme`, `nrp`, `realisation`, `pickup`,
  `en_cours_de_livraison`, `annuler`, `echange`, `en_attente`, `numero_incorrecte`, `reportee`, `achat_tissu`,
  `disponible_en_stock`, `remboursement`). `label()` returns the exact French label, never through `__()`; `options()` returns
  `value`/`label` in case order. No "Not set" and no "All statuses" case: the 13 are the only cases.
- A new migration `2026_11_30_100000_add_order_status_to_orders.php`: `string('order_status', 32)->default('confirme')` on `orders`
  (NOT NULL), plus `index(['workshop_id', 'order_status', 'ordered_on', 'id'])` for the new filter and the list order. The default is
  the backfill: every existing row, soft-deleted included, reads **Confirmé**. `down()` drops the index then the column. No DB CHECK:
  the enum is the single source; the column default is the only key literal in SQL.
- `App\Models\Order`: cast `order_status` to `OrderStatus`, add it to `#[Fillable]`. `OrderFactory` defines
  `order_status => OrderStatus::Confirme` so tests are valid by default.
- `tests/Pest.php`: add `orderStatusMigration()` and make the `ordersMigration()` helper carry it (its `up()` runs orders then status,
  its `down()` status then orders), so the hand-kept F-60 rollback tests keep working without editing every caller. Update the
  comments to say so. Add the new index/column to `OrderSchemaTest`.

> [!example]- Files (8)
> - `app/Enums/OrderStatus.php`
> - `database/migrations/2026_11_30_100000_add_order_status_to_orders.php`
> - `app/Models/Order.php`
> - `database/factories/OrderFactory.php`
> - `tests/Pest.php`
> - `tests/Unit/Enums/OrderStatusTest.php`
> - `tests/Feature/Orders/OrderStatusMigrationTest.php`
> - `tests/Feature/Orders/OrderSchemaTest.php`

#### INV-32-b · The status on every order payload and the TS contract
**Commit:** `feat(orders): the order status on every payload and type (INV-32-b)`

**Tests**
- No new server test: the fields are asserted with the Resource contract in `INV-32-c`.
- `npm run types:check` and `npx vp test` stay green; every `Order` fixture gains the two fields.

**What to build**
- `OrderResource`: add `order_status` (the enum value) and `order_status_label` (the label). Keep `status` and `status_label` exactly
  as they are: they are the automatic Delivery status the Order tracker and the Delivery filter use.
- `resources/js/types/domain.ts`: add `OrderStatus` (the 13 keys, mirroring the server) and the two fields on `Order`. The labels are
  never duplicated in TS: `order_status_label` and the server option lists carry the words.
- Update every `Order` fixture in the frontend tests (`orders-table`, `orders/index`, `orders/show`, `orders/edit`,
  `delete-order-dialog`, `clients/show`) with `order_status: 'confirme'` and `order_status_label: 'Confirmé'`; keep the automatic
  `status`/`status_label` values the tests already use.

> [!example]- Files (8)
> - `app/Http/Resources/OrderResource.php`
> - `resources/js/types/domain.ts`
> - `resources/js/components/orders/delete-order-dialog.test.tsx`
> - `resources/js/components/orders/orders-table.test.tsx`
> - `resources/js/pages/orders/index.test.tsx`
> - `resources/js/pages/orders/show.test.tsx`
> - `resources/js/pages/orders/edit.test.tsx`
> - `resources/js/pages/clients/show.test.tsx`

#### INV-32-c · Saving the status with New order and Edit order
**Commit:** `feat(orders): save the order status with the order (INV-32-c)`

**Tests**
- `OrderWriteTest`: a new order with `order_status` **Réalisation** saves it; a missing or empty value becomes **Confirmé** on New
  order and keeps the saved word on Edit; an unknown value is refused on `order_status`; the update changes it and keeps it.
- `OrderSizesWriteTest` / the existing order writes: `validOrderPayload` carries **Confirmé** by default; all existing tests keep
  their figures.
- `OrderPageTest`: the Resource contract has `order_status` / `order_status_label`; the automatic `status` fields did not move.
- No stock, sale or tracker assertion changes: an order write still touches none of them.

**What to build**
- `StoreOrderRequest` / `UpdateOrderRequest`: `order_status` is validated with `Rule::enum(OrderStatus::class)` and is required after
  `prepareForValidation()`. On create it defaults to **Confirmé** when absent or empty; on update it defaults to the order's saved
  status, so a missing/empty field can never clear it. The form always sends a value; an invalid value is a 422 on `order_status`.
  Add the attribute label `order status`.
- `RecordOrder` and `UpdateOrder` carry `order_status` from the validated data into the saved order (add it to the `Arr::only` /
  `fill` lists). No new transaction: the order save is already the transaction.
- `tests/Pest.php` `validOrderPayload()` adds `'order_status' => 'confirme'`; `orderBody()` overrides still work.
- The old frontend keeps working between this commit and `INV-32-f`: the request fills **Confirmé** when the form does not send it yet.

> [!example]- Files (8)
> - `app/Http/Requests/Orders/StoreOrderRequest.php`
> - `app/Http/Requests/Orders/UpdateOrderRequest.php`
> - `app/Actions/Orders/RecordOrder.php`
> - `app/Actions/Orders/UpdateOrder.php`
> - `tests/Pest.php`
> - `tests/Feature/Orders/OrderWriteTest.php`
> - `tests/Feature/Orders/OrderSizesWriteTest.php`
> - `tests/Feature/Orders/OrderPageTest.php`

#### INV-32-d · The one-click status endpoint
**Commit:** `feat(orders): change an order status in one request (INV-32-d)`

**Tests**
- 1 endpoint dataset: each of the 13 values saves and returns its key and exact label; the saved order reads it.
- 1 refusal dataset: a missing/empty/unknown value is a 422 on `order_status`; a guest is redirected to login.
- 1 workshop/deleted dataset: another workshop's order is a 404, a deleted order is a 404, never a 403.
- 1 label-only test: the request changes no line, unit, stock movement, sale, note or tracker count; two successive changes are
  last-write-wins; an order in **Annuler** or **Remboursement** still accepts Mark delivered, Cancel units, Edit and Delete; a
  Delivered or Cancelled order keeps its word until someone changes it.

**What to build**
- `app/Actions/Orders/ChangeOrderStatus.php`: single-purpose write; `handle(Order $order, OrderStatus $status): Order` sets the
  attribute and saves. No transaction (one row), no stock, no line, no history.
- `app/Http/Requests/Orders/UpdateOrderStatusRequest.php`: `authorize()` uses `Gate::inspect('update', $order)` so another workshop's
  order stays a 404; `order_status` is required and `Rule::enum(OrderStatus::class)`.
- `app/Http/Controllers/OrderStatusController.php`: single-action JSON controller; returns
  `{order_status: key, order_status_label: label}` from the saved order. No Inertia redirect, no flash: the list updates the row
  locally and shows the toast, so a row that no longer matches the Order status filter does not vanish.
- `routes/web.php`: `PATCH orders/{order}/status`, name `orders.status.update`, inside the authenticated `orders` group. It exists
  before the UI uses it; `orders.status.update` is the Wayfinder route.
- Last-write-wins is deliberate: no version column and no `If-Match`; a second choice simply overwrites the first. No status history.

> [!example]- Files (5)
> - `app/Actions/Orders/ChangeOrderStatus.php`
> - `app/Http/Requests/Orders/UpdateOrderStatusRequest.php`
> - `app/Http/Controllers/OrderStatusController.php`
> - `routes/web.php`
> - `tests/Feature/Orders/OrderStatusUpdateTest.php`

#### INV-32-e · The Order status filter on the server
**Commit:** `feat(orders): filter the list by order status (INV-32-e)`

**Tests**
- `OrdersIndexTest`: the default is `all`; each of a representative set of the 13 filters returns only its orders; the filter combines
  with Delivery, Client and search (all must match); `order_status=all` is accepted; an unknown/uppercase value is a 422 on
  `order_status`; the response `order_status_filters` holds **All statuses** then the 13 in order.
- `ClientPageTest`: the client page's existing `status` delivery filter still works; its orders carry the order status fields.
- `INV-32-a`'s enum test gains the `filterValues()` / `filterOptions()` assertion (All statuses + 13).

**What to build**
- `App\Enums\OrderStatus`: add `filterValues()` (`all` + the 13 keys) and `filterOptions()` (**All statuses** then the 13), both from
  the one enum.
- `IndexOrderRequest`: `order_status` is nullable and must be `all` or one of the 13; `filters()` returns
  `order_status: OrderStatus|'all'` with `all` as the default. The existing `status` key remains the Delivery filter.
- `OrderBook::list()`: add `?OrderStatus $orderStatus` between the Delivery filter and the client id; `where('order_status', ...)`
  when not null. Update both callers: `OrderController@index` converts `all` to null; `ClientController@show` passes null (its own
  filter remains Delivery only).
- `OrderController@index`: pass `order_statuses` (13, for the pill) and `order_status_filters` (All statuses + 13, for the filter);
  `statuses` stays the Delivery options. The current `orders` query keeps the new filter for the next page.
- `resources/js/types/domain.ts`: add `OrderFilters.order_status`, `OrderFormData.order_status`, and the
  `OrderCreateProps`/`OrderEditProps.order_statuses` types, so `INV-32-f` and `INV-32-g` consume one contract. The `OrdersIndexProps`
  additions land in `INV-32-g` with the page.
- Do not rename the `OrderStatusFilter` enum in this card: it stays the Delivery filter under the hood, now labelled **Delivery** in
  the interface. Renaming it would touch twelve files and the client page for no behaviour. The dialogue is recorded here.

> [!example]- Files (8)
> - `app/Enums/OrderStatus.php`
> - `app/Http/Requests/Orders/IndexOrderRequest.php`
> - `app/Services/Orders/OrderBook.php`
> - `app/Http/Controllers/OrderController.php`
> - `app/Http/Controllers/ClientController.php`
> - `resources/js/types/domain.ts`
> - `tests/Feature/Orders/OrdersIndexTest.php`
> - `tests/Feature/Clients/ClientPageTest.php`

#### INV-32-f · The Order status field on New order and Edit order
**Commit:** `feat(orders): choose the order status in New order and Edit order (INV-32-f)`

**Tests**
- `order-form.test`: the Details card shows **Order status** above **Note**; New order starts **Confirmé**; Edit order preselects the
  saved word; choosing **Réalisation** is included in the submitted payload; the field has no empty option and shows the server error
  under it when a test forces one.
- `create.test` / `edit.test`: the pages pass the 13 options to the form; the pages still render.
- `OrderPagesTest`: `orders.create` and `orders.edit` each carry `order_statuses` (the 13 in order); Edit order's `order` carries the
  saved status.

**What to build**
- `OrderController@create` and `@edit`: add `order_statuses` as a closure returning `OrderStatus::options()`.
- The form types added in `INV-32-e` are now used: `OrderFormData.order_status`, and `OrderCreateProps` / `OrderEditProps`
  `order_statuses` (13).
- `OrderForm`: seed New order with `order_status: 'confirme'`, Edit with `order.order_status`; add a `FormField` labelled
  **Order status** above **Note** with a shadcn `Select` over the 13. It is required (no empty item), 44 px on a phone, and submits
  with the rest of the form; errors use `errors.order_status`. The other Details fields do not move (INV-38 adds City/Address 1/Total
  price).
- `orders/create.tsx` and `orders/edit.tsx`: pass `orderStatuses={order_statuses}`. The New order page shows the field preselected
  **Confirmé**; the Edit page shows the saved word.

> [!example]- Files (8)
> - `resources/js/components/orders/order-form.tsx`
> - `resources/js/pages/orders/create.tsx`
> - `resources/js/pages/orders/edit.tsx`
> - `app/Http/Controllers/OrderController.php`
> - `resources/js/components/orders/order-form.test.tsx`
> - `resources/js/pages/orders/create.test.tsx`
> - `resources/js/pages/orders/edit.test.tsx`
> - `tests/Feature/Orders/OrderPagesTest.php`

#### INV-32-g · The status pill, picker, filters and phone sheet
**Commit:** `feat(orders): the status pill, picker and two filters on Orders (INV-32-g)`

**Tests**
- New `order-status-pill.test`: read-only mode has the word and no chevron; desktop opens the 13 with the current one checked;
  choosing calls the endpoint, shows the spinner while saving, updates the word, returns focus and shows
  **Status changed to En cours de livraison.**; a failure restores the old word with **Couldn't change the status. Try again.**; a 404
  shows **This order was deleted. Refresh the list.**; the row is not removed.
- Mobile: the pill is 44 px, opens the bottom sheet titled **Order status**, lists the 13 at 44 px with the current one checked and
  **Close**, and supports Enter/Space, arrows, Home/End, type-ahead, Enter and Esc; Esc/Close changes nothing.
- `orders-table.test`: the Orders table's status cell is the pill; the client table without options is read-only; the automatic
  Delivery badge is gone from both; the header is **Status** on both the Orders table and the client page.
- `orders/index.test`: **Delivery** and **Order status** filters, the filter count, the URL (`order_status` omitted for **All
  statuses**), the no-match words, and the phone sheet with both selects.
- `npx vp test` and `npm run types:check` green.

**What to build**
- `resources/js/components/orders/order-status-pill.tsx`: one component with two modes. Read-only: a neutral `Badge` with the word, no
  chevron. Editable: a neutral pill trigger with the word and a chevron; desktop uses the shadcn `Select` with the 13, current one
  checked; mobile uses a `Sheet` titled **Order status** with a 44 px row per word, a check on the current one and **Close**. It
  stores the saved key/label locally so the row stays after a save, calls `PATCH orders.status.update` with `useHttp`, shows a
  spinner and blocks reopening while saving, returns focus to the pill, and toasts success/failure/deleted with the card's exact words.
  It re-syncs from the order prop when the list loads again; no page reload and no flash.
- `orders-table.tsx`: replace `ProgressStatus` in the status cell with `OrderStatusPill`. Pass `orderStatuses` only on the Orders
  page; without them the pill is read-only (client page). Keep **Status** as the header on both the Orders table and the client page;
  the filter, the form field and the order-page label are the places that say **Order status**. The phone card's pill is 44 px; the
  bar and To deliver/Delivered line stay.
- `orders-filters.tsx`: keep the existing select for **Delivery** (the old Status filter, options unchanged) and add **Order status**
  with **All statuses** then the 13. Add the same two selects to the phone **Filters** sheet; the count is Delivery when not **Open
  orders**, Order status when not **All statuses**, and the client. The sheet description names Delivery, order status and client.
- `orders/index.tsx`: state and URL for `order_status` (`all` omitted); the two filters combine with search and client; **Clear
  filters** resets both; the no-match copy is exactly **No orders match your filters** · "Try a different client, delivery, order
  status, product or note, or clear the filters." · **Clear filters**. **No open orders** only shows when Delivery is Open, Order
  status is All, search empty and no client.
- `resources/js/types/domain.ts`: `OrdersIndexProps.order_statuses` (13) and `order_status_filters` (All + 13), and the status
  endpoint's response type. The form and filter types landed in `INV-32-e`; the shared `Order` fields in `INV-32-b`.
- Do not add the design spec's muted `Delivery: …` line under the list pill: the product-owner confirmed on 2026-11-30 that Delivery
  stays in the tracker, the Delivery filter and the counts columns; the automatic badge is gone from the list.

> [!example]- Files (8)
> - `resources/js/components/orders/order-status-pill.tsx`
> - `resources/js/components/orders/orders-table.tsx`
> - `resources/js/components/orders/orders-filters.tsx`
> - `resources/js/pages/orders/index.tsx`
> - `resources/js/types/domain.ts`
> - `resources/js/components/orders/order-status-pill.test.tsx`
> - `resources/js/components/orders/orders-table.test.tsx`
> - `resources/js/pages/orders/index.test.tsx`

#### INV-32-h · Read-only pills, the order and client pages, the browser path
**Commit:** `feat(orders): show the order status on the order and client pages (INV-32-h)`

**Tests**
- `orders/show.test`: under the page description, grey **Order status** and the read-only pill with the saved word; the tracker still
  shows the automatic Delivery status and its counts.
- `clients/show.test`: the compact orders table's status cell is the read-only pill; no chevron, no list, no new columns.
- `tests/Browser/OrderGoldenPathTest`: the first Orders row now reads **Confirmé** (not **Not started**); pressing the pill, choosing
  **Réalisation**, shows **Status changed to Réalisation.** and the new word; the order page's Order status line reads it; the tracker
  still reads its delivery state. `composer test:browser` stays 8/8.
- `composer test:pgsql` green after the migration and again before delivery.

**What to build**
- `order-header.tsx`: under `PageHeader`, a grey **Order status** label and `OrderStatusPill` read-only using
  `order.order_status` / `order_status_label`. The client line, note, Edit/Delete and the Order tracker do not change.
- The client page needs no new prop: `OrdersTable` without `orderStatuses` is read-only. Keep its header **Status** and its own
  Delivery filter as it is; the product-owner confirmed on 2026-11-30 that the filter is left for a later copy pass.
- Update the browser golden path's expected first row and add the status change; do not add a new browser file.

> [!example]- Files (4)
> - `resources/js/components/orders/order-header.tsx`
> - `resources/js/pages/orders/show.test.tsx`
> - `resources/js/pages/clients/show.test.tsx`
> - `tests/Browser/OrderGoldenPathTest.php`

### Contract (frozen before dispatch)
**The status key is the contract; the label is derived from it.**

| Key                     | Label                 |
| ----------------------- | --------------------- |
| `confirme`              | Confirmé              |
| `nrp`                   | Nrp                   |
| `realisation`           | Réalisation           |
| `pickup`                | Pickup                |
| `en_cours_de_livraison` | En cours de livraison |
| `annuler`               | Annuler               |
| `echange`               | Échange               |
| `en_attente`            | En attente            |
| `numero_incorrecte`     | Numéro incorrecte     |
| `reportee`              | Reportée              |
| `achat_tissu`           | Achat tissu           |
| `disponible_en_stock`   | Disponible en stock   |
| `remboursement`         | Remboursement         |

- **Storage:** `orders.order_status` is a 32-character string, NOT NULL, default `confirme`; it stores the key only. Existing and
  new orders read **Confirmé** unless a request says another key. `orders_workshop_id_order_status_ordered_on_id_index` serves the
  Order status filter and the list order. No label column; `OrderStatus::label()` is the only place the words live. No DB CHECK:
  the enum is the single source, and the migration's default is the only key literal in SQL.
- **Types:** `App\Enums\OrderStatus` (13 cases in the table's order, `label()`, `options()`, `filterValues()`, `filterOptions()`);
  `resources/js/types/domain.ts` `OrderStatus` is the same 13 keys. The labels are **never** duplicated in TS: every screen reads
  `order_status_label` or the server's option list. `Order` gains `order_status` and `order_status_label`; `OrderFormData` gains
  `order_status`; `OrderFilters` gains `order_status: OrderStatus | 'all'`.
- **Existing status stays:** `Order.status` / `status_label` remain the automatic **Delivery status** (Not started, In progress,
  Delivered, Cancelled); `OrderTracker` and its props do not change. The Delivery filter is still `filters.status` / the `statuses`
  prop; only its screen label becomes **Delivery**.
- **Props:** `orders.create` and `orders.edit` add `order_statuses: Option<OrderStatus>[]` (13). `orders.index` adds
  `order_statuses` (13, for the pill) and `order_status_filters` (All statuses + 13, for the filter); `filters.order_status` is
  `all` by default and is omitted from the URL when it is `all`. `orders.show`, the client page and the list carry the two `Order`
  fields.
- **Route:** `PATCH /orders/{order}/status`, name `orders.status.update`, inside `auth` + `verified`. Request
  `{order_status: <one of the 13>}`; response `{order_status, order_status_label}`. Another workshop's or a deleted order is a 404
  through route-model binding/the policy, never a 403. Any workshop member may call it. Last-write-wins; no version and no history.
- **Forms:** `order_status` is required after the request fills a missing/empty value: **Confirmé** on New order, the saved word on
  Edit order. An invalid value is refused on `order_status`; the field has no empty option. The form submits it with the rest; there
  is no separate save.
- **No decimal or money change.** No `BigDecimal`, no quantity, stock, sale or tracker write is touched by the status. Total price,
  City and Address 1 are INV-38.

### Decisions
- **One enum, one key set, labels only on the server.** The migration stores keys; the Resource sends the label; the TS union only
  mirrors the keys. This keeps the 13 words editable in one place and prevents a screen from inventing a French word.
- **The automatic state keeps its name in code.** `OrderStatusFilter` stays the Delivery filter and `Order.status` stays the
  tracker's automatic state. Renaming either would touch the client page and a dozen call sites for no behaviour; the screen labels
  **Delivery** and **Order status** make the distinction clear.
- **The list saves through a JSON route and keeps the row locally.** An Inertia redirect would reload `orders` and could make a row
  disappear when it no longer matches the filter. The JSON response updates that pill only; a later list load is what removes it.
  This also gives the exact 404 sentence for a deleted order and last-write-wins semantics.
- **The request defaults rather than accepts an empty status.** `prepareForValidation` puts **Confirmé** on create and the saved word
  on update when the field is absent/empty; `required` + `Rule::enum` then checks it. The form always sends one; a tampered request
  cannot clear it.
- **Display choices, confirmed by the product-owner on 2026-11-30:** the Orders table and the client page keep **Status** as the
  column header; only the filter, the form field and the order-page label say **Order status**. The Orders list shows the order
  status pill only — the design spec's muted `Delivery: …` line is omitted; Delivery stays in the tracker, the Delivery filter and
  the counts columns. The client page's own Delivery filter keeps its **Status** label for a later copy pass. New order shows the
  field preselected **Confirmé**; Edit order shows the saved word; both forms build it.
- **The pill is neutral by design.** A grey pill with the word and a chevron (no chevron read-only); no tone, icon or colour carries
  meaning. The mobile sheet and the desktop list share the same 13 options; there is no status history and no Settings list.

### Order
Backend first: `INV-32-a` (field) → `INV-32-b` (payload/type) → `INV-32-c` (writes) → `INV-32-d` (one-click route) → `INV-32-e`
(filter). Then frontend: `INV-32-f` (forms) → `INV-32-g` (list pill, picker, filters) → `INV-32-h` (read-only pages and browser).
`INV-32-f` can start after `INV-32-c`; `INV-32-g` after `INV-32-d` and `INV-32-e`; `INV-32-h` after `INV-32-g`. Each step keeps
`composer test` and `npx vp test` green; the browser suite runs at h, and `composer test:pgsql` at a and before delivery.

### Risks
- **The F-60 hand-kept migration list.** → `ordersMigration()` carries the new status migration in `tests/Pest.php`, and
  `OrderSchemaTest` asserts the new column/index; no older rollback test needs a new call.
- **Contract drift.** → `OrderResource`, `domain.ts` and every `Order` fixture land together in `INV-32-b`; `INV-32-c` asserts the
  Resource fields.
- **A temporarily required field / old form.** → `prepareForValidation` fills **Confirmé** on create and keeps the saved word on
  update, so the old form keeps saving until `INV-32-f` ships the select.
- **The row vanishing after a status change.** → the JSON route updates only the pill's local state; no `orders` reload; the row
  stays until the next list load.
- **Mobile keyboard and focus.** → the sheet is a real listbox with the 13 rows at 44 px; the tests cover arrows, Home/End,
  type-ahead, Enter, Esc, focus return and the 375/320 px layouts.
- **The design record and the card differed on the muted Delivery line, the column header and the client filter label.** → the
  product-owner settled all three on 2026-11-30: omit the muted line, keep **Status** on both tables, leave the client filter for a
  later copy pass. The filter, field and order-page label remain **Order status**.
- **The browser golden path changes.** → update the first-row expectation from **Not started** to **Confirmé** and add the
  Réalisation picker step; `composer test:browser` stays 8/8.
- **No stock, sale, tracker or decimal movement.** → `INV-32-d` asserts the label-only rule with the existing figures snapshot; no
  money code is touched.
