---
id: INV-40
title: Live production board
type: feature
phase: Colour × size variants
priority: Should
size: M
status: Ready
created: 2026-12-04
tags:
  - story
  - production
  - orders
---

# INV-40 · Live production board

> [!abstract] Description
> As a **workshop owner**, I want **the TV board the private link opens to show what is being made and which orders just came in, and
> to refresh itself**, so that **my team sees the workshop floor from the TV and nobody has to refresh or sign in**. The board is the
> page the **TV link** (INV-27) opens; it reads the Progress batches by phase and the current open orders and writes nothing.
> The board header is **Live production** (no workshop name; human decision 2026-12-04). The link, the **Open on TV** dialog, its
> look, its lifecycle, its public access and its revocation are **INV-27**. The screens are in the approved
> [[INV-27-live-production-ui]] (amended 2026-12-04); the UI card's link/dialog half belongs to INV-27. This card is the board half.
> Left out: anything to press or type on the TV, moving or starting a batch or unit from the board, per-unit cards/codes (INV-17),
> sound, charts, history, late-order rules, several links or TVs per workshop, the workshop name, the hand-set **Order status**, the
> order's delivery **City**, **Source**, phone, address, price and note. The board changes nothing: no stock, unit, batch, order,
> status or price write.

> [!note] Approved 2026-12-04
> The human approved the split cards and the UI card's **Live production** name omission on 2026-12-04. This board card is `Ready`; the
> TV link/access card INV-27 is also `Ready`. The tech-lead adds the Technical work later.

> [!info] How it works today
> **Progress** (INV-5) has the production phases, the phase tiles and a table per product; **Start batch** creates batches, and
> **Scan** opens the Scan page, where a ticket's batch or a unit label moves through the workshop's phases (INV-15/17/31/34). A move
> joins the batch of the same start already in that phase, or splits off a batch when none is there; **Put in stock** adds the
> finished units to the stock and Undo batch/Undo restock reverses it. Each batch keeps its number, product, colour, size, units and
> since; per-unit codes never appear as cards. The Progress card reads "All phases 26 · In cutting 7 · Sewing 15 · Finishing 4".
> **Orders** is now the wide eleven-column grid (INV-38): Date, Full name, Phone, the hand-set **Order status** (INV-32), City,
> Address 1, Product and variant, Total price (INV-39), Note, Source and Quantity, with the **Delivery** and **Order status** filters.
> The order page keeps the Order tracker (INV-14) and shows the hand-set status read-only and **Deliver to**; the client page keeps its
> compact table. An order's automatic delivery state is still worked out from its units; the hand-set Order status is only a label.
> There is no TV link and no board yet: production is read on Progress, new orders on Orders, and someone refreshes the screen by hand.
> INV-27 adds the private link and the **Open on TV** access; this card adds the board page's content. The approved UI card was drawn on
> 2026-11-12, before the hand-set Order status, the delivery City, Total price and Source; the human decided on 2026-12-04 that the
> board header is **Live production** (no workshop name), shows the **client's own city**, does **not** show the hand-set **Order
> status** and does **not** show **Source**.

## Acceptance criteria

- [ ] **AC-2 · The board and the production zone.** At 1920×1080 (the TV) and 1440×900, the board is a bare page: no sidebar, no menu,
  no breadcrumb, no button, no link, nothing to focus. Header: **Live production**; **26** **units in production**;
  **7 batches · 2 products · oldest since 25 Oct 2026**; **Put in stock today** **38 units**; **Thu 30 Oct 2026** **14:32**;
  **● Updated just now**. The production zone is left, one column per step in path order: **In cutting** **7 units · 3 batches**,
  **Sewing** **15 units · 3 batches**, **Finishing** **4 units · 1 batch**; **Put in stock** is not a column. Each column has a card
  per batch, oldest first: its number **B-0150**, since **5 days** / **1 day** / **today**, the product's photo (64 px, initials
  **DJ** on grey when none), the product name, the units **4 units**, the colour swatch and **Indigo · M** (**Indigo** alone for a One
  size product; **Indigo · size 38** for a digit size); a deleted product reads **Denim Jacket (deleted)**. The board shows the current
  batches by phase, including batches split or joined by INV-31/17; it never shows unit codes or per-unit cards. It does not show the
  hand-set Order status, the delivery City, Source, phone, price or note. Nothing on the board can be pressed; the board writes nothing.
- [ ] **AC-3 · New orders and Waiting.** **New orders** reads **1 in 48 h · 2 units** for Amira Ben Salah's order of 28 Oct, recorded
  today at 14:31 (Denim Jacket Indigo S 1 · M 1; the shelf holds Indigo S 2, M 0). Its card reads **Amira Ben Salah · Tunis · 2 units**;
  **Denim Jacket · Indigo S 1 · M 1**; **Ordered 28 Oct · recorded today 14:31 · waiting 2 days**; and the shelf line
  **On the shelf: 1 of 2 units** (otherwise **On the shelf: all 3 units** or **On the shelf: none**). The city is the **client's own
  city**; the order's delivery City and Address are not shown. The card does not show the hand-set Order status, Source, phone, price or
  note. **New** means recorded in Invory in the last 48 hours, a rolling window by `created_at` in the workshop's timezone (not whole
  days), newest first, not dated in the last 48 hours; the order date is the one the owner typed. Units are the units still
  **To deliver**; a delivered or cancelled unit is not counted. Up to 3 cards, then **and 2 more new orders**; up to 4 products on a
  card, then **and 2 more products**. A new order dated today reads **Ordered today · recorded today 14:31** with no waiting part;
  waiting counts whole days from the order date. **Waiting** reads **0 older orders** (or the count): the open orders recorded more than
  48 hours ago with nothing delivered yet (automatic **Not started**), oldest first, one line each:
  **Concept Store Nour · Tunis · 120 units · 6 days**; up to 3 lines, then **and 5 more waiting**; with none,
  **No older order is waiting.** An order with any delivered unit is being served and shows in neither list; a delivered or cancelled
  order shows nowhere. A partially cancelled order with `delivered = 0` and units still **To deliver** stays open and may appear in either
  list; its cancelled units are not counted. The shelf line compares each colour and size of that order with the finished stock now, for
  that order alone; the shelf is not set aside. The hand-set Order status does not change these rules; the board uses only the automatic
  delivery state.
- [ ] **AC-4 · It updates by itself, read-only.** The board asks for the whole board every 15 seconds. When B-0148 is moved to
  Finishing on Progress, within 15 seconds its card is in the Finishing column with **Just moved** for 2 minutes; a new batch In
  cutting shows **Just started** and a newly recorded order shows **Just arrived**, each for 2 minutes. Nothing blinks or uses sound;
  the pills leave at the first refresh after the 2 minutes. When B-0148 is put in stock, its card leaves and **Put in stock today**
  rises by 4 units (38 to 42); undoing that restock takes the 4 units off again. The counter counts from the start of the workshop's
  day and counts only units put in stock by **Put in stock** from Progress, not a manual restock. A unit label or ticket moved by Scan
  (INV-17/34) joins its batch under INV-31; the batch's units update at the next refresh, and no unit card appears. **Just moved** is a
  batch that changed phase, forward or back, not a unit that joined a batch. Moving, starting, recording, putting in stock and changing
  a status are done on Progress and Orders as today; the board only shows them and writes nothing. The look is the one stored on the TV
  link by INV-27; the board renders it.
- [ ] **AC-5 · Many batches, long content and the orders limits.** When any column holds more than 5 batches, every column switches to
  one-line cards: number · product · swatch and colour · size · units · since. Up to 12 in a column, then **and 4 more batches**,
  oldest first, so the batches left out are the newest. With 5 to 7 steps the columns narrow and the cards drop the photo; the text
  sizes do not change. On the orders side: up to 3 new orders then **and 2 more new orders**; up to 3 waiting lines then **and 5 more
  waiting**; up to 4 products on a card then **and 2 more products**. A 60-character product name wraps on two lines then ends with
  **…**; a 100-character client name ends with **…** on one line; 7-digit counts fit; a one-line card shortens the name and never the
  units. Nothing scrolls sideways.
- [ ] **AC-6 · Empty, loading, lost connection and first-load failure.** While loading (first paint), the header words show at once with
  grey placeholders for the headline, the counter, the column heads and the first card of each column; no spinner. With no batch:
  **0 units in production** · **No batch in production** · **Nothing in production** · "Batches started on Progress show here, phase
  by phase, as soon as they are cut." The orders zone, the counter and the clock stay. With no new order: **New orders** ·
  **0 in 48 h · 0 units** · **No new orders** · "Orders of the last 48 hours show here when they arrive." With nothing waiting:
  **Waiting** · **0 older orders** · **No older order is waiting.** An empty step stays as a column: **Pressing** ·
  **0 units · 0 batches** · **Nothing in Pressing**. When the server cannot be reached, within 15 seconds an amber band reads
  **Connection lost. This board shows what was happening at 14:32. It tries again every 15 seconds.**; the figures and cards stay,
  nothing dims; after 2 minutes it reads **Connection lost for N minutes. Last update 14:32. Check the Wi-Fi of this screen, or reload
  the page.** (the UI card's example reads **4 minutes**); the band leaves at the first refresh that works. If the board cannot load at
  all: **Couldn't load the board.** · "Trying again every 15 seconds. Check the Wi-Fi of this screen if this stays." Nothing to press.
  The link's switched-off/unknown notice is INV-27's public access; no board content renders for it.
- [ ] **AC-10 · TV layout, accessibility and auto-refresh.** At 1920×1080 the board is the bare page with 40 px margins and the two
  zones; at 1440×900 it keeps the same proportions. Every word is at least 20 px on the 1920 screen (headline 88, units 48, step names
  36, product and client names 30, colour · size 26, other words 24, pills 20). Light and Dark meet 4.5:1 for body text and 3:1 for
  large text and UI; no colour alone carries a meaning (the highlight has its word, the shelf line is a sentence, the band has its
  sentence and icon, the swatch sits beside the colour's name, the status dot beside its word). The page has one `h1` ("Live
  production"), an `h2` per step and for **New orders** and **Waiting**, a list per column and a list item per batch; the band is an
  alert announced once; the headline and status line are polite live regions that announce only when their words change, not every 15
  seconds. The board has nothing focusable: Tab does nothing, there is no manual refresh, no pause control, no timeout and no redirect.
  It refreshes every 15 seconds and the clock ticks every minute. No sound, chart, history, flashing, blinking or animation beyond an
  optional 300 ms fade-in that is dropped with reduced motion. The board reads only: no stock, unit, batch, order, status or price
  write.

## Decisions

- **No hand-set Order status on the TV (human, 2026-12-04).** The board uses only the automatic Delivery state; the thirteen-label
  hand-set Order status stays on the Orders grid and the order page.
- **The client's own city (human, 2026-12-04).** The board shows the client's city, not the order's delivery City; the delivery City
  and Address stay off the board.
- **No Source (human, 2026-12-04).** The board does not show the client's source; Source stays on the Orders grid.
- **No workshop name (human, 2026-12-04).** The board header is **Live production**; no S-46 and no name field.
- **Read-only and link-owned access.** The board writes nothing; the TV link, its look, its dialog and its revocation are INV-27.
  The board uses the link's look and reads the same Progress batches and automatic delivery state.
