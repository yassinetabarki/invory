---
id: INV-32
title: Orders grid with a working status
type: ui
priority: Should
status: Approved
created: 2026-11-30
amended: 2026-12-03
tags:
  - ui-card
  - orders
---

# INV-32 · Orders grid with a working status — UI card

> [!abstract] Description
> The **Orders** page becomes the workshop's order spreadsheet: **one row per order** with **Date · Full name · Phone · Status · City ·
> Address 1 · Product and variant · Total price · Note · Source · Quantity**. **Status** is the workshop's own word, chosen by hand from
> the thirteen labels below; today's automatic state stays as the **Delivery status** in the order tracker and in the **Delivery** filter.
> An order also gains its own delivery **City** and **Address 1**, and a **Total price** taken from the products' selling prices when the
> order is saved.
> This UI card covers the three development cards: **INV-32 · Order status** (done), then **INV-39 · Order delivery and prices**, then
> **INV-38 · Wider Orders grid**. Nothing in the app changes until the last two are built.

> [!info] Design spec
> [INV-32 orders grid — design spec](../design/specs/INV-32-orders-grid.md). Its eight boards are drawn there as ASCII because the
> canvas was unavailable from the design session.
> The human's answers of 2026-11-30 override the spec on:
> - existing orders start at **Confirmé** (the spec read "Not set");
> - the **Total price** is snapshotted from the products' selling prices (the spec proposed a typed amount);
> - **two filters**, **Delivery** and **Order status** (the spec proposed one combined list);
> - the search stays as today (client, product or note), not the spec's phone search;
> - **all eleven columns are always shown**, with no Columns control (the spec proposed a Columns menu);
> - only **Date** and **Status** sort (the spec proposed Full name, Total price and Quantity too);
> - the order has its own **City** as well as Address 1 (the spec kept the client's city);
> - the phone card is the compact five-line card (the spec drew a fuller card);
> - the thirteen use one neutral pill, with no inferred meaning (the spec proposed five tones; "Nrp" is not expanded).
>
> The spec's recommendation of no status history is kept.
>
> The spec's pinned Date/Full name/actions, its labelled sideways-scroll region, its loading, empty and error states, and its keyboard
> rules are kept.

> [!info] How it looks today
> - **Orders** is a table at 1024 px and up, cards below: **Client** (name, date and note), **Products** (up to three lines, then
>   "+ N more"), **Ordered**, **To deliver**, **Delivered**, **Status** (an automatic badge), and Edit/Delete. Filters: search,
>   **Open orders / Delivered / Cancelled / All orders**, **Client**.
> - An order's state is automatic: **Not started**, **In progress**, **Delivered** or **Cancelled**, worked out from its lines'
>   to-deliver, delivered and cancelled units. It is what the filter and the Order tracker show; stock and the editing rules follow the
>   same counts.
> - An order holds the client's name, the date, a note and its lines (product, colour, size, quantity). It has **no address, no price
>   and no status of its own**. The client's phone, city and source live on the client; the order page's client line shows her source,
>   city and phone.
> - **Edit order** and **New order** have Client, Order date, the product lines and Note. The order page's **Order tracker** shows the
>   automatic state with its counts and bar. Nothing on any screen says "Confirmé", "Réalisation" or "Remboursement".
> - Example used below: **Boutique Lina**, 15 Oct 2026, 2 products, 80 units (50 Denim Jacket + 30 Denim Jeans 5-pocket), 70 to deliver,
>   5 delivered, 5 cancelled, **In progress**, with no address and no price.

## Pages

### Orders — the grid (desktop, 1024 px and up)

Board: `INV-32 · Orders grid · default, all columns, light · desktop`; the other seven boards are in the design spec.

1. **Page header** — unchanged: **Orders**, "Every order your clients place with you.", **New order**.
2. **Totals** — unchanged: **Open orders 3** · **To deliver 73 units**.
3. **Filters bar** — one row at 1280 px and up; at 768–1279 two rows (the search, then **Delivery**, **Order status**, **Client** and
   **Sort**):
   - the search, placeholder **Search client, product or note**;
   - **Delivery** — **Open orders** by default, then **Delivered**, **Cancelled**, **All orders** (today's filter, renamed);
   - **Order status** — **All statuses** by default, then the thirteen labels in the human's order;
   - **Client** — unchanged;
   - **Sort** — **Newest first** (default), **Oldest first**, **Order status**; it sits in this bar at 768–1279 px only.
   The two status filters combine with the search and the client: an order must match all of them. The Delivery filter still filters the
   units; the Order status filter filters the hand-set word. There is no Columns button.
4. **The grid card** — one row per order; all eleven columns and the actions. **Date**, **Full name** and the actions stay pinned;
   the middle scrolls sideways and down inside one labelled region ("Orders, all columns"); the header row stays at the top; the page
   itself never scrolls sideways. A muted line **Scroll sideways for more columns.** shows only while the grid overflows.
5. **Pagination** — unchanged: 25 orders a page.

#### The columns, in the human's order

1. **Date** — the order date, same format as today: `28 Oct 2026`; never wraps.
2. **Full name** — the client's name, a link to the order: `Boutique Lina`; one line, cut with `…`; the full name is on the order page.
3. **Phone** — the client's phone as stored: `71 234 567`; plain, copyable text (no call link in the grid).
4. **Status** — the **Order status** pill, the only editable cell: `Réalisation` with a small chevron; the word is never cut; its list
   holds the thirteen.
5. **City** — the order's delivery city: `Tunis`; **—** when empty.
6. **Address 1** — the order's address: `12 Rue de Marseille`; one line, cut with `…`; **—** when empty; the full address is on the
   order page.
7. **Product and variant** — one line per product, with its quantity and variants; up to three, then **+ 2 more products**; e.g.
   `50 × Denim Jacket (Indigo S 10 · M 20 · L 15 · XL 5)` and `30 × Denim Jeans 5-pocket (Indigo S 5 · M 10 · L 10 · XL 5)`.
   The product name links; the variants are muted.
8. **Total price** — the order's saved total: `TND 6,520.000`; **No price** when no line has a price; right-aligned; never cut or wrapped.
9. **Note** — two lines, then `…`; **—** when empty; the full note is on the order page.
10. **Source** — the client's source: `Instagram`; **Not set** when she has none.
11. **Quantity** — the order's total units, then its delivery counts: **80 units** and **70 to deliver · 5 delivered · 5 cancelled**.
    A part with zero is left out; "delivered" is shown whenever any unit is delivered. Right-aligned.
12. **Actions** — Edit and Delete, with today's names ("Edit order of Boutique Lina on 15 Oct 2026"); 44 px on a touch screen.

One row is always one order, never one per product. The product cell holds the lines; **Quantity** is the order's total. The automatic
delivery badge is not a column here: its counts live in Quantity's second line and its badge and counts on the order page, in the
**Order tracker**.

#### Sorting

- Default: **Newest first**, by order date then by when the order was recorded, as today.
- The **Date** and **Status** headers are buttons. Date sorts newest first, a second press oldest first.
- Status sorts by the order of the thirteen below (**Confirmé** first, **Remboursement** last), a second press reverses it. It is not
  alphabetical.
- No other column sorts. The phone's **Sort** field has the same choices: **Newest first**, **Oldest first**, **Order status**.
- At 768–1279 px the filter bar's **Sort** field has the same choices; at 1280 px and up the bar is one row and the Date/Status headers
  alone sort.
- The sort stays in the page's web address, like the filters; a bookmark keeps it.

#### The client page

The compact orders table on a client's page keeps its columns and words and shows the **Order status** pill read-only in its Status
cell. It gains no new columns and no picker.

### The Order status pill and the thirteen labels

The pill is a neutral badge with the word and a small chevron; on the order page it has no chevron (read-only). The word is the only
signal: no colour or icon implies a meaning. The human confirmed on 2026-11-30 that the thirteen pills stay neutral — no tone colours;
the words carry the meaning. The thirteen are exactly the human's words, in her order, French, fixed for every
workshop; Invory neither translates them nor explains them. **"Nrp" stays "Nrp".**

| #  | Label                 |
| -- | --------------------- |
| 1  | Confirmé              |
| 2  | Nrp                   |
| 3  | Réalisation           |
| 4  | Pickup                |
| 5  | En cours de livraison |
| 6  | Annuler               |
| 7  | Échange               |
| 8  | En attente            |
| 9  | Numéro incorrecte     |
| 10 | Reportée              |
| 11 | Achat tissu           |
| 12 | Disponible en stock   |
| 13 | Remboursement         |

- **Every order has one.** Existing orders are **Confirmé**; a new order starts **Confirmé**. There is no "Not set" and the field cannot
  be cleared.
- **Choosing from the grid:** the pill opens a small list with the thirteen, the current one checked. Choosing saves at once, with no
  confirm window; the list closes, the pill shows the new word, focus returns to it, and the toast reads **Status changed to
  En cours de livraison.** (with the chosen word). While it saves, the pill shows a spinner and cannot be opened again.
- **If it fails,** the pill returns to its old word, focus stays on it, and the toast reads **Couldn't change the status. Try again.**
- **If the order was deleted meanwhile,** the toast reads **This order was deleted. Refresh the list.** and the row stays until the
  list is loaded again.
- **A row that no longer matches the Order status filter** stays with its new word until the list is loaded again; it never vanishes
  from under the pointer.
- **Keyboard:** Enter or Space opens the list; Up/Down move; Home/End jump; typing letters matches; Enter chooses; Esc closes without a
  change and returns focus; Tab leaves without choosing. Nothing changes on focus alone.
- **It changes nothing else.** No stock, no unit, no delivery, no cancellation, no note. It never blocks Edit, Delete, Mark delivered
  or Cancel units. Any workshop member may change it; there are no roles. No history is kept: only the current word is stored.
- **Never by itself.** Invory never changes the order status: not when units move, not when the order is delivered or cancelled. A
  Delivered or Cancelled order keeps its word until someone changes it.
- **The filter:** **Order status** has **All statuses** first, then the thirteen. It sits beside the **Delivery** filter, not in its
  place. Both default to showing the open orders whatever their order status.

### Edit order and New order

Board: `INV-32 · Edit order · Status, Total price, Address 1 · desktop`.

The **Details** card gains, above **Note**:

1. **Order status** — a labelled select with the thirteen words, the current one chosen; a new order starts at **Confirmé**. Required;
   every order has one; it cannot be cleared.
2. **Total price** — read-only, the order's saved total or **No price**; help **From the products' selling prices when the order was
   saved.** It is calculated, not typed.
3. **City** — optional; **New order** starts with the client's city and follows it until the owner edits the City; **Edit order** keeps
   the saved City when the client changes, and only the owner changes it. Help **Where this order is delivered.** On New, the help adds
   **Starts with the client's city.** Up to 60 characters.
4. **Address 1** — optional, one line; up to 200 characters; help **Street and number.**

The client's **City** in the **Client** card stays the client's own city. The order's **City** is its delivery city; once the order is
saved, the two are independent. On Edit, changing the client does not re-prefill the order's City; the owner changes it.

- **New order:** **Order status** is **Confirmé**; **City** is prefilled from the client's city; **Address 1** is empty. Each product
  line shows the product's current selling price or **No price**; the Products band reads **Prices are saved with the order.** There is
  no total until the order is saved.
- **Edit order:** the saved status, city and address; each product line shows its saved unit price or **No price**; the **Total price**
  is read-only. **Save order** applies them with the rest of the form and keeps today's toast **Order updated.** There is no separate
  save for the status.
- **Desktop layout:** Client and Order date on one row; Order status and Total price on the next; City and Address 1 on the next;
  Note across the row. **Phone:** one field per row, 44 px.
- **Errors:** none for the status (it is always set) or the total (read-only). Address 1 and City are optional, so they have no required
  error; a City over 60 or an Address 1 over 200 shows **City must be 60 characters or fewer.** or **Address 1 must be 200 characters
  or fewer.** under its field. The existing form errors are unchanged.

The form never adds or multiplies money and never accepts a price. The **Prices are saved with the order.** band sits under the
product lines.

#### How the total price is worked out

- When an order is saved, each product line keeps the product's **selling price at that moment** and its quantity; the order keeps
  the sum of those saved line prices as its **Total price**. The screen shows the server's money, never its own maths.
- A product with **no selling price** records no price: its line is left out. If no line has a price, the order reads **No price**; a
  price of **0** is a real price (`TND 0.000`), not "No price". An order with some priced and some unpriced lines shows the sum of the
  priced lines; the unpriced line reads **No price** on the order page. When some lines are priced and some are not, a muted line under
  the page description reads **1 product has no price.** or **N products have no price.**; each unpriced line's product card reads
  **No price** in its price row.
- Editing an order keeps the prices it already saved; a product added later takes its price when the order is saved again. A line
  removed from the order no longer contributes; the total is the sum of the lines still on it.
- Once an order has been saved under this card, a line with no price stays **No price** even if the product later gets a price. Orders
  recorded before this card read **No price** until they are saved again; that save takes the products' prices at that moment and sets
  the marker that says the snapshot has happened.
- Later price changes on a product never rewrite an order. There is no typed price, no discount, no deposit and no delivery fee in this
  card.

### The order page

- Under the page description, a grey **Order status** label and the pill, read-only. A new order reads **Confirmé**.
- The description reads **Ordered 15 Oct 2026 · 2 products · 80 units · TND 6,520.000**; with no price it ends **· No price**.
  When some lines are priced and some are not, a muted line under the description reads **1 product has no price.** or
  **N products have no price.**
- Each product card shows its line's unit price, e.g. **TND 89.000**, or **No price** in its price row.
- The client line keeps the client's **source label**, her **phone** as a call link, and **All orders of Boutique Lina**. The client's
  own city stays on her page. Under the line, a **Deliver to** line shows the order's **City** and **Address 1** when set, e.g.
  `Tunis · 12 Rue de Marseille`; with neither, the line is absent.
- The **Order tracker** is unchanged: its badge is the automatic **Delivery status** (Not started, In progress, Delivered, Cancelled),
  with its counts and bar. It is not the Order status and never reads as one.
- **Edit** opens the form with the same four fields. The status pill on this page has no chevron and does not open a list.

## States

- **Grid · loading** — the page header, totals and filters at once; the column headers and five skeleton rows. No words, no spinner.
- **Grid · error** — **Couldn't load the orders.** · **Try again**.
- **Grid · no orders at all** — **No orders yet** · "Record a client's order to keep track of what you've promised to make." ·
  **New order**. The filters are hidden.
- **Grid · no open order** — **No open orders** · "Every order has been delivered or cancelled." · **Show all orders**.
- **Grid · no match** — **No orders match your filters** · "Try a different client, delivery, order status, product or note, or clear
  the filters." · **Clear filters**.
- **Status · saving** — the pill keeps its word and shows a spinner; it cannot be opened; the rest of the row works.
- **Status · saved** — the new word; toast **Status changed to Réalisation.**; focus on the pill.
- **Status · save failed** — the old word back; toast **Couldn't change the status. Try again.**; focus on the pill.
- **Status · order deleted** — toast **This order was deleted. Refresh the list.**; the row stays until the list is loaded again.
- **Edit order · default** — **Order status** (Confirmé or the saved word), **Total price** (read-only, **No price** when none),
  **City**, **Address 1**, **Order date**, **Note (optional)**, **Save order**, **Cancel**; each product line shows its saved price
  or **No price**, and the band reads **Prices are saved with the order.**
- **Edit order · too long** — a City over 60 or an Address 1 over 200 shows **City must be 60 characters or fewer.** or
  **Address 1 must be 200 characters or fewer.** under its field; the rest stays.
- **New order · default** — **Order status** Confirmé; **City** prefilled from the client's city; **Address 1** empty; each product
  line shows the product's current price or **No price**; no total field until the order is saved; the rest as today.
- **Edit order · saving** — **Save order** keeps its label and shows a spinner; the status list is closed.
- **Order page · read-only** — grey **Order status** + pill (no chevron); the description total or **No price**, with the muted
  **1 product has no price.** / **N products have no price.** when partial; each product card's line price or **No price**;
  **Deliver to** line when set; tracker unchanged.
- **Long content** — a long name cuts with `…` in one line (the link's name is full); a long address cuts with `…`; a note stops at two
  lines; 8 products read three then **+ 5 more products**; a 7-digit quantity fits; money never cuts or wraps, the column widens and the
  grid scrolls.
- **Dark mode** — every part uses the design tokens; the neutral pill and its word meet 4.5:1; the grid header, muted lines and pinned
  dividers meet their contrast; no colour is hard-coded.

There is no confirm window for a status change: it is one reversible choice, and the toast says what happened. Delete order keeps its
existing confirm window and words.

## Wording

- **The thirteen labels, exactly, in this order:** Confirmé · Nrp · Réalisation · Pickup · En cours de livraison · Annuler · Échange ·
  En attente · Numéro incorrecte · Reportée · Achat tissu · Disponible en stock · Remboursement.
- **Grid headers, in order:** **Date** · **Full name** · **Phone** · **Status** · **City** · **Address 1** · **Product and variant** ·
  **Total price** · **Note** · **Source** · **Quantity**.
- **Filters:** **Delivery** · **Order status** · **Client** · **Open orders** · **Delivered** · **Cancelled** · **All orders** ·
  **All statuses** · **Search client, product or note**.
- **Sorting:** **Sort** · **Newest first** · **Oldest first** · **Order status**; the Date header's name is **Sort by date**, the Status
  header's **Sort by status**.
- **Cells:** **No price** · **Not set** · **—** · **+ 2 more products** · **80 units** · **70 to deliver · 5 delivered · 5 cancelled** ·
  **Prices are saved with the order.** · **1 product has no price.** · **N products have no price.**
- **The grid's sideways scroll:** **Scroll sideways for more columns.**
- **Status messages:** **Status changed to En cours de livraison.** (with the chosen word) · **Couldn't change the status. Try again.** ·
  **This order was deleted. Refresh the list.**
- **Edit order and New order:** **Order status** · **Total price** · **City** · **Address 1** · **From the products' selling prices when
  the order was saved.** · **Where this order is delivered.** (Edit) · **Where this order is delivered. Starts with the client's city.**
  (New) · **Street and number.** · **No price** ·
  **Prices are saved with the order.** · **City must be 60 characters or fewer.** · **Address 1 must be 200 characters or fewer.** ·
  **Note (optional)** · **Save order** · **Cancel** · **Order updated.**
- **Order page:** **Order status** · **Deliver to** · **No price** · **1 product has no price.** · **N products have no price.**; the
  description **Ordered … · 2 products · 80 units · TND 6,520.000**; the tracker's words and counts unchanged.
- **Empty, error and loading words:** **No orders yet** · "Record a client's order to keep track of what you've promised to make." ·
  **No open orders** · "Every order has been delivered or cancelled." · **Show all orders** · **No orders match your filters** · "Try a
  different client, delivery, order status, product or note, or clear the filters." · **Clear filters** · **Couldn't load the orders.** ·
  **Try again**.
- **Kept:** **Orders** · "Every order your clients place with you." · **New order** · **Open orders** · **To deliver** · **Delivered** ·
  **Cancelled** · **Not started** · **In progress** · **Client** · **Edit** · **Delete** · the delete window's words.
- The French status labels sit inside the English app on purpose. Everything else stays English.

## Phone layout

Boards: `INV-32 · Orders cards · default and status list · 375` and `INV-32 · Edit order · Status, Total price, Address 1 · 375` (in
the design spec). Below 1024 px the grid is not shown: the same compact card is used at 768–1023 px as on the phone; the grid starts at
1024 px.

### Orders (375 px)

- The page header, the two totals, the search and **Filters** are as today. The grid is not shown: the list is one compact card per
  order.
- **The compact card**, top to bottom:
  1. the **full name** (a link) and, at the right, the **Order status** pill (44 px high); if they do not fit, the pill moves under the
     name rather than cutting its word;
  2. the **date**: `15 Oct 2026`;
  3. the **Total price**: `TND 6,520.000`, or **No price**;
  4. the **first product** with its variants, e.g. `50 × Denim Jacket (Indigo S 10 · M 20 · L 15 · XL 5)`, then **+ 1 more product**
     when there are more.
  The phone, city, address, source, note, every other product and the progress counts are on the order page, not on this card.
  **Edit** and **Delete** keep their 44 px buttons under the card.
- **The status pill** opens the status sheet below. The card never shows a cut status word.

### The Order status sheet (375 px)

- The pill opens a bottom sheet titled **Order status**, with the thirteen labels in the human's order, one 44 px row each, the current
  one checked, and a **Close** button.
- Choosing a word saves at once, closes the sheet, updates the pill, returns focus to it, and shows the toast **Status changed to
  En cours de livraison.** A failure keeps the old word, closes the sheet, and shows **Couldn't change the status. Try again.**
- The sheet scrolls if the thirteen do not fit; the word is never cut. Esc or **Close** closes it without a change.

### Filters and sort (375 px)

- **Filters** opens the sheet as today, now with **Delivery**, **Order status**, **Client** and **Sort**.
- **Sort** offers **Newest first**, **Oldest first** and **Order status**.
- The **Filters** button counts the Delivery choice when it is not **Open orders**, the Order status choice when it is not **All
  statuses**, and the client. Sort does not count.
- At 320 px nothing scrolls sideways; every control is 44 px high.

### Edit order (375 px)

- The four fields are one per row, 44 px: **Order status**, **Total price** (read-only), **City**, **Address 1**, then **Note**, with
  **Save order** in the bottom bar. The status field opens the same thirteen-word list. Each product line shows its price or **No price**;
  the band reads **Prices are saved with the order.** **New order** has no total until saved. A City over 60 or an Address 1 over 200
  shows its field error under the field.

## Out of scope

- **No status history:** no "since", no who, no log. Only the current word is kept.
- **No meanings or translations:** the thirteen are the human's labels; Invory does not explain "Nrp" or assign a meaning to any word.
  No tooltips, no help line, no Settings list, no adding, renaming or removing a status.
- **No rules on the status:** it never moves stock, marks delivered, cancels, changes the tracker or blocks Edit, Delete, Mark delivered
  or Cancel units. The automatic delivery status and its counts remain the only guards.
- **No per-order source:** the Source column is the client's source.
- **No column chooser, resizing, reordering or saved views; no CSV; no bulk status change; no sort on Full name, Total price or
  Quantity.**
- **No one row per product**, no Address 2, no client editing, no typed price, no discount, deposit or delivery fee, no revenue total
  and no link to sales.
- **No status on the Live production board:** INV-27 will reuse the same pill later, in its own card.
- **No redesign of the client page:** its compact table keeps its columns and gets the read-only Order status pill.
- **No development cards here:** the build is **INV-39 · Order delivery and prices** first, then **INV-38 · Wider Orders grid**, both on
  this card; **INV-32 · Order status** is done.

> [!note] No open question
> The human answered the twelve product questions and validated this card on 2026-11-30. The line-price/**No price**, partial-note,
> City/limits and form-price additions were approved on 2026-12-01. The Edit City hint change (Edit: **Where this order is delivered.**;
> New: **Where this order is delivered. Starts with the client's city.**) was approved and committed on 2026-12-02 (`3d170f6`). The
> 768–1279 two-row filter bar with **Sort**, and the 1280+ single-row bar, were approved and committed on 2026-12-03 (`b1bfb25`); the
> card stays `Approved`.
