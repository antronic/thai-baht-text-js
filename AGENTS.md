# AGENTS.md — AI Coding Agent Guide

> Concise, authoritative guide for coding agents working in `antronic/thai-baht-text-js`.

## Purpose

Zero-dependency TypeScript library converting numbers or numeric strings into Thai Baht currency wording (`บาท`, `ถ้วน`, `สตางค์`), published to **npm** (`thai-baht-text`) and **JSR** (`@antronic/thai-baht-text`), with interactive documentation in `docs/`.

## Architecture & Key Files

- `src/thai-baht-text.ts` — Single source of truth (pure ESM TypeScript, no runtime deps, no Node globals, safe for JSR).
- `scripts/build.mjs` — Zero-dep build script producing `dist/cjs/`, `dist/esm/`, `dist/thai-baht-text.d.ts`, `dist/thai-baht-text.js`, and `dist/thai-baht-text.min.js`.
- `tests/unit/thai-baht-text.spec.ts` — Full Mocha + Chai TypeScript unit test suite.
- `tests/unit/dist.test.mjs` — Zero-dep `node:test` verification suite covering CJS, ESM, named exports, and browser global UMD.
- `jsr.json` / `package.json` — Dual-registry package metadata (keep `version` in sync).
- `docs/` — Self-contained static bilingual GitHub Pages documentation site (`index.html`, `th/index.html`, `styles.css`, `app.js`, `og-image.png`, `sitemap.xml`, `robots.txt`, `llms.txt`, `llms-full.txt`).
- `context7.json` — Upstash Context7 documentation indexing config and coding-agent rules.
- `README.md` / `README.th.md` — Bilingual EN/TH documentation with `content/readme-banner.png` and `content/conversion-flow.svg`.

## Invariants (Do Not Break)

1. **Zero runtime dependencies** — never add entries to `dependencies` in `package.json`.
2. **Royal Society of Thailand 6-digit grouping** (`สำนักงานราชบัณฑิตยสภา`):
   - Group digits right-to-left in cycles of 6 (`สิบ`, `ร้อย`, `พัน`, `หมื่น`, `แสน`, `ล้าน`).
   - `12,345,678,988,888.50` groups right-to-left in 6-digit chunks as `(12)ล้าน(345,678)ล้าน(988,888)` — **not** `สิบสองล้านล้าน...`.
   - `1` in tens place is silent (`สิบ`), `2` in tens place is `ยี่` (`ยี่สิบ`), `1` in unit/million position after a higher digit is `เอ็ด`.
3. **v2.x compatibility:**
   - `0`, `-0`, and sub-satang values (`< 0.01`) return `""`.
   - Decimal digits beyond 2 places are **truncated** (not rounded): `0.255` → `'ยี่สิบห้าสตางค์'`.
   - Negative amounts prepend `'ลบ'` (never return bare `'ลบ'` for `-0` or `-0.001`).
   - Error message for invalid input must remain `'Invalid input. Expected a number or a string representing a number.'`.
4. **Precision & safety:**
   - Never pass numeric strings through `parseFloat()` or `Number()` (preserves precision past `Number.MAX_SAFE_INTEGER`).
   - Keep `MAX_INPUT_LENGTH` (`1000`) and `MAX_EXPONENT` (`1000`) guards.
5. **Dual exports:**
   - CJS default (`require('thai-baht-text')`), CJS named (`{ ThaiBahtText, THBText }`), ESM default/named, and browser global (`globalThis.ThaiBahtText` / `THBText`) must all work.
6. **Commit built `dist/`** in sync with `src/thai-baht-text.ts` and keep `docs/app.js`'s embedded converter aligned with `src/thai-baht-text.ts`.

## Common Commands

```bash
npm run build        # Compile CJS, ESM, .d.ts, UMD, and terser-minified dist/
npm run test:node    # Zero-dep Node 18+ test suite against dist/
npm test             # Mocha + Chai TypeScript unit tests with nyc coverage
npm run lint         # ESLint 9 flat config check
npx jsr publish --dry-run
```

## Node Support

- Minimum: **Node.js >= 18** (`.nvmrc` pinned to `22` LTS; CI tests `18`, `20`, `22`, `24`).
- Compiled JS target: `ES2015` (avoids TS 6+ `ES5` deprecation while remaining broadly compatible).
