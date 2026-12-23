# AGENTS.md — AI Coding Agent Guide

> Concise, authoritative guide for coding agents working in `antronic/thai-baht-text-js` (v2.2.0).

## Purpose

Zero-dependency TypeScript library for converting numbers, `BigInt`s, and numeric strings **to and from** Thai Baht currency wording (`บาท`, `ถ้วน`, `สตางค์`) plus modular tree-shakeable subpaths for plain number reading (`จุด`), Thai numerals (`๐–๙`), bounded 2-generation QuickLRU caching, and multi-language output (`en`, `zh`, `ja`, `lo`). Published on **npm** (`thai-baht-text`) and **JSR** (`@antronic/thai-baht-text`).

## Architecture & Key Files

- `src/shared/normalize.ts` — Shared base-10 validation (`number | string | bigint`), separator/Thai-numeral preprocessing, exponent expansion, and string-level 5-mode rounding.
- `src/shared/thai-words.ts` — Shared Royal Society 6-digit primitives (`UNDER_100`, `readGroup6`, `readSafeInt`, `readDigitString`, `isRoyalEd`).
- `src/thai-baht-text.ts` — Root entrypoint `.` (`ThaiBahtText`, `THBText` only — ultra-minimal `≤ 1,650 B` brotli UMD budget).
- `src/parse.ts` — Subpath `./parse` (`parseThaiBahtText`, `parseThaiBahtDecimal`, `parseThaiNumberText` — `≤ 1,500 B` brotli UMD budget).
- `src/number.ts` — Subpath `./number` (`ThaiNumberText` with digit-by-digit `จุด` decimals).
- `src/numerals.ts` — Subpath `./numerals` (`toThaiNumerals`, `fromThaiNumerals`).
- `src/cache.ts` — Subpath `./cache` (`createThaiBahtText`, `createCachedConverter` — bounded 2-Gen QuickLRU).
- `src/i18n/index.ts` — Subpath `./i18n` (`createI18nFormatter`, `thLocale` — pure dispatcher, zero global mutable state).
- `src/i18n/{en,zh,ja,lo}.ts` — Tree-shakeable locale packs (`./i18n/en`, `./i18n/zh`, `./i18n/ja`, `./i18n/lo`).
- `scripts/build.mjs` — Zero-dep build script compiling CJS, ESM, `.d.ts`, standalone UMD (`dist/thai-baht-text.min.js`, `dist/parse.min.js`) and enforcing hard brotli byte budgets across all 10 entrypoints.
- `scripts/bench.mjs` — Node throughput benchmark across stateless, QuickLRU, reverse parse, and i18n.
- `tests/unit/*.spec.ts` — Full Mocha + Chai TypeScript unit suites (`nyc` enforces `100%` functions, `>= 95%` branches/lines/statements).
- `tests/unit/dist.test.mjs` — Zero-dep `node:test` verification covering CJS, ESM, all 10 subpaths, and browser global UMD sandboxes.
- `jsr.json` / `package.json` — Dual-registry multi-entrypoint manifests (keep `version` and `exports` in sync; `"sideEffects": false`).
- `docs/` — Self-contained static bilingual GitHub Pages site (`index.html`, `th/index.html`, `styles.css`, `app.js`, `llms.txt`, `llms-full.txt`, `sitemap.xml`).

## Invariants (Do Not Break)

1. **Zero runtime dependencies** — never add entries to `dependencies` in `package.json`.
2. **Strict subpath isolation & brotli budgets** — keep `"sideEffects": false` and never pull `parse`, `i18n/*`, `cache`, `number`, or `numerals` into root `src/thai-baht-text.ts`. `scripts/build.mjs` fails CI if root UMD exceeds `1,650 B` brotli or parse UMD exceeds `1,500 B` brotli.
3. **Royal Society of Thailand 6-digit grouping** (`สำนักงานราชบัณฑิตยสภา`):
   - Group right-to-left in cycles of 6 (`สิบ`, `ร้อย`, `พัน`, `หมื่น`, `แสน`, `ล้าน`).
   - `1` in tens omits `หนึ่ง` (`สิบ`), `2` in tens reads `ยี่` (`ยี่สิบ`), trailing `1` after higher digits reads `เอ็ด` (unless `edRule: 'tens-only'`).
4. **v2.x backwards compatibility (default options omitted):**
   - `0`, `-0`, `0n`, and sub-satang values (`< 0.01`) return `""`.
   - Decimals past 2 places truncate (`0.255` → `'ยี่สิบห้าสตางค์'`).
   - Negative non-zero amounts prepend `'ลบ'` (never bare `'ลบ'`).
   - `INVALID_INPUT_MESSAGE` must remain `'Invalid input. Expected a number or a string representing a number.'`.
5. **Precision & safety:**
   - Never pass numeric strings through `parseFloat()` or `Number()` for conversion (preserves precision past `Number.MAX_SAFE_INTEGER`).
   - Keep length (`1000` forward / `5000` reverse) and exponent (`|exp| <= 1000`) DoS guards.
   - `parseThaiBahtText()` must throw `RangeError` past `Number.MAX_SAFE_INTEGER` unless `{ allowUnsafeNumber: true }`.
6. **TypeScript / JSR relative import convention:**
   - All relative imports in `src/**/*.ts` use `.ts` extensions; `tsconfig.json` & `tsconfig.esm.json` set `"rewriteRelativeImportExtensions": true` for npm CJS/ESM output while keeping native JSR compatibility. `tsconfig.test.json` runs `ts-mocha` directly against `.ts` sources.
7. **Keep built `dist/` and `docs/` synchronized** with `src/`.

## Common Commands

```bash
npm run lint                 # ESLint 9 flat config check
npm run build                # Compile CJS, ESM, .d.ts, UMD + enforce 10 brotli budgets
npm test                     # Mocha + Chai unit tests with nyc coverage
npm run test:node            # Zero-dep Node 18+ dist smoke tests (all formats & subpaths)
npm run bench                # Node throughput benchmark
npx jsr publish --dry-run    # Verify JSR multi-entrypoint exports & slow-type rules
```

## Node Support

- Minimum: **Node.js >= 18** (`.nvmrc` pinned to `22` LTS; CI tests `18`, `20`, `22`, `24`).
- Compiled JS target: `ES2015` (with `ES2020.BigInt` in `lib`).
