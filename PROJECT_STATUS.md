# Project status — Sports-Cards

Updated 2026-10-15. Shared continuation context for Claude Code and Codex.

- Repository: https://github.com/otis-11/Sports-Cards
- Handoff branch: `gx10/handoff-2026-10-15`; application baseline: `main` @ `1b0e20403016`.
- Read this file, AGENTS.md and existing project conventions. No old chat history is required.

## Purpose

PackCraft: mobile-oriented sports-card repack business app for inventory, pack construction, storefront, sourcing and dashboard.

## Current progress

- Single initial commit includes core tabs and a Next.js 14 app under packcraft/.

## Important decisions

- Application root is packcraft/, not repository root.
- Product expansion ideas live in SPORTS_CARD_BUSINESS_IDEAS.md; treat them as ideas rather than implemented scope.
- Inventory, lots, packs, templates and storefront state currently persist in browser localStorage (packcraft_* keys).

## Unresolved problems

- A Git clone does not transfer browser localStorage; any real inventory needs a private export from the original browser.
- No live commerce integration or deployment was verified.

## Next steps

- Preserve real browser inventory through a private export before switching machines.
- Build and walk through inventory/pack creation before selecting a backend or payments.

## GX10 setup

- cd packcraft; npm install; npm run dev; npm run build.

## Verification

- Consolidation checked Git history, source diffs and instruction links. New commits were screened for credentials and excluded content; original checkouts were preserved.
- GX10 application runtime, external accounts, production deployments and model serving have not been verified. Recorded earlier test results are dated evidence.
