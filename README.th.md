<div align="center">

<a href="https://profile.jirachai.me/thai-baht-text-js/th/">
  <img src="https://raw.githubusercontent.com/antronic/thai-baht-text-js/master/content/readme-banner.png" alt="Thai Baht Text JS — ไลบรารี TypeScript ไร้ dependency แปลงตัวเลขและข้อความบาทไทยไป-กลับ พร้อมรองรับหลายภาษา (i18n) ตามหลักราชบัณฑิตยสภา" width="100%" />
</a>

[English](https://github.com/antronic/thai-baht-text-js/blob/master/README.md) · **ภาษาไทย**

# Thai Baht Text JS (`thai-baht-text`)

ไลบรารี TypeScript ไร้ runtime dependency สำหรับแปลงตัวเลข `BigInt` และสตริงตัวเลข **ไป-กลับ** กับข้อความจำนวนเงินบาทไทย (`บาท`, `ถ้วน`, `สตางค์`) ตามหลักสำนักงานราชบัณฑิตยสภา พร้อมโมดูลแปลงหลายภาษา (`en`, `zh`, `ja`, `lo`), แปลงตัวเลขล้วน (`จุด`), เลขไทย (`๐–๙`) และแคช QuickLRU แบบ opt-in

**[ทดลองใช้งานบนเว็บ (Live Playground) ↗](https://profile.jirachai.me/thai-baht-text-js/th/)** · [ทำไมไม่ควรเขียนเอง](#why-use) · [Benchmark & Profiling](#profiling) · [Subpaths](#subpath-exports) · [API Reference](#api-reference) · [คำถามที่พบบ่อย](#faq)

[![npm version](https://img.shields.io/npm/v/thai-baht-text?style=flat-square&logo=npm&label=npm&color=cb3837)](https://www.npmjs.com/package/thai-baht-text)
[![JSR version](https://img.shields.io/jsr/v/%40antronic/thai-baht-text?style=flat-square&logo=jsr&label=jsr&color=eab308)](https://jsr.io/@antronic/thai-baht-text)
[![npm downloads](https://img.shields.io/npm/dt/thai-baht-text?style=flat-square&color=0f766e)](https://www.npmjs.com/package/thai-baht-text)
[![CI](https://img.shields.io/github/actions/workflow/status/antronic/thai-baht-text-js/ci.yml?branch=master&style=flat-square&label=CI)](https://github.com/antronic/thai-baht-text-js/actions/workflows/ci.yml)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-0f766e?style=flat-square)](https://github.com/antronic/thai-baht-text-js/blob/master/package.json)
[![License: MIT](https://img.shields.io/badge/license-MIT-161511?style=flat-square)](https://github.com/antronic/thai-baht-text-js/blob/master/LICENSE)

</div>

```ts
import ThaiBahtText from 'thai-baht-text'                      // Core ขนาดเล็กพิเศษ 1.67 kB brotli
import { parseThaiBahtText, parseThaiBahtDecimal } from 'thai-baht-text/parse'
import enBahtText from 'thai-baht-text/i18n/en'
import zhBahtText from 'thai-baht-text/i18n/zh'

ThaiBahtText(10050)                                            // => 'หนึ่งหมื่นห้าสิบบาทถ้วน'
ThaiBahtText(0.255, { rounding: 'half-up' })                   // => 'ยี่สิบหกสตางค์'
ThaiBahtText(9007199254740993n)                                // => 'เก้าพันเจ็ดล้าน...เก้าสิบสามบาทถ้วน'

// แปลงกลับ (ข้อความภาษาไทย -> ตัวเลข หรือสตริงทศนิยมแม่นยำไม่เสียหลัก)
parseThaiBahtText('หนึ่งหมื่นห้าสิบบาทถ้วน')                    // => 10050
parseThaiBahtDecimal('หนึ่งหมื่นล้านล้านเอ็ดบาทถ้วน')           // => '10000000000000001'

// แปลงหลายภาษาแบบ tree-shakeable (ไม่เพิ่มขนาดให้ root bundle แม้แต่ไบต์เดียว)
enBahtText(10050)                                              // => 'Ten Thousand Fifty Baht Only'
zhBahtText(10050, { variant: 'financial' })                    // => '壹万零伍拾泰铢整'
```

---

<a id="why-use"></a>

## ทำไมควรใช้ `thai-baht-text` แทนที่จะเขียนเอง (แม้จะให้ AI Agent ช่วยเขียน)?

การแปลงตัวเลขเป็นข้อความบาทไทยดูเผิน ๆ เหมือนฟังก์ชันสั้น ๆ แค่ 30 บรรทัด หรือสั่งให้ AI Coding Agent ช่วยเจนให้แป๊บเดียวก็เสร็จ แต่ในงานจริง โค้ดที่เขียนเองหรือให้ AI เจนสดมักจะพลาดตรงจุดละเอียดอ่อนที่ไปโผล่บนใบแจ้งหนี้ ใบกำกับภาษี หรือเช็คจริง:

- **ภาษาไทยจัดกลุ่มทีละ 6 หลัก ไม่ใช่ทีละ 3 หลักตามคอมม่า** — ฟังก์ชันที่เขียนเองหรือที่ AI เจนให้มักแบ่งทีละพันหรือหยุดแค่หลักพันล้าน ทำให้ยอดระดับล้านล้านอย่าง `12,345,678,988,888.50` อ่านผิดเงียบ ๆ (ที่ถูกต้องต้องแบ่งจากขวาไปซ้ายทีละ 6 หลักเป็น `(12)ล้าน(345,678)ล้าน(988,888)`)
- **กฎราชบัณฑิตยสภามีข้อยกเว้นซ่อนอยู่หลายจุด** — `101` อ่านว่า `หนึ่งร้อยเอ็ด`, `1,000,001` อ่านว่า `หนึ่งล้านเอ็ด`, `11,000,000` อ่านว่า `สิบเอ็ดล้าน` (`เอ็ดล้าน` ไม่ใช่ `หนึ่งล้าน`), `21` อ่านว่า `ยี่สิบเอ็ด` ส่วน `0.01` อ่าน `หนึ่งสตางค์` แต่ `0.11` อ่าน `สิบเอ็ดสตางค์` แม้แต่ AI Agent เก่ง ๆ ก็มักพลาดอย่างน้อยหนึ่งกรณีเมื่อเขียนจากศูนย์
- **เลขทศนิยม floating-point ทำสตางค์เพี้ยนแบบไม่รู้ตัว** — การแปลงผ่าน `Number()`, `parseFloat()` หรือ `Math.floor(n * 100)` ทำให้ `0.29 * 100` กลายเป็น `28.999999999999996`, พังกับเลขยกกำลัง (`1e21`, `1e-7`) และสูญเสียหลักกับยอดเกิน `Number.MAX_SAFE_INTEGER` (`9007199254740993`)
- **อินพุตผิดไม่ควรหลุดไปพิมพ์ `"NaNบาทถ้วน"` บนใบกำกับภาษี** — ฟังก์ชันเฉพาะกิจมักไม่กัน `""`, `"0x10"`, `Infinity` หรือสตริงยาวผิดปกติที่ทำให้ API ค้างได้
- **โจทย์ระบบบัญชีจริงมักงอกเพิ่มเสมอ** — พอขึ้นระบบจริงไม่นานก็จะมีโจทย์ปัดเศษ `half-up`/`half-even` แบบทดหลัก, แสดง `'ศูนย์บาทถ้วน'` เมื่อยอดเป็นศูนย์, เลขไทย (`๐–๙`), แปลงข้อความเช็ค/OCR กลับเป็นตัวเลข หรือออกเอกสารหลายภาษา (อังกฤษ, จีนการเงิน `大写`, ญี่ปุ่น, ลาว)

ด้วยขนาดเพียง **1.67 kB brotli** และ **0 runtime dependencies** คุณได้ไลบรารีที่ผ่านการ fuzz-test ถึง **1,167,053** กรณี (`0` ข้อผิดพลาด), ผ่าน mutation testing และทดสอบ Profiling จริงถึงระดับคอนเทนเนอร์ `10 MiB` ไม่ว่าคุณจะเขียนโค้ดเองหรือใช้ AI Coding Agent ช่วยสร้างระบบ การติดตั้ง `thai-baht-text` ใช้คำสั่งเดียวและช่วยไม่ต้องดูแลโค้ดแปลงเงินที่เปราะบางเอง

---

## ภาพรวม

- **Root ขนาดเล็กพิเศษ + แยก Subpath 10 ตัวแบบ Tree-shakeable** — ตั้งค่า `"sideEffects": false` ครบทั้ง npm และ JSR ทำให้ core `thai-baht-text` เล็กเพียง **1.67 kB (`1,715 B`) brotli** โดยไม่บวมจากโมดูล `parse`, `i18n/*`, `cache`, `number` หรือ `numerals`
- **แปลงสองทาง (`thai-baht-text/parse`)** — แปลงข้อความบาทไทยและตัวเลขที่มี `จุด` กลับเป็นตัวเลขหรือสตริงทศนิยมแบบ O(n) ไม่ใช้ regex ด้วยตาราง 2-codepoint แบบไร้การชน รองรับทั้งโหมดเข้มงวดตามราชบัณฑิตยสภา และโหมด `lenient: true` สำหรับเช็ค/OCR
- **รองรับหลายภาษา (`thai-baht-text/i18n/*`)** — พร้อมใช้งานสำหรับ **ไทย (`th`)**, **อังกฤษ (`en`)**, **จีน (`zh` ตัวย่อ/ตัวเต็ม/ตัวเลขการเงิน `大写`)**, **ญี่ปุ่น (`ja` ปกติและ `大字`)** และ **ลาว (`lo`)** พร้อมกำหนดชื่อสกุลเงินเองได้ (`USD`, `EUR` ฯลฯ)
- **ครบทุกฟีเจอร์การเงินและประสิทธิภาพสูง** — รองรับ `BigInt`, `zeroText`, โหมดปัดเศษ 5 แบบ (`truncate`, `half-up`, `half-even`, `ceil`, `floor`), `allowSeparators`, `thaiNumerals`, แปลงตัวเลขล้วน (`ThaiNumberText`) และแคช 2-Generation QuickLRU ที่ทำความเร็วสูงสุด **22.8M ops/sec**

| คุณสมบัติ | ผลวัดจริง (v2.2.0, Node v24.22.3) |
| :--- | :--- |
| **สภาพแวดล้อมที่รองรับ** | Node.js 18+, Deno, Bun, edge/serverless และเบราว์เซอร์สมัยใหม่ |
| **Dependencies** | `0` runtime dependencies |
| **ขนาด Core (`thai-baht-text`)** | `3,739 B` min UMD · `1.88 kB` gzip · **`1.67 kB` (`1,715 B`) brotli** |
| **ขนาด Reverse Parser (`/parse`)** | `3,196 B` min UMD · `1.64 kB` gzip · **`1.42 kB` (`1,458 B`) brotli** |
| **ความเร็ว (ไม่ใช้แคช)** | **`9.97M ops/sec`** (จำนวนเต็ม) · **`7.08M ops/sec`** (ทศนิยม 2 ตำแหน่ง) · **`5.42M ops/sec`** (ชุดผสม) |
| **ความเร็ว (QuickLRU แคช)** | **`22.76M ops/sec`** (hot) · **`6.22M ops/sec`** (80/20 skewed) |
| **ความเร็วแปลงกลับ (`/parse`)** | **`1.79M ops/sec`** (`parseThaiBahtDecimal`) · **`1.62M ops/sec`** (`parseThaiBahtText`) |
| **ความเร็ว i18n / `./number`** | **`12.68M`** (`./number`) · **`7.19M`** (`en`) · **`4.98M`** (`zh`) · **`5.92M`** (`ja`) · **`6.05M`** (`lo`) |
| **ขนาดคอนเทนเนอร์ (`swap=0`)** | ขั้นต่ำ `10 MiB` (ESM) · `28 MiB` (`dist` tests) · แนะนำ **`>= 64 MiB`** สำหรับระบบจริง |
| **การพิสูจน์ความถูกต้อง** | ผ่าน Fuzz Test `1,167,053` กรณี (`0` ผิดพลาด) · coverage ฟังก์ชัน `100%` · Stryker mutation test |

---

<a id="profiling"></a>

## ผลวัดความเร็วและ Profiling (Benchmark & Container Profiling)

เราทดสอบความเร็วและทำ Profiling จริงทั้งบนเครื่องโฮสต์ **Node.js `v24.22.3`** (500,000 รอบต่อชุดพร้อมตรวจ checksum) และภายในคอนเทนเนอร์ **Podman `node:22-alpine`** ที่จำกัดทรัพยากรเข้มงวด (`64 MiB` RAM, `0.25 vCPU`, `swap=0`, `--read-only`, `--network=none`) พร้อมจับ V8 `HeapProfiler` และจำนวนครั้งของ GC

<p align="center">
  <a href="https://profile.jirachai.me/thai-baht-text-js/th/#performance">
    <img src="https://raw.githubusercontent.com/antronic/thai-baht-text-js/master/content/benchmark-profile.th.svg" alt="แผนภาพเคลื่อนไหวแสดงผลวัดความเร็วและ Profiling ในคอนเทนเนอร์ 64 MiB ของ thai-baht-text v2.2.0 ความเร็วหลัก ThaiBahtText สูงสุด 9.97M ไม่ใช้แคช / 22.8M QuickLRU ops/sec ลด RAM สูงสุด -3.86 MiB ลด V8 heap alloc สูงสุด 61.3% และลด minor GC สูงสุด 66.7%" width="100%" />
  </a>
</p>

### ผลเทียบ A/B ในคอนเทนเนอร์จำกัดทรัพยากร (`64 MiB` / `0.25 vCPU` / `swap=0`)

| รายการทดสอบ (`node:22-alpine` cgroup v2) | Baseline v2.2.0 | รุ่นปรับแต่ง v2.2.0 | ดีขึ้น |
| :--- | ---: | ---: | :---: |
| **`ThaiBahtText` (จำนวนเต็ม · 1.8s ต่อเนื่อง)** | `1.06M ops/s` (`137.6 B/op`) | **`1.89M ops/s` (`88.8 B/op`)** | **`1.78×`** |
| **`ThaiBahtText` (ชุดผสม 10 แบบ)** | `428k ops/s` (`p50 421 ns`) | **`1.13M ops/s` (`p50 158 ns`)** | **`2.63×`** |
| **`ThaiBahtText` UMD (ทศนิยม 2 ตำแหน่ง)** | `248k ops/s` (`p50 796 ns`) | **`748k ops/s` (`p50 188 ns`)** | **`3.01×`** |
| **`ThaiBahtText` (ทศนิยม 2 ตำแหน่ง · 1.8s)** | `228k ops/s` (`518.1 B/op`) | **`718k ops/s` (`200.3 B/op`)** | **`3.16×`** |
| **`ThaiBahtText` (สตริงไม่ซ้ำ 50k รายการ)** | `376k ops/s` (`p50 631 ns`) | **`646k ops/s` (`p50 431 ns`)** | **`1.72×`** |
| **`QuickLRU` (`./cache` ซ้ำ 80/20)** | `485k ops/s` | **`788k ops/s`** | **`1.63×`** |
| **Subpath `./number` (`ThaiNumberText` เต็ม / ทศนิยม)** | `481k / 286k ops/s` | **`835k / 493k ops/s`** | **`1.74× / 1.72×`** |
| **Subpath `./i18n/{en,zh,ja}` (`en` / `zh` / `ja`)** | `465k / 413k / 404k ops/s` | **`788k / 799k / 776k ops/s`** | **`1.69×–1.93×`** |
| **Subpath `./parse` (`parseThaiBahtDecimal` เข้มงวด)** | `241k ops/s` (`p50 1022 ns`) | **`430k ops/s` (`p50 524 ns`)** | **`1.78×`** |
| **V8 Heap Alloc — ทศนิยม / จำนวนเต็ม (`B/op`)** | `518.1 / 137.6 B/op` | **`200.3 / 88.8 B/op`** | **`-61.3% / -35.5%`** |
| **V8 Heap Alloc — i18n 4 ภาษา (`B/op`)** | `448.4 B/op` | **`179.8 B/op`** | **`-59.9%`** |
| **Minor GC — `i18n/en` / ทศนิยม / เต็ม (`300k`)** | `156 / 151 / 41 ครั้ง` | **`52 / 58 / 26 ครั้ง` (`0` major)** | **`-66.7% / -61.6% / -36.6%`** |
| **RAM สูงสุด cgroup v2 (ชุดทดสอบ 18 ตัว)** | `28.41 MiB` | **`24.55 MiB` (`0` OOM)** | **`-3.86 MiB`** |

- **แนวทางตั้งค่าคอนเทนเนอร์ (`swap=0`):** รัน root ESM ได้ที่ **`10 MiB`** (`9.39 MiB` peak), ชุดทดสอบ `dist` ผ่านที่ **`28 MiB`** และแนะนำ **`>= 64 MiB`** พร้อม `--max-old-space-size=48` (สำหรับพ็อด `64 MiB`) หรือ `=96` (สำหรับ `128 MiB`) ส่วน `QuickLRU` (`~350–400 B/entry`) แนะนำเปิดเมื่อข้อมูลมีอัตราซ้ำ **`> 40%`**
- **ทดสอบซ้ำได้ทันที:** รัน `npm run bench` หรือดูกราฟเคลื่อนไหวแบบโต้ตอบได้ที่ **[หน้าประสิทธิภาพและ Profiling ↗](https://profile.jirachai.me/thai-baht-text-js/th/#performance)**

---

<a id="subpath-exports"></a>

## โครงสร้าง Subpath Exports

| Subpath | ฟังก์ชันที่ส่งออก | ขนาด Brotli (minified) | ภาระต่อ Root `.` |
| :--- | :--- | :---: | :---: |
| `thai-baht-text` (`.`) | `ThaiBahtText`, `THBText` | `1,715 B` (UMD) | พื้นฐาน |
| `thai-baht-text/parse` | `parseThaiBahtText`, `parseThaiBahtDecimal`, `parseThaiNumberText` | `1,458 B` (UMD) | `0 B` |
| `thai-baht-text/number` | `ThaiNumberText` (อ่านตัวเลขล้วนพร้อม `จุด`) | `408 B` (ESM) | `0 B` |
| `thai-baht-text/numerals` | `toThaiNumerals`, `fromThaiNumerals` (`0–9` ↔ `๐–๙`) | `283 B` (ESM) | `0 B` |
| `thai-baht-text/cache` | `createThaiBahtText`, `createCachedConverter` (QuickLRU) | `629 B` (ESM) | `0 B` |
| `thai-baht-text/i18n` | `createI18nFormatter`, `thLocale` | `327 B` (ESM) | `0 B` |
| `thai-baht-text/i18n/en` | `enBahtText`, `enNumberText`, `enLocale` | `1,379 B` (ESM) | `0 B` |
| `thai-baht-text/i18n/zh` | `zhBahtText`, `zhNumberText`, `zhLocale` (ตัวย่อ/ตัวเต็ม/`大写`) | `1,411 B` (ESM) | `0 B` |
| `thai-baht-text/i18n/ja` | `jaBahtText`, `jaNumberText`, `jaLocale` (ปกติ/`大字`) | `1,167 B` (ESM) | `0 B` |
| `thai-baht-text/i18n/lo` | `loBahtText`, `loNumberText`, `loLocale` (`ລ້ານ`, `ຊາວ`) | `900 B` (ESM) | `0 B` |

---

## การติดตั้ง

```bash
# npm / pnpm / yarn / bun
npm install thai-baht-text

# JSR (Deno / Bun / Node.js)
deno add jsr:@antronic/thai-baht-text
npx jsr add @antronic/thai-baht-text
```

---

## ตัวอย่างการใช้งาน

```ts
import ThaiBahtText from 'thai-baht-text'
import { parseThaiBahtText, parseThaiBahtDecimal } from 'thai-baht-text/parse'
import ThaiNumberText from 'thai-baht-text/number'
import { toThaiNumerals, fromThaiNumerals } from 'thai-baht-text/numerals'
import { createThaiBahtText } from 'thai-baht-text/cache'
import { createI18nFormatter, thLocale } from 'thai-baht-text/i18n'
import { enLocale } from 'thai-baht-text/i18n/en'
import { zhLocale } from 'thai-baht-text/i18n/zh'

// 1) ตัวเลือกการปัดเศษ เลขศูนย์ คอมม่า เลขไทย และสกุลเงินกำหนดเอง
ThaiBahtText(0, { zeroText: 'ศูนย์บาทถ้วน' })                 // 'ศูนย์บาทถ้วน'
ThaiBahtText(0.255, { rounding: 'half-up' })                  // 'ยี่สิบหกสตางค์'
ThaiBahtText('๑,๒๕๐.๕๐', { allowSeparators: true, thaiNumerals: true })
ThaiBahtText(100, { currency: { primary: 'ดอลลาร์สหรัฐ', secondary: 'เซนต์' } })

// 2) แปลงข้อความบาทไทยกลับเป็นตัวเลข
parseThaiBahtText('หนึ่งหมื่นห้าสิบบาทถ้วน')                   // 10050
parseThaiBahtDecimal('(หนึ่งหมื่นห้าสิบบาทถ้วน)', { lenient: true }) // '10050'

// 3) ตัวเลขล้วนและเลขไทย ๐–๙
ThaiNumberText('100.50')        // 'หนึ่งร้อยจุดห้าศูนย์'
toThaiNumerals('1,250.50 บาท')  // '๑,๒๕๐.๕๐ บาท'
fromThaiNumerals('๑,๒๕๐.๕๐')    // '1,250.50'

// 4) หลายภาษา (นำเข้าเฉพาะภาษาที่ใช้)
const fmt = createI18nFormatter({ th: thLocale, en: enLocale, zh: zhLocale })
fmt(10050, 'en')                              // 'Ten Thousand Fifty Baht Only'
fmt(10050, 'zh', { variant: 'financial' })    // '壹万零伍拾泰铢整'

// 5) แคช QuickLRU แบบจำกัดหน่วยความจำ
const fastInvoice = createThaiBahtText({ zeroText: 'ศูนย์บาทถ้วน', rounding: 'half-up', cache: { maxSize: 1024 } })
```

---

<a id="api-reference"></a>

## เอกสารอ้างอิง API และกรณีขอบ

- พฤติกรรมเริ่มต้นของ `ThaiBahtText(input)` คงความเข้ากันได้ 100% กับ v2.x (`0` คืนค่า `""`, ตัดทศนิยมเกิน 2 ตำแหน่ง, ติดลบเติม `ลบ`, รองรับ `BigInt` และสตริงเกิน `MAX_SAFE_INTEGER`)
- `parseThaiBahtText()` จะ throw `RangeError` หากค่าที่แปลงได้เกินความแม่นยำของ `Number.MAX_SAFE_INTEGER` (ใช้ `parseThaiBahtDecimal()` เพื่อรับสตริงทศนิยมเต็มความแม่นยำ หรือส่ง `{ allowUnsafeNumber: true }`)

---

<a id="faq"></a>

## คำถามที่พบบ่อย (FAQ)

**ควรเขียนฟังก์ชันแปลงบาทไทยเอง (หรือให้ AI Agent เจนให้) หรือติดตั้ง `thai-baht-text` ดีกว่า?**  
ติดตั้ง `thai-baht-text` ปลอดภัยและคุ้มกว่ามาก โค้ดที่เขียนเองหรือให้ AI เจนสดมักพลาดกฎราชบัณฑิตยสภาบางจุด (`11,000,000` → `สิบเอ็ดล้าน`, `1,000,001` → `หนึ่งล้านเอ็ด`, `101` → `หนึ่งร้อยเอ็ด`), จัดกลุ่ม 6 หลักผิดเมื่อเกินหลักล้านล้าน, พังจาก floating-point (`0.29 * 100`) หรือพิมพ์ `NaN` ลงเอกสารจริง ขณะที่ `thai-baht-text` เล็กเพียง `1.67 kB` brotli ไร้ dependency และผ่าน fuzz test `1,167,053` เคสโดยไม่มีข้อผิดพลาด

**ไลบรารีแปลงข้อความบาทไทยกลับเป็นตัวเลขได้หรือไม่?**  
ได้ นำเข้า `parseThaiBahtText` หรือ `parseThaiBahtDecimal` จาก `thai-baht-text/parse` รองรับทั้งหลักราชบัณฑิตยสภาอย่างเคร่งครัดและโหมด `lenient: true` สำหรับข้อความเช็ค/OCR

**รองรับการแสดงผลภาษาอังกฤษ จีน ญี่ปุ่น หรือลาวหรือไม่?**  
รองรับผ่าน subpath แยกเฉพาะภาษา (`thai-baht-text/i18n/en`, `/zh`, `/ja`, `/lo`) โดยไม่เพิ่มขนาดไฟล์ให้ผู้ใช้ภาษาไทยแม้แต่ไบต์เดียว

**รันในคอนเทนเนอร์ Docker/Kubernetes ขนาดเล็กหรือ Serverless ได้หรือไม่?**  
ได้และผ่านการวัดผลจริงบน `node:22-alpine` (`swap=0`) โหลด ESM ได้ในพ็อด `10 MiB` (`9.39 MiB` peak) และรันชุด benchmark 18 ตัวในพ็อด `64 MiB / 0.25 vCPU` โดยใช้ RAM สูงสุดเพียง `24.55 MiB` (`0` OOM, `0` major GC)

---

## แผนพัฒนา (ครบทุกรายการใน v2.2.0)

- [x] คืนเฉพาะข้อความตัวเลขโดยไม่มีหน่วย `บาท` / `สตางค์` (`thai-baht-text/number`)
- [x] ตัวเลือกคืนค่า `'ศูนย์บาทถ้วน'` สำหรับเลขศูนย์และค่าน้อยกว่า 1 สตางค์ (`zeroText`)
- [x] ตัวเลือกโหมดปัดเศษทศนิยม 5 แบบ (`truncate`, `half-up`, `half-even`, `ceil`, `floor`)
- [x] แปลงเลขอาหรับ ↔ เลขไทย (`thai-baht-text/numerals` และ `thaiNumerals: true`)
- [x] รองรับอินพุตชนิด `BigInt`
- [x] แปลงสองทาง ข้อความภาษาไทย → ตัวเลข (`thai-baht-text/parse`)
- [x] รองรับหลายภาษาแบบ tree-shakeable (`thai-baht-text/i18n/*`) และสกุลเงินกำหนดเอง
- [x] แคช QuickLRU แบบ opt-in (`thai-baht-text/cache`) และ fast-path สำหรับจำนวนเต็ม

---

## สัญญาอนุญาต

เผยแพร่ภายใต้สัญญาอนุญาต [MIT License](https://github.com/antronic/thai-baht-text-js/blob/master/LICENSE)
