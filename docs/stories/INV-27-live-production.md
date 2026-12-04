---
id: INV-27
title: Live production, a TV board
type: feature
phase: Colour × size variants
priority: Should
size: M
status: Ready
created: 2026-11-12
tags:
  - story
  - production
  - orders
---

# INV-27 · Live production, a TV board

> [!abstract] Description
> As a **workshop owner**, I want **a board for a TV in the workshop that shows what is being made and which orders just came in, and
> updates by itself**, so that **my team sees where every batch is without walking to the computer, and nobody has to refresh or sign
> in**. On Progress she presses **Open on TV**, makes a private link, and opens it in the TV's browser. The TV is never signed in.
> New: the button **Open on TV** and its dialog on Progress (create, copy, choose the look, open, switch off, create a new link) and
> the bare board page the link opens. The screens are in the approved [[INV-27-live-production-ui]] (validated 2026-11-12); it builds
> on [[INV-5-progress-ui]] and the order tracker of [[INV-14-order-tracker-ui]], with the current Orders status/grid in
> [[INV-32-orders-grid-ui]] and delivery/prices in [[INV-39-order-delivery-and-prices]]. This card repeats its testable wording and
> points at the current Progress and Orders data. The board only reads: it changes no stock, unit, batch, order, status or price.
> Left out on purpose: anything to press or type on the TV, moving or starting a batch or unit from the board, per-unit cards/codes
> (INV-17), sound, charts, history, late-order rules, several links or TVs per workshop, and the hand-set **Order status**, the order's
> delivery **City**, **Source**, phone, address, price and note. The human confirmed on 2026-12-04 that the board shows the **client's
> own city**, does **not** show the hand-set **Order status** and does **not** show **Source**; see Decisions.

> [!note] Approved 2026-12-04
> The human approved this development card on 2026-12-04; it is `Ready`. The three decisions: the TV board does not show the hand-set
> **Order status** (automatic Delivery state only), shows the **client's own city** (not the order's delivery City), and does not show
> **Source**.

> [!info] How it works today
> **Progress** (INV-5) has the **Production phases** settings link, the phase tiles and a table per product; **Start batch** creates
> batches, and **Scan** opens the Scan page, where a ticket's batch or a unit label moves through the workshop's phases
> (INV-15/17/31/34). A move joins the batch of the same start
> already in that phase, or splits off a batch when none is there; **Put in stock** adds the finished units to the stock and Undo
> batch/Undo restock reverses it. Each batch keeps its number, product, colour, size, units and since; per-unit codes never appear as
> cards. The Progress card reads "All phases 26 · In cutting 7 · Sewing 15 · Finishing 4".
> **Orders** is now the wide eleven-column grid (INV-38): Date, Full name, Phone, the hand-set **Order status** (INV-32), City,
> Address 1, Product and variant, Total price (INV-39), Note, Source and Quantity, with the **Delivery** and **Order status** filters.
> The order page keeps the Order tracker (INV-14) and shows the hand-set status read-only and **Deliver to**; the client page keeps its
> compact table. An order's automatic delivery state is still worked out from its units; the hand-set Order status is only a label.
> There is no TV link and no board yet: production is read on Progress, new orders on Orders, and someone refreshes the screen by hand.
> This card adds the link and the board; it reads the same Progress batches by phase and the same open orders and automatic delivery
> state. The approved UI card was drawn on 2026-11-12, before the hand-set Order status, the order's delivery City, Total price and
> Source. The human confirmed on 2026-12-04 that the board keeps the **client's own city** and does **not** show the hand-set **Order
> status**, the delivery **City**, **Source**, Total price, phone, Address or Note.

## Acceptance criteria

- [ ] **AC-1 · Open on TV and the private link.** On Progress, between **Scan** and **Start batch** (the current header; **Production
  phases** stays the settings link), an outline **Open on TV** button with a TV icon and the accessible name **Open on TV: the live
  production board in a new window**; any member sees it. With no
  link, **Open on TV** opens the dialog: "Make a private link for a TV in your workshop. The TV opens it once, needs no sign-in, and
  the board updates by itself every 15 seconds. It shows your batches by phase and the orders that just arrived." It holds the look
  group (AC-7), the amber warning (AC-9), **Cancel** and **Create TV link**. **Create TV link** shows the toast **TV link created.**;
  the dialog then shows **Your TV link** with a long secret read-only address, **Copy link** (toast **Link copied.**), **Open board**,
  and "Created 11 Nov 2026 by Admin. Paste it in the TV's browser and bookmark it there." **Open board** opens the board in a new
  window. Opening the address in a browser that is not signed in shows the live board of this workshop and nothing else of Invory:
  no menu, no button, no other page. The link is a secret address, lives until it is switched off and never expires by itself.
  A workshop has one link; **Create new link** replaces it and the old address is dead for good. Any member of the workshop may
  create, copy or switch off the link; there are no roles.
- [ ] **AC-2 · The board and the production zone.** At 1920×1080 (the TV) and 1440×900, the board is a bare page: no sidebar, no menu,
  no breadcrumb, no button, no link, nothing to focus. Header: **Live production · Atelier Nour**; **26** **units in production**;
  **7 batches · 2 products · oldest since 25 Oct 2026**; **Put in stock today** **38 units**; **Thu 30 Oct 2026** **14:32**;
  **● Updated just now**. The production zone is left, one column per step in path order: **In cutting** **7 units · 3 batches**,
  **Sewing** **15 units · 3 batches**, **Finishing** **4 units · 1 batch**; **Put in stock** is not a column. Each column has a card
  per batch, oldest first: its number **B-0150**, since **5 days** / **1 day** / **today**, the product's photo (64 px, initials
  **DJ** on grey when none), the product name, the units **4 units**, the colour swatch and **Indigo · M** (**Indigo** alone for a One
  size product; **Indigo · size 38** for a digit size); a deleted product reads **Denim Jacket (deleted)**. The board shows the current
  batches by phase, including batches split or joined by INV-31/17; it never shows unit codes or per-unit cards. Nothing on the board
  can be pressed; the board writes nothing.
- [ ] **AC-3 · New orders and Waiting.** **New orders** reads **1 in 48 h · 2 units** for Amira Ben Salah's order of 28 Oct, recorded
  today at 14:31 (Denim Jacket Indigo S 1 · M 1; the shelf holds Indigo S 2, M 0). Its card reads **Amira Ben Salah · Tunis · 2 units**;
  **Denim Jacket · Indigo S 1 · M 1**; **Ordered 28 Oct · recorded today 14:31 · waiting 2 days**; and the shelf line
  **On the shelf: 1 of 2 units** (otherwise **On the shelf: all 3 units** or **On the shelf: none**). The city is the **client's own
  city**; the order's delivery City and Address are not shown. The card does not show the hand-set Order status, Source, phone, price or
  note. **New** means recorded in Invory in the last 48 hours, newest first, not dated in the last 48
  hours; the order date is the one the owner typed. Units are the units still **To deliver**; a delivered or cancelled unit is not
  counted. Up to 3 cards, then **and 2 more new orders**; up to 4 products on a card, then **and 2 more products**. A new order dated
  today reads **Ordered today · recorded today 14:31** with no waiting part; waiting counts whole days from the order date.
  **Waiting** reads **0 older orders** (or the count): the open orders recorded more than 48 hours ago with nothing delivered yet
  (automatic **Not started**), oldest first, one line each: **Concept Store Nour · Tunis · 120 units · 6 days**; up to 3 lines, then
  **and 5 more waiting**; with none, **No older order is waiting.** An order with something already delivered (Yassine Trabelsi,
  Boutique Lina), a delivered order (Mehdi Jaziri) and a cancelled order (Nour Gharbi) show nowhere. The shelf line compares each
  colour and size of that order with the finished stock now, for that order alone; the shelf is not set aside. The hand-set Order
  status does not change these rules; the board uses only the automatic delivery state.
- [ ] **AC-4 · It updates by itself, read-only.** The board asks for the whole board every 15 seconds. When B-0148 is moved to
  Finishing on Progress, within 15 seconds its card is in the Finishing column with **Just moved** for 2 minutes; a new batch In
  cutting shows **Just started** and a newly recorded order shows **Just arrived**, each for 2 minutes. Nothing blinks or uses sound;
  the pills leave at the first refresh after the 2 minutes. When B-0148 is put in stock, its card leaves and **Put in stock today**
  rises by 4 units (38 to 42); undoing that restock takes the 4 units off again. The counter counts from the start of the workshop's
  day. A unit label or ticket moved by Scan (INV-17/34) joins its batch under INV-31; the batch's units update at the next refresh, and
  no unit card appears. **Just moved** is a batch that changed phase, forward or back, not a unit that joined a batch. Moving,
  starting, recording, putting in stock and changing a status are done on Progress and Orders as today; the board only shows them and
  writes nothing.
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
- [ ] **AC-7 · The look of the board.** The dialog's group **Look of the board on the TV** offers **Light** ("Like Invory in light
  mode."), **Dark** ("Easier on the eyes on a screen that stays on all day.") and **Follow the TV** ("Light or dark as the TV's browser
  is set."), with the hint "Starts as your own setting. A change applies to the TV at its next update, with the same link." The choice
  starts as the owner's own setting. A change saves on its own (toast **Look of the board updated.**) and applies to the TV at its next
  update with the same link; if saving fails, **Couldn't save the look. Try again.** and the chosen option goes back. The board uses
  the link's look: Light, Dark, or the TV's own setting with **Follow the TV**; Light and Dark both meet 4.5:1 for body text and 3:1
  for large text and UI, and no colour alone carries a meaning.
- [ ] **AC-8 · Switch off, replace, dead link and errors.** With an active link, **Switch off link** asks **Switch off the TV link?** ·
  "The TV shows "This TV link was switched off" until you create a new one. The old link stops working for good; it can't be switched
  on again." · **Keep link** · **Switch off link** (red). Confirming shows the toast **TV link switched off.**; the dialog reads "The
  TV link was switched off on 11 Nov 2026 by Admin. The TV shows a notice until you create a new one."; the old address shows
  **This TV link was switched off.** · **Ask the owner for a new one.** with no data. An address that never existed reads the same; the
  board never says whether a workshop exists. **Create new link** gives a different address; the old one stays dead. One link per
  workshop; any member may switch it off. If another member changed the link meanwhile, the dialog reads **The TV link changed since
  you opened this window.** and reloads. Errors read **Couldn't create the TV link. Try again.** · **Couldn't switch off the TV link.
  Try again.** · **Couldn't copy the link. Select it and copy it yourself.** · **Your browser blocked the board's window. Allow
  pop-ups for Invory, or copy the link and open it yourself.**
- [ ] **AC-9 · The warning and the phone.** Before the link exists and while it is active, the dialog says in an amber note: "Anyone
  with the link sees the board without signing in, including your clients' names and cities. Keep it inside the workshop. Nothing on
  the board can be changed." On a phone (375 px), **Open on TV** is a full-width row under the Progress header actions
  (**Production phases**, **Scan**, **Start batch**); the dialog opens as a sheet from the bottom, its buttons one under another at 44
  px, **Open board** first. The board is one column
  with a 16 px gutter: the workshop line, the headline, "7 batches · 2 products · Put in stock today 38 units", the status line with
  the date and time; then each step as a section; then **New orders** and **Waiting**; same pills and bands, full width. At 320 px a
  one-line card takes two lines and nothing scrolls sideways.
- [ ] **AC-10 · TV layout, accessibility and auto-refresh.** At 1920×1080 the board is the bare page with 40 px margins and the two
  zones; at 1440×900 it keeps the same proportions. Every word is at least 20 px on the 1920 screen (headline 88, units 48, step names
  36, product and client names 30, colour · size 26, other words 24, pills 20). Light and Dark meet 4.5:1 for body text and 3:1 for large text and UI; no colour
  alone carries a meaning (the highlight has its word, the shelf line is a sentence, the band has its sentence and icon, the swatch
  sits beside the colour's name, the status dot beside its word). The page has one `h1` ("Live production"), an `h2` per step and
  for **New orders** and **Waiting**, a list per column and a list item per batch; the band is an alert announced once; the headline
  and status line are polite live regions that announce only when their words change, not every 15 seconds. The board has nothing
  focusable: Tab does nothing, there is no manual refresh, no pause control, no timeout and no redirect. It refreshes every 15 seconds
  and the clock ticks every minute. No sound, chart, history, flashing, blinking or animation beyond an optional 300 ms fade-in that is
  dropped with reduced motion. The board reads only: no stock, unit, batch, order, status or price write.

## Decisions

- **No hand-set Order status on the TV (human, 2026-12-04).** The board uses only the automatic Delivery state (open, nothing
  delivered); the thirteen-label hand-set Order status stays on the Orders grid and the order page.
- **The client's own city (human, 2026-12-04).** The board shows the client's city, not the order's delivery City; the delivery City
  and Address stay off the board.
- **No Source (human, 2026-12-04).** The board does not show the client's source; Source stays on the Orders grid.
