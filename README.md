<div align="center">

<a href="https://profile.jirachai.me/thai-baht-text-js/">
  <img src="https://raw.githubusercontent.com/antronic/thai-baht-text-js/master/content/readme-banner.png" alt="Thai Baht Text JS — Zero-dependency TypeScript library converting numbers and numeric strings into Thai Baht currency text following the Royal Society of Thailand 6-digit grouping convention" width="100%" />
</a>

# Thai Baht Text JS (`thai-baht-text`)

Zero-dependency TypeScript library converting numbers and numeric strings into standard Thai Baht currency wording (`บาท`, `ถ้วน`, `สตางค์`) — the JavaScript/TypeScript equivalent of Excel `BAHTTEXT` (แปลงตัวเลขเป็นตัวอักษรบาทไทย) following Royal Society of Thailand 6-digit rules.

**English** · [ภาษาไทย](https://github.com/antronic/thai-baht-text-js/blob/master/README.th.md) · **[Live Playground & Docs ↗](https://profile.jirachai.me/thai-baht-text-js/)** · [API Reference](#api-reference) · [FAQ](#frequently-asked-questions)

[![npm version](https://img.shields.io/npm/v/thai-baht-text?style=flat-square&logo=npm&label=npm&color=cb3837)](https://www.npmjs.com/package/thai-baht-text)
[![JSR version](https://img.shields.io/jsr/v/%40antronic/thai-baht-text?style=flat-square&logo=jsr&label=jsr&color=eab308)](https://jsr.io/@antronic/thai-baht-text)
[![npm downloads](https://img.shields.io/npm/dt/thai-baht-text?style=flat-square&color=0f766e)](https://www.npmjs.com/package/thai-baht-text)
[![CI](https://img.shields.io/github/actions/workflow/status/antronic/thai-baht-text-js/ci.yml?branch=master&style=flat-square&label=CI)](https://github.com/antronic/thai-baht-text-js/actions/workflows/ci.yml)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-0f766e?style=flat-square)](https://github.com/antronic/thai-baht-text-js/blob/master/package.json)
[![License: MIT](https://img.shields.io/badge/license-MIT-161511?style=flat-square)](https://github.com/antronic/thai-baht-text-js/blob/master/LICENSE)

</div>

```ts
import ThaiBahtText from 'thai-baht-text' // or '@antronic/thai-baht-text' on JSR

ThaiBahtText(10050)                 // => 'หนึ่งหมื่นห้าสิบบาทถ้วน'
ThaiBahtText('895.75')              // => 'แปดร้อยเก้าสิบห้าบาทเจ็ดสิบห้าสตางค์'
ThaiBahtText(-250.5)                // => 'ลบสองร้อยห้าสิบบาทห้าสิบสตางค์'
ThaiBahtText('10000000000000001')   // => 'หนึ่งหมื่นล้านล้านเอ็ดบาทถ้วน'
```

---

## At a Glance

- **Royal Society accuracy** — Follows the 6-digit Thai million cycle (`เอ็ด`, `ยี่สิบ`, recurring `ล้าน` every 6 digits).
- **Arbitrary string precision** — Parses decimal strings digit-by-digit without IEEE-754 float loss past `Number.MAX_SAFE_INTEGER`, including scientific notation and negative amounts.
- **Strict input guards** — Rejects malformed strings, commas, non-decimal literals, and non-finite numbers with `TypeError`; enforces safety caps with `RangeError`.
- **Dual-registry distribution** — Published on [npm (`thai-baht-text`)](https://www.npmjs.com/package/thai-baht-text) and [JSR (`@antronic/thai-baht-text`)](https://jsr.io/@antronic/thai-baht-text) with ESM, CJS, UMD, and native TypeScript types.

| Spec | Value |
| :--- | :--- |
| **Runtimes** | Node.js 18+, Deno, Bun, modern browsers |
| **Dependencies** | 0 runtime dependencies |
| **Bundle size (brotli)** | 1.01 kB minified UMD |
| **Bundle size (gzip)** | 1.16 kB minified UMD |
| **Throughput** | 2,304,227 ops/sec on Node.js 24 |
| **AI / Agent docs** | [AGENTS.md](https://github.com/antronic/thai-baht-text-js/blob/master/AGENTS.md) · [llms.txt](https://profile.jirachai.me/thai-baht-text-js/llms.txt) · [llms-full.txt](https://profile.jirachai.me/thai-baht-text-js/llms-full.txt) |

---

## Installation

### From npm

```bash
npm install thai-baht-text
# or
pnpm add thai-baht-text
# or
yarn add thai-baht-text
# or
bun add thai-baht-text
```

### From JSR (Deno, Bun, Node.js)

```bash
# Deno
deno add jsr:@antronic/thai-baht-text

# Bun
bunx jsr add @antronic/thai-baht-text

# Node.js (npm / pnpm / yarn)
npx jsr add @antronic/thai-baht-text
```

---

## Usage

### ESM & TypeScript

```ts
import ThaiBahtText, { THBText } from 'thai-baht-text'

// Integers and satang
ThaiBahtText(10050)     // => 'หนึ่งหมื่นห้าสิบบาทถ้วน'
ThaiBahtText('895.75')  // => 'แปดร้อยเก้าสิบห้าบาทเจ็ดสิบห้าสตางค์'

// Negative amounts
ThaiBahtText(-250.5)    // => 'ลบสองร้อยห้าสิบบาทห้าสิบสตางค์'

// Royal Society 6-digit grouping across multiple million cycles
ThaiBahtText(12345678988888.50)
// => 'สิบสองล้านสามแสนสี่หมื่นห้าพันหกร้อยเจ็ดสิบแปดล้านเก้าแสนแปดหมื่นแปดพันแปดร้อยแปดสิบแปดบาทห้าสิบสตางค์'

// Arbitrary-precision strings past Number.MAX_SAFE_INTEGER (9007199254740991)
ThaiBahtText('9007199254740993')
// => 'เก้าพันเจ็ดล้านหนึ่งแสนเก้าหมื่นเก้าพันสองร้อยห้าสิบสี่ล้านเจ็ดแสนสี่หมื่นเก้าร้อยเก้าสิบสามบาทถ้วน'

// Scientific notation (expanded without float precision loss)
ThaiBahtText('1.2345e2') // => 'หนึ่งร้อยยี่สิบสามบาทสี่สิบห้าสตางค์'
ThaiBahtText(1e21)       // => 'หนึ่งพันล้านล้านล้านบาทถ้วน'

// Named export & legacy v1 alias (THBText) share the same signature
const amount: number | string = 567.01
THBText(amount)          // => 'ห้าร้อยหกสิบเจ็ดบาทหนึ่งสตางค์'
```

### JSR (Deno, Bun, Node.js)

```ts
import ThaiBahtText, { THBText } from '@antronic/thai-baht-text'

ThaiBahtText(10050)      // => 'หนึ่งหมื่นห้าสิบบาทถ้วน'
THBText('895.75')        // => 'แปดร้อยเก้าสิบห้าบาทเจ็ดสิบห้าสตางค์'
```

In Deno, you can also import directly without an install step:

```ts
import { ThaiBahtText } from 'jsr:@antronic/thai-baht-text@2'

ThaiBahtText(-250.5)     // => 'ลบสองร้อยห้าสิบบาทห้าสิบสตางค์'
```

### CommonJS (Node.js)

Both default and named CommonJS exports reference the identical function:

```js
const ThaiBahtText = require('thai-baht-text')
const { ThaiBahtText: toThaiBaht, THBText } = require('thai-baht-text')

console.log(ThaiBahtText(10050))
// => 'หนึ่งหมื่นห้าสิบบาทถ้วน'

console.log(toThaiBaht(-250.5))
// => 'ลบสองร้อยห้าสิบบาทห้าสิบสตางค์'

console.log(THBText('9007199254740993'))
// => 'เก้าพันเจ็ดล้านหนึ่งแสนเก้าหมื่นเก้าพันสองร้อยห้าสิบสี่ล้านเจ็ดแสนสี่หมื่นเก้าร้อยเก้าสิบสามบาทถ้วน'
```

### Browser (CDN — UMD & Native ESM)

**UMD `<script>` tag** registers both `globalThis.ThaiBahtText` and the legacy alias `globalThis.THBText`:

```html
<!DOCTYPE html>
<html lang="th">
  <body>
    <script src="https://cdn.jsdelivr.net/npm/thai-baht-text@2/dist/thai-baht-text.min.js"></script>
    <script>
      console.log(ThaiBahtText(12500.25))
      // => 'หนึ่งหมื่นสองพันห้าร้อยบาทยี่สิบห้าสตางค์'

      console.log(THBText(-250.5))
      // => 'ลบสองร้อยห้าสิบบาทห้าสิบสตางค์'
    </script>
  </body>
</html>
```

**Native ES Module** (zero imports, works directly in modern browsers):

```html
<script type="module">
  import ThaiBahtText from 'https://cdn.jsdelivr.net/npm/thai-baht-text@2/dist/esm/thai-baht-text.js'

  console.log(ThaiBahtText('10000000000000001'))
  // => 'หนึ่งหมื่นล้านล้านเอ็ดบาทถ้วน'
</script>
```

### Practical Recipes

#### Invoice / ERP formatter (strip commas & explicit zero wording)

```ts
import ThaiBahtText from 'thai-baht-text'

export function formatInvoiceBaht(input: number | string): string {
  const normalized = typeof input === 'string' ? input.replace(/,/g, '').trim() : input
  return ThaiBahtText(normalized) || 'ศูนย์บาทถ้วน'
}

formatInvoiceBaht('1,250,000.50') // => 'หนึ่งล้านสองแสนห้าหมื่นบาทห้าสิบสตางค์'
formatInvoiceBaht(0)              // => 'ศูนย์บาทถ้วน'
formatInvoiceBaht('-1,500.25')    // => 'ลบหนึ่งพันห้าร้อยบาทยี่สิบห้าสตางค์'
```

#### Safe form-input wrapper (catch `TypeError` & `RangeError`)

```ts
import ThaiBahtText from 'thai-baht-text'

export function tryThaiBahtText(input: unknown): string | null {
  if (typeof input !== 'string' && typeof input !== 'number') {
    return null
  }
  try {
    return ThaiBahtText(input)
  } catch (error) {
    if (error instanceof TypeError || error instanceof RangeError) {
      return null
    }
    throw error
  }
}

tryThaiBahtText('895.75') // => 'แปดร้อยเก้าสิบห้าบาทเจ็ดสิบห้าสตางค์'
tryThaiBahtText(0)        // => ''
tryThaiBahtText('1,000')  // => null
tryThaiBahtText('abc')    // => null
```

### More Examples

| Format | File |
| :--- | :--- |
| CommonJS (Node.js) | [example/example_es5.js](https://github.com/antronic/thai-baht-text-js/blob/master/example/example_es5.js) |
| ES Module (`.mjs`) | [example/example_es6.mjs](https://github.com/antronic/thai-baht-text-js/blob/master/example/example_es6.mjs) |
| Browser UMD (CDN HTML) | [example/example_umd/index_git.html](https://github.com/antronic/thai-baht-text-js/blob/master/example/example_umd/index_git.html) |
| Browser UMD (local script) | [example/example_umd/example_umd.js](https://github.com/antronic/thai-baht-text-js/blob/master/example/example_umd/example_umd.js) |

---

## API Reference

```ts
export function ThaiBahtText(input: string | number): string
export const THBText: (input: string | number) => string // legacy v1 alias
export default ThaiBahtText
```

Browser UMD builds also attach `ThaiBahtText` and `THBText` to `globalThis` (`window`).

- **Parameters (`input: number | string`):** Finite base-10 numeric value or decimal string. Leading/trailing whitespace is trimmed; optional leading `+`/`-`, decimal fraction, and `e`/`E` exponent are supported.
- **Returns (`string`):** Thai Baht wording with `บาท`, `ถ้วน`, and/or `สตางค์`. Negative amounts are prefixed with `ลบ`. Zero and sub-satang amounts (`< 0.01`) return `''`.
- **Throws `TypeError`:**
  - Non-string and non-number inputs (`null`, `undefined`, booleans, arrays, objects, symbols)
  - Non-finite numbers (`NaN`, `Infinity`, `-Infinity`)
  - Empty or whitespace-only strings (`''`, `'   '`)
  - Non-decimal literals (`'0x10'`, `'0b101'`, `'0o10'`), commas (`'1,000'`), or malformed decimal syntax (`'10a'`, `'000e'`)
- **Throws `RangeError`:**
  - Trimmed input length exceeds 1,000 characters
  - Scientific-notation exponent exceeds `|exp| > 1000`

---

## How It Works

![Thai Baht Text JS Conversion Flow — 4-step pipeline validating 1234567.255, truncating to 2 decimals, applying Royal Society 6-digit Thai rules, and attaching currency units](https://raw.githubusercontent.com/antronic/thai-baht-text-js/master/content/conversion-flow.svg)

A single forward pass over ASCII digit characters validates base-10 input, expands exponents without floating-point casts, groups digits in 6-digit Thai million cycles, and attaches currency units (`ลบ`, `บาท`, `ถ้วน`, `สตางค์`).

---

## Thai Reading Rules

This library follows standard Thai place-value grouping in cycles of 6 digits (`ล้าน` = 10⁶) per the Royal Society of Thailand (สำนักงานราชบัณฑิตยสภา):

| Input | Output | Rule Applied |
| :--- | :--- | :--- |
| `0.01` | `หนึ่งสตางค์` | Single-digit 1 reads `หนึ่ง` |
| `0.11` | `สิบเอ็ดสตางค์` | Unit 1 after tens reads `เอ็ด` |
| `0.21` | `ยี่สิบเอ็ดสตางค์` | Tens-place 2 reads `ยี่` |
| `10` | `สิบบาทถ้วน` | Tens-place 1 omits `หนึ่ง` |
| `101` | `หนึ่งร้อยเอ็ดบาทถ้วน` | Unit 1 in multi-digit number reads `เอ็ด` |
| `1000000` | `หนึ่งล้านบาทถ้วน` | Leading 1 at 10⁶ reads `หนึ่งล้าน` |
| `1000001` | `หนึ่งล้านเอ็ดบาทถ้วน` | Unit 1 after millions reads `เอ็ด` |
| `11000000` | `สิบเอ็ดล้านบาทถ้วน` | Digit 1 at 10⁶ after higher digit reads `เอ็ดล้าน` |
| `1000000000000` | `หนึ่งล้านล้านบาทถ้วน` | Repeats `ล้าน` every 6 digits |
| `12345678988888.50` | `สิบสองล้านสามแสนสี่หมื่นห้าพันหกร้อยเจ็ดสิบแปดล้านเก้าแสนแปดหมื่นแปดพันแปดร้อยแปดสิบแปดบาทห้าสิบสตางค์` | Groups right-to-left: `(12)ล้าน(345,678)ล้าน(988,888)` |

---

## Edge Cases & Safeguards

| Case | Input | Output | Behavior |
| :--- | :--- | :--- | :--- |
| **Decimal truncation** | `0.255` | `'ยี่สิบห้าสตางค์'` | Truncates past 2 decimals (v2.x compatibility) |
| **Zero & sub-satang** | `0.009` | `''` | Empty string (never bare `'ลบ'` for `-0`) |
| **Negative amount** | `-250.5` | `'ลบสองร้อยห้าสิบบาทห้าสิบสตางค์'` | Prefixes valid non-zero amounts with `'ลบ'` |
| **Accepted formatting** | `' +100 '` | `'หนึ่งร้อยบาทถ้วน'` | Trims spaces; allows `+`, `.5`, and `123.` |
| **Scientific notation** | `1e21` | `'หนึ่งพันล้านล้านล้านบาทถ้วน'` | Expands digits without float precision loss |
| **Past `MAX_SAFE_INTEGER`** | `'10000000000000001'` | `'หนึ่งหมื่นล้านล้านเอ็ดบาทถ้วน'` | Pass as string for exact digit-by-digit conversion |
| **Comma-formatted string** | `'1,000'` | Throws `TypeError` | Strip commas before calling (see [Practical Recipes](#practical-recipes)) |
| **Non-decimal / invalid** | `'0x10'` | Throws `TypeError` | Strict finite base-10 validation |
| **Overlong input** | `'1'.repeat(1001)` | Throws `RangeError` | Caps trimmed length at 1,000 characters |
| **Huge exponent** | `'1e1001'` | Throws `RangeError` | Caps scientific exponent at `\|exp\| <= 1000` |

---

## Frequently Asked Questions

**What is the JavaScript/TypeScript equivalent of Excel's `BAHTTEXT` function?**  
`thai-baht-text` (`npm install thai-baht-text` or JSR `@antronic/thai-baht-text`) converts numbers and decimal strings to Thai Baht text using Royal Society of Thailand 6-digit grouping. For v2.x compatibility, zero and sub-satang amounts (`< 0.01`) return `""` (use `ThaiBahtText(n) || 'ศูนย์บาทถ้วน'` for explicit zero wording) and decimals past 2 places are truncated (pass `n.toFixed(2)` if half-up rounding is required).

**How do I convert amounts larger than `Number.MAX_SAFE_INTEGER`?**  
Pass the amount as a decimal string — e.g. `ThaiBahtText('9007199254740993')` or `ThaiBahtText('10000000000000001')`. Strings are parsed digit-by-digit without floating-point casts up to 1,000 characters.

**How do I handle formatted numbers with commas like `'1,250,000.50'`?**  
Strip commas before calling so strict input validation passes: `ThaiBahtText(input.replace(/,/g, '').trim()) || 'ศูนย์บาทถ้วน'` (see [Practical Recipes](#practical-recipes)).

**Does it work in React, Next.js, Vue, Deno, Bun, and browsers?**  
Yes. It has zero runtime dependencies, uses no Node-specific globals, and ships ESM, CommonJS, UMD, and `.d.ts` declarations on both npm and JSR.

---

## Roadmap

See past releases in [GitHub Releases](https://github.com/antronic/thai-baht-text-js/releases). Planned enhancements:

- [ ] Option to return number text without currency units (`บาท` / `สตางค์`)
- [ ] Option to output `'ศูนย์บาทถ้วน'` for zero and sub-satang amounts
- [ ] Optional rounding mode (truncate vs. half-up)
- [ ] Convert digits to Thai numerals (`๐-๙`)
- [ ] Support `BigInt` input

---

## Contributing & Development

Contributions, bug reports, and pull requests are welcome!

1. Fork the repository and create a branch from `master`.
2. Add or update unit tests in `tests/unit/thai-baht-text.spec.ts` (and `tests/unit/dist.test.mjs` for export or bundle changes).
3. Run `npm run lint && npm run build && npm run test:node && npm test` so lint, tests, and `dist/` stay in sync with `src/`.
4. Open a pull request describing your change and test results.

Found a bug or have a feature request? [Open an issue](https://github.com/antronic/thai-baht-text-js/issues).

<details>
<summary><strong>Development Scripts &amp; Project Structure</strong></summary>

### Scripts

| Command | Description |
| :--- | :--- |
| `npm run lint` | Lint `src`, `tests`, and `scripts` with ESLint 9 |
| `npm run build` | Build CJS, ESM, `.d.ts`, UMD, and minified bundles into `dist/` |
| `npm run test:node` | Run zero-dependency `node:test` smoke tests against `dist/` |
| `npm test` | Run Mocha unit tests with `nyc` code coverage |
| `npm run test-mocha` | Run unit tests directly via `ts-mocha` |
| `npm run test:watch` | Run tests in watch mode |
| `npm run test:mutation` | Run Stryker mutation testing |
| `npx jsr publish --dry-run` | Validate `jsr.json` and dry-run JSR publishing |

### Project Structure

```text
thai-baht-text-js/
├── src/thai-baht-text.ts             # Core TypeScript implementation (single source of truth)
├── scripts/build.mjs                 # Zero-dep build script (CJS, ESM, .d.ts, UMD, minified)
├── tests/unit/
│   ├── thai-baht-text.spec.ts        # Mocha + Chai unit tests
│   └── dist.test.mjs                 # Zero-dep node:test smoke tests for dist/
├── dist/                             # Built CJS, ESM, UMD, minified bundle, source maps & .d.ts
├── docs/                             # Interactive GitHub Pages docs, sitemap.xml, llms.txt & llms-full.txt
├── example/                          # CommonJS, ESM, and browser UMD examples
├── content/                          # README banner & conversion flow diagram SVG
├── .github/workflows/                # CI, GitHub Pages, and npm/JSR publish workflows
├── AGENTS.md                         # AI coding agent guide & repository invariants
├── context7.json                     # Context7 AI documentation indexing config
├── README.md                         # English documentation
├── README.th.md                      # Thai documentation (คู่มือภาษาไทย)
├── jsr.json                          # JSR package manifest
├── eslint.config.mjs                 # ESLint 9 flat config
├── tsconfig.json                     # TypeScript config (CJS + declarations)
├── tsconfig.esm.json                 # TypeScript config (ESM build)
└── package.json                      # Scripts & npm package metadata
```

</details>

---

## License

Open-sourced under the [MIT License](https://github.com/antronic/thai-baht-text-js/blob/master/LICENSE).
