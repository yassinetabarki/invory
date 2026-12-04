---
id: INV-27
title: TV link and access
type: feature
phase: Colour × size variants
priority: Should
size: M
status: Ready
created: 2026-11-12
tags:
  - story
  - production
---

# INV-27 · TV link and access

> [!abstract] Description
> As a **workshop owner**, I want **a private TV link and the Open on TV dialog on Progress**, so that **a TV in the workshop can open
> the live production board without signing in, I can choose its look, copy the link and switch it off when I need to**. This card is
> the **link and access half**: the link storage, the public route, the **Open on TV** dialog, the look, the lifecycle, the privacy and
> the revocation. The board page it opens is **INV-40 · Live production board**.
> The screens are in the approved [[INV-27-live-production-ui]] (amended 2026-12-04); the board header is **Live production** (no
> workshop name, human decision 2026-12-04). The link/access changes nothing in the workshop: no stock, unit, batch, order, status or
> price write. The board content (batches, orders, polling and states) is INV-40.
> Left out on purpose: the board UI/content, batches and orders, polling and the board states (INV-40); anything to press or type on
> the TV; moving or starting a batch or unit from the TV; per-unit cards/codes (INV-17); sound, charts, history; late-order rules;
> several links or TVs per workshop; the workshop name (omitted, no S-46/name field); and the board's client data, Order status, city,
> Source, phone, address, price and note (INV-40's decisions).

> [!note] Approved 2026-12-04
> The human approved the split cards and the UI card's **Live production** name omission on 2026-12-04. This TV-link/access card is
> `Ready`; the board half is INV-40, also `Ready`. The tech-lead re-plans the Technical work for this card now and INV-40's later.

> [!info] How it works today
> **Progress** (INV-5) has the **Production phases** settings link, the phase tiles and a table per product; **Start batch** creates
> batches, and **Scan** opens the Scan page, where a ticket's batch or a unit label moves through the workshop's phases
> (INV-15/17/31/34). A move joins the batch of the same start already in that phase, or splits off a batch when none is there; **Put
> in stock** adds the finished units to the stock and Undo batch/Undo restock reverses it.
> There is no **Open on TV** button, no private link and no public board route yet. The workshop has no name; the human decided on
> 2026-12-04 that the board header is **Live production**, with no S-46 or name field. The board content is INV-40; this card adds the
> link/access and the dialog only. The current Orders grid/status/delivery/prices are not read by this card.

## Acceptance criteria

- [ ] **AC-1 · Open on TV and the private link.** On Progress, between **Scan** and **Start batch** (the current header; **Production
  phases** stays the settings link), an outline **Open on TV** button with a TV icon and the accessible name **Open on TV: the live
  production board in a new window**; any member sees it. With no
  link, **Open on TV** opens the dialog: "Make a private link for a TV in your workshop. The TV opens it once, needs no sign-in, and
  the board updates by itself every 15 seconds. It shows your batches by phase and the orders that just arrived." It holds the look
  group (AC-7), the amber warning (AC-9), **Cancel** and **Create TV link**. **Create TV link** shows the toast **TV link created.**;
  the dialog then shows **Your TV link** with a long secret read-only address, **Copy link** (toast **Link copied.**), **Open board**,
  and "Created 11 Nov 2026 by Admin. Paste it in the TV's browser and bookmark it there." **Open board** opens the board in a new
  window. Opening the address in a browser that is not signed in shows the board page of this workshop and nothing else of Invory:
  no menu, no button, no other page. The board page's content is INV-40; this card covers its public access. The link is a secret
  address, lives until it is switched off and never expires by itself. A workshop has one link; **Create new link** is offered after
  the link is switched off; an active link is never replaced in one step. **Create new link** replaces the dead one and the old address
  is dead for good. Any member of the workshop may create, copy or switch off the link; there are no roles.
- [ ] **AC-7 · The look of the board.** The dialog's group **Look of the board on the TV** offers **Light** ("Like Invory in light
  mode."), **Dark** ("Easier on the eyes on a screen that stays on all day.") and **Follow the TV** ("Light or dark as the TV's browser
  is set."), with the hint "Starts as your own setting. A change applies to the TV at its next update, with the same link." The choice
  starts as the owner's current appearance: `light` and `dark` as they are, `system` reads **Follow the TV**. A change saves on its own
  (toast **Look of the board updated.**) and applies to the TV at its next update with the same link; if saving fails, **Couldn't save
  the look. Try again.** and the chosen option goes back. The link stores **Light**, **Dark** or **Follow the TV**; the board (INV-40)
  renders it.
- [ ] **AC-8 · Switch off, replace, dead link and errors.** With an active link, **Switch off link** asks **Switch off the TV link?** ·
  "The TV shows "This TV link was switched off" until you create a new one. The old link stops working for good; it can't be switched
  on again." · **Keep link** · **Switch off link** (red). Confirming shows the toast **TV link switched off.**; the dialog reads "The
  TV link was switched off on 11 Nov 2026 by Admin. The TV shows a notice until you create a new one."; the old address shows
  **This TV link was switched off.** · **Ask the owner for a new one.** with no data. An address that never existed reads the same; the
  board never says whether a workshop exists. The switched-off link is kept as a dead row with who and when; **Create new link** is
  offered only in the switched-off state and gives a different address; the old one stays dead. One link per workshop; any member may
  switch it off. If another member changed the link meanwhile, the dialog reads **The TV link changed since you opened this window.**
  and reloads. Errors read **Couldn't create the TV link. Try again.** · **Couldn't switch off the TV link. Try again.** · **Couldn't
  copy the link. Select it and copy it yourself.** · **Your browser blocked the board's window. Allow pop-ups for Invory, or copy the
  link and open it yourself.**
- [ ] **AC-9 · The warning and the phone.** Before the link exists and while it is active, the dialog says in an amber note: "Anyone
  with the link sees the board without signing in, including your clients' names and cities. Keep it inside the workshop. Nothing on
  the board can be changed." On a phone (375 px), **Open on TV** is a full-width row under the Progress header actions
  (**Production phases**, **Scan**, **Start batch**); the dialog opens as a sheet from the bottom, its buttons one under another at 44
  px, **Open board** first.

## Decisions

- **No workshop name on the TV (human, 2026-12-04).** The board header is **Live production**; no S-46 and no name field.
- **The look belongs to the link (human-approved design, 2026-12-04).** The dialog starts on the owner's current appearance, with
  `system` read as **Follow the TV**; the link stores **Light**, **Dark** or **Follow the TV**; INV-40 renders it.
- **One link per workshop, no expiry, dead row on switch-off (human-approved design, 2026-11-12).** Switch off first; **Create new
  link** only in the switched-off state; the old address is dead for good; any member may create, copy or switch off; no roles.
- **The link is private and revocable.** No sign-in; any member with the link sees the board, including the clients' names and cities;
  the dialog warns before it exists; switch-off kills it; an unknown or switched-off address reads the same notice and shows no data.

> [!warning] Technical work below is the original unsplit L
> The section below is the tech-lead's plan for the original INV-27 (steps a–h), covering both the link and the board. It will be
> re-planned for **INV-27 · TV link and access** (steps a–c,g) and **INV-40 · Live production board** (steps d–f,h); it has not been
> rewritten here.

## Technical work
> [!warning] Complex · CRITICAL · backend + frontend · 8 commits
> Tech-lead · 2026-12-04 · proposed
> Why complex: a public, unauthenticated token page, a 15-second polling board at 1920×1080, the order/production read model and the link lifecycle all sit in one card. The card's **M is challenged to L**; if M must stand, split it into a TV-link card (a–c, g) and a board card (d–f, h). The board cannot be completed without the workshop name (see the blocking prerequisite below).

### Blocking prerequisite
`workshops` has **no name column** today. S-46 ("Name your workshop") is on hold, so the card's **Live production · Atelier Nour** header has no stored value. Before dispatch, the product-owner/human must choose:
- build S-46 first (recommended), or
- add a `workshops.name` field (and its Settings screen) in this card, or
- change AC-2/AC-10 to omit the workshop name.

This plan assumes a `workshops.name` value exists. No step below adds it silently.

### In short
A workshop holds at most one TV link. The link is a long random secret stored encrypted at rest and indexed by a SHA-256 hash; a public route resolves the hash to the workshop without a session, rejects revoked/unknown/deleted-workshop links with the same empty notice, and serves a bare TV page. The page fetches one small, PII-free board payload every 15 seconds: production columns by phase with their oldest-first batches, new orders recorded in the last 48 hours, waiting older orders, and the day's Put in stock counter. The link is created, rotated, switched off and given its Light/Dark/Follow look from a dialog on Progress. The board has no controls at all, writes nothing, and the authenticated link endpoints are the only way to create or kill it.

### Steps

| Step        | What it does                                                | Proves                 | Lane     | Who                | Size       |
| ----------- | ----------------------------------------------------------- | ---------------------- | -------- | ------------------ | ---------- |
| **INV-27-a** | TV link storage, token, lifecycle and F-60                  | AC-1, AC-7, AC-8       | CRITICAL | Backend            | ~360 lines |
| **INV-27-b** | The authenticated link endpoints and policy                 | AC-1, AC-7, AC-8       | CRITICAL | Backend            | ~300 lines |
| **INV-27-c** | The public page, token resolution and dead link             | AC-1, AC-8             | CRITICAL | Backend + FE shell | ~200 lines |
| **INV-27-d** | The board read model and PII-free JSON                      | AC-2, AC-3, AC-4, AC-5, AC-6 | CRITICAL | Backend      | ~420 lines |
| **INV-27-e** | The bare TV board: header, production and orders            | AC-2, AC-3, AC-5, AC-10 | CRITICAL | Frontend           | ~400 lines |
| **INV-27-f** | Polling, look, clock, connection and first-load states      | AC-4, AC-6, AC-7, AC-9, AC-10 | CRITICAL | Frontend + browser | ~360 lines |
| **INV-27-g** | Open on TV and the link dialog on Progress                  | AC-1, AC-7, AC-8, AC-9 | CRITICAL | Frontend + browser | ~360 lines |
| **INV-27-h** | Public security, no-PII and the acceptance browser path     | AC-1, AC-6, AC-8, AC-9, AC-10 | CRITICAL | Backend + browser | ~160 lines |

Every step keeps `composer test`, `npx vp test`, `npm run check`, `npm run types:check` and `npm run build` green. The new migration and final delivery also run `composer test:pgsql`; the browser tests at f/g/h run 1920×1080, 1440×900 and 375×812. Line estimates are production code; tests add roughly the same.

#### INV-27-a · TV link storage, token, lifecycle and F-60
**Commit:** `feat(production): the private TV link storage (INV-27-a)`

**Tests**
- `TvLinkMigrationTest`: the table exists with `workshop_id` unique, `token` and `token_hash` (unique), `look`, `issued_at`, `created_by`, `revoked_at`, `revoked_by`, `version` and timestamps; one workshop cannot have two links; the migration round-trips; the F-60 helper drops/restores it before/after `workshops`.
- `TvLinkActionsTest`: create stores a 64-character token encrypted at rest and a SHA-256 hash, never the plaintext; one link per workshop; a new link rotates the row, changes the hash and leaves the old token dead; `look` changes and the version increments; revoke stamps `revoked_at`/`revoked_by`; a revoked link cannot be found as active; another workshop cannot see or change it.
- `WorkshopMembershipMigrationTest`: `rollBackWorkshops()`/`migrateWorkshops()` include the link migration, so the workshop rollback still works.
- No browser yet.

**What to build**
- Migration `2026_12_04_100000_create_tv_links_table.php`:
  - `id`, `workshop_id` unique/FK `restrictOnDelete`, `token` text (encrypted), `token_hash` string(64) unique,
    `look` string(16), `issued_at` timestamp, `created_by` nullable FK users `nullOnDelete`, `revoked_at` timestamp nullable,
    `revoked_by` nullable FK users `nullOnDelete`, `version` unsigned integer default 1, timestamps.
  - One row per workshop; no row means no link; an active row has `revoked_at = null`; a switched-off row remains with the hash and
    revocation metadata. No expiry column.
  - PostgreSQL only: CHECK `version >= 1` and `look IN ('light','dark','follow')` if the enum is not enough; no new orders index
    in this card. `down()` drops the token_hash/workshop unique indexes and the table.
- `App\Enums\TvLook` (`light`, `dark`, `follow`) with labels; `App\Models\TvLink` uses `BelongsToWorkshop`, casts `look`, `token`
  `encrypted`, hides `token`/`token_hash`, exposes `creator`/`revoker` and `isActive()`.
- `App\Actions\TvLinks\ManageTvLink` / token helper:
  - `Str::random(64)` as the token; `hash('sha256', $token)` as the hash; `Crypt`/encrypted cast for the stored token.
  - create when no row or revoked; rotate when creating a new link; update look; revoke; lock the row and increment `version`; never
    return the token on a public route.
- `tests/Pest.php`: `tvLinksMigration()`; `rollBackWorkshops()` runs it first and `migrateWorkshops()` last, so the existing workshop
  rollback test keeps working. Add the table to the migration test.
- No board data yet; no public route yet.

> [!example]- Files (8)
> - `database/migrations/2026_12_04_100000_create_tv_links_table.php`
> - `app/Enums/TvLook.php`
> - `app/Models/TvLink.php`
> - `app/Actions/TvLinks/ManageTvLink.php`
> - `tests/Pest.php`
> - `tests/Feature/Tv/TvLinkMigrationTest.php`
> - `tests/Feature/Tv/TvLinkActionsTest.php`
> - `tests/Feature/Workshops/WorkshopMembershipMigrationTest.php`

#### INV-27-b · The authenticated link endpoints and policy
**Commit:** `feat(production): the TV link endpoints on Progress (INV-27-b)`

**Tests**
- `TvLinkEndpointsTest`: a member sees the current link (or null); create returns the URL/look/created metadata once; an active link
  cannot be created over itself (the dialog offers Create new only after switch-off); look changes save and increment the version;
  switch-off returns the revoked metadata; a stale `version` answers 409 with **The TV link changed since you opened this window.**;
  another workshop is 404; a guest is redirected/401; no endpoint is public.
- The link URL is the full `tv.show` URL with the secret only in the authenticated resource; no token appears in log/error payloads.
- No browser yet.

**What to build**
- `TvLinkPolicy`: any member may viewAny/create/update/delete; the current workshop only; other workshop 404 (ADR-0013).
- `TvLinkResource`: active/url/look/issued_at/created_by/revoked_at/revoked_by/version; token only inside `url`, only for an active
  link. Never include `token_hash`.
- Requests: `StoreTvLinkRequest` (`look` in the enum), `UpdateTvLinkLookRequest` (`look`, `version`), destroy version check; exact
  look validation. No typed URL.
- `TvLinkController`: `show` (link or null), `store` (create/rotate when none/revoked), `updateLook`, `destroy` (revoke); calls
  `ManageTvLink`; 409 on version mismatch; JSON only.
- Routes under `auth`/`verified`: `progress.tv-link.show/store/look/destroy` (or equivalent). No route in the public group.
- `resources/js/types/domain.ts`: `TvLook`, `TvLink` (URL only when active), and the dialog response types. No `Order`/`Progress` type
  changes yet.

> [!example]- Files (7)
> - `app/Policies/TvLinkPolicy.php`
> - `app/Http/Resources/TvLinkResource.php`
> - `app/Http/Requests/TvLinks/StoreTvLinkRequest.php`
> - `app/Http/Requests/TvLinks/UpdateTvLinkLookRequest.php`
> - `app/Http/Controllers/TvLinkController.php`
> - `routes/web.php`
> - `tests/Feature/Tv/TvLinkEndpointsTest.php`

#### INV-27-c · The public page, token resolution and dead link
**Commit:** `feat(production): the public TV board page and dead link (INV-27-c)`

**Tests**
- `TvBoardAccessTest`: `GET tv/{token}` with no auth serves the bare page for an active link; the page has the link look and token
  data URL but no board data yet; an unknown, revoked or deleted-workshop token renders the same **This TV link was switched off.** ·
  **Ask the owner for a new one.** page with no data/name; `GET` after a link rotation with the old token is dead; a signed-in
  member of another workshop does not leak data; every other app page still requires auth.
- No page sidebar/menu: the page is registered without `AppLayout`; the dead page is the same bare layout.
- No board data endpoint yet; no PII.

**What to build**
- Public routes outside the auth group, under `throttle:60,1`:
  - `GET tv/{token}` → `TvBoardController@show`;
  - `GET tv/{token}/data` → the JSON route added in d (declare it here or in d with the same group);
  - `Cache-Control: no-store`, `Referrer-Policy: no-referrer`; no CSRF; no session write.
- `TvBoardController@show`: hash the path token, find `TvLink` by `token_hash`; a missing/revoked link or missing workshop renders the
  dead page; an active link renders `tv/board` with token/look/workshop name/data URL. Look up the link with the normal model (the
  workshop scope is a no-op without a current workshop); all board data queries later run under
  `CurrentWorkshop::run($link->workshop_id, …)`.
- `resources/js/app.tsx`: `tv/board` (and the dead page, if separate) in the `layout: null` list like `progress/tickets`; no sidebar,
  no menu.
- A minimal bare `resources/js/pages/tv/board.tsx` shell (dead notice + loading frame), no controls/links; e fills the content.
- No `OrderResource`/`ProgressBook` change; no write.

> [!example]- Files (5)
> - `app/Http/Controllers/TvBoardController.php`
> - `routes/web.php`
> - `resources/js/app.tsx`
> - `resources/js/pages/tv/board.tsx`
> - `tests/Feature/Tv/TvBoardAccessTest.php`

#### INV-27-d · The board read model and PII-free JSON
**Commit:** `feat(production): the TV board read model (INV-27-d)`

**Tests**
- `TvBoardDataTest`: with the demo batches and orders, the JSON has the workshop name, look, generated time, production steps in path
  order, each step's units/batches/oldest-first batches, product/photo/initials, colour/size/one-size, since days, **Just
  moved/started** only for a move in the last 2 minutes, the 12-per-column cap and more counts, and the compact flag when any column
  exceeds 5.
- New orders: only open orders created within 48 h, newest first, units still To deliver, up to 3 cards, 4 products a card, shelf
  covered/ordered figures; **Just arrived** for a recording in the last 2 minutes. Waiting: open orders created more than 48 h ago
  with `delivered = 0` (automatic Not started), oldest first, up to 3 lines.
- Put in stock today: active restocks with `restocked_on = today` and the production note count; an undo removes its units; a manual
  restock is not counted.
- No PII: no phone, address, delivery City, price/total/unit_price, note, Source or hand-set Order status anywhere; no open-order
  writes, stock movement, batch/unit/order/status/price write; all data is read under the link's workshop.
- No N+1: the board query is fixed for 3 and 25 orders/12 batches; no page model is reused to leak fields.
- No pgsql new index: only the token/workshop unique indexes; the 48 h orders query uses the existing data; if EXPLAIN shows a
  problem, a follow-up index is a separate decision.

**What to build**
- `App\Services\Tv\TvBoardBook` (read-only, one dashboard payload):
  - production: `ProductionBatch::inProduction()` with product/colour/size, ordered by phase/`phase_since`/id; group by
    `ProductionPath::current()` steps; units/batches/product count/oldest since; latest `ProductionBatchMove` per batch for the
    `Just moved`/`Just started` flag; 12 per column and count; dense flag if any >5.
  - orders: new/waiting queries under the current workshop with `clientRecord`, lines, products and size rows; `created_at` for
    recorded, `ordered_on` for waiting days; `delivered = 0` (and open) for the board; units still to deliver; shelf coverage from
    `ProductSizeStock` for the ordered colours/sizes; caps/more counts; `Just arrived` from `created_at`.
  - Put in stock today: `ProductRestock::active()->where('restocked_on', today())->where('note',
    ProductionMessages::FROM_PRODUCTION)->sum('units')`; no new restock column.
  - `generated_at`, look, workshop name; all figures as whole numbers; no money formatting in the service.
- `TvBoardResource` (and small batch/order nested arrays): a dedicated allow-list of keys; never `OrderResource`, which carries
  phone/source/price/note/status.
- `TvBoardDataController`: resolve the token again, 404/dead for unknown/revoked, run under the link workshop, return JSON with
  no-store; throttle; no auth.
- `resources/js/types/domain.ts`: `TvBoardData`/`TvBoardBatch`/`TvBoardNewOrder`/`TvBoardWaitingOrder` types matching the resource.
- Route `GET tv/{token}/data` (public, same throttle) if not declared in c.

> [!example]- Files (6)
> - `app/Services/Tv/TvBoardBook.php`
> - `app/Http/Resources/TvBoardResource.php`
> - `app/Http/Controllers/TvBoardDataController.php`
> - `routes/web.php`
> - `resources/js/types/domain.ts`
> - `tests/Feature/Tv/TvBoardDataTest.php`

#### INV-27-e · The bare TV board: header, production and orders
**Commit:** `feat(production): the TV board layout (INV-27-e)`

**Tests**
- `tv/board.test`: one h1 **Live production**; the workshop line, headline units, batch/product/oldest line, **Put in stock today**,
  date/clock, **Updated just now**; one h2 and list per production step; a card per batch oldest first with number/since/photo or
  initials/product/deleted/units/colour/swatch/size; empty step copy; New orders and Waiting cards/lines with exact wording, caps,
  shelf line, no phone/address/city delivery/price/note/source/order status; nothing focusable/clickable; no sidebar/menu; 1920 and
  1440 proportions; 375/320 one column and no sideways; light/dark tokens.
- The page reads the data type, never recomputes money or quantities beyond display; the board formats the server's numbers.
- Browser at 1920×1080 and 1440×900: bare layout, two zones, no page sideways, all required text; 375 board one column.

**What to build**
- `resources/js/pages/tv/board.tsx`: bare page (no app layout), link look root (light/dark/follow), header, production zone and orders
  zone; no `<Link>`, `<Button>`, form or focusable element; `Head` title **Live production · <workshop>**. Fetch the data URL once
  on mount; f adds the 15-second interval and connection states.
- Components: `tv-board-header`, `tv-production-zone`/`tv-batch-card`, `tv-orders-zone`; exact wording and cards, measurement sizes
  (headline 88, units 48, step 36, names 30, colour · size 26, other 24, pills 20 at 1920; proportional at 1440); one h1, h2 per step
  and for New orders/Waiting, lists per column; empty step; no PII.
- `resources/js/app.tsx` already has the bare layout; e completes the page.
- `tv/board.tsx` fetches the data URL once on mount (using the `TvBoardData` from d) and renders the full board; f turns that one-off
  fetch into the 15-second poll, visibility handling and connection/first-load states. The dead/loading shell from c stays for the
  first paint and a failed first fetch; the page still has no focusables.

> [!example]- Files (7)
> - `resources/js/pages/tv/board.tsx`
> - `resources/js/components/tv/tv-board-header.tsx`
> - `resources/js/components/tv/tv-production-zone.tsx`
> - `resources/js/components/tv/tv-batch-card.tsx`
> - `resources/js/components/tv/tv-orders-zone.tsx`
> - `resources/js/types/domain.ts`
> - `resources/js/pages/tv/board.test.tsx`

#### INV-27-f · Polling, look, clock, connection and first-load states
**Commit:** `feat(production): the board refresh, look and states (INV-27-f)`

**Tests**
- `use-tv-board`/page tests with fake timers: fetch on mount and every 15 seconds; `visibilitychange` pauses hidden and refreshes on
  visible; abort a slow request and show **Connection lost.** after 15 seconds; after 2 minutes show **Connection lost for N minutes.
  Last update 14:32. Check the Wi-Fi of this screen, or reload the page.**; the band leaves on the first success; figures stay during
  loss; first-load failure **Couldn't load the board.** · **Trying again every 15 seconds. Check the Wi-Fi of this screen if this
  stays.**; dead link switches to the dead notice; loading skeleton has header words/grey placeholders for headline, counter, column
  heads and first cards; clock ticks each minute; headline/status live regions only announce changes; reduced motion; look switches
  from the link/data; 375/320.
- Browser: 1920/1440 board with 15s refresh? (browser can wait or use a short test clock); 375 board; no focusables; no page
  sideways; light/dark perhaps a second context.

**What to build**
- `resources/js/hooks/use-tv-board.ts`: `fetch` the public data URL with `AbortController` and 15s timeout; 15s interval; pause on
  `document.hidden`, immediate refresh on visible; last success/error timestamps; initial loading/error/dead state; retry every 15s
  without a button.
- `tv/board.tsx`: consume the hook; render header, production, orders; lost band/status; first-load error; dead page; clock; look
  applied from the response (Light/Dark/Follow via `matchMedia`), not the app's localStorage/cookie; live regions only on text change;
  optional 300ms fade-in with `prefers-reduced-motion`.
- No controls/links/buttons on the board; no writes.
- Browser test at 1920/1440/375 (and 320 reflow) in the same golden path or a new `TvBoardGoldenPathTest`; no dependency on auth.
- No pgsql in this frontend step.

> [!example]- Files (5)
> - `resources/js/hooks/use-tv-board.ts`
> - `resources/js/pages/tv/board.tsx`
> - `resources/js/pages/tv/board.test.tsx`
> - `tests/Browser/TvBoardGoldenPathTest.php`
> - `resources/js/types/domain.ts` (only if the hook types need a small addition)

#### INV-27-g · Open on TV and the link dialog on Progress
**Commit:** `feat(production): Open on TV and the TV link dialog (INV-27-g)`

**Tests**
- `open-tv-dialog.test`: the **Open on TV** button is between Scan and Start, full-width on phone; no-link dialog wording, amber
  warning, Look radio group, Cancel/Create; create toast/active field/Copy/Open board/created metadata; active Switch off confirm
  with exact copy and toast; switched-off note and Create new; look save/toast/failure revert; copy failure/popup blocked; version
  conflict reload; errors exact; 44px controls on phone; focus trap/return and Esc.
- Page test: Progress renders the button, the dialog uses the authenticated endpoints, no change to existing Progress actions.
- Browser: create a link, copy/open, switch off, old public URL dead, new link; 1920/1440/375; no auth on board; no PII in dialog.
- No pgsql.

**What to build**
- `resources/js/components/production/open-tv-dialog.tsx`: trigger button + dialog/AlertDialog, Link field read-only + Copy, Open
  board, Look radio group, amber warning, create/rotate/revoke with version, errors, spinners, phone sheet, focus return.
- `resources/js/pages/progress/index.tsx`: add the button between the phase/settings and Scan/Start actions; full width under the
  actions on phone; no change to Progress data.
- Use the b endpoints; no new shadcn components; `navigator.clipboard` with the failure copy; `window.open` pop-up failure.
- `resources/js/types/domain.ts`: the link/dialog types from b.
- Browser link/dialog flow; the TV board opened in a new context with no session.

> [!example]- Files (5)
> - `resources/js/components/production/open-tv-dialog.tsx`
> - `resources/js/pages/progress/index.tsx`
> - `resources/js/components/production/open-tv-dialog.test.tsx`
> - `resources/js/pages/progress/index.test.tsx`
> - `resources/js/types/domain.ts`

#### INV-27-h · Public security, no-PII and the acceptance browser path
**Commit:** `feat(production): the TV link security and acceptance path (INV-27-h)`

**Tests**
- Feature security: no auth required only for `tv.show`/`tv.data`; every other route still redirects; unknown/revoked/deleted-workshop
  tokens are indistinguishable and carry no data; a signed-in other-workshop member does not leak; a token with one character changed
  is dead; the public JSON has no PII keys/values; no POST/PUT/PATCH/DELETE public route; the throttle answers 429 after the limit;
  no stock/unit/batch/order/status/price write; no `withoutGlobalScopes` and no raw workshop table.
- Browser acceptance: 1920×1080/1440×900 board default/empty/lost/look; 375 board; Progress dialog create/rotate/switch-off; public
  board in a clean context; dead link; no JS errors; no focusable board controls.
- No pgsql beyond the migration parity already run at a.

**What to build**
- No new product code expected; this is the security/acceptance commit. Fix only the gaps the tests expose (headers, dead
  routes, no-store, rate limit, resource allow-list), within the same seven code areas.
- Add the browser/fixture cases and any missing no-PII assertions; keep the existing browser suite green.

> [!example]- Files (3–5)
> - `tests/Feature/Tv/TvBoardSecurityTest.php`
> - `tests/Browser/TvBoardGoldenPathTest.php` (or the existing browser file)
> - `tests/Feature/Tv/TvLinkEndpointsTest.php` (only if the security cases extend it)
> - `app/Http/Controllers/TvBoard*.php` / `TvLinkController.php` only for exposed gaps
> - `app/Http/Resources/TvBoardResource.php` only for an exposed field

### Contract (frozen before dispatch)

**Routes**
- Public, no auth, `throttle:60,1`, `Cache-Control: no-store`, `Referrer-Policy: no-referrer`:
  - `GET tv/{token}` → the bare `tv/board` page (dead page for unknown/revoked/workshop missing);
  - `GET tv/{token}/data` → the board JSON (404/dead for unknown/revoked).
- Authenticated, `auth`/`verified`, any member:
  - `GET progress/tv-link` → active link or null;
  - `POST progress/tv-link` → create/rotate when no link or switched off; active link is refused;
  - `PATCH progress/tv-link/look` → look + version;
  - `DELETE progress/tv-link` → revoke + version.
- No new order/progress write route; no TV route writes board data.

**Database**
- `tv_links`: workshop unique, encrypted `token` + unique `token_hash`, `look`, `issued_at`, `created_by`, `revoked_at`, `revoked_by`,
  `version`, timestamps. One row per workshop; no expiry; active = revoked_at null; switched off = row kept; create new rotates the
  row; old hash/token dead. No new orders index in this card.
- F-60: `tvLinksMigration()` in `rollBackWorkshops()`/`migrateWorkshops()`; PostgreSQL CHECKs for version/look, unique indexes on
  workshop/token_hash; parity run at a and final.
- **Workshop name prerequisite:** the board needs `workshops.name`; S-46 is on hold. Not added silently.

**Props / JSON**
- `TvLink`: active, url (active only), look, issued_at, created_by name, revoked_at, revoked_by name, version. Never `token_hash`;
  the URL contains the secret only in the authenticated dialog.
- `TvBoardData`: `look`, `workshop`, `generated_at`; production `{units,batches,products,oldest_since,compact,steps:[{name,units,batches,batches:[...],more}]}`;
  batch `{number,since_days,product{name,deleted,photo_url,initials},colour{name,swatch},size{label},one_size,units,highlight}`;
  new/waiting `{count,units,orders:[...],more}`; new order `{client,city,units,products:[...],ordered_on,recorded_at,waiting_days,shelf,arrived}`;
  waiting `{client,city,units,waiting_days}`; `put_in_stock_today`.
- No phone, address, delivery City, price/total/unit price, note, Source or hand-set order status in any board payload.

### Technical decisions
- **Size M challenged to L.** The public token page, polling board, link lifecycle and 10 ACs are more than M; if M must stand, split
  a–c/g (link) and d–f/h (board), as the design spec suggested.
- **One row, one link per workshop.** No expiry; switched-off links stay as dead rows; a new link rotates the token and old hashes
  never resolve; one TV in practice.
- **Token at rest is encrypted, not plaintext.** A separate SHA-256 hash is the public lookup; the dialog gets the URL only through
  the authenticated resource. This lets the owner copy/open the link again without storing a plaintext secret.
- **The public route resolves by hash, then runs under the link's workshop.** `TvLink` keeps the normal workshop scope; with no
  session its scope is a no-op, so the hash finds the row; all board queries use `CurrentWorkshop::run($link->workshop_id, …)`. No
  `withoutGlobalScopes`, no raw workshop tables. A signed-in other-workshop member gets the dead notice, never data.
- **Dead, revoked and unknown are one notice.** No workshop existence, name or counts; the dead page uses the link look when available,
  otherwise the neutral look.
- **The board is a dedicated PII-free read model.** It never reuses `OrderResource`; it exposes client name/city but no phone,
  address, delivery City, price, note, Source or hand-set Order status.
- **15-second polling, not SSE.** One small JSON read every 15 s; `visibilitychange` pauses hidden tabs and refreshes on return;
  `AbortController` + 15 s timeout produce the lost-connection band; no control, no SSE infrastructure.
- **Put in stock today uses active production restocks.** `restocked_on = today` and the existing **From production** note; undo
  removes them. No new restock column; a manual restock with that note is an accepted residual risk.
- **The link's look is the board's only theme source.** Light/Dark/Follow, saved on the link; Follow uses `prefers-color-scheme`; the
  app's localStorage/cookie is ignored on the TV page.
- **No stock, unit, batch, order, status or price write.** The public board only reads; the link endpoints only manage `tv_links`.
- **No new orders index.** The board's 48 h window uses the existing order data; if production EXPLAIN shows a scan, a later
  `(workshop_id, created_at)` index is a separate decision.

### Order
`INV-27-a` → `INV-27-b` → `INV-27-c` → `INV-27-d` → `INV-27-e` → `INV-27-f`. `INV-27-g` can start after b (it only needs the
link endpoints) and may run alongside d/e if the same frontend agent has closed c; otherwise run it after f. `INV-27-h` last.
a/b/c/d are backend; e/f/g are frontend; no pgsql in e/f/g, pgsql at a and delivery. Browser at f/g/h; 1920/1440/375.

### Risks
- **Workshop name is a blocker.** S-46 is on hold and `workshops.name` does not exist; AC-2/AC-10 cannot be satisfied until the
  product-owner chooses the name source. Do not hardcode **Atelier Nour** in production.
- **Public token surface.** A token in a URL can leak through logs/referrers; store only hash at rest, set no-store/no-referrer, rate
  limit, never log the token, and keep the dead response indistinguishable. One changed character must be dead.
- **Workshop scope on a public request.** `TvLink` lookup with no current workshop is intentional; board queries must run inside
  `CurrentWorkshop::run($link->workshop_id)`. A signed-in other-workshop member must get dead, not data; the Arch tests must stay green.
- **Link display.** The encrypted token is reversible with APP_KEY; key rotation makes old links dead. If the PO does not need the
  link shown again, a hash-only design is simpler and safer; confirm.
- **Board performance.** One 15 s poll with production/orders/shelf/highlight queries; keep the payload small, no N+1, cacheable for a
  few seconds if needed, and do not add an orders index without a measured query plan.
- **48 h/Waiting edge cases.** `created_at` vs `ordered_on`, delivered vs cancelled units, and orders with some delivered units must
  be settled before d; see the questions.
- **Put in stock today marker.** The existing note is the only production marker; a manual restock with the same note would count.
  Confirm or add an explicit source column before d.
- **TV layout/accessibility.** 1920/1440/375/320, 20 px minimum, no focusables, live regions only on change, dark/light contrast,
  reduced motion; browser at 1920/1440/375 is the evidence.
- **Browser suite size.** A new TV/browser path may add a test to the current 8; state the new total and keep existing golden paths
  green; no flaky network-dependent connection-loss case.
