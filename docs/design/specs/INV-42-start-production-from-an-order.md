# INV-42 · Start production from an order when the shelf is short — design spec

Status: proposal · ui-ux-designer · 2026-12-09 · Boards: **none drawn** — the claude.ai design canvas is not reachable from this
session, so there is no canvas board for this feature; §8 holds ASCII wireframes of every board this spec would have drawn.

**In one breath.** When a client's order asks for units the shelf can't cover, the product's card on the order page gets one more
button beside **Mark delivered**: **Start batch**. Pressing it opens the existing **Start batch** window with the product and the
shortfall per colour and size already typed, editable. Its small chevron opens a second way, **One product (1 piece)**: one garment,
followed on its own through the workshop's phases to the shelf, with a number of its own (**P-0007**) and no batch number. Both are
shortcuts only: nothing is tied to the order and nothing is reserved; units still reach the order through **Mark delivered** once
they are on the shelf.

## 1. Problem and user

The workshop owner is on her laptop, checking what a client is still waiting for. She opens **Orders › Boutique Lina** and reads the
cards: 50 Denim Jackets ordered, Indigo S 10 · M 20 · L 15 · XL 5, and on the shelf 2 · 5 · 3 · 1. So 39 units are missing. Today she
has to leave the order, open **Progress**, find the product in the picker, work out the 39 again colour by colour and size by size, and
type four numbers. If she only needs one jacket for a client standing in the workshop, she must still make a whole batch for the shelf.

The one question these screens answer: **"This order is short on the shelf — what do I make, and where is it now?"**

## 2. What exists today

- **The product card** on the order page shows the product, its SKU, the units, the status, "5 of 50 delivered", a thin bar, the
  table **Colour · size · To deliver · Delivered · Cancelled · Total · On the shelf now**, then **Mark delivered** (the main button
  when the shelf covers something, otherwise outline with the grey reason "Nothing on the shelf covers this order yet. Units arrive
  from Progress or a restock."), **Cancel units** (outline, red words) and a **⋯** button named "More actions for Denim Jacket" holding
  "Move delivered back to To deliver".
- **Start batch** lives on **Progress** only, from the page header and from each product card. It opens a window titled **Start
  batch** — "Make products for your shelf. Materials are taken out of stock now." — with a searchable **Product**, a grid "How many
  units of each colour and size?" (a field per size, the shelf under each as "Shelf 2" or the amber "Shelf Out"), the **Materials for
  N units** table (**Material · Taken · In stock · After**, with **Short by** when stock is short), and **Cancel** / **Start batch**.
  It ends on "2 batches started" · "16 units of Denim Jacket started. Materials taken out of stock." · the tickets line · **Print 2
  tickets** · **Done**.
- **Progress** counts batches by phase (**All phases · In cutting · Sewing · Finishing**), shows one card per product with a phase
  grid, and one phase view listing **Since · Batch · Product · Colour · size · Units · Moves** (25 a page, oldest first). Each row has
  **Move to …** or **Put in stock**, and a **⋯** menu with **Move back to …**, **Undo batch** (In cutting only), **Print ticket** and
  **Print unit codes**. A batch is numbered **B-0146**, never reused, and carries a work ticket with a QR code.
- **Nothing on the order page leads to Progress**, and a batch belongs to no order (INV-5, INV-14). Finished stock rises only at
  **Put in stock**; **Mark delivered** then takes the units off the shelf.

## 3. The action on each product card

### 3.1 Where it sits and when it shows

- It sits **in the card's button row, immediately after Mark delivered**, before **Cancel units** and **⋯**.
- It shows **only when the line has at least one colour and size whose To deliver is greater than what is on the shelf now** — the
  shortfall the human defined on 2026-12-08/09: `To deliver − On the shelf now`, never below 0, for the line's own colours and sizes.
  A fully delivered or fully cancelled line, a line whose every row is covered, and a line with nothing to deliver show **no button
  and no caption**.
- It is **hidden**, not disabled, when the product was deleted: nothing can be made, and the order keeps the words it has today.
- A line recorded before sizes (its single row is "One size" while the product now has S, M, L, XL) shows **no button**: its units
  can't be delivered until **Edit order** gives them real sizes, so making products wouldn't help yet.
- A product with no composition still shows it: Start batch allows that and takes nothing.
- **The Orders list, the grid, the client page and the order header never change.**

### 3.2 The control: a split button

The card offers one common action (start the batch) and one rarer mode (one piece). The recommended control is a **split button**: a
main button and, joined to it, a small chevron that opens a two-item menu. It keeps the common action one press away, and it makes the
second mode discoverable without giving it the same weight.

- **Main segment:** the existing **Button** (default or outline, see 3.3), words **Start batch**, the plus icon (decorative, hidden from
  screen readers), height 36 px on a fine-pointer desktop and 44 px on a phone.
- **Chevron segment:** a second **Button** (same variant as the main one), icon-only `ChevronDown`, square — 44 × 44 px on a phone,
  36 × 36 px beside a 36 px main button on a fine-pointer desktop, 44 px on a coarse pointer. Its accessible name:
  **More ways to start production for Denim Jacket**. The two segments share one border and one divider (the input border token), with
  the outer corners rounded and the inner corners square, so they read as one control.
- **The menu:** the existing **DropdownMenu**, opened by the chevron with Enter, Space or ArrowDown, and by a press. Two items:
  **Start batch** and **One product (1 piece)**, each 48 px high on touch. Esc closes it and returns focus to the chevron; arrow keys
  move between the two; Enter chooses. Nothing writes until a window is submitted.
- **The group is named** (a group named "Start production for Denim Jacket") so a screen reader reads the two segments as one control.
- **On a phone** the main segment fills the row and the chevron keeps its 44 × 44 square beside it, both 44 px high; the row is full
  width, as the card's buttons already are.

A split button is a new pattern for Invory: the shadcn **button-group** would be the component to add (nothing like it is installed).
If the team prefers to build it from the existing **Button** and **DropdownMenu**, the look above is what to match.

### 3.3 Which segment is primary

The row keeps **one primary action at most**, and the primary is the one that can move the order forward now:

- **Mark delivered** can take some units off the shelf for this line (today's rule) → it stays primary (Denim), and **Start batch** is
  an outline button.
- **Nothing on the shelf covers the line** (Mark delivered is already outline with its reason) → **Start batch** becomes the primary
  button, because it is the only thing that can be pressed. Both segments take the primary look.

That is the only change to Mark delivered: no word, no rule, no state.

### 3.4 The caption

Under the split button, one muted line, linked to both segments as their description:

- **The shelf is short by 39 units.** (Boutique Lina's jacket: 8 + 15 + 12 + 4)
- **The shelf is short by 1 unit.**

It exists because the button appears only in this situation; it says why, and it is the owner's own arithmetic made visible. It never
names a rush or a client. The total is the server's (see 3.5).

### 3.5 What the server must send

The card never works anything out. Per line it needs:

- the **shortfall of each colour and size** (To deliver − On the shelf now, never below 0) and the line's **total shortfall** for the
  caption;
- whether the line may start production at all (its kind: by size, One size, recorded before sizes; and whether the product is deleted);
- the **short rows** for the one-product window, with their shortfall.

The sentence "The shelf is short by 39 units." is written from those values; its plural and its number follow the server's figure.

## 4. Batch mode

### 4.1 Opening and the pre-filled window

Pressing **Start batch** opens the **existing** Start batch window. In this flow only, three things differ:

1. **The product is fixed.** Where the window has the searchable **Product** picker, the order flow shows a read-only line:
   **Product** · Denim Jacket, PRD-JKT-001. The picker stays on Progress, unchanged, for choosing any product. (Reason: every number
   in the window is that order line's shortfall; swapping the product would make the hint and the numbers meaningless. Open question 2.)
2. **The grid is pre-filled** with the shortfall per colour and size, and, under the description, one muted line:
   **Filled with the units the shelf can't cover. Change them before you start.**
3. **The end screen adds a way back to Progress** (see 4.3).

Everything else is today's window: the same description, the same grid with **Shelf 2** / **Shelf Out** under the fields, the same
**Materials for N units** table with **Short by**, the same refusal sentences, the same **Cancel** and **Start batch**, the same spinner,
the same "Also print a QR code for each unit" tick (off every time), the same end screen with tickets.

**Example.** Boutique Lina, 15 Oct 2026, Denim Jacket 50 (Indigo S 10 · M 20 · L 15 · XL 5); shelf Indigo S 2 · M 5 · L 3 · XL 1.
Pressing **Start batch** opens:

- Product: Denim Jacket, PRD-JKT-001; "Can produce now 112".
- How many units of each colour and size? Indigo: **S 8 · M 15 · L 12 · XL 4**, Shelf 2 · 5 · 3 · 1. Every field editable; a size
  left empty means none.
- Total 39 units · 4 batches (Indigo S 8, Indigo M 15, Indigo L 12, Indigo XL 4).
- Materials for 39 units: 77.22 m Denim 12oz Indigo; 312 pc Metal shank button 17mm; 4,914 m Polyester thread; 39 pc Woven brand
  label (taken from the golden example: one jacket takes 1.98 m, 8 pc, 126 m and 1 pc).
- After **Start batch**: four batches started, materials out of stock, "Can produce now" 112 → 73 (the button stock 900 − 312 = 588,
  ÷ 8). The shelf does not move.

**Refusals** are the existing ones, word for word: "Enter at least one unit to start.", "You can cut at most 12 now: Metal shank
button 17mm runs short. Restock it first, or cut 12 or fewer." (or the mixed-grid "Short on … Restock it first, or lower the units."),
"The colours or sizes of Denim Jacket have changed. Enter the units again.", "Couldn't start the batch. Try again.". A stock change
between opening the window and pressing **Start batch** is caught by the server, which answers with its short sentence; what was typed
stays.

**When the order changed while the page was open** — units delivered or cancelled, the line removed, the shelf restocked so nothing is
short any more — the window opens with what is true now. If there is nothing left to fill:

- **Nothing to start** · "The shelf covers these units now, or the order changed. Close and check the order." · **Close**.

(One state, one plain sentence, because the window cannot know which of the two happened and the order page tells her.)

### 4.2 What changes on the order card while the batch exists

**Nothing — on purpose.** A batch is not tied to an order, so the card gains no badge, no "in production" count and no link. The
shelf figures and the shortfall caption move only when units reach the shelf through **Put in stock**; then **Mark delivered** can take
them, and the caption shrinks until it disappears and the button goes with it. This is the remembered rule of INV-5/INV-14 ("the shelf
is checked, never held") and the human's "shortcut only" decision of 2026-12-08.

### 4.3 The return path

After **Start batch** the window shows its usual end screen, plus, in this flow only:

- one muted line under "… started. Materials taken out of stock.": **The order is served from the shelf: put the batch in stock, then
  mark the units delivered.** (optional copy — it can be dropped without touching anything else);
- in the footer, a link-styled button **See it on Progress** (**See them on Progress** when several batches were started) that opens
  Progress filtered on this product; and **Done**, which closes the window onto the unchanged order page.

No toast: the end screen is this window's success surface, as it is on Progress. No automatic navigation, because the owner may want to
print the tickets first.

## 5. One product mode

### 5.1 What is created

One **piece**: a per-unit production record of **1 unit**, with a number of its own and **no batch number** — a **P-0007**, not a
"batch of 1". It takes the materials of one unit at the start, moves through the workshop's phases like a batch, and **Put in stock**
adds exactly 1 unit to the finished stock. It is created only from an order card; **Progress's Start batch is unchanged** and never
creates one.

It is **not** a batch on screen: no work ticket, no QR code, no ticket printing, no join or split. It is always 1 unit.

### 5.2 Opening

From the split menu's **One product (1 piece)**. The window lists **only the line's short rows** — a size the shelf already covers is
not what this mode is for (open question 3). With one short row there is one option; the first is always selected.

### 5.3 The window

Title **Start one product · Denim Jacket**, description "One piece, followed on its own from In cutting to your finished stock.
Materials are taken out of stock now."

1. **Colour and size** — a **Select**, options written by the server: **Indigo M · 15 short**, **Indigo L · 12 short**. A "One size"
   product lists colours only: **Camel · 8 short**. Changing it asks for the materials of that variant again.
2. **Materials for 1 unit** — the existing table, unchanged in shape: Material · Taken · In stock · After, with **Short by** when
   stock is short. Example, Indigo M: 1.98 m Denim 12oz Indigo; 8 pc Metal shank button 17mm; 126 m Polyester thread; 1 pc Woven brand
   label. A product with no composition keeps the sentence "This product has no composition: no material is taken out of stock."
3. **Cancel** and **Start one product** (a spinner while saving, label kept).

### 5.4 Refusals

- **A material is short**: the server's sentence, in the window's alert line, the button reachable but disabled with that sentence as
  its description, every short row showing **Short by**:
  **You can't start it now: Metal shank button 17mm runs short. Restock it first.** (A stock change between opening the window and
  pressing is the same sentence, because the server checks the stock again.)
- **Nothing short any more, or the order changed**: **Nothing to make** · "The shelf covers this unit now, or the order changed. Close
  and check the order." · **Close**.
- **The line is gone when it is pressed**: "This product is no longer on the order. Close and check the order."
- **Anything else**: "Couldn't start it. Try again." Everything chosen stays.

### 5.5 Following the piece on Progress

The piece appears where a batch appears, and is told apart by its number and one word.

- **Phase view, a row of its own:** Since 5 Dec 2026 · **P-0007** with the badge **Piece** (neutral tint, the word always shown) ·
  Denim Jacket · Indigo · M · **1 unit** · **Move to Finishing** · **⋯**. The column head **Batch** becomes **Batch · piece**. The
  heading's summary adds "· 1 piece" when the phase holds one: "16 units · 3 batches · 1 piece · 2 products · oldest since 26 Oct 2026".
- **A piece never joins a batch** (it has no start), so Indigo M can show B-0149 (6 units) and P-0007 (1 unit) side by side.
- **Its moves ask no quantity** — it is always 1 unit. The window keeps its title and its facts line, and loses the **How many units?**
  field: **Move to Finishing · Denim Jacket** · "P-0007 · Indigo M · in Sewing: 1 unit" · **Cancel** · **Move 1 unit**. Toast
  **P-0007 moved to Finishing.** Moving back reads **Move back to In cutting** and **Move 1 unit**.
- **Put in stock:** title **Put in stock · Denim Jacket**, facts "P-0007 · Indigo M · in Finishing: 1 unit", the existing note **Adds to
  your finished stock: Indigo M goes from 5 to 6. Recorded as a restock "From production".**, **Cancel** · **Put 1 unit in stock**.
  Toast **P-0007 put in stock.** and a **See the restock** link, as today. The restock's Reference is **P-0007**, its Note **From
  production**; undoing it takes the unit off the shelf, and the piece does not come back.
- **Its ⋯ menu** holds only **Move back to …** and, In cutting, **Undo one product** — never Print ticket, never Print unit codes.
- **Undo:** **Undo P-0007?** · "Takes the 1 unit of Denim Jacket · Indigo M off Progress and gives back what was cut: 1.98 m Denim
  12oz Indigo, 8 pc Metal shank button 17mm, 126 m Polyester thread and 1 pc Woven brand label." · **Keep it** · **Undo it**. Toast
  **P-0007 undone. Materials returned to stock.** Once it left In cutting: "P-0007 has moved on since you opened this page, so it can't
  be undone. Move it back to In cutting first."
- **All phases view:** the piece counts in its phase column and In production, and the product's line reads "22 units in 6 batches ·
  1 piece" (or "1 unit · 1 piece" when it is the only thing in production). A piece never changes the shelf.
- **No ticket and no QR code**: it has no batch number to print, and the Scan page keeps taking batch and unit numbers only. Out of
  scope for this card.

### 5.6 The Live production board

Smallest coherent treatment: **the same card, an honest number.**

- A piece is a card in its phase's column like a batch's — number **P-0007** where B-0147 would sit, the same since, product photo,
  product name, **1 unit**, the swatch and **Indigo · M**. A new piece reads **Just started** for 2 minutes, like a new batch.
- The column head and the headline count its units: "Sewing · 16 units · 3 batches · 1 piece"; **units in production** rises by 1.
- The "and 13 more batches" overflow line reads **and N more** when the column holds pieces, so it never calls a piece a batch.
- It is read-only like everything on the board; nothing is moved there.

### 5.7 What the order card shows afterwards

**Nothing**, and that is in scope as "nothing": no "1 in production", no badge, no link on the card. A piece is not tied to the order;
it reaches the order the same way a batch does — **Put in stock**, then **Mark delivered**. Adding a per-line "in production" figure
would contradict INV-14's remembered rule (the order never shows production) and would suggest a reservation the app does not make.
Open question 4.

The way to the piece is the end screen's **See it on Progress** and Progress itself.

## 6. The two flows, step by step

**Batch.** Orders › Boutique Lina → the Denim Jacket card reads "The shelf is short by 39 units." → **Start batch** → the window opens
on Denim Jacket, Indigo S 8 · M 15 · L 12 · XL 4 → she may change a number → **Start batch** → four batches started, materials out of
stock → **See them on Progress** or **Done** → Progress › Sewing shows B-0153 to B-0156 → later **Move to Finishing**, **Put in stock**
→ the jacket's shelf rises → back on the order, **Mark delivered** takes the units, and the caption shrinks by that many.

**One product.** The same card → the chevron → **One product (1 piece)** → the window opens on **Indigo M · 15 short**, materials for
1 unit → **Start one product** → **P-0007 started** → Progress › In cutting shows **P-0007** [Piece] · 1 unit → **Move to Sewing** →
**Move to Finishing** → **Put in stock** → Indigo M 5 → 6 and a restock with Reference **P-0007**, Note **From production** → the
order's caption now reads "The shelf is short by 38 units." → **Mark delivered** can take the 6.

## 7. Layout

### 7.1 Order page, desktop

Unchanged above the button row: breadcrumb, header, Order status line, client line, tracker, **Products** heading, the card's title
line, bar and table. The card's button row, left to right: **Mark delivered** (+ its grey reason under it when it can't be pressed) ·
the **Start batch** split button with its caption under it · **Cancel units** (+ reason) · **⋯**. The row keeps its current top-aligned
wrapping, so a caption under one button never moves the others.

### 7.2 Start batch in the order flow, desktop

The same 672 px dialog, top to bottom: title **Start batch**, description, the muted **Filled with the units the shelf can't cover.
Change them before you start.**, the read-only **Product** line, "Can produce now 112", the grid by colour with the shelf under each
field, the unit-labels tick, the total line, the materials table, the alert line when short, then **Cancel** / **Start batch**. The end
screen adds the orientation line and the **See it on Progress** link in the footer.

### 7.3 Start one product, desktop

A 512 px dialog: title, description, **Colour and size** (label above), the materials table **Materials for 1 unit**, the
alert line when it refuses, **Cancel** / **Start one product**. Its end state is short: **P-0007 started** · "1 unit of Denim Jacket ·
Indigo M. Materials taken out of stock." · the orientation line · **See it on Progress** (link) · **Done**.

### 7.4 Progress and the board

As §5.5 and §5.6: the same tables, cards and columns, with the P-number, the **Piece** badge and the "· 1 piece" in the counts.

### 7.5 Phone, 375 px

- **Order card:** the buttons stack full width in the same order — **Mark delivered**, the **Start batch** split (main fills the row,
  chevron 44 × 44), **Cancel units**, **More** — each 44 px high, the caption under the split at 2 lines most. The colour · size table
  is already the card's phone layout; the split sits under it.
- **The split menu:** the same dropdown, anchored to the chevron, items 48 px.
- **Start batch:** full screen, as today; the read-only product line sits above the grid; the grid is three fields to a row; the
  **Cancel** / **Start batch** bar stays fixed at the bottom and never hides the focused field; the end screen's print boxes stack, and
  the footer stacks **See them on Progress** (full width) above **Done** (full width).
- **Start one product:** full screen; the select 44 px; the materials table compact (Material · Taken · After, with Short by); the
  window's two buttons full width, the main one at the bottom.
- **Progress:** the phase card shows product and **P-0007**, **Piece** badge, "Indigo · M", **1 unit** in bold, "In Sewing since
  5 Dec 2026 · today", **Move to Finishing** and **More**, both 44 px; **More** opens the existing bottom sheet, whose items are 48 px
  (here only Move back and Undo one product).
- At 320 px nothing scrolls sideways; the caption wraps, never cuts.

### 7.6 Dark mode

Every part uses the tokens: the primary button's `--primary` / `--primary-foreground` pair, the outline button's `--border`/`--input`,
the caption `--muted-foreground` on `--card`, the **Piece** badge `--neutral` / `--neutral-foreground`, the focus ring `--ring`. Nothing
hard-coded. The materials table, alerts and badges already work in both themes.

## 8. Boards (ASCII wireframes)

The canvas could not be reached, so the boards this spec would draw are these wireframes, with the exact copy of §12:

```
INV-42 · Order page · product card with Start batch · desktop

Boutique Lina                                            [Edit] [Delete]
Ordered 15 Oct 2026 · 1 product · 50 units · TND …
Order status  (Réalisation ▾)
Order tracker … 0 of 50 units delivered
Products
┌──────────────────────────────────────────────────────────────────────────────┐
│ Denim Jacket  PRD-JKT-001  50 units  [In progress]  0 of 50 delivered        │
│ ▓▓▓▓▓▓░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │
│ Colour · size │ To deliver │ Delivered │ Cancelled │ Total │ On the shelf now │
│ Indigo        │         50 │         0 │         0 │    50 │                  │
│   S           │          8 │         0 │         0 │     8 │                2 │
│   M           │         20 │         0 │         0 │    20 │                5 │
│   L           │         15 │         0 │         0 │    15 │                3 │
│   XL          │          5 │         0 │         0 │     5 │                1 │
│ Total         │         50 │         0 │         0 │    50 │                  │
│                                                                              │
│ [ Mark delivered ]  [ Start batch |▾]   [ Cancel units ]            [ ⋯ ]   │
│                     The shelf is short by 39 units.                         │
└──────────────────────────────────────────────────────────────────────────────┘
```

```
INV-42 · The split menu · desktop

                                   ┌──────────────────────────────┐
                                   │ Start batch                  │
                                   │ One product (1 piece)        │
                                   └──────────────────────────────┘
                                    48 px rows on touch; Esc closes,
                                    focus back on the chevron.
```

```
INV-42 · Start batch from the order · desktop

┌ Start batch ────────────────────────────────────────────────────────┐
│ Make products for your shelf. Materials are taken out of stock now. │
│ Filled with the units the shelf can't cover. Change them before you │
│ start.                                                              │
│ Product · Denim Jacket, PRD-JKT-001                                 │
│ Can produce now 112                                                 │
│ How many units of each colour and size?                             │
│ Indigo                                                              │
│  S [ 8 ]      M [ 15 ]      L [ 12 ]      XL [ 4 ]                  │
│  Shelf 2      Shelf 5       Shelf 3       Shelf 1                   │
│ Total 39 units · 4 batches (Indigo S 8, Indigo M 15, Indigo L 12,   │
│ Indigo XL 4)                                                        │
│ Materials for 39 units                                              │
│ Material                      Taken      In stock     After         │
│ Denim 12oz Indigo             77.22 m    250 m        172.78 m      │
│ Metal shank button 17mm       312 pc     900 pc       588 pc        │
│ Polyester thread              4,914 m    20,000 m     15,086 m      │
│ Woven brand label             39 pc      400 pc       361 pc        │
│                                        [ Cancel ]  [ Start batch ]  │
└─────────────────────────────────────────────────────────────────────┘

End screen (this flow only):
  4 batches started
  39 units of Denim Jacket started. Materials taken out of stock.
  4 tickets to print: B-0153 · Indigo S · 8 units, …
  The order is served from the shelf: put the batch in stock, then
  mark the units delivered.
                          [ See them on Progress ]   [ Done ]
```

```
INV-42 · Start one product · desktop

┌ Start one product · Denim Jacket ───────────────────────────────────┐
│ One piece, followed on its own from In cutting to your finished      │
│ stock. Materials are taken out of stock now.                         │
│ Colour and size  [ Indigo M · 15 short              ▾ ]              │
│ Materials for 1 unit                                                 │
│ Material                      Taken      In stock     After          │
│ Denim 12oz Indigo             1.98 m     172.78 m     170.8 m        │
│ Metal shank button 17mm       8 pc       588 pc       580 pc         │
│ Polyester thread              126 m      15,086 m     14,960 m       │
│ Woven brand label             1 pc       361 pc       360 pc         │
│                                  [ Cancel ]  [ Start one product ]   │
└──────────────────────────────────────────────────────────────────────┘
```

```
INV-42 · Order card · 375

┌──────────────────────────────────────┐
│ Denim Jacket  PRD-JKT-001            │
│ [In progress]  0 of 50 delivered     │
│ Indigo                               │
│  M · To deliver 20 · Total 20 ·      │
│      On the shelf 5                  │
│ …                                    │
│ [ Mark delivered                  ]  │
│ [ Start batch                | ▾ ]   │
│   The shelf is short by 39 units.    │
│ [ Cancel units                    ]  │
│ [ More                            ]  │
└──────────────────────────────────────┘
```

```
INV-42 · Progress · one phase with a piece · desktop

Sewing
16 units · 3 batches · 1 piece · 2 products · oldest since 26 Oct 2026
From In cutting. Next: Finishing.

Since        │ Batch · piece            │ Product       │ Colour · size │ Units │
26 Oct 2026  │ B-0146                   │ Denim Jeans … │ Indigo · S    │     5 │
4 days       │                          │               │               │       │
5 Dec 2026   │ P-0007  [Piece]          │ Denim Jacket  │ Indigo · M    │     1 │
today        │                          │               │               │       │
                                                       [Move to Finishing] [⋯]
```

```
INV-42 · Live production · one column with a piece · TV

Sewing
16 units · 3 batches · 1 piece
┌───────────────────────────────┐
│ P-0007            today       │
│ [photo]  Denim Jacket         │
│          1 unit               │
│          ● Indigo · M         │
└───────────────────────────────┘
```

## 9. States

| Place · state | What is on screen (exact words) |
|---|---|
| Order card · shelf short | **Start batch** + **The shelf is short by 39 units.**; Mark delivered as today; Cancel units; ⋯. |
| Order card · part covered | Mark delivered stays the primary button; **Start batch** outline; the same caption. |
| Order card · every row covered, fully delivered or cancelled | No **Start batch** and no caption; Mark delivered keeps today's reason ("Nothing is left to deliver." / "Nothing on the shelf covers this order yet. …"). |
| Order card · product deleted | No **Start batch**, no caption; the line reads as today. |
| Order card · tracker loading | The card isn't there yet: the tracker skeleton, as today. No half-drawn button. |
| Order card · tracker error | "Couldn't load the tracker of this order." · **Try again**; no product cards. |
| Read-only | None: any member of the workshop may start production; there are no roles (ADR-0013). |
| Split menu · open | **Start batch** · **One product (1 piece)**; 48 px rows on touch; Esc returns to the chevron. |
| Batch window · opening | The frame and the description at once; the read-only product line, the grid and the materials as they land. |
| Batch window · nothing short or order changed | **Nothing to start** · "The shelf covers these units now, or the order changed. Close and check the order." · **Close**. |
| Batch window · material short | The server's sentence under the grid ("You can cut at most 12 now: Metal shank button 17mm runs short. Restock it first, or cut 12 or fewer." / "Short on Denim 12oz in Black. Restock it first, or lower the units."); every short row **Short by**; **Start batch** reachable but disabled, described by the sentence. |
| Batch window · colours or sizes changed | "The colours or sizes of Denim Jacket have changed. Enter the units again."; what was typed stays. |
| Batch window · saving / failed | Spinner on **Start batch**, label kept; "Couldn't start the batch. Try again." with everything typed kept. |
| Batch window · started | "4 batches started" · "39 units of Denim Jacket started. Materials taken out of stock." · the tickets line · the orientation line · **See them on Progress** · **Done**. |
| One product · default | Title **Start one product · Denim Jacket**; **Colour and size** "Indigo M · 15 short"; **Materials for 1 unit**; **Cancel** · **Start one product**. |
| One product · material short | "You can't start it now: Metal shank button 17mm runs short. Restock it first."; **Short by 8 pc**; the button disabled with that sentence as its description. |
| One product · nothing short or order changed | **Nothing to make** · "The shelf covers this unit now, or the order changed. Close and check the order." · **Close**. |
| One product · line gone on submit | "This product is no longer on the order. Close and check the order." |
| One product · saving / failed | Spinner on **Start one product**; "Couldn't start it. Try again." |
| One product · started | **P-0007 started** · "1 unit of Denim Jacket · Indigo M. Materials taken out of stock." · the orientation line · **See it on Progress** · **Done**. |
| Progress · piece In cutting | P-0007 [Piece] · Denim Jacket · Indigo · M · 1 unit · **Move to Sewing**; ⋯: **Undo one product**. |
| Progress · piece in a phase | Same row, **Move to Finishing**, ⋯: **Move back to In cutting**. |
| Progress · piece's move | **Move to Finishing · Denim Jacket** · "P-0007 · Indigo M · in Sewing: 1 unit" · **Cancel** · **Move 1 unit**. |
| Progress · piece's Put in stock | **Put in stock · Denim Jacket** · "P-0007 · Indigo M · in Finishing: 1 unit" · "Adds to your finished stock: Indigo M goes from 5 to 6. Recorded as a restock "From production"." · **Cancel** · **Put 1 unit in stock**. |
| Progress · undo a piece | **Undo P-0007?** · "Takes the 1 unit of Denim Jacket · Indigo M off Progress and gives back what was cut: 1.98 m Denim 12oz Indigo, 8 pc Metal shank button 17mm, 126 m Polyester thread and 1 pc Woven brand label." · **Keep it** · **Undo it**. |
| Progress · a piece that moved on | "P-0007 has moved on since you opened this page, so it can't be undone. Move it back to In cutting first." |
| Board · a piece | A card with P-0007, 1 unit, Indigo · M, since; **Just started** for 2 minutes; "16 units · 3 batches · 1 piece". |
| Long content | A 60-character product name wraps in the caption, the window titles and the menu's name; a 24-character phase name wraps in **Move to …**; 7-digit counts fit the caption; the caption stops at two lines on a phone and never cuts a number. |
| Dark mode | Every token has its dark pair; the **Piece** badge, the caption and the divider meet 4.5:1 / 3:1. |

## 10. Accessibility

- **Contrast (1.4.3, 1.4.11).** Primary button: white on `#2b3a86` **10.2:1**; dark, `#0e1230` on `#97a4ee` **7:1 or more** (the
  Denim pair already in use). Caption: `#5f5f66` on the white card **6.3:1**; dark, `#a1a1aa` on `#1a1a1e` **6.8:1**. **Piece** badge:
  `#3f3f46` on `#f0f0ec` **9.2:1**; dark, `#d4d4d8` on `#2a2a30` **9.7:1**. Outline button and the split divider: the input border
  (`#91918b` on white **3.2:1**; dark `#6b6b65` on `#1a1a1e` **3.2:1**). Focus ring: the Denim ring on the card, 10:1 light, 7:1 dark.
- **Targets (2.5.8, Invory's 44 px rule).** The chevron is **44 × 44** on a phone and on a coarse pointer, 36 × 36 on a fine-pointer
  desktop beside the 36 px main button; the menu items are 48 px on touch; the one-product select and both windows' buttons are 44 px
  on a phone.
- **Focus and tab order.** Tab order in the card: Mark delivered, Start batch, the chevron, Cancel units, then More. Enter,
  Space and ArrowDown open the menu on the chevron; Up/Down move; Enter chooses; Esc closes and returns focus to the chevron. Both
  windows trap focus, Esc closes them, and focus returns to the split button's main segment when they close. The focus ring is never
  clipped by the joined segments (the ring sits on each segment, not on a wrapper).
- **Names and labels (1.3.1, 2.4.4, 4.1.2).** The two segments are a group named "Start production for Denim Jacket"; the main segment
  is "Start batch", described by the caption; the chevron is "More ways to start production for Denim Jacket"; each menu item is its
  own words. The one-product select has a visible label **Colour and size**; the materials table has a caption "Materials for 1 unit";
  the phase table's header becomes **Batch · piece** and its caption stays "In Sewing".
- **Colour is never alone (1.4.1).** The shortfall is a sentence with a number; **Piece** is a word; **Short by** is words beside an
  icon; the primary button is a filled shape but the same action name is used everywhere.
- **Errors (3.3.1, 3.3.3).** Every refusal is a `role="alert"` sentence that says the next step; the material refusal is also the
  disabled button's description, so it is announced with the control.
- **Reflow and zoom (1.4.10, 1.4.4).** The page never scrolls sideways; at 320 px the caption wraps to a second line and both segments
  stay on one row; the windows are full width and one column.
- **Redundant entry (3.3.7).** The window arrives filled; the product, the colour and the size are never asked twice for the batch
  mode.
- **Motion (2.3.3).** Nothing moves beyond the existing dialog and toast defaults.

## 11. Options and recommendation

1. **The control.**
   (a) **Split button** (a main **Start batch**, a chevron with the two modes) — **recommended**: one press for the common action, the
   second mode discoverable but quiet, the row gains one 36/44 px control.
   (b) One button **Start production** opening a small sheet with the two modes — one extra press every time, but a single target and
   no joined-control pattern; the row gains one button instead of two.
   Recommendation (a); add the shadcn **button-group** if the team wants the pattern owned by a component.
2. **The product in the batch window.** (a) **Fixed**, read-only line in this flow — **recommended**: every number belongs to the order
   line, and swapping the product would empty the grid and make the hint false. (b) Keep today's searchable picker, which clears the
   numbers when the product changes. Open question 2.
3. **The piece's home.** (a) **Progress and the Live board**, as a row and a card with the **Piece** badge — **recommended**: a piece in
   production is production; leaving it off the board would make "units in production" lie. (b) Progress only in this card, board later:
   cheaper, but the TV shows a wrong total. Open question 1 covers the word, not the place.
4. **The way back.** (a) The end screen's **See it on Progress**, filtered on the product — **recommended**: the shortcut would
   otherwise dead-end at the order page, which deliberately does not change. (b) Nothing, the owner opens Progress herself: one link
   less, and the same dead end INV-14 left.

## 12. Wording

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
- **Nothing to start** · "The shelf covers these units now, or the order changed. Close and check the order." · **Close**
- Existing errors kept word for word: "Enter at least one unit to start." · "You can cut at most 12 now: Metal shank button 17mm runs
  short. Restock it first, or cut 12 or fewer." · "Short on Denim 12oz in Black. Restock it first, or lower the units." · "The colours
  or sizes of Denim Jacket have changed. Enter the units again." · "Couldn't start the batch. Try again."
- End screen: "4 batches started" · "39 units of Denim Jacket started. Materials taken out of stock." · "4 tickets to print: …" ·
  **The order is served from the shelf: put the batch in stock, then mark the units delivered.** · **See them on Progress** (one
  batch: **See it on Progress**) · **Done**.

**One product**

- **One product (1 piece)** · **Start one product · Denim Jacket** · "One piece, followed on its own from In cutting to your finished
  stock. Materials are taken out of stock now." · **Colour and size** · **Indigo M · 15 short** · **Materials for 1 unit** ·
  **Cancel** · **Start one product**.
- **You can't start it now: Metal shank button 17mm runs short. Restock it first.**
- **Nothing to make** · "The shelf covers this unit now, or the order changed. Close and check the order." · **Close**
- "This product is no longer on the order. Close and check the order." · "Couldn't start it. Try again."
- **P-0007 started** · "1 unit of Denim Jacket · Indigo M. Materials taken out of stock." ·
  **The order is served from the shelf: put it in stock, then mark the unit delivered.** · **See it on Progress** · **Done**.

**Progress and the board**

- **P-0007** · **Piece** · **Batch · piece** · "16 units · 3 batches · 1 piece · 2 products" · "22 units in 6 batches · 1 piece" ·
  "1 unit · 1 piece"
- **Move 1 unit** · **Move to Finishing · Denim Jacket** · "P-0007 · Indigo M · in Sewing: 1 unit" · **Move back to In cutting**
- **Put in stock · Denim Jacket** · **Put 1 unit in stock** · "Adds to your finished stock: Indigo M goes from 5 to 6. Recorded as a
  restock "From production"." · **See the restock**
- **Undo one product** · **Undo P-0007?** · "Takes the 1 unit of Denim Jacket · Indigo M off Progress and gives back what was cut:
  1.98 m Denim 12oz Indigo, 8 pc Metal shank button 17mm, 126 m Polyester thread and 1 pc Woven brand label." · **Keep it** ·
  **Undo it**
- Toasts: **P-0007 moved to Finishing.** · **P-0007 put in stock.** · **P-0007 undone. Materials returned to stock.**
- "P-0007 has moved on since you opened this page, so it can't be undone. Move it back to In cutting first."
- Board: **Just started** (existing) · "16 units · 3 batches · 1 piece" · "and N more" when a column holds pieces.

**Kept word for word:** Mark delivered · Cancel units · Move delivered back to To deliver · Start batch · Put in stock · Undo batch ·
Move to … · Move back to … · Print ticket · Print unit codes · "Nothing on the shelf covers this order yet. Units arrive from
Progress or a restock." · the tracker's grey sentence · **Out** · **Short by**.

## 13. For the product-owner

**Glossary to add (proposed).**

- **Shortfall** — the units of an order line's colour and size that are **To deliver** and not **On the shelf now** (§3.1). It is a
  reading of two existing figures, never a new rule.
- **Piece** (proposed name; a decision) — one unit followed on its own through the phases, numbered **P-0007**, with no batch number,
  no ticket and no QR code. It is 1 unit for its whole life.

**Proposed acceptance criteria (UI card; the development card takes them over).**

- [ ] **AC-1 · The action appears only where the shelf is short.** Boutique Lina's order (15 Oct 2026) shows the Denim Jacket card with
  **Start batch** beside **Mark delivered** and **The shelf is short by 39 units.** (Indigo S 8 · M 15 · L 12 · XL 4, from 10 · 20 · 15 ·
  5 to deliver and 2 · 5 · 3 · 1 on the shelf). A card whose every row is covered, a fully delivered order and a fully cancelled order
  show no **Start batch** and no caption; the Orders list is unchanged.
- [ ] **AC-2 · Two modes from one control.** **Start batch** opens the Start batch window. The chevron (named "More ways to start
  production for Denim Jacket") opens **Start batch** and **One product (1 piece)**; Esc closes it and returns focus; the card always
  has at most one primary button.
- [ ] **AC-3 · The batch opens pre-filled and editable.** The window reads **Filled with the units the shelf can't cover. Change them
  before you start.** and shows Indigo S 8 · M 15 · L 12 · XL 4, **Materials for 39 units** (77.22 m Denim 12oz Indigo, 312 pc Metal
  shank button 17mm, 4,914 m Polyester thread, 39 pc Woven brand label) and the same refusal sentences as today. Starting it shows the
  existing end screen plus **See them on Progress**; the order card does not change while the batch exists, and the shelf moves only at
  **Put in stock**.
- [ ] **AC-4 · One product starts one piece.** **One product (1 piece)** opens **Start one product · Denim Jacket** on **Indigo M ·
  15 short** with **Materials for 1 unit** (1.98 m, 8 pc, 126 m, 1 pc) and **Start one product**. A short material reads "You can't start
  it now: Metal shank button 17mm runs short. Restock it first." and nothing starts. Done, it reads **P-0007 started** with **See it on
  Progress**.
- [ ] **AC-5 · The piece is followed on Progress, not as a batch.** P-0007 shows in its phase with the **Piece** badge, **1 unit**, no
  ticket and no unit codes; **Move 1 unit**, **Move back to In cutting**, **Undo one product** while In cutting; the phase summary adds
  "· 1 piece"; the board shows the same card and counts its unit.
- [ ] **AC-6 · Put in stock serves the order.** **Put 1 unit in stock** raises Indigo M from 5 to 6, writes a restock with Reference
  **P-0007** and Note **From production**, and the order's caption becomes **The shelf is short by 38 units.**; **Mark delivered** can
  then take the unit; once the shelf covers every unit the button and the caption are gone.
- [ ] **AC-7 · States, phone, dark mode and keyboard.** Every row of §9 appears word for word; at 375 px the split stacks full width
  with a 44 × 44 chevron, the windows are full screen and nothing scrolls sideways at 320 px; dark mode holds; Tab reaches both
  segments and the menu works with the keyboard alone.

**Out of scope, said once.** No link between a batch or a piece and an order, no reservation, no automatic delivery, no "in
production" figure on the order card, no **One product** on Progress, no ticket or QR for a piece, no Scan lookup of P-numbers, no
change to the Orders list or grid, no change to the batch rules or the materials formulas, no new product or order rule.

**Questions for the human (max 4).**

1. **What is the piece called on screen?** (a) **Piece**, numbered **P-0007** — **recommended**: short, reads well in counts ("1
   piece"), matches the P. (b) **One product**, numbered **P-0007** — the human's own word for the mode, but counts read badly ("1 one
   product"). (c) No word, the P-number alone — least new vocabulary, but nothing on Progress tells a P-0007 from a batch. Default:
   (a).
2. **In the order flow, is the product fixed in the Start batch window?** (a) **Fixed**, shown as a read-only line — **recommended**:
   the shortfall belongs to that line and a swap would empty the grid. (b) Today's searchable picker, which clears the numbers when the
   product changes. Default: (a).
3. **Does "One product" offer only the short colour and size rows?** (a) **Only the short rows** — **recommended**: the mode exists
   because the shelf is short; a covered size is a normal Start batch job. (b) Every colour and size of the product, the short ones
   first. Default: (a).
4. **Does the order card show anything once production has started?** (a) **Nothing** — **recommended**, and out of scope for this
   card: a batch or a piece is not tied to an order and nothing is reserved, so any "1 in production" would suggest a link the app does
   not make. (b) A muted "1 in production" line on the card, from the line's product, colour and size. Default: (a).

## 14. For the tech-lead

**Values the server must send (the screens never compute them).**

- Per order line on the tracker: the **shortfall per colour and size** (To deliver − On the shelf now, never below 0), the line's
  **total shortfall** for the caption, and a flag saying whether the line may start production at all (by-size or One-size line, product
  not deleted; a line recorded before sizes is excluded, §3.1).
- To open the batch window from a line: the **pre-fill grid** for that line, computed on data read when the window opens (not from the
  page's copy), plus the product reference for the fixed line. The existing materials preview already serves the 1-unit case.
- For the one-product window: the line's **short rows** (colour, size, shortfall), server-labelled ("Indigo M · 15 short").

**New pieces of product the design implies.**

- The **piece** itself: a per-unit production record, numbered per workshop (proposal **P-0007**, never reused), 1 unit for life,
  outside the batch numbering and outside the start/join/split rules of INV-31. Its own lifecycle In cutting → phases → in stock, its
  own materials at start, its own undo while In cutting, and a Put in stock that writes one restock of 1 unit with Reference **P-0007**
  and Note **From production**.
- Its presence in Progress's phase view (mixed rows, header **Batch · piece**), in the all-phases counts and in the Live board's
  payload and column head ("· 1 piece", "and N more" when pieces are present) — this is the costly part; the words and counts are the
  server's.
- **No ticket, no QR, no Scan lookup** for a piece, as decided.

**Components.**

- The split control: `Button` + `DropdownMenu` today; **new shadcn component: button-group** if the team wants it owned. Two tab stops,
  the ring on each segment. Nothing else new on the card.
- The batch window and the one-product window reuse **Dialog** (full screen on a phone), **Select**, the materials table and
  **Callout**/**alert** line; the piece's move window is the existing move dialog without the quantity field; **Badge** (neutral) for
  **Piece**; **EmptyState**-style blocks only where §9 names them.

**What looks costly.** The per-unit record is the real cost: its own record and number series, phase moves, undo, the restock
reference, the Progress row type and the board payload — touching INV-5, INV-31, INV-17 and INV-40 code. The split button and the
pre-fill are small. Say if the piece should be split out of INV-42 into its own card; the batch half stands alone.
