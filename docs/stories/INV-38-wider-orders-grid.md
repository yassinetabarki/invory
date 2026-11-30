---
id: INV-38
title: The wider Orders grid
type: feature
phase: Colour × size variants
priority: Should
size: M
status: Ready
created: 2026-11-30
tags:
  - story
  - orders
---

# INV-38 · The wider Orders grid

> [!abstract] Description
> As a **workshop owner**, I want **the Orders page as a wide grid with the client's phone, the delivery city and address, the products
> and the total price**, so that **I can work my orders like a spreadsheet without opening each one**.
> It adds the eleven columns in the human's order, the per-order **City** (prefilled from the client's city) and **Address 1**, the
> **Total price** snapshotted from the products' selling prices, Date/Status sorting, and the compact phone card. The screens are in the
> same approved [INV-32 UI card](INV-32-orders-grid-ui.md) and the [design record](../design/specs/INV-32-orders-grid.md).
> This card is **the wider grid only**. The **Order status** field, pill, picker and filter are **INV-32**, built first; this card shows
> the existing pill in the Status column and does not add or change it. The search stays today's (client, product or note); there is no
> column chooser and no status history. It changes no stock, units or sales.
> It doesn't add an Address 2, a per-order source, a typed price, a discount or a delivery fee.
> The human approved this card and the old-order price rule on 2026-11-30 — orders recorded before this card show **No price** until
> saved again; that save takes the products' prices at that moment. It is `Ready`.

> [!info] How it works today
> Today the Orders list shows **Client** (name, date and note), **Products**, **Ordered**, **To deliver**, **Delivered**, **Status**
> (an automatic badge) and Edit/Delete; the Status filter is **Open orders** (default), **Delivered**, **Cancelled**, **All orders**.
> It has no **Phone**, **City**, **Address 1**, **Total price** or **Source** column: the client's phone, city and source live on the
> client page, and an order has no address and no price. The phone cards show the current card; the order page has no price and shows
> the client's city in its client line.
> Example: Boutique Lina, 15 Oct 2026, 2 products, 80 units, 5 cancelled, no address, no price.
> **INV-32 ships first:** it replaces the automatic badge with the hand-set **Order status** pill, renames the filter **Delivery** and
> adds the **Order status** filter. This card then widens the grid and does not add or change the status pill, picker or filter. The
> search stays "Search client, product or note"; there is no column chooser.

## Acceptance criteria

- [ ] **AC-1 · The grid and its eleven columns.** At 1024 px and wider, Orders shows one row per order with **Date · Full name · Phone ·
  Status · City · Address 1 · Product and variant · Total price · Note · Source · Quantity** and the actions, in that order. Boutique
  Lina's order reads: Date **15 Oct 2026**; Full name **Boutique Lina** (a link); Phone **71 234 567**; Status **Réalisation** (the pill
  built in INV-32; this card does not change it); City **Tunis**; Address 1 **12 Rue de Marseille**; Product and variant
  **50 × Denim Jacket (Indigo S 10 · M 20 · L 15 · XL 5)** and **30 × Denim Jeans 5-pocket (Indigo S 5 · M 10 · L 10 · XL 5)**;
  Total price **TND 6,520.000**; Note **Deliver before 5 Nov, call before.**; Source **Instagram**; Quantity **80 units**, then
  **70 to deliver · 5 delivered · 5 cancelled**. All eleven columns are always shown, there is no Columns button, a page holds 25
  orders, and below 1024 px the cards show instead of the grid. An empty Address 1, City or Note reads **—**; a client with no source
  reads **Not set**.
- [ ] **AC-2 · The pinned columns, the sideways scroll and the states.** At 1024 and 1440 px, when the owner scrolls the grid sideways,
  Date, Full name and the actions stay in place, the header row stays, and the page itself never scrolls sideways. The middle is one
  labelled region ("Orders, all columns") reachable with Tab and the arrow keys, and a focused cell never hides under the header.
  **Scroll sideways for more columns.** shows only while the grid overflows. The loading state shows the header, totals, filters, column
  headers and five skeleton rows; the error reads **Couldn't load the orders.** · **Try again**; no orders reads **No orders yet** ·
  "Record a client's order to keep track of what you've promised to make." · **New order**; no open order reads **No open orders** ·
  "Every order has been delivered or cancelled." · **Show all orders**; no match reads **No orders match your filters** · "Try a
  different client, delivery, order status, product or note, or clear the filters." · **Clear filters**. The filters are hidden only
  when the workshop has no orders at all.
- [ ] **AC-3 · Products, quantity and long content.** The Product and variant cell lists one line per product with its quantity and
  variants; with five products it shows the first three and **+ 2 more products**; each line is the INV-13 wording, e.g.
  **50 × Denim Jacket (Indigo S 10 · M 20 · L 15 · XL 5)**. Quantity is the order's total units, e.g. **80 units**, then **70 to
  deliver · 5 delivered · 5 cancelled**; a part with zero is left out. A 100-character name cuts with `…` in one line (the link's name
  is full); a long address cuts with `…`; the note stops at two lines; a 7-digit quantity fits; money never cuts or wraps — the column
  widens and the grid scrolls.
- [ ] **AC-4 · The total price snapshot.** If the Denim Jacket's selling price is **TND 89.000** and the Denim Jeans 5-pocket's is
  **TND 69.000**, then an order of 50 + 30 units saved now reads **TND 6,520.000** in the grid and at the end of the order page's
  description; a later price change leaves it at **TND 6,520.000**. A product with no selling price records no price and is left out; if
  no line has a price, the grid reads **No price**; 0 is a real price, **TND 0.000**. An order with one priced and one unpriced line
  shows the priced sum, and the unpriced line reads **No price** on the order page. Editing keeps the prices already saved; a line
  added later takes its price when the order is saved again. Orders recorded before this card read **No price** until they are saved
  again, then take the products' prices at that save. There is no typed price, discount, deposit or delivery fee.
- [ ] **AC-5 · The order's City and Address 1.** New order and Edit order have **City** and **Address 1** in **Details**, both optional;
  City starts with the client's city and can be changed for this order; Address 1 is one line. Saving Boutique Lina with City **Tunis**
  and Address **12 Rue de Marseille** shows both in the grid; an empty value reads **—**. The order page shows a **Deliver to** line
  **Tunis · 12 Rue de Marseille** when set and no line when both are empty; the client's own city stays on her page. Orders recorded
  before this card read **—** until they are edited.
- [ ] **AC-6 · Sorting, the search and the filters.** The default is **Newest first**. The **Date** and **Status** headers sort: Date
  newest first, a second press oldest first; Status follows the thirteen's order (**Confirmé** first) and a second press reverses it.
  No other column sorts. On a phone, **Sort** offers **Newest first**, **Oldest first** and **Order status**. The search stays
  **Search client, product or note** and matches today's fields — client, product and note, not the phone. The Client filter stays; the
  **Delivery** and **Order status** filters are INV-32's and this card does not add or change them. The sort and filters stay in the web
  address; there is no column chooser.
- [ ] **AC-7 · The compact phone card and dark mode.** At 375 px each order is one compact card: the **full name** (a link) and the
  **Order status** pill; the date **15 Oct 2026**; the **Total price** **TND 6,520.000**, or **No price**; the first product with its
  variants, e.g. **50 × Denim Jacket (Indigo S 10 · M 20 · L 15 · XL 5)**, then **+ 1 more product**; **Edit** and **Delete** at 44 px.
  The card does not show the phone, city, address, source, note, the other products or the progress counts — those are on the order
  page. Pressing the pill opens the existing **Order status** sheet from INV-32 at 44 px; this card does not change that sheet. If the
  name and pill do not fit, the pill moves under the name and the word is never cut. At 320 px nothing scrolls sideways. In dark mode
  the card, the pill and the muted lines meet 4.5:1, and no colour alone carries a meaning.
