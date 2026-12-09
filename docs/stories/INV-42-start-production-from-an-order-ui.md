---
id: INV-42
title: Start production from an order when the shelf is short
type: ui
priority: Should
status: Approved
created: 2026-12-09
tags:
  - ui-card
  - orders
  - production
---

# INV-42 · Start production from an order when the shelf is short — UI card

> [!abstract] Description
> When an order is short on the shelf, each of its product cards on the order page gets a production control beside **Mark delivered**:
> **Start batch**, with a chevron that also offers **One product (1 piece)**. **Start batch** opens the existing Start batch window with
> the product fixed and the shortfall of every colour and size already filled in, editable. **One product** starts a **piece** — one
> garment with its own number (**P-0007** in the examples), followed on its own through the workshop's phases and put in stock as 1 unit,
> with no batch number.
> Both are shortcuts only: nothing is tied to the order, nothing is reserved, and nothing is delivered automatically; the order is still
> served from the shelf by **Mark delivered**. New: the split control and its caption on the order card, the order-flow Start batch window,
> the Start one product window, and piece rows on Progress and the Live production board.

> [!info] Design spec
> [INV-42 start production from an order — design spec](../design/specs/INV-42-start-production-from-an-order.md).
> No boards were drawn: the claude.ai canvas was not reachable from the design session; the spec's §8 holds ASCII wireframes of every
> screen.
> This card takes the spec's four recommendations:
> - the piece is **Piece**, numbered **P-0007**;
> - the product is **fixed** in the order-flow Start batch window;
> - **One product** offers only the short colour and size rows;
> - the order card shows **nothing** once production has started.
>
> The human's earlier decisions stand: a shortcut only, on each product card, the shortfall pre-filled, a product colour short on stock
> only, units To deliver only, a new per-unit record with the materials for 1 unit and 1 unit in stock, created only from the order
> page's product card; and one card, kept size L by the human's choice (the tech-lead may slice the build into steps).

> [!info] How it looks today
> The order page shows each product's card: name, SKU, units, status, "5 of 50 delivered", a thin bar, the table
> **Colour · size · To deliver · Delivered · Cancelled · Total · On the shelf now**, then **Mark delivered**, **Cancel units** and **⋯**.
> **Mark delivered** is the main button when the shelf covers something; with nothing on the shelf it is outline and greyed, with
> "Nothing on the shelf covers this order yet. Units arrive from Progress or a restock." No screen on the order leads to Progress.
> **Start batch** lives only on Progress (the page header and each product card); its window has a searchable **Product** and an empty
> grid. A batch is numbered **B-0146**, carries a work ticket and moves through the phases; a unit inside a batch may have its own code
> (**B-0147-03**). There is no production record smaller than a batch.
> Example: Boutique Lina, 15 Oct 2026, Denim Jacket 50 (Indigo S 10 · M 20 · L 15 · XL 5), shelf Indigo S 2 · M 5 · L 3 · XL 1.

## Pages

### The order page's product card

The control sits **in the card's button row, immediately after Mark delivered**, before **Cancel units** and **⋯**.

- **When it shows.** Only when at least one of the line's colour and size rows has **To deliver greater than On the shelf now**. The
  shortfall is the line's own figures, never below 0. Boutique Lina's Denim Jacket (Indigo S 10 · M 20 · L 15 · XL 5 to deliver, shelf
  2 · 5 · 3 · 1) shows it with the caption **The shelf is short by 39 units.** (8 + 15 + 12 + 4).
- **When it hides.** A fully delivered line, a fully cancelled line, a line with nothing to deliver and a line whose every row is covered
  show **no button and no caption**. It is also hidden for a **deleted product** and for a line **recorded before sizes** (its single
  "One size" row while the product now has S, M, L, XL): those units can't be delivered until **Edit order** gives them real sizes, so
  making products would not help yet. It hides rather than disables.
- **A product with no composition** still shows it: Start batch allows that and takes nothing.
- **The Orders list, the grid, the client page and the order header never change.**
- **While a batch or a piece exists, the card changes nothing.** No badge, no "in production" count, no link. The shelf figures and the
  caption move only when units reach the shelf through **Put in stock**; then the caption shrinks and the control goes when nothing is
  short any more. This is INV-14's rule: the shelf is checked, never held.

#### The split control

- One **group**, named **Start production for Denim Jacket**, holding two joined segments that share one border and one divider: the
  outer corners rounded, the inner corners square.
- **Main segment:** **Start batch**, with the plus icon (decorative, hidden from screen readers). It is 36 px high on a fine-pointer
  desktop and 44 px on a phone; the chevron is 36 × 36 beside it, 44 × 44 on a phone and on a coarse pointer.
- **Chevron segment:** icon-only `ChevronDown`, named **More ways to start production for Denim Jacket**. Enter, Space or ArrowDown
  opens its menu; a press opens it too. The menu holds **Start batch** and **One product (1 piece)**, each 48 px high on touch. Esc
  closes it and returns focus to the chevron; Up/Down move; Enter chooses. Nothing writes until a window is submitted.
- **Primary segment.** The row keeps one primary action at most. When **Mark delivered** can take some units off the shelf for this line
  it stays primary (Denim) and **Start batch** is an outline button. When **nothing on the shelf covers the line**, **Start batch**
  becomes primary, both segments; that is the only change to Mark delivered, whose words, rule and reason stay as today.
- **Caption.** Under the split, one muted line linked to both segments as their description: **The shelf is short by 39 units.** (or
  **The shelf is short by 1 unit.**). The number is the server's; the screen never works it out. It never names a rush or a client.
- **On a phone** the main segment fills the row and the chevron keeps its 44 × 44 square beside it, both 44 px high; the row is full
  width, as the card's buttons already are.

### Start batch, from the order

Pressing **Start batch** opens the **existing** Start batch window. In this flow only, three things differ.

1. **The product is fixed.** Where the window has the searchable **Product** picker, the order flow shows a read-only line:
   **Product** · Denim Jacket, PRD-JKT-001, and **Can produce now 112**. The picker stays on Progress, unchanged, for choosing any
   product.
2. **The grid is pre-filled** with the shortfall of every colour and size, and one muted line sits under the description:
   **Filled with the units the shelf can't cover. Change them before you start.** Every field stays editable; an empty field means none.
3. **The end screen adds a way back to Progress** (see below).

Everything else is today's window: the same description, the same grid with **Shelf 2** / **Shelf Out** under the fields, the same
**Materials for N units** table with **Short by**, the same refusal sentences, the same **Cancel** and **Start batch**, the same spinner,
the same **Also print a QR code for each unit** tick (off every time), and the same tickets on the end screen.

**Example.** The same Boutique Lina order opens:
- **Product** · Denim Jacket, PRD-JKT-001 · **Can produce now 112**.
- **How many units of each colour and size?** Indigo: **S 8 · M 15 · L 12 · XL 4**, shelf 2 · 5 · 3 · 1.
- **Total 39 units · 4 batches (Indigo S 8, Indigo M 15, Indigo L 12, Indigo XL 4)**.
- **Materials for 39 units**: 77.22 m Denim 12oz Indigo, 312 pc Metal shank button 17mm, 4,914 m Polyester thread, 39 pc Woven brand
  label.
- After **Start batch**: four batches started, materials taken out of stock, **Can produce now** 112 → 73. The shelf does not move.

**Refusals** are today's, word for word: "Enter at least one unit to start." · "You can cut at most 12 now: Metal shank button 17mm runs
short. Restock it first, or cut 12 or fewer." (or the mixed-grid "Short on … Restock it first, or lower the units.") · "The colours or
sizes of Denim Jacket have changed. Enter the units again." · "Couldn't start the batch. Try again." What was typed stays.

**When the order changed while the page was open** — units delivered or cancelled, the line removed, the shelf restocked so nothing is
short any more — the window opens with what is true now. If nothing is left to fill: **Nothing to start** · "The shelf covers these units
now, or the order changed. Close and check the order." · **Close**.

**End screen.** The usual "4 batches started" · "39 units of Denim Jacket started. Materials taken out of stock." · the tickets line,
then one muted orientation line **The order is served from the shelf: put the batch in stock, then mark the units delivered.**, and in the
footer **See them on Progress** (**See it on Progress** for one batch) and **Done**. **See them on Progress** opens Progress filtered on
this product; **Done** closes onto the unchanged order page. There is no toast and no automatic navigation, because the owner may want to
print the tickets first.

### Start one product, from the order

**One product (1 piece)** in the split menu starts a **piece**: a per-unit production record of **1 unit**, numbered per workshop like
**P-0007** and never reused, with **no batch number**. It takes the materials of one unit at the start, moves through the workshop's phases
like a batch, and **Put in stock** adds exactly 1 unit to the finished stock. It is 1 unit for its whole life and never joins a batch.
It is **not** a batch on screen: no work ticket, no unit label, no QR code, no ticket printing, no Scan lookup — it is moved from Progress
only. It is created only from the order page's product card; Progress's Start batch never creates one.

**The window.** Title **Start one product · Denim Jacket**, description **One piece, followed on its own from In cutting to your finished
stock. Materials are taken out of stock now.**

1. **Colour and size** — a select listing **only the line's short rows**, the first one selected. The options are the server's:
   **Indigo M · 15 short**, **Indigo L · 12 short**. A "One size" product lists colours only: **Camel · 8 short**. Changing it asks for
   that variant's materials again.
2. **Materials for 1 unit** — the existing table, same shape: Material · Taken · In stock · After, with **Short by** when stock is short.
   Example, Indigo M: 1.98 m Denim 12oz Indigo, 8 pc Metal shank button 17mm, 126 m Polyester thread, 1 pc Woven brand label. A product
   with no composition keeps **This product has no composition: no material is taken out of stock.**
3. **Cancel** and **Start one product**, with a spinner while saving and the label kept.

**Refusals.**
- **A material is short:** **You can't start it now: Metal shank button 17mm runs short. Restock it first.** in the window's alert line,
  every short row showing **Short by**, and the button reachable but disabled with that sentence as its description. A stock change
  between opening the window and pressing gives the same sentence, because the stock is checked again.
- **Nothing short any more, or the order changed:** **Nothing to make** · "The shelf covers this unit now, or the order changed. Close
  and check the order." · **Close**.
- **The line is gone when it is pressed:** "This product is no longer on the order. Close and check the order."
- **Anything else:** "Couldn't start it. Try again." Everything chosen stays.

**End screen.** **P-0007 started** · "1 unit of Denim Jacket · Indigo M. Materials taken out of stock." · **The order is served from the
shelf: put it in stock, then mark the unit delivered.** · **See it on Progress** · **Done**. The order card stays unchanged; the piece is
found through Progress, never on the order.

### Progress, with a piece

A piece appears where a batch appears, told apart by its number and one word: **P-0007** with the badge **Piece** (neutral tint, the word
always shown).

- **The phase view** has a row of its own, mixed with the batches: Since · **P-0007** [**Piece**] · Denim Jacket · Indigo · M · **1 unit**
  · **Move to Finishing** · **⋯**. The column head **Batch** becomes **Batch · piece**. When the phase holds one, the heading adds
  "· 1 piece": **16 units · 3 batches · 1 piece · 2 products · oldest since 26 Oct 2026**. A piece never joins a batch, so B-0149
  (6 units) and P-0007 (1 unit) can sit side by side.
- **Its moves ask no quantity.** Title **Move to Finishing · Denim Jacket**; facts "P-0007 · Indigo M · in Sewing: 1 unit"; **Cancel** and
  **Move 1 unit**. The toast reads **P-0007 moved to Finishing.** Moving back reads **Move back to In cutting** and **Move 1 unit**.
- **Put in stock.** Title **Put in stock · Denim Jacket**; facts "P-0007 · Indigo M · in Finishing: 1 unit"; the note **Adds to your
  finished stock: Indigo M goes from 5 to 6. Recorded as a restock "From production".**; **Cancel** and **Put 1 unit in stock**. The toast
  is **P-0007 put in stock.** with **See the restock**. The restock's Reference is **P-0007**, its Note **From production**; undoing the
  restock takes the unit off the shelf, and the piece does not come back.
- **Its ⋯ menu** holds only **Move back to …** and, while In cutting, **Undo one product** — never Print ticket, never Print unit codes.
- **Undo.** **Undo P-0007?** · "Takes the 1 unit of Denim Jacket · Indigo M off Progress and gives back what was cut: 1.98 m Denim 12oz
  Indigo, 8 pc Metal shank button 17mm, 126 m Polyester thread and 1 pc Woven brand label." · **Keep it** · **Undo it**. Toast
  **P-0007 undone. Materials returned to stock.** Once it left In cutting: "P-0007 has moved on since you opened this page, so it can't be
  undone. Move it back to In cutting first."
- **All phases.** The piece counts in its phase column and in In production; the product's line reads **22 units in 6 batches · 1 piece**
  (or **1 unit · 1 piece** when it is the only thing in production). A piece never changes the shelf.
- **No ticket and no QR code.** It has no batch number to print, and the Scan page keeps taking batch and unit numbers only. Out of scope
  for this card.

### The Live production board

A piece is a card in its phase's column like a batch's: **P-0007** where B-0147 would sit, the same since, product photo, product name,
**1 unit**, the swatch and **Indigo · M**. A new piece reads **Just started** for 2 minutes, like a new batch.

- The column head and the headline count its units: **Sewing · 16 units · 3 batches · 1 piece**; **units in production** rises by 1.
- The overflow line reads **and N more** when the column holds pieces, so it never calls a piece a batch.
- It is read-only like everything on the board; nothing is moved there.

## States

- **Order card · shelf short** — **Start batch** + the caption **The shelf is short by 39 units.**; Mark delivered as today; Cancel units;
  ⋯.
- **Order card · part covered** — Mark delivered stays the primary button; **Start batch** outline; the same caption.
- **Order card · every row covered, fully delivered or cancelled** — no **Start batch** and no caption; Mark delivered keeps today's
  reason ("Nothing is left to deliver." / "Nothing on the shelf covers this order yet. …").
- **Order card · product deleted** — no **Start batch**, no caption; the line reads as today.
- **Order card · tracker loading** — the card isn't there yet: the tracker skeleton, as today. No half-drawn button.
- **Order card · tracker error** — "Couldn't load the tracker of this order." · **Try again**; no product cards.
- **Read-only** — none: any member of the workshop may start production; there are no roles (ADR-0013).
- **Split menu · open** — **Start batch** · **One product (1 piece)**; 48 px rows on touch; Esc returns to the chevron.
- **Batch window · opening** — the frame and the description at once; the read-only product line, the grid and the materials as they land.
- **Batch window · nothing short or order changed** — **Nothing to start** · "The shelf covers these units now, or the order changed.
  Close and check the order." · **Close**.
- **Batch window · material short** — the server's sentence under the grid ("You can cut at most 12 now: Metal shank button 17mm runs
  short. Restock it first, or cut 12 or fewer." / "Short on Denim 12oz in Black. Restock it first, or lower the units."); every short row
  **Short by**; **Start batch** reachable but disabled, described by the sentence.
- **Batch window · colours or sizes changed** — "The colours or sizes of Denim Jacket have changed. Enter the units again."; what was typed
  stays.
- **Batch window · saving / failed** — spinner on **Start batch**, label kept; "Couldn't start the batch. Try again." with everything typed
  kept.
- **Batch window · started** — "4 batches started" · "39 units of Denim Jacket started. Materials taken out of stock." · the tickets line ·
  the orientation line · **See them on Progress** · **Done**.
- **One product · default** — title **Start one product · Denim Jacket**; **Colour and size** "Indigo M · 15 short"; **Materials for
  1 unit**; **Cancel** · **Start one product**.
- **One product · material short** — "You can't start it now: Metal shank button 17mm runs short. Restock it first."; **Short by 8 pc**;
  the button disabled with that sentence as its description.
- **One product · nothing short or order changed** — **Nothing to make** · "The shelf covers this unit now, or the order changed. Close
  and check the order." · **Close**.
- **One product · line gone on submit** — "This product is no longer on the order. Close and check the order."
- **One product · saving / failed** — spinner on **Start one product**; "Couldn't start it. Try again."
- **One product · started** — **P-0007 started** · "1 unit of Denim Jacket · Indigo M. Materials taken out of stock." · the orientation
  line · **See it on Progress** · **Done**.
- **Progress · piece In cutting** — P-0007 [Piece] · Denim Jacket · Indigo · M · 1 unit · **Move to Sewing**; ⋯: **Undo one product**.
- **Progress · piece in a phase** — same row, **Move to Finishing**, ⋯: **Move back to In cutting**.
- **Progress · piece's move** — **Move to Finishing · Denim Jacket** · "P-0007 · Indigo M · in Sewing: 1 unit" · **Cancel** · **Move 1
  unit**.
- **Progress · piece's Put in stock** — **Put in stock · Denim Jacket** · "P-0007 · Indigo M · in Finishing: 1 unit" · "Adds to your
  finished stock: Indigo M goes from 5 to 6. Recorded as a restock "From production"." · **Cancel** · **Put 1 unit in stock**.
- **Progress · undo a piece** — **Undo P-0007?** · "Takes the 1 unit of Denim Jacket · Indigo M off Progress and gives back what was cut:
  1.98 m Denim 12oz Indigo, 8 pc Metal shank button 17mm, 126 m Polyester thread and 1 pc Woven brand label." · **Keep it** · **Undo it**.
- **Progress · a piece that moved on** — "P-0007 has moved on since you opened this page, so it can't be undone. Move it back to In
  cutting first."
- **Board · a piece** — a card with P-0007, 1 unit, Indigo · M, since; **Just started** for 2 minutes; "16 units · 3 batches · 1 piece".
- **Long content** — a 60-character product name wraps in the caption, the window titles and the menu's name; a 24-character phase name
  wraps in **Move to …**; 7-digit counts fit the caption; the caption stops at two lines on a phone and never cuts a number.
- **Dark mode** — every part uses the design tokens: the primary pair, the outline border, the caption, the **Piece** badge and the focus
  ring have their dark pairs; the badge, caption and divider meet 4.5:1 / 3:1. Nothing is hard-coded.

## Keyboard and focus

- Tab order in the card: **Mark delivered** → **Start batch** → the chevron → **Cancel units** → **⋯**.
- Enter, Space and ArrowDown open the split menu on the chevron; Up/Down move; Enter chooses; Esc closes and returns focus to the chevron.
- Both windows trap focus and Esc closes them; focus returns to the split button's main segment when a window closes.
- The focus ring sits on each segment, never on a wrapper, so it is never clipped by the joined segments.
- The group is named **Start production for Denim Jacket**; the main segment is **Start batch**, described by the caption; the chevron is
  **More ways to start production for Denim Jacket**. The select has a visible **Colour and size** label; the materials table is captioned
  **Materials for 1 unit**; the phase table's header is **Batch · piece**.
- Every refusal is an alert sentence saying the next step; the material refusal is also the disabled button's description, so it is
  announced with the control.
- **Piece** is a word, never a colour alone; **Short by** is words beside an icon.

## Wording

**Order card**

- **Start batch** · **More ways to start production for Denim Jacket** · **Start batch** · **One product (1 piece)**
- **The shelf is short by 39 units.** · **The shelf is short by 1 unit.**
- Mark delivered, Cancel units, More actions for Denim Jacket and their reasons: unchanged.

**Batch window (order flow)**

- **Start batch** · "Make products for your shelf. Materials are taken out of stock now." ·
  **Filled with the units the shelf can't cover. Change them before you start.**
- **Product** · Denim Jacket, PRD-JKT-001 · **Can produce now 112** · **How many units of each colour and size?** · **Shelf 2** ·
  **Shelf Out** · **Total 39 units · 4 batches (Indigo S 8, Indigo M 15, Indigo L 12, Indigo XL 4)** · **Materials for 39 units** ·
  **Material · Taken · In stock · After · Short by** · **Cancel** · **Start batch** (spinner, label kept).
- **Nothing to start** · "The shelf covers these units now, or the order changed. Close and check the order." · **Close**.
- Existing errors kept word for word: "Enter at least one unit to start." · "You can cut at most 12 now: Metal shank button 17mm runs
  short. Restock it first, or cut 12 or fewer." · "Short on Denim 12oz in Black. Restock it first, or lower the units." · "The colours
  or sizes of Denim Jacket have changed. Enter the units again." · "Couldn't start the batch. Try again."
- End screen: "4 batches started" · "39 units of Denim Jacket started. Materials taken out of stock." · "4 tickets to print: …" ·
  **The order is served from the shelf: put the batch in stock, then mark the units delivered.** · **See them on Progress** (one batch:
  **See it on Progress**) · **Done**.

**One product**

- **One product (1 piece)** · **Start one product · Denim Jacket** · "One piece, followed on its own from In cutting to your finished
  stock. Materials are taken out of stock now." · **Colour and size** · **Indigo M · 15 short** · **Materials for 1 unit** ·
  **This product has no composition: no material is taken out of stock.** · **Cancel** · **Start one product**.
- **You can't start it now: Metal shank button 17mm runs short. Restock it first.**
- **Nothing to make** · "The shelf covers this unit now, or the order changed. Close and check the order." · **Close**.
- "This product is no longer on the order. Close and check the order." · "Couldn't start it. Try again."
- **P-0007 started** · "1 unit of Denim Jacket · Indigo M. Materials taken out of stock." ·
  **The order is served from the shelf: put it in stock, then mark the unit delivered.** · **See it on Progress** · **Done**.

**Progress and the board**

- **P-0007** · **Piece** · **Batch · piece** · "16 units · 3 batches · 1 piece · 2 products" · "22 units in 6 batches · 1 piece" ·
  "1 unit · 1 piece".
- **Move 1 unit** · **Move to Finishing · Denim Jacket** · "P-0007 · Indigo M · in Sewing: 1 unit" · **Move back to In cutting**.
- **Put in stock · Denim Jacket** · **Put 1 unit in stock** · "Adds to your finished stock: Indigo M goes from 5 to 6. Recorded as a
  restock "From production"." · **See the restock**.
- **Undo one product** · **Undo P-0007?** · "Takes the 1 unit of Denim Jacket · Indigo M off Progress and gives back what was cut:
  1.98 m Denim 12oz Indigo, 8 pc Metal shank button 17mm, 126 m Polyester thread and 1 pc Woven brand label." · **Keep it** ·
  **Undo it**.
- Toasts: **P-0007 moved to Finishing.** · **P-0007 put in stock.** · **P-0007 undone. Materials returned to stock.**
- "P-0007 has moved on since you opened this page, so it can't be undone. Move it back to In cutting first."
- Board: **Just started** (existing) · "16 units · 3 batches · 1 piece" · "and N more" when a column holds pieces.

**Kept word for word:** Mark delivered · Cancel units · Move delivered back to To deliver · Start batch · Put in stock · Undo batch ·
Move to … · Move back to … · Print ticket · Print unit codes · "Nothing on the shelf covers this order yet. Units arrive from Progress or
a restock." · the tracker's grey sentence · **Out** · **Short by**.

## Phone layout

- **Order card (375 px).** The buttons stack full width in the same order — **Mark delivered**, the **Start batch** split (main fills the
  row, chevron 44 × 44), **Cancel units**, **More** — each 44 px high; the caption sits under the split at two lines most. The
  colour · size table is already the card's phone layout; the split sits under it.
- **The split menu.** The same dropdown, anchored to the chevron, items 48 px.
- **Start batch.** Full screen, as today: the read-only product line above the grid, the grid three fields to a row, the **Cancel** /
  **Start batch** bar fixed at the bottom and never hiding the focused field; the end screen's print boxes stack, and the footer stacks
  **See them on Progress** (full width) above **Done** (full width).
- **Start one product.** Full screen; the select 44 px; the materials table compact (Material · Taken · After, with **Short by**); the
  window's two buttons full width, the main one at the bottom.
- **Progress.** The phase card shows product and **P-0007**, the **Piece** badge, "Indigo · M", **1 unit** in bold, "In Sewing since
  5 Dec 2026 · today", **Move to Finishing** and **More**, both 44 px; **More** opens the existing bottom sheet, whose items are 48 px
  (here only Move back and Undo one product).
- **The board** (secondary, the TV is its target): the same card, one column; nothing scrolls sideways at 320 px; the caption wraps and
  never cuts a number.

## Out of scope

- **No link and no reservation:** a batch or a piece is never tied to the order, no stock is set aside, and nothing is delivered
  automatically when production finishes.
- **No production figure on the order card:** no "in production" count, no badge and no link, for a batch or a piece.
- **No One product on Progress:** Progress's **Start batch** stays as today; a general per-unit start from Progress is a later card.
- **No ticket, unit label, QR code or Scan lookup for a piece:** it has no batch number, is moved from Progress only, and the Scan page
  keeps taking batch and unit numbers only.
- **No change to the Orders list or grid, the client page or the order header.**
- **No change to the batch rules or the materials formulas:** the piece takes the same per-unit materials as a batch, and Put in stock
  writes the same kind of restock.
- **No new product or order rule:** no product colour, size or composition change, no order-line change.
- **No split of this card:** the human kept it one card of size L; the tech-lead may slice the build into steps.

> [!note] Draft 2026-12-09
> Waiting for the human's validation. The four points the design spec left open are answered here: **Piece**/**P-0007**, the fixed
> product, only the short rows, and nothing on the order card. The card stays size L and is not split; the tech-lead may slice the build
> into steps.
