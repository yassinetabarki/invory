---
id: INV-32
title: Order status with the thirteen labels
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
> The human approved this card on 2026-11-30; it is `Ready`.

> [!info] How it works today
> The Orders list shows **Client** (name, date and note), **Products**, **Ordered**, **To deliver**, **Delivered**, **Status** (an
> automatic badge) and Edit/Delete; the Status filter is **Open orders** (default), **Delivered**, **Cancelled**, **All orders**.
> The badge is worked out from the units: **Not started**, **In progress**, **Delivered** or **Cancelled**. The Order tracker shows
> the same automatic state with its counts.
> An order has no hand-set status: Edit order and New order have no status field, the order page header has no status, and the client
> page's compact table shows the automatic badge. Nothing on screen says "Confirmé", "Réalisation" or "Remboursement".
> Example: Boutique Lina, 15 Oct 2026, 2 products, 80 units, 5 cancelled; the list reads **In progress** and the filter **Open orders**.

## Acceptance criteria

- [ ] **AC-1 · The thirteen labels, and every order has one.** The status list is exactly **Confirmé · Nrp · Réalisation · Pickup ·
  En cours de livraison · Annuler · Échange · En attente · Numéro incorrecte · Reportée · Achat tissu · Disponible en stock ·
  Remboursement**, in that order, French, fixed for every workshop. Existing orders read **Confirmé** after the change; a new order
  starts **Confirmé**; an order cannot have no status, and the field cannot be cleared. There is no "Not set" and no Settings list.
- [ ] **AC-2 · Choosing it from the Orders list.** On Orders, each row's **Status** cell is the order status pill, e.g. **Confirmé**
  for Boutique Lina's order of 15 Oct 2026. Pressing it opens the thirteen with the current one checked; choosing **En cours de
  livraison** closes the list, shows the new word, returns focus to the pill, and shows the toast **Status changed to En cours de
  livraison.**; the row stays, even when the new word no longer matches the Order status filter (it stays until the list is loaded
  again). While it saves, the pill shows a spinner and cannot be opened. If the save fails, the old word returns with **Couldn't change
  the status. Try again.**; if the order was deleted meanwhile, **This order was deleted. Refresh the list.** Nothing changes on focus
  alone: Enter or Space opens the list, the arrows and Home/End move, typing letters matches, Enter chooses, and Esc closes it and
  returns focus.
- [ ] **AC-3 · Choosing it in Edit order.** Edit order's **Details** card has **Order status** above **Note**: a labelled select with
  the thirteen words and the current one chosen; a new order starts **Confirmé**. Choosing **Réalisation** and pressing **Save order**
  keeps it, shows **Order updated.**, and the Orders list and the order page show **Réalisation**. There is no separate save for the
  status, the field cannot be cleared, and no "Choose a status." error can appear because every order has one. The other Details fields
  are as today; the City, Address 1 and Total price fields are INV-38, not this card.
- [ ] **AC-4 · The order page and the client page.** The order page shows a grey **Order status** label and the pill, read-only (no
  chevron; it does not open a list), e.g. **Réalisation**. The Order tracker still shows the automatic **Delivery status** (Not
  started, In progress, Delivered, Cancelled) and its counts. A Delivered or Cancelled order keeps its order status until someone
  changes it. The client page's compact orders table keeps its columns and shows the same pill read-only.
- [ ] **AC-5 · The two filters.** On Orders, the old Status filter is labelled **Delivery** and keeps **Open orders** (the default),
  **Delivered**, **Cancelled** and **All orders**; a second filter, **Order status**, has **All statuses** first and then the thirteen.
  The two combine with the search and the Client filter (an order must match all of them); the Delivery filter still filters the units,
  and the Order status filter filters the hand-set word. The search is today's — client, product or note. The automatic status badge is
  gone from the list, but the Order tracker keeps it. On a phone the Filters sheet holds Delivery, Order status and Client; its count
  includes the Delivery choice when it is not **Open orders**, the Order status choice when it is not **All statuses**, and the client.
  With no match the list reads **No orders match your filters** · "Try a different client, delivery, order status, product or note, or
  clear the filters." · **Clear filters**.
- [ ] **AC-6 · It is a label only.** Changing the order status changes no stock, unit, sale, note or tracker count, and never blocks
  Edit, Delete, Mark delivered or Cancel units — in any of the thirteen words, **Annuler** and **Remboursement** included. Any workshop
  member may change it; there are no roles. No history is kept: no who, when or "since". The thirteen are fixed (no Settings list) and
  "Nrp" has no explanation or tooltip. Invory never changes the word by itself when units move or an order is delivered or cancelled.
- [ ] **AC-7 · Phone, keyboard and dark mode.** At 375 px the current Orders cards (their content is INV-38's change, not this card's)
  show the status pill at 44 px. Pressing it opens a bottom sheet titled **Order status** with the thirteen at 44 px a row, the current
  one checked, and **Close**; choosing saves, closes the sheet, returns focus to the pill and shows the toast; **Close** or Esc closes
  it without a change. The sheet is reachable by keyboard: Enter or Space opens it, the arrows and Home/End move, typing letters
  matches, Enter chooses, Esc closes. At 320 px nothing scrolls sideways and the status word is never cut. In dark mode the pill, sheet
  and words meet 4.5:1, and the word alone carries the meaning (no colour alone).
