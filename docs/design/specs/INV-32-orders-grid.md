# INV-32 / INV-39 / INV-38 · Order status, order delivery and the wider Orders grid — design spec
Status: proposal · refreshed 2026-12-03 against the approved UI card and the delivered code of INV-32, INV-39 and INV-38 · Boards: the
[Invory App UI canvas][canvas] could not be reached from this session, so the boards are drawn in §Boards as ASCII wireframes.

[canvas]: https://claude.ai/artifact/RJenVL3s6DDEg75AmdZ4zc

One UI card covers three development cards: **INV-32 Order status**, **INV-39 Order delivery and prices** and **INV-38 Wider Orders
grid**, all delivered. Every section and acceptance criterion below is tagged with its card.

**Two words, kept apart.** **Order status** is the new hand-set field: the thirteen fixed French labels. **Delivery status** is
today's automatic state (Not started, In progress, Delivered, Cancelled) and its counts. Both are labels only: neither moves stock,
neither blocks Mark delivered or Cancel units, and Delivered or Cancelled units keep their Order status until someone changes it.

## Decisions of 2026-11-30 (human — binding, supersede the first proposal)

1. The thirteen labels stay exactly as typed, French, fixed, in this order: Confirmé · Nrp · Réalisation · Pickup · En cours de
   livraison · Annuler · Échange · En attente · Numéro incorrecte · Reportée · Achat tissu · Disponible en stock · Remboursement.
   No translation, no expansion of "Nrp".
2. The manual **Order status** sits apart from the automatic **Delivery status** (which lives in the tracker, the Delivery filter and
   the Quantity counts); label only; never moves stock or blocks actions; Delivered/Cancelled keep their Order status until changed.
3. Any member of the workshop may change the Order status (no roles, ADR-0013).
4. Existing and new orders start at **Confirmé** — no "Not set".
5. **Address 1** and **City** are per order, optional, the City prefilled with the client's city; typed in New order and Edit order;
   the grid shows the order's.
6. **Total price is a snapshot taken at save** of the products' selling prices; later product price changes do not rewrite old
   orders. A product with no selling price shows **No price** and is left out of the total.
7. The grid's Source is the client's source; there is no per-order source.
8. One row per order; the Product cell lists products with their variants; Quantity is the order's total units.
9. All eleven columns on desktop, in the requested order, horizontally scrollable; **no column chooser**; search + Client filter
   stay; sorting by **Date and Status** (the Order status) only (not Full name, Total price or Quantity).
10. The status picker is the badge in the grid, saving at once with a toast; Edit order has an Order status field in Details; the order
    page header shows the Order status; **two filters** — today's **Delivery** filter stays, plus an **Order status** select
    (All statuses + the thirteen), not one combined list.
11. The phone card is compact: name, Order status, date, Total price, first product + N more; the status is editable there; the
    rest is on the order page.
12. No status history in this feature.
13. One UI card; two development cards: **INV-32 Order status**, then **INV-38 Wider Orders grid**. (On 2026-12-01 the build split
    into three: **INV-39 Order delivery and prices** runs before INV-38.)

## Problem and user

The owner works orders like a spreadsheet on her laptop and needs her own thirteen words next to the client, the phone, the address,
the products and the money; and she wants to move a status without opening the order. On her phone she only needs to recognise the
order and its status; the rest is one tap away. Today the list shows units and an automatic state, the thirteen words live nowhere,
and address, city and price are not part of an order.

## The thirteen statuses

The labels are the human's, verbatim, in her order. All thirteen share **one neutral pill**: the word is the only signal, so no tone,
colour or icon implies a meaning, and "Nrp" is not expanded.

| # | Order status |
|---|---|
| 1 | **Confirmé** |
| 2 | **Nrp** |
| 3 | **Réalisation** |
| 4 | **Pickup** |
| 5 | **En cours de livraison** |
| 6 | **Annuler** |
| 7 | **Échange** |
| 8 | **En attente** |
| 9 | **Numéro incorrecte** |
| 10 | **Reportée** |
| 11 | **Achat tissu** |
| 12 | **Disponible en stock** |
| 13 | **Remboursement** |

- **Every order has one**, from Confirmé (decision 4); the field is never empty and the picker has no "No status" option.
- **Fixed**: not editable in Settings, not added to, in this feature.
- The pill is **the word** (a small chevron only where it opens), not thirteen icons, a dot or a tone; the delivery status keeps today's
  four words and icons where it appears (the Order tracker).
- No history: the last status is the only one kept (decision 12).

## Flow

1. **Orders** opens on the list (INV-32: today's columns with the new Order status pill; INV-38: the wide grid), Delivery **Open
   orders**, Order status **All statuses**, newest first.
2. The owner presses a pill (Boutique Lina, *Réalisation*): the thirteen open, the current one checked. She picks **En cours de
   livraison**; the pill shows the new word at once, focus returns to it, and the toast reads **Status changed to En cours de
   livraison.**
3. If it fails, the old word returns and the toast reads **Couldn't change the status. Try again.**
4. **Edit order** shows the same thirteen in **Order status**; **Save order** applies it with the rest.
5. The **order page** shows the Order status read-only; the **Order tracker** keeps the Delivery status badge.
6. On a phone the compact card (INV-38) shows name, Order status, date, price and the first product; the order page has the rest.

## Layout

### The Order status cell and its picker — INV-32 (used by INV-38)

- **The pill is the control**: the word, a small chevron, a neutral tinted background; no dot, no tone. Screen-reader name: "Order
  status of Boutique Lina's order of 15 Oct 2026". 44 px below 1024 px (the cards) and on a coarse pointer; 28 px in the desktop grid on
  a fine pointer; the phone sheet's rows are 44 px.
- **One control**: a shadcn Select from 768 px up; below 768 px the pill opens a bottom sheet titled **Order status**. The list is
  portalled above the sticky header and pinned columns; the thirteen in the human's order, each its word, the current one checked
  (and ticked in the sheet); 44 px rows, scrolls when needed, and type-ahead jumps to a word.
- **Choosing saves at once**: the list or sheet closes, the pill shows a spinner where the chevron was and cannot be reopened while
  saving; the row stays.
- **Success**: the new word, focus back on the pill, and the toast **Status changed to En cours de livraison.** (with the chosen word).
- **Failure**: old word back, toast **Couldn't change the status. Try again.**, focus on the pill.
- **Keyboard**: Enter/Space opens; Up/Down, Home/End, type-ahead; Enter chooses; Esc closes without change and returns focus; Tab
  leaves without choosing. Nothing writes on focus alone.
- **Any member** may change it; the pill is never disabled by roles (decision 3).
- **The pill is the whole cell**: no muted **Delivery: …** line sits under it, in the list or the wide grid. The counts stay out of the
  status cell: the old list kept its Ordered / To deliver / Delivered columns, the wide grid puts them in the **Quantity** cell's muted
  second line, and the Order tracker and the order page carry them too; the page totals and the **Delivery** filter still work from them.
- **Edit order**: a labelled **Order status** field in **Details**, the same thirteen, preselected Confirmé on New order; required; errors
  under the field. Nothing saves until **Save order**.
- **The order page**: a line under the page description — grey **Order status**, then the pill, read-only.
- **The client page's compact orders table** shows the same pill read-only in its status cell (its counts columns stay).

### Orders list before INV-38 — INV-32 (superseded by the wide grid)

Board: `Inv32List`

Today's table and words stayed except one cell and one filter:

- The **Status** column became the **Order status** pill only — no muted Delivery line under it. To deliver and Delivered columns,
  Ordered, Products, Client/date, Edit/Delete and pagination stayed.
- The filter bar gains the **Order status** select (All statuses + thirteen) beside today's filter, whose label becomes **Delivery**
  (options unchanged: Open orders, Delivered, Cancelled, All orders). Search and Client stay; the search does not learn phone.
- The phone card: the pill replaces the delivery badge in its first line; the bar and the To deliver/Delivered line stay, so the
  delivery progress remains visible. The compact card arrives with INV-38.

### The wide Orders grid — INV-38

Boards: `Inv38GridDefault`, `Inv38GridScrolled`

1. **Page header** unchanged (**Orders**, its sentence, **New order**); **totals** unchanged (Open orders 3 · To deliver 73 units).
2. **Filters bar**: **Search** (today's, unchanged), **Delivery**, **Order status**, **Client**; at 1280 px and up one row; at 768–
   1279 two rows (search, then Delivery, Order status, Client and **Sort**); on a phone, the search and a **Filters** button whose
   sheet holds Delivery, Order status, Client and **Sort**. Active count: Delivery when not Open orders, Order status when not All
   statuses, Client.
   Under the bar while the grid overflows: the muted **Scroll sideways for more columns.**
3. **The grid**, one row per order: eleven columns in the requested order, the actions column last; **all shown, no chooser**.
   Date and Full name pinned left, actions pinned right, header row sticky; the middle scrolls sideways inside one named,
   keyboard-reachable region; the page never scrolls sideways. At 200 % zoom (a 640 CSS px viewport) the cards replace it.
4. **The eleven columns**:

| # | Header | Cell | Align | Width | Pinned | Notes |
|---|---|---|---|---|---|---|
| 1 | **Date** | `28 Oct 2026` | left | 112 | left | `ordered_on`, never wraps; sortable |
| 2 | **Full name** | `Amira Ben Salah ↗` | left | 168 | left | link to the order; one line with `…`, full name on the order page |
| 3 | **Phone** | `22 345 678` | left, number font | 120 | — | the client's phone; plain text |
| 4 | **Status** | pill only | left | 184 | — | the Order status, the only editable cell; the word never cut; sortable |
| 5 | **City** | `Tunis` | left | 96 | — | the order's city (decision 5), not the client's |
| 6 | **Address 1** | `12 Rue de Marseille` | left | 172 | — | the order's; one line with `…`, full on the order page |
| 7 | **Product and variant** | `50 × Denim Jacket (Indigo S 10 · M 20 · L 15 · XL 5)` | left | 260 | — | one line per product with variants, up to 3, then `+ 2 more products`; product name a semibold link, variants muted |
| 8 | **Total price** | `TND 6,520.000` | right, number font | 160 baseline, grows | — | the saved snapshot; **No price**; partial total with a muted `1 product has no price.`; never cut or wrapped |
| 9 | **Note** | `Deliver before 5 Nov, call before.` | left | 168 | — | two lines then `…` |
| 10 | **Source** | `Instagram` / `Walk-in / shop` | left | 112 | — | the client's source (decision 7) |
| 11 | **Quantity** | `80 units`<br>`70 to deliver · 5 delivered · 5 cancelled` | right, number font | 200 | — | the order's total units (decision 8), then its delivery counts on a muted second line; a part with zero is left out; "delivered" shows whenever any unit is delivered |
| 12 | **Actions** (sr-only header) | Edit, Delete | right | 96 | right | today's names: "Edit order of Amira Ben Salah on 28 Oct 2026"; two icon buttons, 44 px in the compact card |

- **Empty cells**: Address 1, City and Note read `—` (screen reader "Empty"); Total price reads **No price**.
- **Money never cuts or wraps**: Total price starts at its 160 px design baseline and **grows to its content** (max-content/auto), so a
  long amount stays on one line; Date, Full name and Actions stay pinned at 112/168/96, and the grid scrolls sideways rather than
  squeezing a column.
- **One row per order, never one per product.**

### Sorting and filtering — INV-38

- **Default: newest first** (order date, then recording).
- **Sortable headers: Date and Status only, from 1024 px and up** (the grid's breakpoint). Date toggles newest/oldest. Status
  groups by the thirteen in the fixed list order, newest first inside a status; a second press reverses. The sorted header
  shows an arrow and `aria-sort`; the header is a button named "Sort by date" or "Sort by status".
- **Sort is also a control** in the **768–1279 filter bar** and the phone **Filters** sheet — **Newest first** (default) ·
  **Oldest first** · **Order status**. At 1024–1279 the headers and the bar's **Sort** are both available; at 1280 px and up the
  headers carry it alone.
- **Filters**: Delivery = today's four options (Open orders default, Delivered, Cancelled, All orders); Order status = **All
  statuses** (default) + the thirteen, in the fixed order. Selecting a Delivery option never changes the Order status filter and
  the reverse. All state in the page address.
- **No results**: **No orders match your filters** · "Try a different client, delivery, order status, product or note, or
  clear the filters." · **Clear filters** (resets search, Delivery to Open orders, Order status to All statuses, Client to all).
- A status change that stops matching the Order status filter leaves the row visible with its new pill until the list loads again.

### Edit order and New order

Board: `Inv39Edit`

- **Details, Edit order**: **Client** and **Order date** on the first row (two columns, Client wider); then **Order status** and
  **Total price**; then **City** and **Address 1**; **Note (optional)** across the card. On **New order** there is no Client field
  in Details (the Client card above holds the client) and no Total price, so **Order date** and **Order status** share the first row.
- **Order status** (INV-32): the thirteen labels, required, **Confirmé** preselected on New order.
- **Total price** (INV-39, Edit order only): read-only, the saved total (`TND 6,520.000`) or **No price**; hint **From the products'
  selling prices when the order was saved.** It is never typed; New order has no total field until the order is saved.
- **City** (INV-39; optional, up to 60 characters): on **New order** it starts with the client's city and follows the City typed in
  the Client card until the owner edits the order's City; on **Edit order** it keeps the saved City even when the client changes, and
  only the owner changes it. Hint on Edit **Where this order is delivered.**; on New **Where this order is delivered. Starts with the
  client's city.**
- **Address 1** (INV-39; optional, one line, up to 200 characters, hint **Street and number.**).
- **Products**: each line shows the product's current selling price on New, or its saved unit price on Edit, or **No price**. The
  footer band reads **Total on this order · 80 units · 2 products** with the small line **Prices are saved with the order.**; it never
  repeats the saved amount, and the form shows no partial-order note.
- **Save order** applies everything; the toast stays "Order updated."; the saved snapshot is what the grid and the order page show.
- On a phone: one field per row, 44 px (Order date included).

### The order page

- **INV-32**: under the page description, grey **Order status** and the pill, read-only. The **Order tracker** is unchanged: its
  badge is the **Delivery status**, its counts and bar as today.
- **INV-39**: the description ends with the saved price — "Ordered 15 Oct 2026 · 2 products · 80 units · **TND 6,520.000**" (or
  **No price**), with a muted **1 product has no price.** under it when partial. Each product card shows its line's **Unit price** —
  `TND 89.000`, or **No price** — with the words **Unit price** for screen readers. When City or Address 1 is set, the client line is
  followed by the **Deliver to** line — the order's city and address, e.g. `Tunis · 12 Rue de Marseille`, or the one that is set; with
  neither, the line is absent. The client line itself (source, the client's city, phone) is unchanged.

### Tablet and phone

Boards: `Inv32Phone`, `Inv38Phone`

- **Below 1024 px** the list is cards; there is no column chooser. The filters are the bar's (md and up) or the **Filters**
  sheet (phone), and **Sort** sits with them (bar at 768–1279, sheet on the phone). The Date and Status headers sort from
  1024 px up; at 1024–1279 the headers and the bar's **Sort** are both available.
- **INV-32 (before INV-38)**: today's card, with the Order status pill (44 px) in place of the delivery badge; the bar and the
  To deliver/Delivered line stay.
- **INV-38 compact card** (decision 11): line 1 the **full name** (a link to the order) and the **Order status pill**; line 2
  **15 Oct 2026** (left, muted); line 3 **TND 6,520.000** or **No price** (number font); line 4 the first product with its
  variants (`50 × Denim Jacket (Indigo S 10 · M 20 · L 15 · XL 5)`), then `+ 1 more product` when there are more. **Edit** and
  **Delete** keep their 44 px buttons under the card, with today's names. Nothing else: no phone, city, address, note, delivery
  word or bar — all on the order page, one tap on the name. If the name and the longest pill do not fit, the pill moves under the
  name.
- Nothing scrolls sideways at 320 px; no status word is cut.

### Dark mode

All tokens; the neutral pill, the muted second lines and the pinned divider, fade and shadows use their dark pairs. No hard-coded colour.

## States

| Screen · state | What is on screen (exact words) |
|---|---|
| List/grid · default | INV-32's table or INV-38's grid; three open orders; pills **Confirmé**, **En cours de livraison**, **Réalisation** (the Status cell is the pill only); `TND 178.000`, `TND 267.000`, `TND 6,520.000`; Quantity `80 units`, then `70 to deliver · 5 delivered · 5 cancelled`. |
| List/grid · all orders | The same with Mehdi Jaziri (**Pickup**, `12 units`, then `12 delivered`) and Nour Gharbi (**Remboursement**, `2 units`, then `2 cancelled`, **No price**). |
| Loading | Header, totals and filters at once; the column headers and five skeleton rows (bars for text, a pill for the status, short bars for numbers). No words, no spinner. |
| Error | **Couldn't load the orders.** · **Try again**. |
| No orders at all | **No orders yet** · "Record a client's order to keep track of what you've promised to make." · **New order**; filters hidden. |
| No open order (no filter, no search) | **No open orders** · "Every order has been delivered or cancelled." · **Show all orders**. |
| No match | **No orders match your filters** · "Try a different client, delivery, order status, product or note, or clear the filters." · **Clear filters**. |
| Order status · saving | The pill keeps its word and shows a spinner; it cannot be opened; the rest of the row is usable. |
| Order status · saved | The new word; toast **Status changed to Réalisation.**; focus on the pill. |
| Order status · failed | Old word back; toast **Couldn't change the status. Try again.**; focus on the pill. |
| Order status · order gone | Toast **This order was deleted. Refresh the list.**; the row stays until the next load. |
| Prices | **No price** for an order with no priced product; `TND 4,450.000` plus muted **1 product has no price.** for a partial one; `No price` on the product line in New/Edit order. |
| Edit order | The Details above (Client + Order date, Order status + read-only **Total price**, City + Address 1, Note); the Products band **Total on this order · 80 units · 2 products** and **Prices are saved with the order.**; **Save order** keeps its label and spins; errors under their field. |
| Compact card | As the board; **No price** where needed; `+ 1 more product`; **Edit** and **Delete** at 44 px under the card. |
| Long content | A 100-character name cuts with `…` in one line (link name full); an address cuts with `…`; a note stops at two lines; 12 products make `+ 9 more products`; 7-digit quantities fit; money never cuts or wraps; the grid scrolls. |
| Dark mode | The neutral pill, the muted second lines, the header and the pinned dividers meet 4.5:1 / 3:1. |

## Accessibility

- **Contrast (1.4.3, 1.4.11).** The neutral pill's word on its muted tint from the tokens: `#18181b` on `#f0f0ec` **15.5:1** in
  light; `#f4f4f5` on `#26262b` **13.7:1** in dark. Muted second lines (`#5f5f66` on white **6.3:1**; `#a1a1aa` on the dark card
  **6.8:1**). The Denim focus ring: 10:1 light, 7:1 or more dark.
- **Colour never alone (1.4.1).** Every status is its word; all thirteen share the neutral pill, so no colour or dot carries a meaning.
- **Table (1.3.1, 2.4.6).** A real table with a screen-reader caption "Orders", one header cell per column, the actions header out
  of sight, `aria-sort` on Date and Status only. The scroll region is named, reachable with Tab, arrow keys scroll it, and a
  focused control always scrolls into view with space under the sticky header.
- **Names (2.4.4, 4.1.2).** Each pill names its order ("Order status of Boutique Lina's order of 15 Oct 2026"); Edit and Delete keep
  today's names; the two filter triggers are labelled **Delivery** and **Order status**; the header buttons are named **Sort by
  date** and **Sort by status**.
- **Focus (2.4.3, 2.4.7, 2.4.11).** The picker traps focus, Esc closes without a change and returns focus to the pill; the popover is
  above the pinned columns.
- **Targets (2.5.8).** Pill 44 px below 1024 px, 28 px in the desktop grid on a fine pointer and 44 px on a coarse pointer; compact-card
  Edit and Delete 44 px; the phone's search, **Filters** button and sheet controls 44 px; the 768–1279 bar's selects 44 px. At 1280 px and
  up on a fine pointer, desktop controls stay 28–36 px; on a coarse-pointer desktop, actions, the pill, Search, the filters, Sort and
  Client are 44 px.
- **Announcements (4.1.3, 3.3.1).** Toast is a live region; failures say the next step and revert the pill.
- **Reflow (1.4.10, 1.4.4).** The page never scrolls sideways; the grid is a deliberate two-dimensional data region; below 1024 px
  (including 200 % zoom) the cards replace it; at 320 px nothing scrolls sideways.
- **Timing (2.2.1).** Only a deliberate choice writes a status.

## Split into the three development cards

| Part | INV-32 Order status | INV-39 Order delivery and prices | INV-38 Wider Orders grid |
|---|---|---|---|
| The field: thirteen fixed labels, Confirmé for every order, any member, no history | **builds** | uses | uses |
| Pill + picker in the Orders list and on the phone card | **builds** (today's list/card) | keeps | reuses in the wide grid/compact card |
| Edit order's **Order status** field, order page's Order status line | **builds** | keeps | keeps |
| **Order status** filter (All statuses + 13); Delivery filter relabelled; delivery counts stay in Quantity, the tracker and the order page | **builds** | keeps | keeps |
| Client page's status cell shows the pill read-only | **builds** | keeps | keeps |
| Eleven-column grid, one row per order, pinned + horizontal scroll | — | — | **builds** |
| Total price snapshot, **No price**, the Total price column and band | — | **builds** the snapshot, **No price**, the read-only form total and the band | adds the Total price column |
| Per-order Address 1 and City, prefilled; grid columns; order page delivery line | — | **builds** the fields, the client-city follow and the order page line | adds the City and Address 1 columns |
| Sorting Date + Status; Sort in the 768–1279 bar and the phone sheet | — | — | **builds** |
| Compact phone card | — | — | **builds** |
| Search, Client filter, totals, 25/page, delete dialog, tracker | unchanged | unchanged | unchanged |

## What changes and what stays

**Changes.** INV-32: the status word means the new Order status; today's automatic state is called Delivery status and stays in the
Delivery filter, the Order tracker and the delivery counts, never under the pill; the Orders list's Status column holds the pill; the
filter bar gains Order status and the old filter is labelled Delivery; the order page gains the Order status line; the client page's
status cell becomes the read-only pill.
INV-39: Address 1, City and the price snapshot arrive; the form gains the read-only total and the band, each product card its unit
price, and the order page its price and delivery line. INV-38: the wide eleven-column grid replaces the old columns; sorting is
Date/Status only; the phone card becomes compact.

**Stays.** The page header and New order; the two totals; search, Client filter, 25 a page, newest first; the delete dialog; the
empty/no-open/no-match/error words where unaffected; the order page and tracker; the client page's counts; the tokens and dark mode;
no stock, unit, sale or note changes when a status changes; no status history.

## Boards

The canvas boards, in the skill's naming. The boards below are redrawn against the delivered screens: INV-32's list is kept as
history, INV-39 adds the delivery fields and prices to the Edit order and order page, and INV-38 draws the same Orders frame with the
wide grid. Nothing new is invented except the pinned grid and the status pill.

- `INV-32 · Orders list · Order status pill, Order status filter · desktop`
- `INV-32 · Order status list · open, saving, saved, failed · desktop`
- `INV-32 · Edit order · Order status field · desktop`
- `INV-32 · Order page · Order status line · desktop`
- `INV-32 · Orders cards · Order status pill · 375`
- `INV-38 · Orders grid · default, all columns · desktop`
- `INV-38 · Orders grid · scrolled right, pinned columns · desktop`
- `INV-38 · Orders grid · sorting, two filters, states · desktop`
- `INV-38 · Filters bar · one row at 1280+, two rows at 768–1279 · desktop`
- `INV-39 · Edit order · City, Address 1, prices · desktop`
- `INV-38 · Orders cards · compact · 375`
- `INV-38 · Orders grid · dark · desktop`

```
INV-32 · Orders list · desktop (superseded by INV-38's grid below; the Status cell was always the pill only)

Orders                                                       [+ New order]
Open orders 3 · To deliver 73 units

Search [Search client, product or note]   Delivery [Open orders ▾]
Order status [All statuses ▾]             Client [All clients ▾]

Client / date          │ Products                     │ Ordered │ To deliver │ Delivered │ Status
Amira Ben Salah ↗      │ 2 × Denim Jacket (Indigo …)  │ 2       │ 2          │ 0         │ (Confirmé ▾)
28 Oct 2026            │                              │         │            │           │
Yassine Trabelsi ↗     │ 3 × Denim Jacket (Indigo L)  │ 3       │ 1          │ 2         │ (En cours de livraison ▾)
27 Oct 2026            │                              │         │            │           │
Boutique Lina ↗        │ 50 × Denim Jacket (Indigo …) │ 80      │ 70         │ 5         │ (Réalisation ▾)
15 Oct 2026            │ 30 × Denim Jeans 5-pocket…   │         │            │           │

Edit/Delete at the row end as today; 25 a page.
```

```
INV-32 · Order status list (the pill)

┌───────────────────────────────┐
│ Confirmé                      │
│ Nrp                           │
│ Réalisation              ✓    │
│ Pickup                        │
│ En cours de livraison         │
│ Annuler                       │
│ Échange                       │
│ En attente                    │
│ Numéro incorrecte             │
│ Reportée                      │
│ Achat tissu                   │
│ Disponible en stock           │
│ Remboursement                 │
└───────────────────────────────┘
  44 px rows, scrolls, type-ahead; no dots, no tone.
```

```
INV-38 · Orders grid · left and right

Date │ Full name     │ Phone      │ Status              ▸
28 Oct│ Amira Ben …   │ 22 345 678 │ (Confirmé ▾)
15 Oct│ Boutique Lina │ 71 234 567 │ (Réalisation ▾)

  ▸ City, Address 1, Product and variant, Total price, Note, Source, Quantity, actions scroll;
    Date, Full name and actions stay.

… Product and variant             │ Total price   │ Quantity  │ actions
50 × Denim Jacket (Indigo S 10…) │ TND 6,520.000 │ 80 units  │  ✎  🗑
30 × Denim Jeans 5-pocket (…)    │               │ 70 to deliver · 5 delivered · 5 cancelled
…                                │ No price      │ 2 units   │  ✎  🗑
                                 │               │ 2 cancelled
```

```
INV-38 · Filters bar · 1280+ and 768–1279

1280+      [ Search client, product or note ]   Delivery [ Open orders ▾ ]   Order status [ All statuses ▾ ]   Client [ All clients ▾ ]

768–1279   [ Search client, product or note ]
           Delivery [ Open orders ▾ ]   Order status [ All statuses ▾ ]   Client [ All clients ▾ ]   Sort [ Newest first ▾ ]

phone      [ Search client, product or note ]   [ Filters ]
           the Filters sheet holds Delivery, Order status, Client and Sort.
```

```
INV-39 · Edit order · City, Address 1, prices · desktop

┌ Details ─────────────────────────────────────────────────────────────────────┐
│ Client [ Boutique Lina ▾ ]    Order date [ 2026-10-15 ]                      │
│ Order status [ Réalisation ▾ ]  Total price [ TND 6,520.000 ] (read-only)    │
│ City [ Tunis ]                Address 1 [ 12 Rue de Marseille ]              │
│   Where this order is delivered.  Street and number.                         │
│ Note (optional) [ Deliver before 5 Nov, call before. ]                       │
└──────────────────────────────────────────────────────────────────────────────┘
Products card footer:
  Total on this order · 80 units · 2 products
  Prices are saved with the order.
```

```
INV-38 · compact card · 375

┌──────────────────────────────────────┐
│ Boutique Lina ↗      (Réalisation)   │
│ 15 Oct 2026                          │
│ TND 6,520.000                        │
│ 50 × Denim Jacket (Indigo S 10 · M …)│
│ + 1 more product                     │
└──────────────────────────────────────┘
 [ ✎ Edit ]  [ 🗑 Delete ]   44 px each
 44 px pill; name is the link;
 no phone, city, address, note, delivery word or bar;
 Edit and Delete sit under the card.
```

## Options settled

1. **The Delivery status in the wide grid.** Settled against the first proposal: the Order status cell is the pill only, with no muted
   "Delivery: …" line. The delivery counts sit in **Quantity**'s muted second line, in the Order tracker and on the order page; the
   Delivery filter still filters by them.
2. **The Order status sort order.** Settled: the thirteen in the human's fixed order (Confirmé first, Remboursement last), reversed on
   a second press; not alphabetical. The sort control names the choice **Order status**.

## For the product-owner

- **Glossary to add:** **Order status** (the thirteen fixed French labels, set by hand) versus **Delivery status** (Not started,
  In progress, Delivered, Cancelled, worked out from the units); **No price**; **Address 1**; per-order **City**.
- **Proposed acceptance wording — INV-32 (Order status):**
  - AC-1 · Every order has an Order status, **Confirmé** on existing and new orders, fixed at the thirteen labels in the human's
    order; the picker has no empty option; any member can change it; it never moves stock or blocks Mark delivered / Cancel units.
  - AC-2 · From the Orders list, pressing the pill opens the thirteen with the current one checked; choosing saves at once, the pill
    shows the new word, focus returns, the toast reads **Status changed to Réalisation.**; a failure restores the old word and reads
    **Couldn't change the status. Try again.**
  - AC-3 · Edit order shows **Order status** in Details; **Save order** keeps it; the order page shows the grey **Order status** and the
    pill read-only; the tracker still shows the Delivery status; Delivered or Cancelled units keep their Order status.
  - AC-4 · The list's status cell is the Order status pill only, with no Delivery line under it; the filter bar has
    **Delivery** (today's options) and **Order status** (All statuses + thirteen); search, Client, totals and paging unchanged.
  - AC-5 · No status history; the client page's status cell shows the same pill read-only.
- **Proposed acceptance wording — INV-38 (Wider Orders grid):**
  - AC-6 · One row per order with Date, Full name, Phone, Status, City, Address 1, Product and variant, Total price, Note, Source,
    Quantity and the actions, all shown, horizontally scrollable at 1024 px and up, Date/Full name and actions pinned, the page not
    scrolling sideways.
  - AC-7 · Products lists each product with its variants (up to 3, then `+ 2 more products`); Quantity is the order's total units,
    then its delivery counts (`80 units`, then `70 to deliver · 5 delivered · 5 cancelled`), a part with zero left out.
  - AC-8 · Total price is the saved snapshot; a product with no selling price shows **No price** and is left out; an order with no
    priced product reads **No price**; a partial one shows the amount and **1 product has no price.** Later product price changes
    never rewrite a saved order.
  - AC-9 · New order and Edit order hold optional **Address 1** and **City**; New order's City starts with the client's city and
    follows the City typed in the Client card until edited, while Edit order keeps the saved City; the grid and the order page show
    the order's values; the order page adds the **Deliver to** line when City or Address 1 is set.
  - AC-10 · The Date and Status headers sort from 1024 px and up; **Sort** in the 768–1279 filter bar and the phone **Filters**
    sheet offers Newest first, Oldest first, Order status (at 1024–1279 the headers and the bar's Sort are both available).
  - AC-11 · The phone card is compact: name, Order status pill, date, price, first product + N more, Edit and Delete at 44 px under
    the card; the name opens the order; the status is editable; nothing else.
  - AC-12 · The states and words above, dark mode, long content and 320 px hold.
- **Exact microcopy:** **Order status** (the field, its filter and the sheet) · **Delivery** · **All statuses** · the thirteen labels ·
  **Status changed to Réalisation.** · **Couldn't change the status. Try again.** · **This order was deleted. Refresh
  the list.** · **No price** · **1 product has no price.** · **Unit price** · **Address 1** · **City** ·
  **Where this order is delivered.** · **Where this order is delivered. Starts with the client's city.** ·
  **Street and number.** · **Total on this order · 80 units · 2 products** · **Prices are saved with the order.** ·
  **Sort** · **Newest first · Oldest first · Order status** · **Scroll sideways for more columns.** ·
  **+ 2 more products** · **Deliver to Tunis · 12 Rue de Marseille** · **No orders match your filters** · "Try a different
  client, delivery, order status, product or note, or clear the filters."
- **Left out on purpose:** any column chooser, reordering or resizing; sorting by anything but Date and Status; status
  history; automatic Order status changes; statuses editable in Settings; a per-order source; Address 2; editing other cells; a
  revenue total; any link to sales; the status on the TV board (INV-27 may reuse the pill later); a change to search's fields.

## For the tech-lead

- **INV-32.** The order status: a fixed list of thirteen with stable keys and labels, sent like today's option lists; every existing
  order backfilled to Confirmé (decision 4) and every new one defaulted; no empty value. An update endpoint per status choice;
  workshop scope; any member; returns the label (or the row); a deleted order answers 404 with the toast sentence; last-write-wins or
  a version check — say which. The Delivery status keeps today's computation and words, renamed in the interface; its counts live in
  **Quantity**, the tracker and the order page, never under the pill; the client page's pill is read-only. The Order status filter
  (`order_status`) beside today's `status`; the filter bar gains a second select. No new shadcn component (Select, Toast, Badge
  exist). No history table.
- **INV-39.** The price snapshot: each line's unit price at save, the stored order total and the `prices_saved_at` marker as decimal
  strings, never computed in the UI; **No price** and the partial flag; the Address 1/City fields with the client-city follow on New
  (until edited) and no re-prefill on Edit, plus the migration/backfill for existing orders (the client's city, no address); the
  read-only form total, the band and the order page unit price and delivery line. Keep the snapshot rule out of the UI.
- **INV-38.** The eleven columns: the client's phone, the order's address/city and source label in the list payload; the pinned +
  scrolling grid (the costly part: test 1024/1280/1440/1920, 25 rows, long text, the largest money, light and dark; the Select portals
  above sticky cells; the region has a name, a tab stop and a visible focus); sort `date|status` with the fixed list order; the
  compact phone card.
- **All three.** The totals, paging, delete dialog and search stay; no stock, unit or sale write from a status; the price snapshot
  never rewrites existing orders when a product's selling price changes.

## Design questions settled after the proposal

1. **Does saving an edit that does not touch the products re-take the price snapshot?** No. Each line keeps the unit price it saved;
   a line added later takes its price when the order is saved again; a removed line no longer contributes; the total is the sum of the
   lines still on the order.
2. **Changing the client on Edit order**: settled 2026-12-02 — the order's City never re-prefills; Edit keeps the saved City and only
   the owner changes it. On New, the City follows the client's typed City until the owner edits it.
3. **A partly priced order in the grid**: the amount plus muted **1 product has no price.** (the total is not read as complete).
