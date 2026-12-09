---
id: INV-42
title: Start production from an order when the shelf is short
type: feature
phase: Colour × size variants
priority: Should
size: L
status: Ready
created: 2026-12-09
tags:
  - story
  - orders
  - production
---

# INV-42 · Start production from an order when the shelf is short

> [!abstract] Description
> As a **workshop owner**, I want **to start what an order is short of from the order's product card — a batch pre-filled with the
> shortfall, or one piece followed through the phases**, so that **I don't retype production and I can make a single garment for a
> client without starting a whole batch**.
> New: the split control and its caption on each order product card, the order-flow **Start batch** window, the **Start one product**
> window, and the piece's rows and actions on Progress and the Live production board.
> Both are shortcuts only: nothing is tied to the order, no stock is reserved, and nothing is delivered automatically; the order is
> still served from the shelf by **Mark delivered**. The screens are in the approved
> [INV-42 UI card](INV-42-start-production-from-an-order-ui.md) and the
> [design record](../design/specs/INV-42-start-production-from-an-order.md).
> One card, size L, kept whole by the human's choice on 2026-12-09; the tech-lead may slice the build into steps. It doesn't change the
> Orders list, the batch numbering, the materials formulas, or any product or order rule.

> [!info] How it works today
> The order page shows each product's card with its table **Colour · size · To deliver · Delivered · Cancelled · Total · On the shelf
> now**, then **Mark delivered**, **Cancel units** and **⋯**. **Mark delivered** is the main button when the shelf covers something;
> with nothing on the shelf it is outline and greyed with "Nothing on the shelf covers this order yet. Units arrive from Progress or a
> restock." No order screen leads to Progress.
> **Start batch** opens only from Progress (the page header and each product card); its window has a searchable **Product** and an empty
> grid. A batch is numbered **B-0146**, carries a work ticket and moves through the phases; a unit inside a batch may have its own code
> (**B-0147-03**). There is no production record smaller than a batch.
> Example: Boutique Lina, 15 Oct 2026, Denim Jacket 50 (Indigo S 10 · M 20 · L 15 · XL 5), shelf Indigo S 2 · M 5 · L 3 · XL 1 — 39
> units missing.

## Acceptance criteria

- [ ] **AC-1 · The action appears only where the shelf is short.** Given Boutique Lina's order of 15 Oct 2026 (Denim Jacket 50:
  Indigo S 10 · M 20 · L 15 · XL 5 to deliver, shelf 2 · 5 · 3 · 1), when the order page opens, then the Denim Jacket card shows the
  split control after **Mark delivered**, before **Cancel units** and **⋯**, with the caption **The shelf is short by 39 units.**
  (8 + 15 + 12 + 4), the main **Start batch** and the chevron **More ways to start production for Denim Jacket**. When **Mark
  delivered** can take some units off the shelf it stays the primary button and **Start batch** is outline; when nothing on the shelf
  covers the line, **Start batch** is primary, both segments. Mark delivered's words, rule and reason do not change.
  A line whose every colour · size is covered, a line with nothing to deliver, a fully delivered line, a fully cancelled line, a
  deleted product and a line recorded before sizes show no control and no caption. It hides rather than disables. A product with no
  composition still shows it. The Orders list, the grid, the client page and the order header do not change. While a batch or a piece
  exists, the card shows no badge, no "in production" count and no link; the control and the caption disappear when nothing is short any
  more.
- [ ] **AC-2 · Start batch opens pre-filled, with the product fixed.** Pressing **Start batch** opens the existing **Start batch**
  window: the read-only line **Product** · Denim Jacket, PRD-JKT-001, **Can produce now 112**, the muted line **Filled with the units the
  shelf can't cover. Change them before you start.**, and Indigo **S 8 · M 15 · L 12 · XL 4** with shelf 2 · 5 · 3 · 1, every field
  editable. The searchable **Product** picker stays on Progress. It reads **Total 39 units · 4 batches (Indigo S 8, Indigo M 15, Indigo
  L 12, Indigo XL 4)** and **Materials for 39 units**: 77.22 m Denim 12oz Indigo, 312 pc Metal shank button 17mm, 4,914 m Polyester
  thread, 39 pc Woven brand label. **Start batch** makes four batches, takes those materials out of stock, moves **Can produce now**
  from 112 to 73, and leaves the shelf unchanged. The **Also print a QR code for each unit** tick stays as today and is off every time.
  The end screen reads "4 batches started" · "39 units of Denim Jacket started. Materials taken out of stock." · the tickets line, then
  **The order is served from the shelf: put the batch in stock, then mark the units delivered.**, **See them on Progress** (one batch:
  **See it on Progress**) and **Done**. There is no toast and no automatic navigation, and the order card does not change while the
  batch exists.
  If nothing is short any more or the order changed, the window reads **Nothing to start** · "The shelf covers these units now, or the
  order changed. Close and check the order." · **Close**. The existing refusals keep their words: "Enter at least one unit to start." ·
  "You can cut at most 12 now: Metal shank button 17mm runs short. Restock it first, or cut 12 or fewer." · "The colours or sizes of
  Denim Jacket have changed. Enter the units again." · "Couldn't start the batch. Try again."
- [ ] **AC-3 · One product starts one piece, or refuses.** Choosing **One product (1 piece)** in the split menu opens **Start one
  product · Denim Jacket**, "One piece, followed on its own from In cutting to your finished stock. Materials are taken out of stock
  now." **Colour and size** lists only the short rows, the first selected: **Indigo M · 15 short**, **Indigo L · 12 short**. Indigo M
  shows **Materials for 1 unit**: 1.98 m Denim 12oz Indigo, 8 pc Metal shank button 17mm, 126 m Polyester thread, 1 pc Woven brand
  label. **Start one product** ends on **P-0007 started** · "1 unit of Denim Jacket · Indigo M. Materials taken out of stock." · **The
  order is served from the shelf: put it in stock, then mark the unit delivered.** · **See it on Progress** · **Done**; the order card
  does not change. A product with no composition reads "This product has no composition: no material is taken out of stock."
  When material is short, the window reads **You can't start it now: Metal shank button 17mm runs short. Restock it first.**, every
  short row shows **Short by**, and **Start one product** is disabled with that sentence; nothing starts. If nothing is short any more
  or the order changed, **Nothing to make** · "The shelf covers this unit now, or the order changed. Close and check the order." ·
  **Close**; if the line is gone on submit, "This product is no longer on the order. Close and check the order."; any other failure,
  "Couldn't start it. Try again." The piece has no batch number, no ticket, no unit label, no QR code and no Scan lookup; it is created
  only from this order card, and Progress's Start batch never creates one.
- [ ] **AC-4 · The piece is followed on Progress, not as a batch.** P-0007 appears in its phase with the badge **Piece**, mixed with
  the batches; the column head is **Batch · piece** and the heading adds "· 1 piece": **16 units · 3 batches · 1 piece · 2 products ·
  oldest since 26 Oct 2026**. It never joins a batch and can sit beside B-0149 (6 units). Its move window has no quantity field: **Move
  to Finishing · Denim Jacket**, "P-0007 · Indigo M · in Sewing: 1 unit", **Cancel** · **Move 1 unit**; the toast **P-0007 moved to
  Finishing.**; back reads **Move back to In cutting** and **Move 1 unit**. **Put in stock** reads **Put in stock · Denim Jacket**,
  "P-0007 · Indigo M · in Finishing: 1 unit", "Adds to your finished stock: Indigo M goes from 5 to 6. Recorded as a restock "From
  production".", **Cancel** · **Put 1 unit in stock**; the toast **P-0007 put in stock.** with **See the restock**; the restock's
  Reference is **P-0007**, its Note **From production**. Undoing that restock takes the 1 unit off the shelf; P-0007 stays out of
  Progress and its materials stay used — the piece does not come back. While In cutting, its ⋯ menu holds **Undo one product**:
  **Undo P-0007?** · "Takes the 1 unit of Denim Jacket · Indigo M off Progress and gives back what was cut: 1.98 m Denim 12oz Indigo,
  8 pc Metal shank button 17mm, 126 m Polyester thread and 1 pc Woven brand label." · **Keep it** · **Undo it**; toast **P-0007
  undone. Materials returned to stock.** Once it left In cutting: "P-0007 has moved on since you opened this page, so it can't be
  undone. Move it back to In cutting first." A piece whose product was deleted before **Put in stock** follows the batch rule:
  **Put in stock** is disabled with "Denim Jacket was deleted, so it can't be put in stock. Move the piece back to In cutting and undo
  it to return its materials."; **Undo** returns the 1 unit's materials, and no unit of a deleted product reaches the shelf. The
  all-phases view counts its unit and the product line reads "22 units in 6 batches · 1 piece" (or "1 unit · 1 piece" alone); the
  Live production board shows a card with P-0007, 1 unit, Indigo · M, **Just started** for 2 minutes, and the column adds "· 1
  piece"; the overflow line reads "and N more" when pieces are present. A piece has no Print ticket and no Print unit codes.
- [ ] **AC-5 · The stock and the order after production.** Starting the batch takes its 39 units' materials out of stock (77.22 m,
  312 pc, 4,914 m, 39 pc) and starting P-0007 takes 1.98 m, 8 pc, 126 m and 1 pc; neither start changes the shelf. Putting P-0007 in
  stock adds exactly 1 unit to Indigo M (5 → 6), writes a restock with Reference **P-0007** and Note **From production**, and the
  order's caption becomes **The shelf is short by 38 units.**; **Mark delivered** can then take the 6 units. Nothing is reserved,
  linked or delivered automatically: the order card shows no production figure, badge or link while the batch or piece exists, and the
  order is still served from the shelf. Once the shelf covers every unit, the caption and the control disappear.
- [ ] **AC-6 · States, phone, keyboard and dark mode.** The order card's loading shows the tracker skeleton and its error reads
  "Couldn't load the tracker of this order." · **Try again**; the batch and one-product windows show their opening, saving and failed
  states, and the material refusal is the disabled button's description. At 375 px the card's buttons stack full width — **Mark
  delivered**, the **Start batch** split (main fills the row, chevron 44 × 44), **Cancel units**, **More** — each 44 px high, the
  caption under the split at two lines most; the split menu's items are 48 px; **Start batch** and **Start one product** are full
  screen with the main button at the bottom and the compact materials table (Material · Taken · After, with **Short by**); the Progress
  row shows P-0007, the **Piece** badge, Indigo · M, 1 unit in bold, since, **Move to Finishing** and **More** at 44 px; at 320 px
  nothing scrolls sideways and the caption never cuts a number. Dark mode keeps the primary pair, outline border, caption, **Piece**
  badge and focus ring at 4.5:1 / 3:1. Focus order: Tab goes **Mark delivered** → **Start batch** → the chevron → **Cancel units** →
  **⋯**; Enter, Space or ArrowDown opens the menu, Up/Down move, Enter chooses, Esc closes and returns focus to the chevron; both
  windows trap focus, Esc closes them, and focus returns to the split's main segment. A 60-character product name wraps in the caption
  and the window titles; a 24-character phase name wraps in **Move to …**; 7-digit counts fit.
