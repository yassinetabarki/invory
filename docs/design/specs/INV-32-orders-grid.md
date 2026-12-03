# INV-32 / INV-39 / INV-38 · Order status, order delivery and the wider Orders grid — design spec
Status: proposal · refreshed 2026-12-02 against the approved UI card after INV-32 and INV-39 were delivered · Boards: the [Invory App
UI canvas][canvas] could not be reached from this session, so the boards are drawn in §Boards as ASCII wireframes.

[canvas]: https://claude.ai/artifact/RJenVL3s6DDEg75AmdZ4zc

One UI card covers three development cards: **INV-32 Order status** and **INV-39 Order delivery and prices**, both delivered, then
**INV-38 Wider Orders grid**. Every section and acceptance criterion below is tagged with its card.

**Two words, kept apart.** **Order status** is the new hand-set field: the thirteen fixed French labels. **Delivery status** is
today's automatic state (Not started, In progress, Delivered, Cancelled) and its counts. Both are labels only: neither moves stock,
neither blocks Mark delivered or Cancel units, and Delivered or Cancelled units keep their Order status until someone changes it.

## Decisions of 2026-11-30 (human — binding, supersede the first proposal)

1. The thirteen labels stay exactly as typed, French, fixed, in this order: Confirmé · Nrp · Réalisation · Pickup · En cours de
   livraison · Annuler · Échange · En attente · Numéro incorrecte · Reportée · Achat tissu · Disponible en stock · Remboursement.
   No translation, no expansion of "Nrp".
2. The manual **Order status** sits beside the automatic **Delivery status**; label only; never moves stock or blocks actions;
   Delivered/Cancelled keep their Order status until changed.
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

The labels are the human's, verbatim, in her order. The tone column is a **visual grouping only**, not a meaning, and the
product-owner may flatten all thirteen to neutral; the word always carries the status.

| # | Order status | Tone (visual only) |
|---|---|---|
| 1 | **Confirmé** | info (Denim) |
| 2 | **Nrp** | warning (amber) |
| 3 | **Réalisation** | info |
| 4 | **Pickup** | neutral (grey) |
| 5 | **En cours de livraison** | info |
| 6 | **Annuler** | danger (red) |
| 7 | **Échange** | info |
| 8 | **En attente** | warning |
| 9 | **Numéro incorrecte** | warning |
| 10 | **Reportée** | warning |
| 11 | **Achat tissu** | info |
| 12 | **Disponible en stock** | success (green) |
| 13 | **Remboursement** | danger |

- **Every order has one**, from Confirmé (decision 4); the field is never empty and the picker has no "No status" option.
- **Fixed**: not editable in Settings, not added to, in this feature.
- The pill uses **a dot and the word**, not thirteen icons; the delivery status keeps today's four words and icons.
- No history: the last status is the only one kept (decision 12).

## Flow

1. **Orders** opens on the list (INV-32: today's columns with the new Order status pill; INV-38: the wide grid), Delivery **Open
   orders**, Order status **All statuses**, newest first.
2. The owner presses a pill (Boutique Lina, *Réalisation*): the thirteen open, the current one checked. She picks **En cours de
   livraison**; the pill and its tone change at once, focus returns to it, and the toast reads **Order status changed to En cours
   de livraison.**
3. If it fails, the old word returns and the toast reads **Couldn't change the order status. Try again.**
4. **Edit order** shows the same thirteen in **Order status**; **Save order** applies it with the rest.
5. The **order page** shows the Order status read-only; the **Order tracker** keeps the Delivery status badge.
6. On a phone the compact card (INV-38) shows name, Order status, date, price and the first product; the order page has the rest.

## Layout

### The Order status cell and its picker — INV-32 (used by INV-38)

- **The pill is the control**: tone dot, word, small chevron, tinted background. Screen-reader name: "Order status of Boutique
  Lina's order of 15 Oct 2026". 44 px hit area on touch (28–32 px visual on a mouse).
- **One control**: a shadcn Select whose trigger is the pill; the list is portalled above the sticky header and pinned columns. The
  thirteen options in the human's order, each with its dot and word, current one checked; the list scrolls (36 px rows on desktop,
  44 px on touch) and type-ahead jumps to a word.
- **Choosing saves at once**: the list closes, the pill shows a spinner where the chevron was and cannot be reopened while saving;
  the row stays.
- **Success**: new word and tone, focus back on the pill, and the toast **Order status changed to En cours de livraison.**
  (with the chosen word).
- **Failure**: old word back, toast **Couldn't change the order status. Try again.**, focus on the pill.
- **Keyboard**: Enter/Space opens; Up/Down, Home/End, type-ahead; Enter chooses; Esc closes without change and returns focus; Tab
  leaves without choosing. Nothing writes on focus alone.
- **Any member** may change it; the pill is never disabled by roles (decision 3).
- **The Delivery status sits beside it as a label** in the Orders list and grid: under the pill, muted **Delivery: In progress**
  (or Not started / Delivered / Cancelled). The counts stay out of the status cell: today's list keeps its Ordered / To deliver /
  Delivered columns, and the wide grid puts them in the **Quantity** cell's muted second line; the page totals and the order page
  carry them too.
- **Edit order**: a labelled **Order status** field in **Details**, the same thirteen, preselected Confirmé on New order; required; errors
  under the field. Nothing saves until **Save order**.
- **The order page**: a line under the page description — grey **Order status**, then the pill, read-only.
- **The client page's compact orders table** shows the same pill read-only in its Status cell (its counts columns stay), so no list
  uses the word "Status" for two things.

### Orders list before INV-38 — INV-32

Board: `Inv32List`

Today's table and words stay except one cell and one filter:

- The **Status** column becomes **Order status**: the pill, with the muted **Delivery: In progress** under it. To deliver and
  Delivered columns, Ordered, Products, Client/date, Edit/Delete and pagination stay.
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
| 4 | **Order status** | pill + `Delivery: In progress` | left | 184 | — | the only editable cell; the word never cut; sortable |
| 5 | **City** | `Tunis` | left | 96 | — | the order's city (decision 5), not the client's |
| 6 | **Address 1** | `12 Rue de Marseille` | left | 172 | — | the order's; one line with `…`, full on the order page |
| 7 | **Products** | `50 × Denim Jacket (Indigo S 10 · M 20 · L 15 · XL 5)` | left | 260 | — | one line per product with variants, up to 3, then `+ 2 more products`; product name a semibold link, variants muted |
| 8 | **Total price** | `TND 6,520.000` | right, number font | 160 | — | the saved snapshot; **No price**; partial total with a muted `1 product has no price`; never cut or wrapped |
| 9 | **Note** | `Deliver before 5 Nov, call before.` | left | 168 | — | two lines then `…` |
| 10 | **Source** | `Instagram` / `Walk-in / shop` | left | 112 | — | the client's source (decision 7) |
| 11 | **Quantity** | `80 units`<br>`70 to deliver · 5 delivered · 5 cancelled` | right, number font | 200 | — | the order's total units (decision 8), then its delivery counts on a muted second line; a part with zero is left out; "delivered" shows whenever any unit is delivered |
| 12 | **Actions** (sr-only header) | Edit, Delete | right | 88 | right | today's names: "Edit order of Amira Ben Salah on 28 Oct 2026"; 44 px on touch |

- **Empty cells**: Address 1, City and Note read `—` (screen reader "Empty"); Total price reads **No price**.
- **Money never cuts or wraps**: the column grows for the installation's largest amount; the grid scrolls further.
- **One row per order, never one per product.**

### Sorting and filtering — INV-38

- **Default: newest first** (order date, then recording).
- **Sortable headers: Date and Order status only, from 1024 px and up** (the grid's breakpoint). Date toggles newest/oldest. Order
  status groups by the thirteen in the fixed list order, newest first inside a status; a second press reverses. The sorted header
  shows an arrow and `aria-sort`; the header is a button named "Sort by order status".
- **Sort is also a control** in the **768–1279 filter bar** and the phone **Filters** sheet — **Newest first** (default) ·
  **Oldest first** · **By order status**. At 1024–1279 the headers and the bar's **Sort** are both available; at 1280 px and up the
  headers carry it alone.
- **Filters**: Delivery = today's four options (Open orders default, Delivered, Cancelled, All orders); Order status = **All
  statuses** (default) + the thirteen, in the fixed order. Selecting a Delivery option never changes the Order status filter and
  the reverse. All state in the page address.
- **No results**: **No orders match your filters** · "Try a different client, delivery status, order status, product or note, or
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
  **No price**), with a muted **1 product has no price** under it when partial. Each product card shows its line's **Unit price** —
  `TND 89.000`, or **No price** — with the words **Unit price** for screen readers. When Address 1 is set, the client line is followed
  by the muted **Delivers to 12 Rue de Marseille, La Marsa** (the order's address and city). The client line itself (source, the
  client's city, phone) is unchanged.

### Tablet and phone

Boards: `Inv32Phone`, `Inv38Phone`

- **Below 1024 px** the list is cards; there is no column chooser. The filters are the bar's (md and up) or the **Filters**
  sheet (phone), and **Sort** sits with them (bar at 768–1279, sheet on the phone). The Date and Order status headers sort from
  1024 px up; at 1024–1279 the headers and the bar's **Sort** are both available.
- **INV-32**: today's card, with the Order status pill (44 px) in place of the delivery badge; the bar and the To deliver/Delivered
  line stay.
- **INV-38 compact card** (decision 11): line 1 the **full name** (a link to the order) and the **Order status pill**; line 2
  **15 Oct 2026** (left, muted) and **TND 6,520.000** or **No price** (right, number font); line 3 the first product with its
  variants (`50 × Denim Jacket (Indigo S 10 · M 20 · L 15 · XL 5)`), then `+ 1 more product` when there are more. **Edit** and
  **Delete** keep their 44 px buttons under the card, with today's names. Nothing else: no phone, city, address, note, delivery
  word or bar — all on the order page, one tap on the name. If the name and the longest pill do not fit, the pill moves under the
  name.
- Nothing scrolls sideways at 320 px; no status word is cut.

### Dark mode

All tokens; the five tones flip through their dark pairs; the pinned divider, fade and shadows are decorative. No hard-coded colour.

## States

| Screen · state | What is on screen (exact words) |
|---|---|
| List/grid · default | INV-32's table or INV-38's grid; three open orders; pills **Confirmé**, **En cours de livraison**, **Réalisation**; muted **Delivery: Not started / In progress / In progress**; `TND 178.000`, `TND 267.000`, `TND 6,520.000`; Quantity `80 units`, then `70 to deliver · 5 delivered · 5 cancelled`. |
| List/grid · all orders | The same with Mehdi Jaziri (**Pickup**, Delivery Delivered, `12 units`, then `12 delivered`) and Nour Gharbi (**Remboursement**, Delivery Cancelled, `2 units`, then `2 cancelled`, **No price**). |
| Loading | Header, totals and filters at once; the column headers and five skeleton rows (bars for text, a pill for the status, short bars for numbers). No words, no spinner. |
| Error | **Couldn't load the orders.** · **Try again**. |
| No orders at all | **No orders yet** · "Record a client's order to keep track of what you've promised to make." · **New order**; filters hidden. |
| No open order (no filter, no search) | **No open orders** · "Every order has been delivered or cancelled." · **Show all orders**. |
| No match | **No orders match your filters** · "Try a different client, delivery status, order status, product or note, or clear the filters." · **Clear filters**. |
| Order status · saving | The pill keeps its word and shows a spinner; it cannot be opened; the rest of the row is usable. |
| Order status · saved | New word and tone; toast **Order status changed to Réalisation.**; focus on the pill. |
| Order status · failed | Old word back; toast **Couldn't change the order status. Try again.**; focus on the pill. |
| Order status · order gone | Toast **This order was deleted. Refresh the list.**; the row stays until the next load. |
| Prices | **No price** for an order with no priced product; `TND 4,450.000` plus muted **1 product has no price** for a partial one; `No price` on the product line in New/Edit order. |
| Edit order | The Details above (Client + Order date, Order status + read-only **Total price**, City + Address 1, Note); the Products band **Total on this order · 80 units · 2 products** and **Prices are saved with the order.**; **Save order** keeps its label and spins; errors under their field. |
| Compact card | As the board; **No price** where needed; `+ 1 more product`; **Edit** and **Delete** at 44 px under the card. |
| Long content | A 100-character name cuts with `…` in one line (link name full); an address cuts with `…`; a note stops at two lines; 12 products make `+ 9 more products`; 7-digit quantities fit; money never cuts or wraps. |
| Dark mode | Every tone, the muted delivery and second lines, the header and the pinned dividers meet 4.5:1 / 3:1. |

## Accessibility

- **Contrast (1.4.3, 1.4.11).** Pill words on their tints from the tokens: Denim `#2b3a86` on `#eef0fa` **8.3:1**; green `#0b5c4b`
  on `#e6f4ef` **7.6:1**; amber `#8a4405` on `#fdf0dc` **6.4:1**; red `#a3221a` on `#fde8e6` **6.4:1**; neutral `#3f3f46` on
  `#f0f0ec` **9.1:1**. Dark: 7.1:1 / 8.5:1 / 8.1:1 / 7.4:1 or more / 9.7:1. Muted delivery and second lines: 6.3:1 on white,
  7.6:1 on the dark card. The Denim focus ring: 10:1 light, 7:1 or more dark.
- **Colour never alone (1.4.1).** Every status is its word; the dot is decorative; the delivery label is a sentence word.
- **Table (1.3.1, 2.4.6).** A real table with a screen-reader caption "Orders", one header cell per column, the actions header out
  of sight, `aria-sort` on Date and Order status only. The scroll region is named, reachable with Tab, arrow keys scroll it, and a
  focused control always scrolls into view with space under the sticky header.
- **Names (2.4.4, 4.1.2).** Each pill names its order ("Order status of Boutique Lina's order of 15 Oct 2026"); Edit and Delete keep
  today's names; the two filter triggers are labelled **Delivery** and **Order status**.
- **Focus (2.4.3, 2.4.7, 2.4.11).** The list traps focus, Esc closes without a change and returns focus to the pill; the popover is
  above the pinned columns.
- **Targets (2.5.8).** Pill 44 px on touch (28–32 px on a mouse); list rows 44 px on touch, 36 px on desktop; Edit/Delete 44 px on
  touch; filter controls 44 px on touch.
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
| **Order status** filter (All statuses + 13); Delivery filter relabelled; Delivery status label under the pill | **builds** | keeps | keeps |
| Client page's status cell shows the pill read-only | **builds** | keeps | keeps |
| Eleven-column grid, one row per order, pinned + horizontal scroll | — | — | **builds** |
| Total price snapshot, **No price**, the Total price column and band | — | **builds** the snapshot, **No price**, the read-only form total and the band | adds the Total price column |
| Per-order Address 1 and City, prefilled; grid columns; order page delivery line | — | **builds** the fields, the client-city follow and the order page line | adds the City and Address 1 columns |
| Sorting Date + Order status; Sort in the 768–1279 bar and the phone sheet | — | — | **builds** |
| Compact phone card | — | — | **builds** |
| Search, Client filter, totals, 25/page, delete dialog, tracker | unchanged | unchanged | unchanged |

## What changes and what stays

**Changes.** INV-32: the status word means the new Order status; today's automatic state is called Delivery status and is shown as
a muted label beside the pill; the Orders list's Status column becomes Order status; the filter bar gains Order status and the old
filter is labelled Delivery; the order page gains the Order status line; the client page's status cell becomes the read-only pill.
INV-39: Address 1, City and the price snapshot arrive; the form gains the read-only total and the band, each product card its unit
price, and the order page its price and delivery line. INV-38: the wide eleven-column grid replaces the old columns; sorting is
Date/Order status only; the phone card becomes compact.

**Stays.** The page header and New order; the two totals; search, Client filter, 25 a page, newest first; the delete dialog; the
empty/no-open/no-match/error words where unaffected; the order page and tracker; the client page's counts; the tokens and dark mode;
no stock, unit, sale or note changes when a status changes; no status history.

## Boards

The canvas boards, in the skill's naming. INV-32 reuses today's Orders frame; INV-39 adds the delivery fields and prices to the Edit
order and order page frames; INV-38 draws the same Orders frame with the wide grid. Nothing new is invented except the pinned grid,
the status pill and the two-status cell.

- `INV-32 · Orders list · Order status pill, Delivery label, Order status filter · desktop`
- `INV-32 · Order status list · open, saving, saved, failed · desktop`
- `INV-32 · Edit order · Order status field · desktop`
- `INV-32 · Order page · Order status line · desktop`
- `INV-32 · Orders cards · Order status pill · 375`
- `INV-38 · Orders grid · default, all columns · desktop`
- `INV-38 · Orders grid · scrolled right, pinned columns · desktop`
- `INV-38 · Orders grid · sorting, two filters, states · desktop`
- `INV-39 · Edit order · City, Address 1, prices · desktop`
- `INV-38 · Orders cards · compact · 375`
- `INV-38 · Orders grid · dark · desktop`

```
INV-32 · Orders list · desktop

Orders                                                       [+ New order]
Open orders 3 · To deliver 73 units

Search [Search client, product or note]   Delivery [Open orders ▾]
Order status [All statuses ▾]             Client [All clients ▾]

Client / date          │ Products                     │ Ordered │ To deliver │ Delivered │ Order status
Amira Ben Salah ↗      │ 2 × Denim Jacket (Indigo …)  │ 2       │ 2          │ 0         │ (● Confirmé ▾)
28 Oct 2026            │                              │         │            │           │ Delivery: Not started
Yassine Trabelsi ↗     │ 3 × Denim Jacket (Indigo L)  │ 3       │ 1          │ 2         │ (● En cours de livraison ▾)
27 Oct 2026            │                              │         │            │           │ Delivery: In progress
Boutique Lina ↗        │ 50 × Denim Jacket (Indigo …) │ 80      │ 70         │ 5         │ (● Réalisation ▾)
15 Oct 2026            │ 30 × Denim Jeans 5-pocket…   │         │            │           │ Delivery: In progress

Edit/Delete at the row end as today; 25 a page.
```

```
INV-32 · Order status list (the pill)              INV-38 · Orders grid, left and right

┌───────────────────────────────┐                  Date │ Full name     │ Phone      │ Order status        ▸
│ ● Confirmé                    │                  28 Oct│ Amira Ben …   │ 22 345 678 │ (● Confirmé ▾)
│ ● Nrp                         │                                        │ Delivery: Not started
│ ● Réalisation            ✓    │                  15 Oct│ Boutique Lina │ 71 234 567 │ (● Réalisation ▾)
│ ● Pickup                      │                                        │ Delivery: In progress
│ ● En cours de livraison       │                     ▸ City, Address 1, Products, Total price, Note,
│ ● Annuler                     │                       Source, Quantity, actions scroll; Date,
│ ● Échange                     │                       Full name and actions stay.
│ ● En attente                  │
│ ● Numéro incorrecte           │                  … Products                        │ Total price   │ Quantity  │ actions
│ ● Reportée                    │                  50 × Denim Jacket (Indigo S 10…) │ TND 6,520.000 │ 80 units  │  ✎  🗑
│ ● Achat tissu                 │                  30 × Denim Jeans 5-pocket (…)    │               │           │
│ ● Disponible en stock         │                  …                                 │ No price      │ 2 units   │  ✎  🗑
│ ● Remboursement               │
└───────────────────────────────┘
  36 px rows, scrolls, type-ahead.
```

```
INV-39 · Edit order · City, Address 1, prices · desktop

┌ Details ─────────────────────────────────────────────────────────────────────┐
│ Client [ Boutique Lina ▾ ]    Order date [ 2026-10-15 ]                      │
│ Order status [ ● Réalisation ▾ ]  Total price [ TND 6,520.000 ] (read-only)  │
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
│ Boutique Lina ↗      (● Réalisation) │
│ 15 Oct 2026 ·        TND 6,520.000   │
│ 50 × Denim Jacket (Indigo S 10 · M …)│
│ + 1 more product                     │
└──────────────────────────────────────┘
 [ ✎ Edit ]  [ 🗑 Delete ]   44 px each
 44 px pill; name is the link;
 Edit and Delete sit under the card.
```

## Options and recommendation

1. **Where the Delivery status label sits in the wide grid.** (a) **Under the Order status pill, "Delivery: In progress" —
   recommended**: both statuses in one cell, no twelfth column, the word carries it · (b) only on the order page: the grid loses
   the delivery word the old Status column gave · (c) a separate column: breaks the eleven-column request.
2. **The Order status sort order.** (a) **The thirteen in the human's fixed order — recommended**: the picker and the grid group
   the same way · (b) alphabetical: finds a word faster but scatters related states.

## For the product-owner

- **Glossary to add:** **Order status** (the thirteen fixed French labels, set by hand) versus **Delivery status** (Not started,
  In progress, Delivered, Cancelled, worked out from the units); **No price**; **Address 1**; per-order **City**.
- **Proposed acceptance wording — INV-32 (Order status):**
  - AC-1 · Every order has an Order status, **Confirmé** on existing and new orders, fixed at the thirteen labels in the human's
    order; the picker has no empty option; any member can change it; it never moves stock or blocks Mark delivered / Cancel units.
  - AC-2 · From the Orders list, pressing the pill opens the thirteen with the current one checked; choosing saves at once, the pill
    changes, focus returns, the toast reads **Order status changed to Réalisation.**; a failure restores the old word and reads
    **Couldn't change the order status. Try again.**
  - AC-3 · Edit order shows **Order status** in Details; **Save order** keeps it; the order page shows the grey **Order status** and the
    pill read-only; the tracker still shows the Delivery status; Delivered or Cancelled units keep their Order status.
  - AC-4 · The list's status cell is the Order status pill with the muted **Delivery: …** under it; the filter bar has
    **Delivery** (today's options) and **Order status** (All statuses + thirteen); search, Client, totals and paging unchanged.
  - AC-5 · No status history; the client page's status cell shows the same pill read-only.
- **Proposed acceptance wording — INV-38 (Wider Orders grid):**
  - AC-6 · One row per order with Date, Full name, Phone, Order status, City, Address 1, Products, Total price, Note, Source,
    Quantity and the actions, all shown, horizontally scrollable at 1024 px and up, Date/Full name and actions pinned, the page not
    scrolling sideways.
  - AC-7 · Products lists each product with its variants (up to 3, then `+ 2 more products`); Quantity is the order's total units,
    then its delivery counts (`80 units`, then `70 to deliver · 5 delivered · 5 cancelled`), a part with zero left out.
  - AC-8 · Total price is the saved snapshot; a product with no selling price shows **No price** and is left out; an order with no
    priced product reads **No price**; a partial one shows the amount and **1 product has no price**. Later product price changes
    never rewrite a saved order.
  - AC-9 · New order and Edit order hold optional **Address 1** and **City**; New order's City starts with the client's city and
    follows the City typed in the Client card until edited, while Edit order keeps the saved City; the grid and the order page show
    the order's values; the order page adds the delivery line when Address 1 is set.
  - AC-10 · The Date and Order status headers sort from 1024 px and up; **Sort** in the 768–1279 filter bar and the phone **Filters**
    sheet offers Newest first, Oldest first, By order status (at 1024–1279 the headers and the bar's Sort are both available).
  - AC-11 · The phone card is compact: name, Order status pill, date, price, first product + N more, Edit and Delete at 44 px under
    the card; the name opens the order; the status is editable; nothing else.
  - AC-12 · The states and words above, dark mode, long content and 320 px hold.
- **Exact microcopy:** **Order status** (the field, its filter and the sheet) · **Delivery** · **All statuses** · the thirteen labels ·
  **Delivery: In progress** ·
  **Order status changed to Réalisation.** · **Couldn't change the order status. Try again.** · **This order was deleted. Refresh
  the list.** · **No price** · **1 product has no price** · **Unit price** · **Address 1** · **City** ·
  **Where this order is delivered.** · **Where this order is delivered. Starts with the client's city.** ·
  **Street and number.** · **Total on this order · 80 units · 2 products** · **Prices are saved with the order.** ·
  **Sort** · **Newest first · Oldest first · By order status** · **Scroll sideways for more columns.** ·
  **+ 2 more products** · **Delivers to 12 Rue de Marseille, La Marsa** · **No orders match your filters** · "Try a different
  client, delivery status, order status, product or note, or clear the filters."
- **Left out on purpose:** any column chooser, reordering or resizing; sorting by anything but Date and Order status; status
  history; automatic Order status changes; statuses editable in Settings; a per-order source; Address 2; editing other cells; a
  revenue total; any link to sales; the status on the TV board (INV-27 may reuse the pill later); a change to search's fields.

## For the tech-lead

- **INV-32.** The order status: a fixed list of thirteen with stable keys and labels, sent like today's option lists; every existing
  order backfilled to Confirmé (decision 4) and every new one defaulted; no empty value. An update endpoint per status choice;
  workshop scope; any member; returns the label (or the row); a deleted order answers 404 with the toast sentence; last-write-wins or
  a version check — say which. The Delivery status keeps today's computation and words, renamed in the interface; the pill and the
  delivery label share the status cell; the client page's pill is read-only. The Order status filter (`order_status`) beside today's
  `status`; the filter bar gains a second select. No new shadcn component (Select, Toast, Badge exist). No history table.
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
3. **A partly priced order in the grid**: the amount plus muted **1 product has no price** (the total is not read as complete).
