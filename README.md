<div align="center">

**English** · [ภาษาไทย](./README.th.md)

# Thai Baht Text JS

Convert numbers into Thai Baht currency text — zero runtime dependencies, written in TypeScript, works in both Node.js and browsers.

[![NPM Download](https://img.shields.io/npm/dt/thai-baht-text.svg?style=flat-square)](https://www.npmjs.com/package/thai-baht-text)
[![NPM Version](https://img.shields.io/npm/v/thai-baht-text.svg?style=flat-square)](https://www.npmjs.com/package/thai-baht-text)
[![codecov](https://img.shields.io/codecov/c/github/antronic/thai-baht-text-js.svg?style=flat-square)](https://codecov.io/gh/antronic/thai-baht-text-js)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg?style=flat-square)](https://opensource.org/licenses/MIT)
![Built With TypeScript](https://flat.badgen.net/badge/Built%20With/TypeScript/blue)
![Zero Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg?style=flat-square)

![Thai Baht Text JS](./content/thai-baht-text-cover-1.jpg)

```js
ThaiBahtText(10050)     // => 'หนึ่งหมื่นห้าสิบบาทถ้วน'
ThaiBahtText('895.75')  // => 'แปดร้อยเก้าสิบห้าบาทเจ็ดสิบห้าสตางค์'
```

</div>

---

## Table of Contents

- [Overview](#overview)
- [How It Works](#how-it-works)
- [Installation](#installation)
- [Quick Start & Usage](#quick-start--usage)
  - [CommonJS (Node.js)](#commonjs-nodejs)
  - [ES Modules (ESM)](#es-modules-esm)
  - [TypeScript](#typescript)
  - [Browser (UMD / CDN)](#browser-umd--cdn)
  - [More Examples](#more-examples)
- [API Reference](#api-reference)
- [Thai Reading Rules](#thai-reading-rules)
- [Edge Cases & Known Limitations](#edge-cases--known-limitations)
- [Development](#development)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

**Thai Baht Text JS** converts numeric amounts (passed as `number` or numeric `string`) into standard Thai currency wording following the 6-digit grouping convention of the Royal Society of Thailand (สำนักงานราชบัณฑิตยสภา).

| Feature | Details |
| :--- | :--- |
| **Version / Node** | `v2.1.0` · Node.js `>= 18` (tested `18`, `20`, `22`, `24`) |
| **Runtime dependencies** | `0` (pure ESM TypeScript + CJS/UMD builds) |
| **Bundle size** (`dist/thai-baht-text.min.js`) | `2.22 KB` raw · `1.16 KB` gzip · `1.01 KB` brotli |
| **Throughput** (500k calls, Node v24) | `2,304,227 ops/sec` (`7.04×` faster than `v2.0.6`) |
| **Registries** | [npm (`thai-baht-text`)](https://www.npmjs.com/package/thai-baht-text) · [JSR (`@antronic/thai-baht-text`)](https://jsr.io/@antronic/thai-baht-text) |
| **AI-friendly docs** | [AGENTS.md](./AGENTS.md) · [docs/llms.txt](./docs/llms.txt) · [Interactive Docs](./docs/index.html) |

> [!TIP]
> Looking for Thai documentation? Read the full guide in **[README.th.md (คู่มือภาษาไทย)](./README.th.md)**.

---

## How It Works

![Thai Baht Text JS Conversion Flow](./content/conversion-flow.svg)

```mermaid
flowchart LR
    A["Input<br/>number | string"] --> B{"Valid number?"}
    B -- No --> E["Throw TypeError"]
    B -- Yes --> C["Split integer & satang<br/>(truncate to 2 decimals)"]
    C --> D["Group digits by 6<br/>(สิบ · ร้อย · พัน · หมื่น · แสน · ล้าน)"]
    D --> F["Apply Thai wording<br/>(1 → เอ็ด, 20 → ยี่สิบ)"]
    F --> G{"Has satang?"}
    G -- No --> H["...บาทถ้วน"]
    G -- Yes --> I["...บาท...สตางค์"]
```

---

## Installation

Install from npm with your preferred package manager:

```bash
# npm
npm install thai-baht-text

# yarn
yarn add thai-baht-text

# JSR (Deno / Bun / Node)
npx jsr add @antronic/thai-baht-text
```

---

## Quick Start & Usage

### CommonJS (Node.js)

```js
const ThaiBahtText = require('thai-baht-text')

console.log(ThaiBahtText(10050))
// หนึ่งหมื่นห้าสิบบาทถ้วน

console.log(ThaiBahtText(12345678988888.50))
// สิบสองล้านสามแสนสี่หมื่นห้าพันหกร้อยเจ็ดสิบแปดล้านเก้าแสนแปดหมื่นแปดพันแปดร้อยแปดสิบแปดบาทห้าสิบสตางค์
```

> [!TIP]
> In `v2.1.0`, both default (`const ThaiBahtText = require('thai-baht-text')`) and named (`const { ThaiBahtText, THBText } = require('thai-baht-text')`) CommonJS imports work identically.

### ES Modules (ESM)

```js
import ThaiBahtText from 'thai-baht-text'

console.log(ThaiBahtText(10050))
// หนึ่งหมื่นห้าสิบบาทถ้วน

console.log(ThaiBahtText('12500.25'))
// หนึ่งหมื่นสองพันห้าร้อยบาทยี่สิบห้าสตางค์
```

### TypeScript

```ts
import ThaiBahtText from 'thai-baht-text'

const price: number = 567.01
const label: string = ThaiBahtText(price)
// ห้าร้อยหกสิบเจ็ดบาทหนึ่งสตางค์
```

### Browser (UMD / CDN)

Load the prebuilt UMD bundle directly in HTML. It registers both `window.ThaiBahtText` and the legacy alias `window.THBText`:

```html
<!DOCTYPE html>
<html lang="th">
  <body>
    <script src="https://cdn.jsdelivr.net/npm/thai-baht-text/dist/thai-baht-text.min.js"></script>
    <script>
      console.log(ThaiBahtText(12500.25))
      // หนึ่งหมื่นสองพันห้าร้อยบาทยี่สิบห้าสตางค์

      console.log(THBText(12500.25))
      // หนึ่งหมื่นสองพันห้าร้อยบาทยี่สิบห้าสตางค์
    </script>
  </body>
</html>
```

### More Examples

| Format | File |
| :--- | :--- |
| CommonJS (Node.js) | [example/example_es5.js](./example/example_es5.js) |
| ES Module (`.mjs`) | [example/example_es6.mjs](./example/example_es6.mjs) |
| Browser UMD (CDN) | [example/example_umd/index_git.html](./example/example_umd/index_git.html) |
| Browser UMD (script) | [example/example_umd/example_umd.js](./example/example_umd/example_umd.js) |

---

## API Reference

### `ThaiBahtText(input)`

Converts a numeric value into Thai Baht currency text.

| Parameter | Type | Description |
| :--- | :--- | :--- |
| `input` | `number \| string` | Numeric amount to convert (e.g. `100`, `'100.50'`). |

| Returns | Description |
| :--- | :--- |
| `string` | Thai text representation with `บาท`, `ถ้วน`, and/or `สตางค์`. |

| Throws | Condition |
| :--- | :--- |
| `TypeError` | When `isNaN(Number(`${input}`))` is `true` (e.g. `'10a'`, `'000e'`, `NaN`, `null`, `undefined`, `{}`). |

---

## Thai Reading Rules

This library follows standard Thai place-value grouping in cycles of 6 digits (`ล้าน` = `10⁶`):

| Input | Output | Rule Applied |
| :--- | :--- | :--- |
| `0.01` | `หนึ่งสตางค์` | Single-digit `1` is read `หนึ่ง` |
| `0.11` | `สิบเอ็ดสตางค์` | Unit-place `1` after tens is read `เอ็ด` |
| `0.21` | `ยี่สิบเอ็ดสตางค์` | Tens-place `2` is read `ยี่` |
| `101` | `หนึ่งร้อยเอ็ดบาทถ้วน` | Unit-place `1` in multi-digit number is read `เอ็ด` |
| `1000000` | `หนึ่งล้านบาทถ้วน` | Leading `1` at `10⁶` is read `หนึ่งล้าน` |
| `1000001` | `หนึ่งล้านเอ็ดบาทถ้วน` | Unit-place `1` after millions is read `เอ็ด` |
| `11000000` | `สิบเอ็ดล้านบาทถ้วน` | `1` at `10⁶` after a higher digit is read `เอ็ดล้าน` |
| `1000000000000` | `หนึ่งล้านล้านบาทถ้วน` | Repeats `ล้าน` every 6 digits |
| `12345678988888.50` | `สิบสองล้านสามแสนสี่หมื่นห้าพันหกร้อยเจ็ดสิบแปดล้านเก้าแสนแปดหมื่นแปดพันแปดร้อยแปดสิบแปดบาทห้าสิบสตางค์` | Groups as `(12,345,678)ล้าน(988,888)` |

---

## Edge Cases & Known Limitations

The table below reflects the **verified runtime behavior of `v2.1.0`**:

| Case | Example Input | `v2.1.0` Output | Notes |
| :--- | :--- | :--- | :--- |
| **Decimal truncation** | `0.255`, `0.999` | `'ยี่สิบห้าสตางค์'`, `'เก้าสิบเก้าสตางค์'` | Truncates after 2 decimal places (`v2.x` compatibility). |
| **Zero & sub-satang** | `0`, `-0`, `0.009`, `1e-7` | `''` (empty string) | Preserves `v2.x` compatibility (never returns bare `'ลบ'`). |
| **Negative numbers** | `-1`, `-0.25`, `-.5` | `'ลบหนึ่งบาทถ้วน'`, `'ลบยี่สิบห้าสตางค์'`, `'ลบห้าสิบสตางค์'` | Fixed in `v2.1.0`. |
| **Empty / whitespace / `[]`** | `''`, `'   '`, `[]` | Throws `TypeError` | Strict decimal regex validation. |
| **`Infinity` / `-Infinity` / `0x10`** | `Infinity`, `'0x10'`, `'0b101'` | Throws `TypeError` | Rejects non-finite and non-decimal prefixes. |
| **Scientific notation** | `'1e2'`, `'1.2345e2'`, `1e21` | `'หนึ่งร้อยบาทถ้วน'`, `'หนึ่งร้อยยี่สิบสามบาทสี่สิบห้าสตางค์'`, `'หนึ่งพันล้านล้านล้านบาทถ้วน'` | Expanded without float precision loss. |
| **Beyond `MAX_SAFE_INTEGER`** | `'9007199254740993'` | Ends in `...เก้าร้อยเก้าสิบสามบาทถ้วน` | Exact digit-by-digit conversion. |
| **Overlong / huge exponent** | `'1'.repeat(1001)`, `'1e1001'` | Throws `RangeError` | Safety cap (`MAX_INPUT_LENGTH = 1000`, `MAX_EXPONENT = 1000`). |
| **Comma-formatted strings** | `'1,000'` | Throws `TypeError` | Strip commas (`.replace(/,/g, '')`) before calling. |

<details>
<summary><strong>Example input guard wrapper (recommended for production apps)</strong></summary>

```js
const ThaiBahtText = require('thai-baht-text')

function safeThaiBahtText(input) {
  const num = Number(typeof input === 'string' ? input.trim() : input)
  if (input === '' || !Number.isFinite(num) || Math.abs(num) > Number.MAX_SAFE_INTEGER) {
    throw new RangeError('Expected a finite safe number')
  }
  if (num === 0) return 'ศูนย์บาทถ้วน'
  return num < 0 ? `ลบ${ThaiBahtText(Math.abs(num))}` : ThaiBahtText(num)
}
```

</details>

---

## Development

### Scripts

| Command | Description |
| :--- | :--- |
| `npm test` | Run Mocha unit tests with `nyc` code coverage |
| `npm run test-mocha` | Run unit tests directly via `ts-mocha` |
| `npm run test:watch` | Run tests in watch mode |
| `npm run test:mutation` | Run Stryker mutation testing |
| `npm run build` | Compile TypeScript (`dist/thai-baht-text.js`) and minify (`dist/thai-baht-text.min.js`) |

### Project Structure

```text
thai-baht-text-js/
├── src/thai-baht-text.ts         # Core TypeScript implementation
├── tests/unit/thai-baht-text.spec.ts  # Mocha + Chai unit tests
├── dist/                         # Compiled & minified UMD output + source map
├── example/                      # CommonJS, ESM, and browser UMD examples
├── content/                      # README cover image & conversion flow SVG
├── index.d.ts                    # TypeScript declaration file
├── tsconfig.json                 # TypeScript compiler config
└── package.json                  # Scripts & package metadata
```

---

## Roadmap

- [ ] Return number text without currency unit (option flag)
- [ ] Convert digits to Thai numerals (`๐-๙`)
- [ ] Zero (`ศูนย์บาทถ้วน`), negative (`ลบ...`), and strict finite-input validation
- [ ] Optional rounding mode (truncate vs half-up)
- [ ] Fix CommonJS named exports (`ThaiBahtText`, `THBText`, `default`)
- [ ] Support arbitrary-precision numeric strings (`> Number.MAX_SAFE_INTEGER`) and `BigInt`

---

## Contributing

Contributions, bug reports, and pull requests are welcome!

1. Fork the repository and create a branch from `develop` (or `master`).
2. Add or update unit tests in `tests/unit/thai-baht-text.spec.ts`.
3. Run `npm test && npm run build` so `dist/` stays in sync with `src/`.
4. Open a pull request describing the change and test results.

Found a bug or have a feature request? [Open an issue](https://github.com/antronic/thai-baht-text-js/issues).

---

## License

Open-sourced under the [MIT License](https://opensource.org/licenses/MIT).

<details>
<summary>Search Keywords / คำค้นหา</summary>

แปลงเลขเป็นบาทไทย, แปลงเลขเงินไทย, แปลงตัวเลขเป็นตัวอักษรภาษาไทย, แปลงจำนวนเงินเป็นข้อความ, thai baht text javascript, thai baht text js, thai-baht-text typescript, convert number to thai baht text

</details>
