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
> It adds the eleven columns in the human's order, the pinned Date/Full name/actions and the labelled sideways scroll, Date and Status
> sorting, the states and the compact phone card. The data it shows — the per-order **City** and **Address 1** and the **Total price** —
> is **INV-39**, built first; the **Order status** pill, picker and filters are **INV-32**, already built. The screens are in the same
> approved [INV-32 UI card](INV-32-orders-grid-ui.md), amended 2026-12-01, and the [design record](../design/specs/INV-32-orders-grid.md).
> This card is **the wider grid only**. The delivery City/Address, the price snapshot, the form City/Address/prices and the order page
> price/**Deliver to** are **INV-39**. This card does not add or change the status pill, picker or filter; the search stays today's
> (client, product or note); there is no column chooser and no status history. It shows what INV-39 stores and changes no stock, units
> or sales.
> It doesn't add an Address 2, a per-order source, a typed price, a discount or a delivery fee.
> The human approved the original card on 2026-11-30; the split into INV-39 and this grid-only card, and this trimmed card, were
> approved on 2026-12-01. It is `Ready`.
> The `## Technical work` section below is the tech-lead's earlier plan for the whole card. It is out of scope for this trimmed card; the
> tech-lead will remove or replace it. It is left here untouched.

> [!info] How it works today
> Today the Orders list shows **Client** (name, date and note), **Products**, **Ordered**, **To deliver**, **Delivered**, **Status**
> (an automatic badge) and Edit/Delete; the Status filter is **Open orders** (default), **Delivered**, **Cancelled**, **All orders**.
> It has no **Phone**, **City**, **Address 1**, **Total price** or **Source** column: the client's phone, city and source live on the
> client page, and the order page has no price or delivery line. **INV-32 ships first** (the hand-set Order status pill and both
> filters); **INV-39 ships second** (the delivery City/Address and the price snapshot). This card then widens the grid and displays
> their data.
> Example: Boutique Lina, 15 Oct 2026, 2 products, 80 units, 5 cancelled, no address, no price. The test example and the demo rule are
> in INV-39; the tests set the card's Indigo/89/69/TND 6,520/Instagram values, and the demo catalogue is untouched.

## Acceptance criteria

- [ ] **AC-1 · The grid and its eleven columns.** At 1024 px and wider, Orders shows one row per order with **Date · Full name · Phone ·
  Status · City · Address 1 · Product and variant · Total price · Note · Source · Quantity** and the actions, in that order. Boutique
  Lina's order reads: Date **15 Oct 2026**; Full name **Boutique Lina** (a link); Phone **71 234 567**; Status **Réalisation** (the pill
  built in INV-32; this card does not change it); City **Tunis**; Address 1 **12 Rue de Marseille**; Product and variant
  **50 × Denim Jacket (Indigo S 10 · M 20 · L 15 · XL 5)** and **30 × Denim Jeans 5-pocket (Indigo S 5 · M 10 · L 10 · XL 5)**;
  Total price **TND 6,520.000**; Note **Deliver before 5 Nov, call before.**; Source **Instagram**; Quantity **80 units**, then
  **70 to deliver · 5 delivered · 5 cancelled**. All eleven columns are always shown, there is no Columns button, a page holds 25
  orders, and below 1024 px the cards show instead of the grid. An empty Address 1, City or Note reads **—**; a client with no source
  reads **Not set**. The City, Address 1 and Total price are INV-39's saved values; this card only displays them.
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
- [ ] **AC-4 · Sorting, the search and the filters.** The default is **Newest first**. The **Date** and **Status** headers sort: Date
  newest first, a second press oldest first; Status follows the thirteen's order (**Confirmé** first) and a second press reverses it.
  No other column sorts. On a phone, **Sort** offers **Newest first**, **Oldest first** and **Order status**. The search stays
  **Search client, product or note** and matches today's fields — client, product and note, not the phone. The Client filter stays; the
  **Delivery** and **Order status** filters are INV-32's and this card does not add or change them. The sort and filters stay in the web
  address; there is no column chooser.
- [ ] **AC-5 · The compact phone card and dark mode.** At 375 px each order is one compact card: the **full name** (a link) and the
  **Order status** pill; the date **15 Oct 2026**; the **Total price** **TND 6,520.000**, or **No price**; the first product with its
  variants, e.g. **50 × Denim Jacket (Indigo S 10 · M 20 · L 15 · XL 5)**, then **+ 1 more product**; **Edit** and **Delete** at 44 px.
  The card does not show the phone, city, address, source, note, the other products or the progress counts — those are on the order
  page. Pressing the pill opens the existing **Order status** sheet from INV-32 at 44 px; this card does not change that sheet. If the
  name and pill do not fit, the pill moves under the name and the word is never cut. At 320 px nothing scrolls sideways. In dark mode
  the card, the pill and the muted lines meet 4.5:1, and no colour alone carries a meaning.

---

## Technical work
Technical work will be added when INV-38's turn comes, after INV-39.
