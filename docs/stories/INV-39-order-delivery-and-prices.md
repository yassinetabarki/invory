---
id: INV-39
title: Order delivery and prices
type: feature
phase: Colour × size variants
priority: Should
size: M
status: Ready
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
> page price/**Deliver to**. The screens are in the approved [INV-32 UI card](INV-32-orders-grid-ui.md), amended 2026-12-01, and the
> [design record](../design/specs/INV-32-orders-grid.md).
> This is the first half of the old INV-38, split on 2026-12-01. The wider Orders grid — eleven columns, pinned scroll, sorting, phone
> card — is **INV-38**, built after this card; this card's criteria do not depend on it. INV-32's Order status pill and filters are
> already built and unchanged.
> The demo catalogue stays untouched; the tests set the card's example (Boutique Lina, Indigo, jacket **TND 89.000**, jeans
> **TND 69.000**, total **TND 6,520.000**, Instagram, Tunis/12 Rue de Marseille). It adds no typed price, discount, deposit or delivery
> fee, and changes no stock, unit, sale, note or tracker.
> The human approved this card and the length errors **City must be 60 characters or fewer.** / **Address 1 must be 200 characters or
> fewer.** on 2026-12-01; it is `Ready`.

> [!info] How it works today
> The order form has Client, Order date, Note and (INV-32) **Order status**; the order page has the client line and the Order tracker.
> Neither has a delivery City or Address 1, and an order has no price: products have an optional selling price, but orders store none.
> The client's city, phone and source live on the client; the order page currently shows the client's own city.
> Example: Boutique Lina, 15 Oct 2026, 2 products, 80 units, no address, no price. The demo catalogue is White with the jeans at
> 79.000; the tests set the card's Indigo/89/69 example, and the demo stays as it is.

## Acceptance criteria

- [ ] **AC-1 · The delivery City and Address 1.** **New order** and **Edit order** have **City** and **Address 1** in **Details**, both
  optional. **New order** starts the City with the client's city and follows the client's city until the owner edits the City;
  **Edit order** keeps the saved City when the client changes, and only the owner changes it. **City** holds up to 60 characters,
  **Address 1** up to 200; a longer value shows **City must be 60 characters or fewer.** or **Address 1 must be 200 characters or
  fewer.** under its field. Saving Boutique Lina with City **Tunis** and Address **12 Rue de Marseille** stores both; an empty value is
  stored empty and the order page shows no **Deliver to** line when both are empty. The client's own city stays on her page.
- [ ] **AC-2 · The price snapshot.** With the Denim Jacket's selling price **TND 89.000** and the Denim Jeans 5-pocket's **TND 69.000**,
  an order of 50 + 30 units saved now stores the line prices `89.0000` and `69.0000`, and the order total **TND 6,520.000** (stored at
  scale 4; displayed with TND's 3 digits). A later product price change leaves the order at **TND 6,520.000**. A product with no selling
  price stores no line price and is left out; if no line has a price, the order has **No price**; 0 is a real price, **TND 0.000**. An
  order with some priced and some unpriced lines has the priced sum, and the unpriced line reads **No price**. A line removed from the
  order no longer contributes; the total is the sum of the lines still on it; a line added later takes its price when the order is saved
  again. Editing keeps the prices already saved.
- [ ] **AC-3 · The old-order marker and the saved null.** An order recorded before this card has no price and no `prices_saved_at`
  marker; its first save takes the products' prices at that moment and sets the marker. Once an order has been saved under this card, a
  line with no price stays **No price** even if the product later gets a price. There is no typed price, discount, deposit or delivery
  fee; the screen never computes money.
- [ ] **AC-4 · The form prices.** In **Edit order**, each product line shows its saved unit price (e.g. **TND 89.000**) or **No price**;
  the **Total price** in **Details** is read-only, the saved total or **No price**. In **New order**, each line shows the product's
  current selling price or **No price**, and there is no total until the order is saved. The Products band reads **Prices are saved with
  the order.** The form never adds or multiplies money and never accepts a price.
- [ ] **AC-5 · The order page price and Deliver to.** The order page's description ends with **TND 6,520.000** or **No price**. When
  some lines are priced and some are not, a muted line under the description reads **1 product has no price.** or **N products have no
  price.** (plural for more than one); each product card shows its line unit price (e.g. **TND 89.000**) or **No price** in its price
  row. The **Deliver to** line reads **Tunis · 12 Rue de Marseille** when set and is absent when both are empty; the client's own city
  is not on the order page (it stays on her page). The Order tracker is unchanged. The delivery fields and price snapshot change no
  stock, unit, sale, note or tracker.
