# ADR-0033 — pnpm is the only package manager, one lock file

- **Status:** Accepted · 2026-11-21 (decided by the human the same day, option A of INV-20; built with INV-20).
- **Keeps:** the gate names of CLAUDE.md, `docs/TEAM.md`, the agent files and the skills (`npm run check`, `npm run types:check`,
  `npm run build`, `npx vp test`).

## Context
Until INV-20 the repository tracked two lock files that disagreed: `package-lock.json` (Inertia 3.8.0, React 19.3.0, older Radix) and
`pnpm-lock.yaml` (Inertia 3.9.1, React 19.3.1). The README, `pnpm-workspace.yaml` (it public-hoists `@inertiajs/core` for the
`sharedPageProps` augmentation) and `composer dev` used pnpm; `composer setup`, `docs/SETUP.md` and CI used npm. CI therefore tested
other versions than every local run, and an `npm install` over the pnpm tree mixed two Inertia versions in `node_modules`, which kept
`npm run types:check` red (21 errors) for weeks. Every new package had to be added to both lock files (INV-33, part c).

## Decision

### 1. pnpm only; `pnpm-lock.yaml` is the only lock file
`package-lock.json` is deleted. Install with `pnpm install --frozen-lockfile` (Composer's `setup`, the three CI jobs, the guides); add
a package with `pnpm add <name>` (`-D` for a dev tool). The CI `ci` job fails when `package-lock.json`, `yarn.lock`, `bun.lock` or
`bun.lockb` is present.

### 2. One version, pinned in one place
`package.json` names `"packageManager": "pnpm@12.16.1"`, the version that wrote the lock. pnpm 12 records it with its checksums in a
first document of `pnpm-lock.yaml` (`packageManagerDependencies`), a pnpm of another version switches itself to it, corepack reads the
field, and `pnpm/action-setup` (v6.1.1, pinned by commit SHA, no `version` input) reads it in CI. No `engines.pnpm` and no version in
the workflow: two places would drift. Upgrading pnpm = changing the field and committing the lock pnpm rewrites.

### 3. `npm install` is refused
`"engines": { "npm": "please-use-pnpm" }` plus `engine-strict=true` in `.npmrc`. npm stops before writing anything: with this
dependency tree it already fails on peer resolution (`ERESOLVE`), and past that (`--legacy-peer-deps`) on the engines check
(`EBADENGINE`, `notsup … Required: {"npm":"please-use-pnpm"}`); no `package-lock.json` or `node_modules` is written. `npm run` and
`npx` don't install, so they keep working. Rejected: `devEngines.packageManager` with `onFail: error` (it also breaks `npm run` and
`npx`, so every gate would change its name); a `preinstall` `only-allow pnpm` script (npm skips it under `ignore-scripts=true`); a
`.gitignore` entry for `package-lock.json` (it hides the file instead of stopping the mix).

### 4. The npm `overrides` moved to `pnpm-workspace.yaml`
pnpm never read the `overrides` field of `package.json`. They now live in `pnpm-workspace.yaml`: `shell-quote: ^1.12.0` and
`vite: 'npm:@voidzero-dev/vite-plus-core@0.3.3'`. The `vite` value is the literal alias, not `$vite` (pnpm 12 warns that `$`
references are deprecated), so **it must change together with the `vite` alias and `vite-plus` in `package.json`**. Moving them
changed no locked version: the lock only gained an `overrides:` block.

### 5. The gate names stay
`npm run check`, `npm run types:check`, `npm run build` and `npx vp test` only run scripts and binaries already in `node_modules`, so
they give the same result as `pnpm run …` / `pnpm exec vp test`. The process documents keep them (human, 2026-11-21); CI and the
Composer scripts use the pnpm forms.

## Consequences
- Local runs and CI install exactly the same versions; one lock file changes per package.
- `pnpm run …` may first bring `node_modules` in line with the lock (pnpm 12 checks before running); in CI that is a no-op after the
  frozen install.
- Agents and people who type `npm install <package>` get an error and must use `pnpm add`; `npx shadcn@latest add` keeps working.
- Left as they were: `scripts/bootstrap.ps1` (one-time scaffold, refuses to run on this repository), the npm-era
  `optionalDependencies` list (harmless under pnpm), comments naming `npm run build` / `npm run types:check` (still valid).
