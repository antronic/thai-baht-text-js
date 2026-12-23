<div align="center">

<a href="https://profile.jirachai.me/thai-baht-text-js/th/">
  <img src="https://raw.githubusercontent.com/antronic/thai-baht-text-js/master/content/readme-banner.png" alt="Thai Baht Text JS — ไลบรารี TypeScript ไร้ dependency แปลงตัวเลขและข้อความบาทไทยไป-กลับ พร้อมรองรับหลายภาษา (i18n) ตามหลักราชบัณฑิตยสภา" width="100%" />
</a>

[English](https://github.com/antronic/thai-baht-text-js/blob/master/README.md) · **ภาษาไทย**

# Thai Baht Text JS (`thai-baht-text`)

ไลบรารี TypeScript ไร้ runtime dependency สำหรับแปลงตัวเลข `BigInt` และสตริงตัวเลข **ไป-กลับ** กับข้อความจำนวนเงินบาทไทย (`บาท`, `ถ้วน`, `สตางค์`) ตามหลักสำนักงานราชบัณฑิตยสภา พร้อมโมดูลแปลงหลายภาษา (`en`, `zh`, `ja`, `lo`), แปลงตัวเลขล้วน (`จุด`), เลขไทย (`๐–๙`) และแคช QuickLRU แบบ opt-in

**[ทดลองใช้งานบนเว็บ (Live Playground) ↗](https://profile.jirachai.me/thai-baht-text-js/th/)** · [Subpaths](#subpath-exports) · [API Reference](#api-reference) · [คำถามที่พบบ่อย](#faq)

[![npm version](https://img.shields.io/npm/v/thai-baht-text?style=flat-square&logo=npm&label=npm&color=cb3837)](https://www.npmjs.com/package/thai-baht-text)
[![JSR version](https://img.shields.io/jsr/v/%40antronic/thai-baht-text?style=flat-square&logo=jsr&label=jsr&color=eab308)](https://jsr.io/@antronic/thai-baht-text)
[![npm downloads](https://img.shields.io/npm/dt/thai-baht-text?style=flat-square&color=0f766e)](https://www.npmjs.com/package/thai-baht-text)
[![CI](https://img.shields.io/github/actions/workflow/status/antronic/thai-baht-text-js/ci.yml?branch=master&style=flat-square&label=CI)](https://github.com/antronic/thai-baht-text-js/actions/workflows/ci.yml)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-0f766e?style=flat-square)](https://github.com/antronic/thai-baht-text-js/blob/master/package.json)
[![License: MIT](https://img.shields.io/badge/license-MIT-161511?style=flat-square)](https://github.com/antronic/thai-baht-text-js/blob/master/LICENSE)

</div>

```ts
import ThaiBahtText from 'thai-baht-text'                      // Core ขนาดเล็กพิเศษ 1.50 kB brotli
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

## ภาพรวม

- **Root ขนาดเล็กพิเศษ + แยก Subpath 10 ตัวแบบ Tree-shakeable** — ตั้งค่า `"sideEffects": false` ครบทั้ง npm และ JSR ทำให้ core `thai-baht-text` เล็กเพียง **1.50 kB (`1,496 B`) brotli** โดยไม่บวมจากโมดูล `parse`, `i18n/*`, `cache`, `number` หรือ `numerals`
- **แปลงสองทาง (`thai-baht-text/parse`)** — แปลงข้อความบาทไทยและตัวเลขที่มี `จุด` กลับเป็นตัวเลขหรือสตริงทศนิยมแบบ O(n) ไม่ใช้ regex รองรับทั้งโหมดเข้มงวดตามราชบัณฑิตยสภา และโหมด `lenient: true` สำหรับเช็ค/OCR
- **รองรับหลายภาษา (`thai-baht-text/i18n/*`)** — พร้อมใช้งานสำหรับ **ไทย (`th`)**, **อังกฤษ (`en`)**, **จีน (`zh` ตัวย่อ/ตัวเต็ม/ตัวเลขการเงิน `大写`)**, **ญี่ปุ่น (`ja` ปกติและ `大字`)** และ **ลาว (`lo`)** พร้อมกำหนดชื่อสกุลเงินเองได้ (`USD`, `EUR` ฯลฯ)
- **ครบทุกฟีเจอร์การเงินและประสิทธิภาพสูง** — รองรับ `BigInt`, `zeroText`, โหมดปัดเศษ 5 แบบ (`truncate`, `half-up`, `half-even`, `ceil`, `floor`), `allowSeparators`, `thaiNumerals`, แปลงตัวเลขล้วน (`ThaiNumberText`) และแคช 2-Generation QuickLRU ที่ทำความเร็วสูงสุด **24.9M ops/sec**

| คุณสมบัติ | ผลวัดจริง (v2.2.0, Node v24.22.3) |
| :--- | :--- |
| **สภาพแวดล้อมที่รองรับ** | Node.js 18+, Deno, Bun, edge/serverless และเบราว์เซอร์สมัยใหม่ |
| **Dependencies** | `0` runtime dependencies |
| **ขนาด Core (`thai-baht-text`)** | `3,038 B` min UMD · `1.69 kB` gzip · **`1.50 kB` (`1,496 B`) brotli** |
| **ขนาด Reverse Parser (`/parse`)** | `3,144 B` min UMD · `1.59 kB` gzip · **`1.40 kB` (`1,400 B`) brotli** |
| **ความเร็ว (ไม่ใช้แคช)** | **`7,084,641 ops/sec`** (จำนวนเต็ม) · **`2,807,054 ops/sec`** (ชุดผสม) |
| **ความเร็ว (QuickLRU แคช)** | **`24,910,749 ops/sec`** (hot) · **`3,938,060 ops/sec`** (80/20 skewed) |
| **ความเร็วแปลงกลับ (`/parse`)** | **`1,124,240 ops/sec`** (`parseThaiBahtDecimal`) |

---

<a id="subpath-exports"></a>

## โครงสร้าง Subpath Exports

| Subpath | ฟังก์ชันที่ส่งออก | ขนาด Brotli (minified) | ภาระต่อ Root `.` |
| :--- | :--- | :---: | :---: |
| `thai-baht-text` (`.`) | `ThaiBahtText`, `THBText` | `1,496 B` (UMD) | พื้นฐาน |
| `thai-baht-text/parse` | `parseThaiBahtText`, `parseThaiBahtDecimal`, `parseThaiNumberText` | `1,400 B` (UMD) | `0 B` |
| `thai-baht-text/number` | `ThaiNumberText` (อ่านตัวเลขล้วนพร้อม `จุด`) | `354 B` (ESM) | `0 B` |
| `thai-baht-text/numerals` | `toThaiNumerals`, `fromThaiNumerals` (`0–9` ↔ `๐–๙`) | `283 B` (ESM) | `0 B` |
| `thai-baht-text/cache` | `createThaiBahtText`, `createCachedConverter` (QuickLRU) | `610 B` (ESM) | `0 B` |
| `thai-baht-text/i18n` | `createI18nFormatter`, `thLocale` | `327 B` (ESM) | `0 B` |
| `thai-baht-text/i18n/en` | `enBahtText`, `enNumberText`, `enLocale` | `1,231 B` (ESM) | `0 B` |
| `thai-baht-text/i18n/zh` | `zhBahtText`, `zhNumberText`, `zhLocale` (ตัวย่อ/ตัวเต็ม/`大写`) | `1,177 B` (ESM) | `0 B` |
| `thai-baht-text/i18n/ja` | `jaBahtText`, `jaNumberText`, `jaLocale` (ปกติ/`大字`) | `997 B` (ESM) | `0 B` |
| `thai-baht-text/i18n/lo` | `loBahtText`, `loNumberText`, `loLocale` (`ລ້ານ`, `ຊາວ`) | `838 B` (ESM) | `0 B` |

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

**ไลบรารีแปลงข้อความบาทไทยกลับเป็นตัวเลขได้หรือไม่?**  
ได้ นำเข้า `parseThaiBahtText` หรือ `parseThaiBahtDecimal` จาก `thai-baht-text/parse` รองรับทั้งหลักราชบัณฑิตยสภาอย่างเคร่งครัดและโหมด `lenient: true` สำหรับข้อความเช็ค/OCR

**รองรับการแสดงผลภาษาอังกฤษ จีน ญี่ปุ่น หรือลาวหรือไม่?**  
รองรับผ่าน subpath แยกเฉพาะภาษา (`thai-baht-text/i18n/en`, `/zh`, `/ja`, `/lo`) โดยไม่เพิ่มขนาดไฟล์ให้ผู้ใช้ภาษาไทยแม้แต่ไบต์เดียว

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
