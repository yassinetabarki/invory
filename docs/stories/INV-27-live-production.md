---
id: INV-27
title: TV link and access
type: feature
phase: Colour × size variants
priority: Should
size: M
status: Done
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

> [!note] Accepted 2026-12-07
> The human approved the split cards and the UI card's **Live production** name omission on 2026-12-04, then accepted the delivered
> TV-link/access card after the click-through on 2026-12-07; it is `Done`. The fix round `f3cfcc8` closed the designer's five
> should-fix and the former-member/pgsql notes. Accepted notes: the two Close names are a later a11y polish; the browser clean context
> uses plugin internals/logout; the clipboard text is not read; the public shell stays empty until INV-40; INV-27 and INV-40 ship
> together.

> [!info] How it works today
> **Progress** (INV-5) has the **Production phases** settings link, the phase tiles and a table per product; **Start batch** creates
> batches, and **Scan** opens the Scan page, where a ticket's batch or a unit label moves through the workshop's phases
> (INV-15/17/31/34). A move joins the batch of the same start already in that phase, or splits off a batch when none is there; **Put
> in stock** adds the finished units to the stock and Undo batch/Undo restock reverses it.
> There is no **Open on TV** button, no private link and no public board route yet. The workshop has no name; the human decided on
> 2026-12-04 that the board header is **Live production**, with no S-46 or name field. The board content is INV-40; this card adds the
> link/access and the dialog only. The current Orders grid/status/delivery/prices are not read by this card.

## Acceptance criteria

- [x] **AC-1 · Open on TV and the private link.** On Progress, between **Scan** and **Start batch** (the current header; **Production
  phases** stays the settings link), an outline **Open on TV** button with a TV icon and the accessible name **Open on TV: the live
  production board in a new window**; any member sees it. With no
  link, **Open on TV** opens the dialog: "Make a private link for a TV in your workshop. The TV opens it once, needs no sign-in, and
  the board updates by itself every 15 seconds. It shows your batches by phase and the orders that just arrived." It holds the look
  group (AC-7), the amber warning (AC-9), **Cancel** and **Create TV link**. **Create TV link** shows the toast **TV link created.**;
  the dialog then shows **Your TV link** with a long secret read-only address, **Copy link** (toast **Link copied.**), **Open board**,
  and "Created 11 Nov 2026 by Admin (or **by a former member** when that account was deleted). Paste it in the TV's browser and
  bookmark it there." **Open board** opens the board in a new
  window. Opening the address in a browser that is not signed in shows the board page of this workshop and nothing else of Invory:
  no menu, no button, no other page. The board page's content is INV-40; this card covers its public access. The link is a secret
  address, lives until it is switched off and never expires by itself. A workshop has one link; **Create new link** is offered after
  the link is switched off; an active link is never replaced in one step. **Create new link** replaces the dead one and the old address
  is dead for good. Any member of the workshop may create, copy or switch off the link; there are no roles. If loading the link fails,
  the dialog reads **Couldn't load the TV link. Try again.** with **Try again** and **Cancel**. If the stored link can't be read, the
  active metadata, look and **Switch off link** stay; **Your TV link**, **Copy link** and **Open board** are not shown; the notice reads
  **This TV link can't be shown here. The TV may still use it. Switch it off and create a new one if you need to copy or open the link
  again.**
  ✅ 2026-12-07 · a 1fb7ed8, b 136a445, c 073820b, d e5b5900, e c147238, fix f3cfcc8
- [x] **AC-7 · The look of the board.** The dialog's group **Look of the board on the TV** offers **Light** ("Like Invory in light
  mode."), **Dark** ("Easier on the eyes on a screen that stays on all day.") and **Follow the TV** ("Light or dark as the TV's browser
  is set."), with the hint "Starts as your own setting. A change applies to the TV at its next update, with the same link." The choice
  starts as the owner's current appearance: `light` and `dark` as they are, `system` reads **Follow the TV**. A change saves on its own
  (toast **Look of the board updated.**) and applies to the TV at its next update with the same link; if saving fails, **Couldn't save
  the look. Try again.** and the chosen option goes back. The link stores **Light**, **Dark** or **Follow the TV**; the board (INV-40)
  renders it.
  ✅ 2026-12-07 · a 1fb7ed8, c 073820b, d e5b5900, fix f3cfcc8
- [x] **AC-8 · Switch off, replace, dead link and errors.** With an active link, **Switch off link** asks **Switch off the TV link?** ·
  "The TV shows "This TV link was switched off" until you create a new one. The old link stops working for good; it can't be switched
  on again." · **Keep link** · **Switch off link** (red). Confirming shows the toast **TV link switched off.**; the dialog reads "The
  TV link was switched off on 11 Nov 2026 by Admin (or **by a former member** when that account was deleted). The TV shows a notice
  until you create a new one."; the old address shows
  **This TV link was switched off.** · **Ask the owner for a new one.** with no data. An address that never existed reads the same; the
  board never says whether a workshop exists. The switched-off link is kept as a dead row with who and when; **Create new link** is
  offered only in the switched-off state and gives a different address; the old one stays dead. One link per workshop; any member may
  switch it off. If another member changed the link meanwhile, the dialog reads **The TV link changed since you opened this window.**
  and reloads. Errors read **Couldn't create the TV link. Try again.** · **Couldn't switch off the TV link. Try again.** · **Couldn't
  copy the link. Select it and copy it yourself.** · **Your browser blocked the board's window. Allow pop-ups for Invory, or copy the
  link and open it yourself.**
  ✅ 2026-12-07 · a 1fb7ed8, b 136a445, c 073820b, d e5b5900, e c147238, fix f3cfcc8
- [x] **AC-9 · The warning and the phone.** Before the link exists and while it is active, the dialog says in an amber note: "Anyone
  with the link sees the board without signing in, including your clients' names and cities. Keep it inside the workshop. Nothing on
  the board can be changed." On a phone (375 px), **Open on TV** is a full-width row under the Progress header actions
  (**Production phases**, **Scan**, **Start batch**); the dialog opens as a sheet from the bottom, its buttons one under another at 44
  px, **Open board** first.
  ✅ 2026-12-07 · d e5b5900, e c147238, fix f3cfcc8

## Decisions

- **No workshop name on the TV (human, 2026-12-04).** The board header is **Live production**; no S-46 and no name field.
- **The look belongs to the link (human-approved design, 2026-12-04).** The dialog starts on the owner's current appearance, with
  `system` read as **Follow the TV**; the link stores **Light**, **Dark** or **Follow the TV**; INV-40 renders it.
- **One link per workshop, no expiry, dead row on switch-off (human-approved design, 2026-11-12).** Switch off first; **Create new
  link** only in the switched-off state; the old address is dead for good; any member may create, copy or switch off; no roles.
- **The link is private and revocable.** No sign-in; any member with the link sees the board, including the clients' names and cities;
  the dialog warns before it exists; switch-off kills it; an unknown or switched-off address reads the same notice and shows no data.

## Technical work
> [!warning] Complex · CRITICAL · backend + frontend · 5 commits
> Tech-lead · 2026-12-04 · approved 2026-12-04 · delivered 2026-12-07 (c147238, f3cfcc8)
> Why complex: an unauthenticated token page, encrypted secret storage, a versioned link lifecycle and a dialog with copy/open/switch-off
> all sit in this half. The split from the old L leaves this card at the top of **M**: the board content and polling are INV-40.
>
> **INV-27 and INV-40 ship together (human, 2026-12-04).** Both are built and accepted in order, but neither is released on its own: the
> public link must never open an empty board. When INV-27 lands alone on `main`, the public shell stays an internal, unreleased surface
> until INV-40's board is there.

### In short
A workshop holds at most one TV link. The link is a long random secret stored encrypted at rest and indexed by a SHA-256 hash; a
public route resolves the hash to the workshop without a session and shows either a bare **Live production** page shell or the same
empty **This TV link was switched off.** notice for unknown, revoked and deleted-workshop tokens. The authenticated link endpoints
create, rotate, re-look and switch off the link, and the **Open on TV** dialog on Progress owns the copy/open/switch-off flow.
**No batches, orders or board data are read, stored or sent in this card.** The public page is a minimal shell that INV-40 later
fills with the board; `tv/{token}/data`, the board read model and polling are INV-40.

### Boundary with INV-40
- **INV-27 owns:** the `tv_links` row/token/look/lifecycle, the authenticated link endpoints, the public `tv/{token}` route and the
  bare page shell, the dead notice, and the **Open on TV** dialog.
- **INV-40 owns:** the board read model, `tv/{token}/data`, all batch/order content, the board header/counters, polling, look rendering
  and the board states. INV-27 ships a bare `tv/board` shell with no data; INV-40 replaces its content.
- Because the board is INV-40, the shell INV-27 ships stays empty until INV-40 lands. The human decided on 2026-12-04 that both cards ship
  together: build and accept in order, release only when the board is there.
- No PII or board data is introduced here: the link payload has no client, batch, order, phone, address, price, note or Source field.

### Steps

| Step        | What it does                                                | Proves                 | Lane     | Who                | Size       |
| ----------- | ----------------------------------------------------------- | ---------------------- | -------- | ------------------ | ---------- |
| **INV-27-a** | TV link storage, token, lifecycle and F-60                  | AC-1, AC-7, AC-8       | CRITICAL | Backend            | ~300 lines |
| **INV-27-b** | The public page, token resolution and dead link             | AC-1, AC-8             | CRITICAL | Backend + FE shell | ~180 lines |
| **INV-27-c** | The authenticated link endpoints and policy                 | AC-1, AC-7, AC-8       | CRITICAL | Backend            | ~260 lines |
| **INV-27-d** | Open on TV and the link dialog on Progress                  | AC-1, AC-7, AC-8, AC-9 | CRITICAL | Frontend + browser | ~340 lines |
| **INV-27-e** | Public security and the acceptance browser path             | AC-1, AC-8, AC-9       | CRITICAL | Backend + browser  | ~140 lines |

Every step keeps `composer test`, `npx vp test`, `npm run check`, `npm run types:check` and `npm run build` green. The migration and
final delivery run `composer test:pgsql`; the browser at d/e stays within the existing suite plus the new TV-link test. The 1920/1440
board layout is INV-40; this card's browser target is the 375 phone dialog and the public/dead page.

#### INV-27-a · TV link storage, token, lifecycle and F-60
**Commit:** `feat(production): the private TV link storage (INV-27-a)`

**Tests**
- `TvLinkMigrationTest`: the table has `workshop_id` unique, `token` encrypted, `token_hash` unique, `look`, `issued_at`,
  `created_by`, `revoked_at`, `revoked_by`, `version` and timestamps; one workshop cannot have two links; the migration round-trips;
  PostgreSQL checks the look/version; the F-60 helper drops/restores it before/after `workshops`.
- `TvLinkActionsTest`: create stores a 64-character token encrypted at rest and a SHA-256 hash, never the plaintext; one link per
  workshop; a new link rotates the row/hash and leaves the old token dead; look changes and the version increments; revoke stamps
  `revoked_at`/`revoked_by`; a revoked link is not active; another workshop cannot see or change it.
- `WorkshopMembershipMigrationTest`: `rollBackWorkshops()`/`migrateWorkshops()` include the link migration.
- No browser yet.

**What to build**
- Migration `2026_12_04_100000_create_tv_links_table.php`:
  - `id`, `workshop_id` unique/FK `restrictOnDelete`, `token` text (encrypted), `token_hash` string(64) unique,
    `look` string(16), `issued_at` timestamp, `created_by` nullable FK users `nullOnDelete`, `revoked_at` timestamp nullable,
    `revoked_by` nullable FK users `nullOnDelete`, `version` unsigned integer default 1, timestamps.
  - One row per workshop; no row means no link; active = `revoked_at null`; switched off = row kept; no expiry column.
  - PostgreSQL only: CHECK `version >= 1` and `look IN ('light','dark','follow')`; unique indexes on workshop/token_hash. No new
    orders index.
- `App\Enums\TvLook` (`light`, `dark`, `follow`) with labels.
- `App\Models\TvLink` uses `BelongsToWorkshop`, casts `look`, `token` `encrypted`, hides `token`/`token_hash`, exposes
  `creator`/`revoker` and `isActive()`.
- `App\Actions\TvLinks\ManageTvLink`: `Str::random(64)` token; `hash('sha256', $token)`; create when none/revoked (a revoked row is
  rotated in place, no separate rotate method); update look; revoke; lock and increment `version`; never return the token to a public
  caller.
- `tests/Pest.php`: `tvLinksMigration()` beside the other migration helpers; the workshop migration test's `rollBackWorkshops()` drops
  the link migration first and `migrateWorkshops()` creates it last. No public route/data yet.

> [!example]- Files (8)
> - `database/migrations/2026_12_04_100000_create_tv_links_table.php`
> - `app/Enums/TvLook.php`
> - `app/Models/TvLink.php`
> - `app/Actions/TvLinks/ManageTvLink.php`
> - `tests/Pest.php`
> - `tests/Feature/Tv/TvLinkMigrationTest.php`
> - `tests/Feature/Tv/TvLinkActionsTest.php`
> - `tests/Feature/Workshops/WorkshopMembershipMigrationTest.php`

#### INV-27-b · The public page, token resolution and dead link
**Commit:** `feat(production): the public TV link page and dead link (INV-27-b)`

**Tests**
- `TvBoardAccessTest`: `GET tv/{token}` with no auth serves the bare page shell for an active link; the shell has the link look and a
  **Live production** title but **no board data, batches, orders or controls**; unknown, revoked and deleted-workshop tokens render
  the same **This TV link was switched off.** · **Ask the owner for a new one.** page with no data; rotating the link kills the old
  token; a signed-in member of another workshop does not leak; every other app page still requires auth.
- The page is registered without `AppLayout`/sidebar/menu; no focusable controls; no PII.
- No `tv/{token}/data` route yet: that is INV-40.

**What to build**
- Public `GET tv/{token}` outside auth, `throttle:60,1`, `Cache-Control: no-store`, `Referrer-Policy: no-referrer`.
- `TvBoardController@show`: hash the path token, find `TvLink` by `token_hash`; missing/revoked/deleted-workshop → dead page; active →
  `tv/board` shell with token/look (no data URL). The active shell is intentionally minimal; INV-40 fills the board.
- `resources/js/app.tsx`: `tv/board` in the `layout: null` list like `progress/tickets`.
- `resources/js/pages/tv/board.tsx`: a bare shell (look root, **Live production** title, dead notice); no buttons, links, forms or
  focusable elements. No board content.
- No `OrderResource`, `ProgressBook`, board data, PII or writes.

> [!example]- Files (5)
> - `app/Http/Controllers/TvBoardController.php`
> - `routes/web.php`
> - `resources/js/app.tsx`
> - `resources/js/pages/tv/board.tsx`
> - `tests/Feature/Tv/TvBoardAccessTest.php`

#### INV-27-c · The authenticated link endpoints and policy
**Commit:** `feat(production): the TV link endpoints on Progress (INV-27-c)`

**Tests**
- `TvLinkEndpointsTest`: a member sees the current link or null; create returns the URL/look/created metadata once; an active link
  cannot be created over itself; create is allowed after switch-off and rotates the old link; look changes save and increment the
  version; switch-off returns the revoked metadata; a stale `version` answers 409 with **The TV link changed since you opened this
  window.**; another workshop is 404; a guest is redirected/401; no endpoint is public.
- The URL is the full `tv.show` URL; the secret appears only in the authenticated resource; no token in logs/errors; no token_hash.
- No board data/PII; no browser yet.

**What to build**
- `TvLinkPolicy`: any member viewAny/create/update/delete; current workshop only; other workshop 404 (ADR-0013).
- `TvLinkResource`: active/url (active only)/look/issued_at/created_by/revoked_at/revoked_by/version; never token_hash; no client data.
- Requests: `StoreTvLinkRequest` (`look` enum; `version` required when a row already exists, so Create new after switch-off cannot
  overwrite a link another member rotated), `UpdateTvLinkLookRequest` (`look`, `version`), destroy version.
- `TvLinkController`: `show`, `store` (create/rotate only when none/revoked; active refused), `updateLook`, `destroy`; calls
  `ManageTvLink`; 409 on stale version; JSON only.
- Routes under `auth`/`verified`: `progress.tv-link.show/store/look/destroy`. No public route in this group.
- `resources/js/types/domain.ts`: `TvLook`, `TvLink` (URL only active), dialog response types.

> [!example]- Files (7)
> - `app/Policies/TvLinkPolicy.php`
> - `app/Http/Resources/TvLinkResource.php`
> - `app/Http/Requests/TvLinks/StoreTvLinkRequest.php`
> - `app/Http/Requests/TvLinks/UpdateTvLinkLookRequest.php`
> - `app/Http/Controllers/TvLinkController.php`
> - `routes/web.php`
> - `tests/Feature/Tv/TvLinkEndpointsTest.php`

#### INV-27-d · Open on TV and the link dialog on Progress
**Commit:** `feat(production): Open on TV and the TV link dialog (INV-27-d)`

**Tests**
- `open-tv-dialog.test`: **Open on TV** sits between Scan/Production phases and Start, full-width on phone; no-link copy, amber
  warning, Look group, Cancel/Create; create toast/active field/Copy/Open board/created metadata; active Switch off confirm with exact
  copy/toast; switched-off note and Create new; look save/toast/failure revert; copy failure/popup blocked; version conflict reload;
  errors exact; focus trap/return/Esc; 44 px controls; 375 phone sheet.
- `progress/index.test`: the button renders in the right place; no existing Progress action/test regresses.
- Browser: create a link, copy/open the public shell, switch off and see the dead notice, create new; 375 phone dialog; no auth on the
  public page; no PII in the link payload; desktop dialog. The 1920/1440 board content is INV-40.
- No pgsql.

**What to build**
- `resources/js/components/production/open-tv-dialog.tsx`: trigger button + dialog/AlertDialog, read-only link field + Copy, Open
  board, Look radio group, amber warning, create/rotate/revoke with version, errors/spinners, phone sheet, focus return.
- `resources/js/pages/progress/index.tsx`: add the button between Production phases/Scan and Start; full width under the actions on
  phone; no Progress data change.
- Use the c endpoints; `navigator.clipboard` with the exact failure copy; `window.open` pop-up failure.
- `resources/js/types/domain.ts`: link/dialog types from c.
- Browser link/dialog flow; public page in a clean context; dead/rotate; no board content.

> [!example]- Files (5)
> - `resources/js/components/production/open-tv-dialog.tsx`
> - `resources/js/pages/progress/index.tsx`
> - `resources/js/components/production/open-tv-dialog.test.tsx`
> - `resources/js/pages/progress/index.test.tsx`
> - `resources/js/types/domain.ts`

#### INV-27-e · Public security and the acceptance browser path
**Commit:** `feat(production): the TV link security and acceptance path (INV-27-e)`

**Tests**
- `TvLinkSecurityTest`: no auth only on `tv.show`; every other route still redirects; unknown/revoked/deleted-workshop tokens are
  indistinguishable and carry no data; a token with one character changed is dead; a signed-in other-workshop member does not leak;
  no PII keys/values; no public POST/PUT/PATCH/DELETE; the throttle answers 429 after 60/minute; no stock/unit/batch/order/status/price
  write; no `withoutGlobalScopes`/raw workshop tables.
- Browser acceptance: 375 phone dialog, create/copy/open, switch-off/dead/rotate, desktop public shell, no app chrome, no JS errors;
  no board data/controls.
- No pgsql beyond a.

**What to build**
- No new product code expected; fix only gaps the tests expose (headers, dead route, no-store, rate limit, resource allow-list) within
  the same five code areas.
- Add the security/browser cases; keep existing golden paths green; state the new browser total.

> [!example]- Files (3–5)
> - `tests/Feature/Tv/TvLinkSecurityTest.php`
> - `tests/Browser/TvLinkGoldenPathTest.php`
> - `tests/Feature/Tv/TvLinkEndpointsTest.php` (only if security cases extend it)
> - `app/Http/Controllers/TvBoardController.php` / `TvLinkController.php` only for exposed gaps
> - `app/Http/Resources/TvLinkResource.php` only for an exposed field

### Contract (frozen before dispatch)

**Routes**
- Public, no auth, `throttle:60,1`, `Cache-Control: no-store`, `Referrer-Policy: no-referrer`:
  - `GET tv/{token}` → the bare public shell (dead for unknown/revoked/workshop missing).
  - **No `tv/{token}/data` in this card**: INV-40 adds the board data route.
- Authenticated, `auth`/`verified`, any member:
  - `GET progress/tv-link` → current link or null;
  - `POST progress/tv-link` → create/rotate when no link or switched off; active link is refused;
  - `PATCH progress/tv-link/look` → look + version;
  - `DELETE progress/tv-link` → revoke + version.
- No order/progress write route; no board data route; no PII in the link payload.

**Database**
- `tv_links`: one row/workshop, workshop unique, encrypted `token` + unique `token_hash`, `look`, `issued_at`, `created_by`,
  `revoked_at`, `revoked_by`, `version`, timestamps. No expiry. Active = revoked_at null; switched off = row kept; a new link rotates
  the row/hash; old addresses dead.
- F-60: `tvLinksMigration()` in `rollBackWorkshops()`/`migrateWorkshops()`; PostgreSQL checks version/look, unique workshop/token_hash;
  parity at a and final. No new orders index.
- **No workshop name needed**: the human decided the board header is **Live production**; the public shell uses that title only.

**Props / JSON**
- `TvLink`: active, url (active only), look, issued_at, created_by name, revoked_at, revoked_by name, version. Never `token_hash`; no
  client/batch/order fields.
- `tv/{token}` page shell: token/look/dead only; no board data, batches, orders, PII or data URL. INV-40 adds the data contract.
- `domain.ts`: `TvLook`, `TvLink`, dialog types; no `Order`/`Progress` changes.

### Technical decisions
- **Size M confirmed; the work is Complex.** The old L split left the link/access half: token/security, public shell, endpoints and
  dialog. Five commits; no board read model, polling or TV layout.
- **One row, one link per workshop.** No expiry; switched-off rows stay dead; **Create new link** only after switch-off; a new link
  rotates the token/hash; old hashes never resolve; one TV in practice.
- **Token encrypted at rest, hash for lookup.** `Str::random(64)`; SHA-256 `token_hash` unique; `encrypted` token cast; the dialog
  gets the URL only through the authenticated resource, so Copy/Open work after reopening. Token never logged or put in a public
  payload.
- **The public route resolves by hash; no board data here.** `TvLink` keeps the normal workshop scope; with no session the scope is a
  no-op, so the hash finds the row. The page shell needs no workshop name. INV-40's data service will run under
  `CurrentWorkshop::run($link->workshop_id, …)`; this card must not query board data.
- **Dead, revoked and unknown are one notice.** No workshop existence, name or counts; the dead page uses the link look when available,
  otherwise neutral; no data.
- **The look belongs to the link.** Light/Dark/Follow; dialog starts from the owner's current appearance (`system` → Follow); link
  saves it; INV-40 renders it. No app localStorage/cookie on the public shell.
- **Versioned link lifecycle.** `version` increments on create/rotate/look/revoke; stale dialog actions get 409 and reload; active link
  is never replaced in one step.
- **Public security.** 60 rpm, no-store, no-referrer, no CSRF on GET, no auth bypass, no public writes, no PII; a signed-in other
  workshop gets dead, not data; no scope bypass/raw tables.
- **No stock, unit, batch, order, status or price write.** The link endpoints only manage `tv_links`.
- **No new orders index.** No board queries in this card.

### Order
`INV-27-a` (link storage) → `INV-27-b` (public page/dead) → `INV-27-c` (authenticated endpoints) → `INV-27-d` (dialog) →
`INV-27-e` (security/browser). b precedes c so the resource's `tv.show` URL exists; c precedes d so the dialog has endpoints.
Backend a–c; frontend d; e last. No pgsql after a; browser at d/e. INV-40 later adds the board data/UI/polling; do not plan its files
here.

### Risks
- **Public token surface.** A secret in a URL can leak through logs/referrers; store only encrypted token + hash, no-store/no-referrer,
  rate limit, never log it, and keep dead responses indistinguishable. One changed character must be dead.
- **Workshop scope on a public request.** The hash lookup runs with no current workshop; this card must not query board data. INV-40's
  board data must run under the link workshop; a signed-in other-workshop member must get dead.
- **Link display/key rotation.** The encrypted token is reversible with APP_KEY; key rotation makes old links dead. If the PO later
  prefers hash-only, the Copy after reopen changes.
- **Active vs switched-off lifecycle.** Active create is refused; Create new only after switch-off; a rotate kills the old hash; the
  dialog's version 409 must reload.
- **The public shell before INV-40.** Running INV-27 alone opens a bare **Live production** shell with no board content. The human
  decided on 2026-12-04 that INV-27 and INV-40 ship together, so the link is never released against an empty board.
- **Look default.** `system` is **Follow the TV**; a custom app appearance is client-side; the link stores the selected look.
- **Rate limit/one TV.** 60/minute per IP; one link; multiple viewers share it. No board data in this card; INV-40's 15s poll will be
  4/minute and must fit the limit.
- **Browser suite/browser at 375.** The dialog's phone sheet and dead/rotate path add a browser test; state the new suite total and
  keep existing golden paths green. 1920/1440 board visual is INV-40.
- **No PII.** The link resource and public shell must not include client names, phone, address, price, note, Source, order status or
  deliveries; those are INV-40's restricted board data.
- **No workshop name.** The human chose **Live production**; do not add S-46/name in this card.
