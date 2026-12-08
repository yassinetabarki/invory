---
id: INV-27
title: Live production, a TV board
type: ui
priority: Should
status: Approved
created: 2026-11-11
amended: 2026-12-08
tags:
  - ui-card
---

# INV-27 · Live production, a TV board — UI card

> [!abstract] Description
> The owner makes a **private TV link** on Progress and opens it on a TV in the workshop. The TV shows the **Live production** board:
> what is being made now, step by step, and the orders that just arrived. Nobody touches it and nobody signs in; it refreshes itself
> every 15 seconds. New: the button **Open on TV** and its dialog on Progress, and the board page that the link opens.
> Left out on purpose: anything to press or type on the TV, moving or starting a batch from the board, units one by one (INV-17),
> sound, charts, history, late-order rules, several links or several TVs per workshop, clients' phone numbers, addresses, prices and
> notes.

> [!info] How it looks today
> Nothing yet. To know what is in production the team walks to the screen where Progress is open, and someone has to refresh it. New
> orders are seen only on the Orders page. Progress has the buttons **Scan a ticket** and **Start batch**.

## Pages

Examples: Friday 30 Oct 2026, 14:32, the batches of the Progress card (B-0146 to B-0152; steps In cutting,
Sewing, Finishing). Boards: `Inv27Board` (light, 1920×1080), `Inv27BoardDark`, `Inv27States`, `Inv27TvLink`, `Inv27Phone` (Invory App UI
canvas). Design spec: INV-27-live-production.

### Open on TV (Progress)
Board: Inv27TvLink
- A new outline button with a TV icon, **Open on TV**, between **Scan a ticket** and **Start batch**. Its name for screen readers: "Open
  on TV: the live production board in a new window". Any member of the workshop sees it.
- **No link yet.** Dialog **Open on TV**: "Make a private link for a TV in your workshop. The TV opens it once, needs no sign-in, and the
  board updates by itself every 15 seconds. It shows your batches by phase and the orders that just arrived." Then the group **Look of
  the board on the TV** with three choices: **Light** ("Like Invory in light mode."), **Dark** ("Easier on the eyes on a screen that
  stays on all day."), **Follow the TV** ("Light or dark as the TV's browser is set."), and the hint "Starts as your own setting. A
  change applies to the TV at its next update, with the same link." The choice starts on the owner's own setting. An amber note: "Anyone
  with the link sees the board without signing in, including your clients' names and cities. Keep it inside the workshop. Nothing on
  the board can be changed." Buttons **Cancel** and **Create TV link**.
- **Link active.** The field **Your TV link** (read-only address, number font) with **Copy link**; under it "Created 11 Nov 2026 by
  Admin (or **by a former member** when that account was deleted). Paste it in the TV's browser and bookmark it there."; the look group
  (a change saves on its own); the amber note; at the
  bottom **Switch off link** (outline, red text) on the left, **Close** and **Open board** on the right. **Open board** opens the board
  in a new window.
- **Confirm.** "Switch off the TV link?" · "The TV shows "This TV link was switched off" until you create a new one. The old link stops
  working for good; it can't be switched on again." · **Keep link** · **Switch off link** (red).
- **Switched off.** A grey note "The TV link was switched off on 11 Nov 2026 by Admin (or **by a former member** when that account
  was deleted). The TV shows a notice until you create a new one.", the look group, the amber note, **Cancel** and **Create new link**.
  A new link is a different address; the old one stays dead.
- There is one link per workshop; a new link replaces the old one. A link lives until the owner switches it off; it never expires by
  itself.

### The board (the TV page)
Boards: Inv27Board, Inv27BoardDark
A bare page: no sidebar, no menu, no button, no link, nothing to focus. Sizes below are for a 1920 px wide screen; a smaller window keeps
the proportions. Nothing is smaller than 20 px.
1. **Header.** Small line **Live production**; the headline **26** with "units in production"; under it "7 batches · 2
   products · oldest since 25 Oct 2026". On the right: **Put in stock today** with **38 units**; the date "Fri 30 Oct 2026" and the clock
   **14:32**; the status line "● Updated just now".
2. **Production zone (left).** One column per step in path order: **In cutting**, then the workshop's own phases (Sewing, Finishing …).
   Put in stock is not a column. Each column has a head (the step's name and "7 units · 3 batches") and a card per batch, **oldest
   first**. A batch card shows: its number ("B-0150") and since ("5 days", "1 day", "today"); the product's photo (48 px, its initials
   "DJ" on grey when it has none), the product's name and the units ("4 units", the largest number on the card); the colour swatch and
   "Indigo · M" ("Indigo" alone for a One size product, "Indigo · size 38" for a digit size). A deleted product reads "Denim Jacket
   (deleted)". Example: In cutting 7 units · 3 batches (B-0150 Denim Jacket Indigo · M 4 units 5 days, B-0151 Light wash · L 2 units 1
   day, B-0152 Light wash · XL 1 unit today); Sewing 15 units · 3 batches; Finishing 4 units · 1 batch.
   A column shows up to 3 cards at 3 steps and 2 at 4, then "and N more batches" (one left reads "and 1 more batch"); the ones left out are the newest.
3. **Orders zone (right).**
   - **New orders** with "1 in 48 h · 2 units": a card per open order **recorded in Invory** in the last 48 hours, **newest first**.
     "New" means recorded in the last 48 hours, not dated in the last 48 hours: the order date is what the owner typed, often a day or
     two after the Instagram message. A card shows the client's full name and city, the units still to deliver ("2 units"), one line
     per product ("Denim Jacket · Indigo S 1 · M 1"; "Leather Tote · Camel 2" for a One size product), a grey line "Ordered 28 Oct ·
     recorded today 14:31 · waiting 2 days", and a shelf line: **On the shelf: all 3 units**, **On the shelf: 1 of 2 units** or **On the
     shelf: none**. "Waiting" counts whole days from the order date ("waiting 1 day", "waiting 2 days"); an order dated today reads
     "Ordered today · recorded today 14:31" with no waiting. The recorded time and the day words ("today", "yesterday") follow
     Invory's clock and day; only the header's date and clock are the TV's. Up to 3 cards, then "and 2 more new orders" (on a busy
     day); up to 4 products on a card, then "and 2 more products" (one left reads "and 1 more new order" or "and 1 more product").
   - **Waiting** with "0 older orders": the open orders recorded more than 48 hours ago on which nothing is delivered yet (status Not
     started), **oldest first by order date**, one line each: "<client> · <city> · 120 units · 6 days" (whole days from the order date).
     Up to 3 lines, then "and 5 more waiting" (on a busy day; one left reads "and 1 more order waiting"). With none, "No older order is
     waiting." An order with something already delivered is not on the board: it is being served.
   - Example: with the orders of the order-tracker card, only Amira Ben Salah is on the board (ordered 28 Oct, recorded today). Yassine
     Trabelsi and Boutique Lina have deliveries, Mehdi Jaziri is delivered and Nour Gharbi is cancelled.
   - Units on an order are the units still **To deliver**; a cancelled or delivered unit is not counted.
   - The shelf line compares each colour and size of the order with the finished stock now, for that order alone. The shelf is not set
     aside, so two orders can both read "all 3 units" from the same 3 units on the shelf.
4. **Noticing a change, without sound.** A **whole** batch that changed step in the last 2 minutes, forward or back, and an order
   recorded in the last 2 minutes, get a tint, a Denim outline and a word: **Just moved**, **Just started** (a new batch In cutting),
   **Just arrived** (an order). A unit joining a batch and a batch split off in a step get no pill. The word goes at the first refresh
   after the 2 minutes. Nothing blinks or flashes.
5. **Many batches.** At 3 to 4 steps, when any column holds more than 5 batches, every column switches to compact cards (number ·
   product · swatch and colour · size · units · since), up to 3 in a column, then "and 13 more batches" for a column of 16 (one left
   reads "and 1 more batch"). At 5 to 7 steps every card, whatever the batch count, is the narrow card: a column shows the 3 oldest,
   then "and 13 more batches" for a column of 16. Oldest first, so the ones left out are the newest. The narrow card is 3 lines in
   20–24 px type: line 1 the number and the units; line 2 the product name shortened; line 3 the swatch, colour · size and since. At 5 to
   6 steps it is 96 px (108–118 px with the pill); at 7 steps line 3 wraps, so it is 130 px, 142 px with the pill, up to 162 px when all
   three cards in the column carry the pill. The pill adds its line, never dropped and never replacing the since; the units and since never
   shortened. At 5 to 7 steps the step head keeps its full name on two lines; the outer margins are 24 px (40 px at 1 to 4) and the
   header/head spacing is 20 px tighter, so the busy worst case (a wrapped name, three pills, 3-digit units) is 1,059 px, inside 1080; no
   step name is shortened.
6. **Look.** Light, Dark or Follow the TV, as chosen on the link; the colours are the app's own.
7. **Put in stock today.** The units put in stock from Progress or from Scan since the start of Invory's day. A manual restock does
   not count. Undoing the restock of a Put in stock takes its units off the count.

## States

- **Board · loading (first paint).** The header words at once; grey placeholders for the headline, the counter, the column heads and the
  first card of each column. No spinner.
- **Board · nothing in production.** "0 units in production" · "No batch in production" · "Nothing in production" · "Batches started on
  Progress show here, phase by phase, as soon as they are cut." The orders zone, the counter and the clock stay.
- **Board · no new orders.** "New orders" "0 in 48 h · 0 units" · "No new orders" · "Orders of the last 48 hours show here when they
  arrive."
- **Board · nothing waiting.** "Waiting" "0 older orders" · "No older order is waiting."
- **Board · an empty step.** The column stays: "Pressing" "0 units · 0 batches" · "Nothing in Pressing".
- **Board · connection lost.** The status line turns amber, "Last update 14:32", and a band appears: "Connection lost. This board shows
  what was happening at 14:32. It tries again every 15 seconds." The figures and cards stay as they were; nothing dims. After 2
  minutes: "Connection lost for 4 minutes. Last update 14:32. Check the Wi-Fi of this screen, or reload the page." The band leaves at the
  first refresh that works.
- **Board · couldn't load (first open).** Centred: "Couldn't load the board." · "Trying again every 15 seconds. Check the Wi-Fi of this
  screen if this stays."
- **Board · link switched off or unknown.** Centred, no data: "This TV link was switched off." · "Ask the owner for a new one." An
  address that never existed reads the same.
- **Board · long content.** A long product name wraps on two lines then ends with "…"; a long client name ends with "…" on one line; big
  counts fit; a compact card shortens the name and never the units or since.
- **Open on TV · saving.** **Create TV link**, **Create new link** and **Switch off link** keep their label and show a spinner.
- **Open on TV · errors.** "Couldn't create the TV link. Try again." · "Couldn't switch off the TV link. Try again." · "Couldn't copy the
  link. Select it and copy it yourself." · "Your browser blocked the board's window. Allow pop-ups for Invory, or copy the link and
  open it yourself." · "Couldn't save the look. Try again." (the chosen option goes back).
- **Open on TV · load failed.** "Couldn't load the TV link. Try again." · **Try again** · **Cancel**.
- **Open on TV · address can't be shown.** The active link's metadata, the look group and **Switch off link** stay; **Your TV link**,
  **Copy link** and **Open board** are not shown. The notice reads "This TV link can't be shown here. The TV may still use it. Switch
  it off and create a new one if you need to copy or open the link again."
- **Open on TV · changed meanwhile.** Another member switched the link off or made a new one while the dialog was open: "The TV link
  changed since you opened this window." and the dialog reloads.

## Wording
- Buttons: **Open on TV** · **Create TV link** · **Create new link** · **Copy link** · **Open board** · **Switch off link** · **Keep link**
  · **Cancel** · **Try again** · **Close**.
- Dialog: **Open on TV** · **Your TV link** · **Look of the board on the TV** · **Light** · **Dark** · **Follow the TV**.
- Toasts: "TV link created." · "TV link switched off." · "Look of the board updated." · "Link copied."
- Metadata: **Created {date} by {name}.** · **switched off {date} by {name}.** · **by a former member** when that account was deleted.
- Board: **Live production** · "units in production" · "<n> batches · <n> products · oldest since <date>" · "Put in stock
  today" · "Updated just now" · "Last update 14:32" · "New orders" · "Waiting" · "Just moved" · "Just started" · "Just arrived" ·
  "On the shelf: all 3 units" · "On the shelf: 1 of 2 units" · "On the shelf: none".
- Everything else as in Pages and States.

## Phone layout
- **Progress:** **Open on TV** full width under the side-by-side **Scan a ticket** and **Phases**. The dialog opens as a sheet from the
  bottom, its buttons one under another, 44 px high, **Open board** first.
- **The board** (secondary, the TV is its target): one column with a 16 px gutter: the **Live production** line, the headline, "7 batches · 2
  products · Put in stock today 38 units", the status line with the date and time; then each step as a section (name, "7 units · 3
  batches", its cards); then **New orders** and **Waiting**. Same pills and bands, full width. Nothing scrolls sideways; at 320 px a
  one-line card takes two lines.

> [!note] Approved 2026-12-04; metadata fallback 2026-12-07; counter, pills and compact cards 2026-12-07; 3–7-step columns 2026-12-08
> The human approved omitting the workshop name and the **Open on TV** load-failure and unreadable-link states on 2026-12-04
> (`89abdce`); the board header is **Live production**, with no S-46 or name field. The created and switched-off metadata read
> **Created {date} by {name}.** / **switched off {date} by {name}.**, and **by a former member** when that account was deleted; the
> human approved this line on 2026-12-07.
> The board's **Put in stock today** counts a Put in stock from Progress or from Scan and follows Invory's day, and a unit joining a
> batch or a batch split off in a step gets no pill; the human approved these on 2026-12-07. The 3 to 4-step photo card has a 48 px photo
> (16 px smaller), less padding and a smaller gap; its columns show 3 cards at 3 steps, 2 at 4, then "and N more batches"; the compact
> card caps at 3 at both (16 → "and 13 more batches"). At 5 to 7 steps every card is the narrow 3-line card whatever the batch count (96 px
> at 5–6 steps; at 7 steps line 3 wraps, so 130 px, 142 px with the pill, up to 162 px when all three carry it); a column shows up to 3 cards
> (then "and N more batches") and the pill adds its line, never dropped and never replacing the since; the product name shortened and the
> units and since never shortened. At 5 to 7 steps the step head keeps its full name; the margins are 24 px and the header/head 20 px
> tighter, so the busy worst is 1,059 px, inside 1080; corrected on 2026-12-08, after the build, for your validation at acceptance.
