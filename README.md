<div align="center">

<a href="https://profile.jirachai.me/thai-baht-text-js/">
  <img src="https://raw.githubusercontent.com/antronic/thai-baht-text-js/master/content/readme-banner.png" alt="Thai Baht Text JS — Zero-dependency TypeScript library converting numbers and numeric strings to and from Thai Baht and multi-language currency text following Royal Society 6-digit rules" width="100%" />
</a>

# Thai Baht Text JS (`thai-baht-text`)

Zero-dependency TypeScript library for converting numbers, `BigInt`s, and numeric strings **to and from** Thai Baht currency wording (`บาท`, `ถ้วน`, `สตางค์`) — plus modular multi-language output (`en`, `zh`, `ja`, `lo`), plain number reading (`จุด`), Thai numerals (`๐–๙`), and an opt-in 2-generation QuickLRU cache.

**English** · [ภาษาไทย](https://github.com/antronic/thai-baht-text-js/blob/master/README.th.md) · **[Live Playground & Docs ↗](https://profile.jirachai.me/thai-baht-text-js/)** · [Subpaths](#modular-subpath-exports) · [API Reference](#api-reference) · [FAQ](#frequently-asked-questions)

[![npm version](https://img.shields.io/npm/v/thai-baht-text?style=flat-square&logo=npm&label=npm&color=cb3837)](https://www.npmjs.com/package/thai-baht-text)
[![JSR version](https://img.shields.io/jsr/v/%40antronic/thai-baht-text?style=flat-square&logo=jsr&label=jsr&color=eab308)](https://jsr.io/@antronic/thai-baht-text)
[![npm downloads](https://img.shields.io/npm/dt/thai-baht-text?style=flat-square&color=0f766e)](https://www.npmjs.com/package/thai-baht-text)
[![CI](https://img.shields.io/github/actions/workflow/status/antronic/thai-baht-text-js/ci.yml?branch=master&style=flat-square&label=CI)](https://github.com/antronic/thai-baht-text-js/actions/workflows/ci.yml)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-0f766e?style=flat-square)](https://github.com/antronic/thai-baht-text-js/blob/master/package.json)
[![License: MIT](https://img.shields.io/badge/license-MIT-161511?style=flat-square)](https://github.com/antronic/thai-baht-text-js/blob/master/LICENSE)

</div>

```ts
import ThaiBahtText from 'thai-baht-text'                     // 1.50 kB brotli ultra-minimal core
import { parseThaiBahtText, parseThaiBahtDecimal } from 'thai-baht-text/parse'
import enBahtText from 'thai-baht-text/i18n/en'
import zhBahtText from 'thai-baht-text/i18n/zh'

ThaiBahtText(10050)                                           // => 'หนึ่งหมื่นห้าสิบบาทถ้วน'
ThaiBahtText('895.75', { rounding: 'half-up' })               // => 'แปดร้อยเก้าสิบห้าบาทเจ็ดสิบห้าสตางค์'
ThaiBahtText(9007199254740993n)                               // => 'เก้าพันเจ็ดล้าน...เก้าสิบสามบาทถ้วน'

// Two-way conversion (TH text -> number or exact arbitrary-precision decimal string)
parseThaiBahtText('หนึ่งหมื่นห้าสิบบาทถ้วน')                   // => 10050
parseThaiBahtDecimal('หนึ่งหมื่นล้านล้านเอ็ดบาทถ้วน')          // => '10000000000000001'

// Tree-shakeable i18n output (0 B added to core)
enBahtText(10050)                                             // => 'Ten Thousand Fifty Baht Only'
zhBahtText(10050, { variant: 'financial' })                   // => '壹万零伍拾泰铢整'
```

---

## At a Glance

- **Ultra-minimal root + tree-shakeable subpaths** — `"sideEffects": false` across 10 isolated entrypoints. Core `thai-baht-text` stays **1.49 kB brotli** (`0 B` added by `parse`, `i18n/*`, `cache`, `number`, or `numerals`).
- **Two-way conversion (`thai-baht-text/parse`)** — O(n) zero-regex reverse parser converting Thai Baht text and plain `จุด` numbers back into exact decimal strings or safe JS numbers, with strict Royal Society validation and optional `lenient` mode for cheques/OCR.
- **Modular i18n (`thai-baht-text/i18n/*`)** — First-party packs for **Thai (`th`)**, **English (`en`)**, **Chinese (`zh`: Simplified, Traditional & Financial `大写`)**, **Japanese (`ja`: standard & `大字`)**, and **Lao (`lo`)**, plus custom currency labels (`USD`, `EUR`, etc.) with zero global mutable state.
- **Royal Society accuracy & arbitrary precision** — 6-digit Thai million cycle (`เอ็ด`, `ยี่สิบ`, recurring `ล้าน`), `BigInt` support, string-level rounding (`truncate`, `half-up`, `half-even`, `ceil`, `floor`), and exact precision past `Number.MAX_SAFE_INTEGER`.
- **Blazingly fast** — **7.08M ops/sec** on safe integers, **2.81M ops/sec** mixed stateless, and **24.9M ops/sec** on hot workloads with opt-in 2-generation QuickLRU (`thai-baht-text/cache`).

| Spec | Verified Value (v2.2.0, Node v24.22.3) |
| :--- | :--- |
| **Runtimes** | Node.js 18+, Deno, Bun, edge/serverless, modern browsers |
| **Runtime dependencies** | `0` |
| **Root bundle (`thai-baht-text`)** | `3,038 B` min UMD · `1.69 kB` gzip · **`1.50 kB` (`1,496 B`) brotli** |
| **Reverse parser (`thai-baht-text/parse`)** | `3,144 B` min UMD · `1.59 kB` gzip · **`1.40 kB` (`1,400 B`) brotli** |
| **Throughput (stateless)** | **`7,084,641 ops/sec`** (safe ints) · **`2,807,054 ops/sec`** (mixed) |
| **Throughput (opt-in QuickLRU)** | **`24,910,749 ops/sec`** (hot) · **`3,938,060 ops/sec`** (80/20 skewed) |
| **Throughput (reverse parse)** | **`1,124,240 ops/sec`** (`parseThaiBahtDecimal`) |
| **AI / Agent docs** | [AGENTS.md](https://github.com/antronic/thai-baht-text-js/blob/master/AGENTS.md) · [llms.txt](https://profile.jirachai.me/thai-baht-text-js/llms.txt) · [llms-full.txt](https://profile.jirachai.me/thai-baht-text-js/llms-full.txt) |

---

## Modular Subpath Exports

Every feature beyond core forward Thai Baht conversion lives in its own isolated subpath (identical on both **npm** and **JSR**):

| Subpath | Exports | Minified Brotli | Overhead on Root `.` |
| :--- | :--- | :---: | :---: |
| `thai-baht-text` (`.`) | `ThaiBahtText` (default/named), `THBText` | `1,496 B` (standalone UMD) | Baseline |
| `thai-baht-text/parse` | `parseThaiBahtText`, `parseThaiBahtDecimal`, `parseThaiNumberText` | `1,400 B` (standalone UMD) | `0 B` |
| `thai-baht-text/number` | `ThaiNumberText` (plain numbers with `จุด`, no currency units) | `354 B` (ESM) | `0 B` |
| `thai-baht-text/numerals` | `toThaiNumerals`, `fromThaiNumerals` (`0–9` ↔ `๐–๙`) | `283 B` (ESM) | `0 B` |
| `thai-baht-text/cache` | `createThaiBahtText`, `createCachedConverter` (2-Gen QuickLRU) | `610 B` (ESM) | `0 B` |
| `thai-baht-text/i18n` | `createI18nFormatter`, `thLocale` (pure dispatcher, no global registry) | `327 B` (ESM) | `0 B` |
| `thai-baht-text/i18n/en` | `enBahtText`, `enNumberText`, `enLocale` | `1,231 B` (ESM) | `0 B` |
| `thai-baht-text/i18n/zh` | `zhBahtText`, `zhNumberText`, `zhLocale` (Simplified, Traditional, `大写`) | `1,177 B` (ESM) | `0 B` |
| `thai-baht-text/i18n/ja` | `jaBahtText`, `jaNumberText`, `jaLocale` (Standard & `大字`) | `997 B` (ESM) | `0 B` |
| `thai-baht-text/i18n/lo` | `loBahtText`, `loNumberText`, `loLocale` (6-digit `ລ້ານ`, `ຊາວ`) | `838 B` (ESM) | `0 B` |

---

## Installation

### From npm

```bash
npm install thai-baht-text
# or: pnpm add thai-baht-text / yarn add thai-baht-text / bun add thai-baht-text
```

### From JSR (Deno, Bun, Node.js)

```bash
deno add jsr:@antronic/thai-baht-text
# or: bunx jsr add @antronic/thai-baht-text / npx jsr add @antronic/thai-baht-text
```

---

## Usage

### 1. Core Forward Conversion (`thai-baht-text`)

100% backwards-compatible with v2.x defaults, plus opt-in options and `BigInt`:

```ts
import ThaiBahtText, { THBText } from 'thai-baht-text'

// Default v2.x semantics
ThaiBahtText(10050)                     // => 'หนึ่งหมื่นห้าสิบบาทถ้วน'
ThaiBahtText('895.75')                  // => 'แปดร้อยเก้าสิบห้าบาทเจ็ดสิบห้าสตางค์'
ThaiBahtText(-250.5)                    // => 'ลบสองร้อยห้าสิบบาทห้าสิบสตางค์'
ThaiBahtText(9007199254740993n)         // => 'เก้าพันเจ็ดล้านหนึ่งแสนเก้าหมื่นเก้าพันสองร้อยห้าสิบสี่ล้านเจ็ดแสนสี่หมื่นเก้าร้อยเก้าสิบสามบาทถ้วน'

// Explicit zero wording (Excel BAHTTEXT / invoice style)
ThaiBahtText(0, { zeroText: 'ศูนย์บาทถ้วน' }) // => 'ศูนย์บาทถ้วน'

// Arbitrary-precision string-level rounding ('truncate' | 'half-up' | 'half-even' | 'ceil' | 'floor')
ThaiBahtText(0.255, { rounding: 'half-up' })                  // => 'ยี่สิบหกสตางค์'
ThaiBahtText('0.245', { rounding: 'half-even' })              // => 'ยี่สิบสี่สตางค์'
ThaiBahtText('99999999999999999999.999', { rounding: 'half-up' }) // => 'หนึ่งร้อยล้านล้านล้านบาทถ้วน'

// Comma/underscore separators, Thai numeral input, edRule & custom Thai currency units
ThaiBahtText('1,250,000.50', { allowSeparators: true })       // => 'หนึ่งล้านสองแสนห้าหมื่นบาทห้าสิบสตางค์'
ThaiBahtText('๑๐,๐๕๐.๗๕', { allowSeparators: true, thaiNumerals: true })
ThaiBahtText(101, { edRule: 'tens-only' })                    // => 'หนึ่งร้อยหนึ่งบาทถ้วน'
ThaiBahtText(100, { currency: { primary: 'ดอลลาร์สหรัฐ', secondary: 'เซนต์' } }) // => 'หนึ่งร้อยดอลลาร์สหรัฐถ้วน'
```

### 2. Two-Way Conversion: Thai Text → Number (`thai-baht-text/parse`)

```ts
import parseThaiBahtText, { parseThaiBahtDecimal, parseThaiNumberText } from 'thai-baht-text/parse'

// Safe JS number (throws RangeError past Number.MAX_SAFE_INTEGER unless allowUnsafeNumber: true)
parseThaiBahtText('หนึ่งหมื่นห้าสิบบาทถ้วน')                   // => 10050
parseThaiBahtText('ลบสองร้อยห้าสิบบาทห้าสิบสตางค์')            // => -250.5

// Exact canonical decimal string (arbitrary precision — never loses digits past 2^53)
parseThaiBahtDecimal('หนึ่งหมื่นล้านล้านเอ็ดบาทถ้วน')          // => '10000000000000001'
parseThaiBahtDecimal('แปดร้อยเก้าสิบห้าบาทเจ็ดสิบห้าสตางค์')   // => '895.75'

// Lenient mode for real-world cheques, OCR spacing, and colloquial phrasing
parseThaiBahtDecimal('(หนึ่งหมื่นห้าสิบบาทถ้วน)', { lenient: true })  // => '10050'
parseThaiBahtDecimal('ติดลบ สองร้อยบาท ห้าสิบ สตางค์', { lenient: true }) // => '-200.50'
parseThaiBahtDecimal('หนึ่งร้อยหนึ่งบาท', { lenient: true })           // => '101'

// Plain Thai number wording with จุด
parseThaiNumberText('ลบสามจุดหนึ่งสี่หนึ่งห้าเก้า')            // => '-3.14159'
```

### 3. Modular Tree-Shakeable i18n Output (`thai-baht-text/i18n/*`)

Import only the language packs you need — unused locales are never bundled:

```ts
import enBahtText, { enLocale } from 'thai-baht-text/i18n/en'
import zhBahtText, { zhLocale } from 'thai-baht-text/i18n/zh'
import jaBahtText, { jaLocale } from 'thai-baht-text/i18n/ja'
import loBahtText, { loLocale } from 'thai-baht-text/i18n/lo'
import { createI18nFormatter, thLocale } from 'thai-baht-text/i18n'

// Direct single-locale imports
enBahtText(10050)                                  // => 'Ten Thousand Fifty Baht Only'
enBahtText(10050, { britishAnd: true })            // => 'Ten Thousand and Fifty Baht Only'
enBahtText(2.25, { currency: { primary: 'Dollar', primaryPlural: 'Dollars', secondary: 'Cent', secondaryPlural: 'Cents' } })
// => 'Two Dollars and Twenty-Five Cents'

zhBahtText(10050)                                  // => '一万零五十泰铢整'
zhBahtText(10050, { variant: 'financial' })        // => '壹万零伍拾泰铢整'
zhBahtText(1234, { variant: 'financial', script: 'traditional' }) // => '壹仟貳佰參拾肆泰銖整'

jaBahtText(10050)                                  // => '一万五十バーツ'
jaBahtText(10050, { financial: true })             // => '壱萬五拾バーツ'

loBahtText('21.25')                                // => 'ຊາວເອັດບາດຊາວຫ້າສະຕາງ'

// Pure functional multi-locale dispatcher (zero global registry, SSR-safe)
const format = createI18nFormatter({ th: thLocale, en: enLocale, zh: zhLocale, ja: jaLocale, lo: loLocale })
format(10050, 'th')                                // => 'หนึ่งหมื่นห้าสิบบาทถ้วน'
format(10050, 'en')                                // => 'Ten Thousand Fifty Baht Only'
format.number('100.50', 'en')                      // => 'One Hundred Point Five Zero'
```

### 4. Plain Number Reader, Thai Numerals & Opt-In QuickLRU Cache

```ts
import ThaiNumberText from 'thai-baht-text/number'
import { toThaiNumerals, fromThaiNumerals } from 'thai-baht-text/numerals'
import { createThaiBahtText, createCachedConverter } from 'thai-baht-text/cache'
import { parseThaiBahtDecimal } from 'thai-baht-text/parse'

// Plain Thai number wording (decimals read digit-by-digit after จุด)
ThaiNumberText(0)          // => 'ศูนย์'
ThaiNumberText('100.50')   // => 'หนึ่งร้อยจุดห้าศูนย์'
ThaiNumberText(-3.14159)   // => 'ลบสามจุดหนึ่งสี่หนึ่งห้าเก้า'

// Arabic <-> Thai numerals (๐–๙)
toThaiNumerals('1,250.50 บาท')   // => '๑,๒๕๐.๕๐ บาท'
fromThaiNumerals('๑,๒๕๐.๕๐ บาท') // => '1,250.50 บาท'

// Opt-in bounded 2-generation QuickLRU cache (up to ~24.9M ops/sec on hot SKU sets)
const formatInvoice = createThaiBahtText({
  zeroText: 'ศูนย์บาทถ้วน',
  rounding: 'half-up',
  allowSeparators: true,
  cache: { maxSize: 2048, maxKeyLength: 64 },
})
formatInvoice('1,250.50')  // cached!
formatInvoice.size         // => 1
formatInvoice.clear()

// Generic cache wrapper works with ANY converter (parse, enBahtText, zhBahtText, ...)
const cachedParse = createCachedConverter(parseThaiBahtDecimal, { maxSize: 1024 })
```

### 5. CommonJS & Browser CDN

```js
// CommonJS (root keeps callable default + named exports)
const ThaiBahtText = require('thai-baht-text')
const { parseThaiBahtText } = require('thai-baht-text/parse')
const { enBahtText } = require('thai-baht-text/i18n/en')
```

```html
<!-- Browser UMD CDN (standalone root + optional standalone reverse parser) -->
<script src="https://cdn.jsdelivr.net/npm/thai-baht-text@2/dist/thai-baht-text.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/thai-baht-text@2/dist/parse.min.js"></script>
<script>
  const text = ThaiBahtText(12500.25)        // 'หนึ่งหมื่นสองพันห้าร้อยบาทยี่สิบห้าสตางค์'
  const num = parseThaiBahtText(text)        // 12500.25
</script>
```

---

## API Reference

```ts
// Root: 'thai-baht-text'
export type ThaiBahtInput = string | number | bigint
export type RoundingMode = 'truncate' | 'half-up' | 'half-even' | 'ceil' | 'floor'
export type EdRule = 'royal' | 'tens-only'
export function ThaiBahtText(input: ThaiBahtInput, options?: ThaiBahtTextOptions): string
export const THBText: typeof ThaiBahtText
export default ThaiBahtText

// Subpaths:
// 'thai-baht-text/parse'    -> parseThaiBahtText, parseThaiBahtDecimal, parseThaiNumberText
// 'thai-baht-text/number'   -> ThaiNumberText
// 'thai-baht-text/numerals' -> toThaiNumerals, fromThaiNumerals
// 'thai-baht-text/cache'    -> createThaiBahtText, createCachedConverter
// 'thai-baht-text/i18n'     -> createI18nFormatter, thLocale
// 'thai-baht-text/i18n/en'  -> enBahtText, enNumberText, enLocale
// 'thai-baht-text/i18n/zh'  -> zhBahtText, zhNumberText, zhLocale
// 'thai-baht-text/i18n/ja'  -> jaBahtText, jaNumberText, jaLocale
// 'thai-baht-text/i18n/lo'  -> loBahtText, loNumberText, loLocale
```

- **Throws `TypeError`:** Non-numeric types (`null`, `undefined`, booleans, arrays, objects, symbols), non-finite numbers (`NaN`, `Infinity`), empty strings, non-decimal literals (`'0x10'`), unopted commas (`'1,000'` without `allowSeparators: true`), or malformed Thai wording passed to `/parse`.
- **Throws `RangeError`:** Input exceeding safety limits (`1,000` chars / `|exp| > 1,000` forward; `5,000` chars reverse), invalid option enum values, locale scale overflow (`en` > 66 digits, `zh`/`ja` > 48 digits), or `parseThaiBahtText()` exceeding `Number.MAX_SAFE_INTEGER` precision (use `parseThaiBahtDecimal()` or `{ allowUnsafeNumber: true }`).

---

## Thai Reading Rules

This library follows standard Thai place-value grouping in cycles of 6 digits (`ล้าน` = 10⁶) per the Royal Society of Thailand (สำนักงานราชบัณฑิตยสภา):

| Input | Output | Rule Applied |
| :--- | :--- | :--- |
| `0.01` | `หนึ่งสตางค์` | Single-digit 1 reads `หนึ่ง` |
| `0.11` | `สิบเอ็ดสตางค์` | Unit 1 after tens reads `เอ็ด` |
| `0.21` | `ยี่สิบเอ็ดสตางค์` | Tens-place 2 reads `ยี่` |
| `10` | `สิบบาทถ้วน` | Tens-place 1 omits `หนึ่ง` |
| `101` | `หนึ่งร้อยเอ็ดบาทถ้วน` | Unit 1 after higher digit reads `เอ็ด` (`edRule: 'tens-only'` → `หนึ่งร้อยหนึ่งบาทถ้วน`) |
| `1000000` | `หนึ่งล้านบาทถ้วน` | Leading 1 at 10⁶ reads `หนึ่งล้าน` |
| `1000001` | `หนึ่งล้านเอ็ดบาทถ้วน` | Unit 1 after millions reads `เอ็ด` |
| `11000000` | `สิบเอ็ดล้านบาทถ้วน` | Digit 1 at 10⁶ after higher digit reads `เอ็ดล้าน` |
| `1000000000000` | `หนึ่งล้านล้านบาทถ้วน` | Repeats `ล้าน` every 6 digits |
| `12345678988888.50` | `สิบสองล้านสามแสนสี่หมื่นห้าพันหกร้อยเจ็ดสิบแปดล้านเก้าแสนแปดหมื่นแปดพันแปดร้อยแปดสิบแปดบาทห้าสิบสตางค์` | Right-to-left 6-digit chunks: `(12)ล้าน(345,678)ล้าน(988,888)` |

---

## Frequently Asked Questions

**What is the JavaScript/TypeScript equivalent of Excel's `BAHTTEXT` function?**  
`thai-baht-text` (`npm install thai-baht-text` or JSR `@antronic/thai-baht-text`) converts numbers, `BigInt`s, and decimal strings to Thai Baht wording following Royal Society 6-digit rules. For Excel-identical zero & rounding behavior, pass `{ zeroText: 'ศูนย์บาทถ้วน', rounding: 'half-up' }`.

**Can it convert Thai Baht text back into a number (two-way conversion)?**  
Yes — import `parseThaiBahtText` (returns safe JS `number`) or `parseThaiBahtDecimal` (returns exact arbitrary-precision decimal string) from `thai-baht-text/parse`. It supports both strict Royal Society grammar and `{ lenient: true }` for cheques/OCR text with zero overhead on the root bundle.

**Can it output English, Chinese, Japanese, or Lao currency text?**  
Yes — import isolated tree-shakeable locale packs from `thai-baht-text/i18n/en`, `thai-baht-text/i18n/zh` (including formal financial `大写`), `thai-baht-text/i18n/ja`, or `thai-baht-text/i18n/lo`, or combine only the locales you use with `createI18nFormatter` from `thai-baht-text/i18n`.

**How do I handle formatted strings like `'1,250,000.50'` or Thai numerals `'๑,๒๕๐.๕๐'`?**  
Pass `{ allowSeparators: true }` (and `{ thaiNumerals: true }` for `๐–๙`), or convert display digits with `toThaiNumerals` / `fromThaiNumerals` from `thai-baht-text/numerals`.

---

## Roadmap

All planned v2.x roadmap items are now complete in **v2.2.0**:

- [x] Option to return number text without currency units (`thai-baht-text/number` — `ThaiNumberText` with proper `จุด` decimal reading)
- [x] Option to output `'ศูนย์บาทถ้วน'` for zero and sub-satang amounts (`{ zeroText: 'ศูนย์บาทถ้วน' }`)
- [x] Optional rounding modes (`{ rounding: 'truncate' | 'half-up' | 'half-even' | 'ceil' | 'floor' }`)
- [x] Convert digits to/from Thai numerals (`thai-baht-text/numerals` + `{ thaiNumerals: true }`)
- [x] Support `BigInt` input (`ThaiBahtText(9007199254740993n)`)
- [x] Two-way conversion: Thai text → number / exact decimal string (`thai-baht-text/parse`)
- [x] Modular tree-shakeable i18n output (`thai-baht-text/i18n` + `en`, `zh`, `ja`, `lo` + custom currency units)
- [x] Opt-in bounded 2-generation QuickLRU cache (`thai-baht-text/cache`) & stateless safe-int fast-path

---

## Contributing & Development

1. Fork the repository and create a branch from `master`.
2. Add or update unit tests in `tests/unit/*.spec.ts` and `tests/unit/dist.test.mjs`.
3. Run `npm run lint && npm run build && npm test && npm run test:node` (the build enforces strict brotli byte budgets across all 10 entrypoints).
4. Open a pull request describing your change and test results.

<details>
<summary><strong>Development Scripts &amp; Project Structure</strong></summary>

| Command | Description |
| :--- | :--- |
| `npm run lint` | Lint `src`, `tests`, and `scripts` with ESLint 9 |
| `npm run build` | Build CJS, ESM, `.d.ts`, UMD (`root` + `parse`) and enforce brotli size budgets |
| `npm test` | Run Mocha + Chai unit tests with `nyc` coverage (`100%` functions, `>= 95%` branches/lines) |
| `npm run test:node` | Run zero-dependency `node:test` smoke tests against all `dist/` formats & subpaths |
| `npm run bench` | Run Node throughput benchmark across stateless, QuickLRU, reverse parse, and i18n |
| `npm run test:mutation` | Run Stryker mutation testing |
| `npx jsr publish --dry-run` | Validate `jsr.json` multi-entrypoint exports and slow-type checks |

</details>

---

## License

Open-sourced under the [MIT License](https://github.com/antronic/thai-baht-text-js/blob/master/LICENSE).
