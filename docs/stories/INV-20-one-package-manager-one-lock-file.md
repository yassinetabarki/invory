---
id: INV-20
title: One package manager and one lock file
type: tech
phase: Colour × size variants
priority: Should
size: S
status: Done
created: 2026-11-21
tags:
  - tech
  - tooling
---

# INV-20 · One package manager and one lock file

> [!abstract] Description
> The project installs its JavaScript packages (React, Inertia, the build and test tools) with a "package manager", which writes the
> exact versions it picked into a "lock file". Today two package managers are in use, npm and pnpm, each with its own lock file, and
> the two files name different versions. On 2026-11-21 the human decided: **pnpm only**. This item keeps `pnpm-lock.yaml`, deletes
> `package-lock.json`, makes every install (the one-command setup, the CI checks on GitHub, the setup guides) use pnpm at one fixed
> version, and stops a stray `npm install` from mixing the installed packages again. Nothing in the app changes for the user.

> [!info] How it works today
> - Two lock files are tracked and disagree: `package-lock.json` locks Inertia 3.8.0, React 19.3.0 and older Radix components;
>   `pnpm-lock.yaml` locks Inertia 3.9.1, React 19.3.1 and newer Radix.
> - The README, `pnpm-workspace.yaml` and `composer dev` use pnpm. `composer setup`, `docs/SETUP.md` and the CI checks on GitHub use
>   npm (`npm install`, `npm ci`), so CI tests other versions than the ones every local check runs on.
> - An `npm install` over the pnpm-installed packages mixed two Inertia versions, which made `npm run types:check` red with 21 errors
>   for weeks. On 2026-11-20 the packages were reinstalled clean with pnpm and the check is green again, but nothing stops the next
>   `npm install` from mixing them again.
> - Adding one package means changing both lock files (INV-33, part c).

## Acceptance criteria
- [x] **AC-1 · One lock file.** `package-lock.json` is gone and `pnpm-lock.yaml` is the only lock file. Its package versions are the
  ones local checks use today (Inertia 3.9.1, React 19.3.1); the only addition is pnpm's own entry. A CI check fails if a
  `package-lock.json`, `yarn.lock` or `bun.lock` is ever committed again. ✅ 2026-11-30 · 300f08f, 43e3e00
- [x] **AC-2 · One pnpm version.** `package.json` names pnpm 12.16.1 (the version that wrote the lock file). Local runs and the CI
  checks both use that version. ✅ 2026-11-30 · 300f08f, 43e3e00
- [x] **AC-3 · Every install uses pnpm.** `composer setup`, `composer ci:check`, the three CI jobs, the README and `docs/SETUP.md`
  install with `pnpm install --frozen-lockfile` (exactly what the lock file says, or stop) and build with `pnpm run build`. Nothing
  runs `npm install` or `npm ci` any more. ✅ 2026-11-30 · 300f08f, 43e3e00
- [x] **AC-4 · npm can't mix the packages again.** `npm install` in the project stops with an error and changes nothing: no
  `package-lock.json` appears and the installed packages are untouched. The checks keep their names: `npm run check`,
  `npm run types:check`, `npm run build` and `npx vp test` still run and give the same result as `pnpm run check`,
  `pnpm run types:check`, `pnpm run build` and `pnpm exec vp test`. ✅ 2026-11-30 · 300f08f, 43e3e00
- [x] **AC-5 · Green from a clean install.** In a fresh copy of the project, `pnpm install --frozen-lockfile` passes and every check is
  green (`npm run types:check` with 0 errors). After the human's next push, the CI jobs `ci` and `pgsql` (PHP 8.3 and 8.5) are green;
  `golden path` is green or fails only in `tests/Browser/OrderGoldenPathTest.php`, which has been red since INV-13 (INV-19).
  ✅ 2026-11-30 · 300f08f, 43e3e00 (the CI half waits for the next push)
- [x] **AC-6 · Recorded.** The decision is written down as ADR-0033; `docs/TECH-DEBT.md` shows INV-20 as done and part (c) of INV-33 as
  closed by it. ✅ 2026-11-30 · 300f08f, 43e3e00

---

## Technical work
> [!warning] Complex · CRITICAL + NON-CRITICAL · frontend + backend + tech-lead · 2 commits
> Tech-lead · 2026-11-21 · approved 2026-11-21 · delivered 2026-11-21 (CI half of AC-5 waits for the push)
> Why complex: it changes how every check is installed, locally and in CI, and the first CI run tests newer package versions than CI
> has ever run; there are design choices worth recording (version pin, npm guard, npm-only settings).

### In short
First the packages: `package.json` names the pnpm version, refuses `npm install`, and loses an npm-only setting; `package-lock.json`
is deleted, and `pnpm-lock.yaml` only gains pnpm's own entry, so no package changes version. In the same commit `composer setup`, the
CI workflow and the setup guides switch from npm to pnpm, because a commit where CI still runs `npm ci` without its lock file would
be red. Before anything is handed over, the tech-lead installs the project from scratch in a separate folder, exactly as CI will,
and runs every check there and in the main checkout. Then a small docs commit records the decision.

### Steps

| Step         | What it does                                      | Proves                       | Lane         | Who                             | Size      |
| ------------ | ------------------------------------------------- | ---------------------------- | ------------ | ------------------------------- | --------- |
| **INV-20-a** | Switch every install to pnpm, delete npm's lock   | AC-1, AC-2, AC-3, AC-4, AC-5 | CRITICAL     | Frontend, backend and tech-lead | ~60 lines |
| **INV-20-b** | Write the decision down and close the debt items  | AC-6                         | NON-CRITICAL | Tech-lead                       | ~80 lines |

Every step keeps `composer test`, `npx vp test`, `npm run check`, `npm run types:check` and `npm run build` green. No PostgreSQL parity
run is needed (no database change); the CI `pgsql` job is still checked after the push because its build step changes. The line counts
leave out the generated lock file (+158 lines of pnpm's own entry) and the deleted `package-lock.json`.

#### INV-20-a · Switch every install to pnpm, delete npm's lock
**Commit:** `build: pnpm is the only package manager, one lock file (INV-20)`

**Frontend developer** (package files and README):
- `package.json`: add `"packageManager": "pnpm@12.16.1"`; add `"engines": { "npm": "please-use-pnpm" }`; remove the npm-only
  `overrides` block (see Decisions). Nothing else changes: same dependencies, same ranges, same scripts.
- `.npmrc`: add `engine-strict=true` under `ignore-scripts=true` (together with `engines.npm` this makes `npm install`, `npm ci` and
  `npm install <package>` stop before writing anything, while `npm run` and `npx` keep working; tried on npm 11.12.1 on 2026-11-21.
  As built, npm already fails on this tree's peer dependencies (`ERESOLVE`); past that, `--legacy-peer-deps` stops on `notsup`).
- `pnpm-workspace.yaml`: only if the overrides move there (see Decisions); otherwise unchanged.
- Delete `package-lock.json`. Run `pnpm install` once to refresh `pnpm-lock.yaml`.
- `README.md` Step 1 note and the Shortcut: install with `pnpm install` (the setup runs `--frozen-lockfile`); pnpm comes from
  `corepack enable` or `npm install -g pnpm` and switches itself to the version in `package.json`; say that `npm install` is refused
  on purpose. The rest of the README already uses pnpm.

**Backend developer** (`composer.json` only):
- `setup`: `npm install` → `pnpm install --frozen-lockfile`, `npm run build` → `pnpm run build`.
- `ci:check`: `npm run check` → `pnpm run check`, `npm run types:check` → `pnpm run types:check`.
- `scripts-descriptions.test:browser`: name `pnpm run build` and `pnpm exec playwright install chromium`.

**Tech-lead** (CI and setup guide):
- `.github/workflows/tests.yml`, in each of the three jobs: a `pnpm/action-setup` step before Setup Node, pinned by full commit SHA
  with its version in a comment like the other actions, with no `version` input (it reads `packageManager`). `ci` job: `npx vp test`
  → `pnpm exec vp test`, and a first step "One lock file" that fails when `package-lock.json`, `yarn.lock`, `bun.lock` or `bun.lockb`
  exists. `golden-path` job: `npx playwright install --with-deps chromium` → `pnpm exec playwright install --with-deps chromium`.
  `pgsql` job: `npm ci` / `npm run build` → `pnpm install --frozen-lockfile` / `pnpm run build`. The comments that name npm follow.
- `docs/SETUP.md`: Node row of the tools table (Node 24 + pnpm 12.16.1, from `packageManager`); §1 prerequisites gain pnpm
  (`corepack enable`, or `npm install -g pnpm`); §3 and §4.1 name `pnpm install --frozen-lockfile` and `pnpm run dev`; §5 keeps the
  gate names and adds one sentence: they run the same scripts as their pnpm forms, only installing must use pnpm; §6 names
  `pnpm exec playwright install chromium`.

**Checks (run by the tech-lead before review, in this order; each one is a stop rule)**
1. `git diff pnpm-lock.yaml`: only a new first document (`packageManagerDependencies` with pnpm 12.16.1) is added; no line of the
   existing document changes (tried in the scratch folder on 2026-11-21: +158 lines, 0 removed). With the overrides moved to
   `pnpm-workspace.yaml`, an `overrides:` block may appear as well, but no package `version:` may change.
2. A fresh copy of the project's files in the scratch folder (the tracked files of the working tree, copied; no worktree, no
   `node_modules`, no `vendor`): `pnpm install --frozen-lockfile` passes; `npm install` there is refused and leaves no
   `package-lock.json`; then `composer install`, a `.env` from `.env.example` on SQLite with a key (no migrate), and `pnpm run build`,
   `pnpm run types:check` (0 errors), `pnpm exec vp test`, `pnpm run check` all green. The lock file has the Linux builds CI needs
   (`linux-x64-gnu` entries for oxlint, oxfmt, rolldown, lightningcss and the Tailwind oxide).
3. Main checkout: `pnpm install --frozen-lockfile` (nothing to change), then the gates by their usual names, one at a time:
   `composer test`, `npx vp test`, `npm run check`, `npm run types:check` (0 errors), `npm run build`; then `composer ci:check` and the
   golden path files that are green today (`tests/Browser/GoldenPathTest.php` and the others except `OrderGoldenPathTest.php`).

**Tests**
- No new test file: checks 1–3 above, and the new CI step "One lock file" (AC-1).

> [!example]- Files (8, or 9 with the workspace file)
> - `composer.json`
> - `.npmrc`
> - `package.json`
> - `package-lock.json` (deleted)
> - `pnpm-lock.yaml` (pnpm's own entry added, by `pnpm install`)
> - `README.md`
> - `.github/workflows/tests.yml`
> - `docs/SETUP.md`
> - `pnpm-workspace.yaml` (the overrides moved there, as built)

#### INV-20-b · Write the decision down and close the debt items
**Commit:** `docs: pnpm only, INV-20 done (INV-20)`

**Tests**
- None (docs only). The gates of INV-20-a stay green.

- `docs/adr/0033-pnpm-only.md`: pnpm only, the version pin, the npm guard, why the npm `overrides` went, how to add a package
  (`pnpm add`), and why the gate names stay.
- `docs/ARCHITECTURE.md`: the frontend tooling row names pnpm 12.16.1 as the only package manager.
- `docs/TECH-DEBT.md`: the INV-20 row is marked done with the commit; INV-33's part (c) ("two lock files both had to change for one
  package") is struck through as closed by INV-20, parts (a) and (b) stay as they are.

> [!example]- Files (3)
> - `docs/adr/0033-pnpm-only.md`
> - `docs/ARCHITECTURE.md`
> - `docs/TECH-DEBT.md`

### Contract (frozen before dispatch)
No change to routes, props or `resources/js/types/domain.ts`. The frozen part is the command contract:
- Install: `pnpm install --frozen-lockfile` (setup and CI) · add a package: `pnpm add <name>` / `pnpm add -D <name>`.
- Check names as today, all valid afterwards: `composer test`, `npx vp test`, `npm run check`, `npm run types:check`, `npm run build`.
  `npm run` and `npx` only start the scripts and tools already installed; they never install, so they can't mix the packages.
- pnpm version: `packageManager: pnpm@12.16.1`; pnpm writes it into the lock file with its checksums, and a pnpm of another version
  switches itself to it.

### Decisions
- **Version pin through `packageManager`.** pnpm 12 locks its own version in `pnpm-lock.yaml`; `pnpm/action-setup` reads the field;
  corepack reads it too. One place, the same version everywhere. No `engines.pnpm` and no `version` input in the workflow (two places
  would drift).
- **The npm guard is `engines.npm` + `engine-strict`.** Rejected: `devEngines.packageManager` with `onFail: error`, which also breaks
  `npm run` and `npx` (tried on npm 11.12.1), so every check would change its name; a `preinstall` script (`only-allow pnpm`), which
  npm skips because `.npmrc` has `ignore-scripts=true`; `.gitignore` for `package-lock.json`, which hides the file instead of stopping
  the mix.
- **The npm `overrides` block goes.** pnpm never read it: the lock file has no overrides, `shell-quote` is already locked at 1.12.0
  and every package that wants `vite` gets the root's Vite+ alias (no plain `vite` package is installed). Moving it to
  `pnpm-workspace.yaml` keeps the intent but makes pnpm re-resolve every package, which could move versions. The frontend developer
  tries the move once; if check 1 shows any version change, the block is dropped instead and ADR-0033 says how to add it later.
  **As built:** the move worked with no version change (the lock only gained an `overrides:` block), so the overrides now live in
  `pnpm-workspace.yaml`, with `vite` as the literal `npm:@voidzero-dev/vite-plus-core@0.3.3` (pnpm 12 warns that `$vite` is
  deprecated); it changes together with the `vite` alias in `package.json` (ADR-0033 §4).
- **Gate names stay as they are.** They are valid under pnpm (see Contract); renaming them would mean editing CLAUDE.md, the agent
  files and the skills, which are process documents (question below). CI and Composer scripts use the pnpm forms.
- **Left alone on purpose:** `.gitignore` (its `npm-debug.log` line is harmless), `compose.yaml` and `docker/` (no Node in Docker),
  `scripts/bootstrap.ps1` (the one-time scaffold script; it refuses to run on this repository and `docs/SETUP.md` already says not to
  re-run it), the comments in `tests/Pest.php` and `routes/settings.php` (they name `npm run build` and `npm run types:check`, still
  valid), `.github/dependabot.yml` (it covers GitHub Actions only and will keep the new action up to date), and the npm-era
  `optionalDependencies` list (harmless under pnpm; out of scope).
- ADR-0033 records all of the above (INV-20-b).

### Order
Wave 1, in parallel: frontend developer (package files, lock, README) and backend developer (`composer.json`); the tech-lead writes the
workflow and `docs/SETUP.md` meanwhile. Then the tech-lead runs checks 1–3 and reviews (full checklist). Wave 2: INV-20-b by the
tech-lead. The human commits and pushes; the first CI run proves the CI half of AC-5.

### Risks
- **The first CI run tests newer versions than CI ever has** (Inertia 3.9.1, React 19.3.1, newer Radix; until now CI installed from
  `package-lock.json`). → Every local check already runs green on exactly these versions (2026-11-20, and `pnpm run types:check` again
  on 2026-11-21); check 2 repeats the CI install from nothing; the lock's Linux builds are checked. The push will also be the first CI
  run of the 16 local commits not pushed yet. If CI is red, the fix stays inside INV-20 (fix loop), never a return to npm.
- **`pnpm/action-setup` and pnpm 12** (pnpm 12 writes its own entry at the top of the lock file). → Fallback: a `corepack enable` step
  (Node 24 ships corepack, which also reads `packageManager`).
- **`engine-strict` may also make pnpm strict about the Node version that packages ask for.** → Check 2 shows it; if
  `pnpm install --frozen-lockfile` is refused for that reason, drop the guard and keep the CI lock-file check.
- **Somebody runs `npm install <package>` out of habit**, an agent included. → It is refused (`ERESOLVE`, or `notsup` with the
  required `please-use-pnpm`) and writes nothing; `npx shadcn@latest add` keeps working (shadcn sees `pnpm-lock.yaml` and installs with pnpm).
- **The golden path CI job is already red** (INV-19, since INV-13). → AC-5 names it; it doesn't block INV-20.
