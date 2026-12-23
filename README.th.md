<div align="center">

<a href="https://profile.jirachai.me/thai-baht-text-js/th/">
  <img src="https://raw.githubusercontent.com/antronic/thai-baht-text-js/master/content/readme-banner.png" alt="Thai Baht Text JS — ไลบรารี TypeScript ไร้ dependency แปลงตัวเลขและสตริงตัวเลขเป็นข้อความจำนวนเงินบาทไทยตามหลักสำนักงานราชบัณฑิตยสภา" width="100%" />
</a>

[English](https://github.com/antronic/thai-baht-text-js/blob/master/README.md) · **ภาษาไทย**

# Thai Baht Text JS (`thai-baht-text`)

ไลบรารี TypeScript ไร้ runtime dependency สำหรับแปลงตัวเลขและสตริงตัวเลขเป็นตัวอักษรจำนวนเงินบาทไทย (เทียบเท่าฟังก์ชัน `BAHTTEXT` ใน Excel) ตามหลักสำนักงานราชบัณฑิตยสภา (จัดกลุ่มละ 6 หลัก) ใช้งานได้ทั้ง Node.js, Deno, Bun และเบราว์เซอร์

**[ทดลองใช้งานบนเว็บ (Live Playground) ↗](https://profile.jirachai.me/thai-baht-text-js/th/)** · [npm](https://www.npmjs.com/package/thai-baht-text) · [JSR](https://jsr.io/@antronic/thai-baht-text) · [เอกสารอ้างอิง API](#api-reference) · [คำถามที่พบบ่อย](#faq)

[![npm version](https://img.shields.io/npm/v/thai-baht-text?style=flat-square&logo=npm&label=npm&color=cb3837)](https://www.npmjs.com/package/thai-baht-text)
[![JSR version](https://img.shields.io/jsr/v/%40antronic/thai-baht-text?style=flat-square&logo=jsr&label=jsr&color=eab308)](https://jsr.io/@antronic/thai-baht-text)
[![npm downloads](https://img.shields.io/npm/dt/thai-baht-text?style=flat-square&color=0f766e)](https://www.npmjs.com/package/thai-baht-text)
[![CI](https://img.shields.io/github/actions/workflow/status/antronic/thai-baht-text-js/ci.yml?branch=master&style=flat-square&label=CI)](https://github.com/antronic/thai-baht-text-js/actions/workflows/ci.yml)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-0f766e?style=flat-square)](https://github.com/antronic/thai-baht-text-js/blob/master/package.json)
[![License: MIT](https://img.shields.io/badge/license-MIT-161511?style=flat-square)](https://github.com/antronic/thai-baht-text-js/blob/master/LICENSE)

</div>

```ts
import ThaiBahtText from 'thai-baht-text' // หรือ '@antronic/thai-baht-text' บน JSR

ThaiBahtText(10050)                 // => 'หนึ่งหมื่นห้าสิบบาทถ้วน'
ThaiBahtText('895.75')              // => 'แปดร้อยเก้าสิบห้าบาทเจ็ดสิบห้าสตางค์'
ThaiBahtText(-250.5)                // => 'ลบสองร้อยห้าสิบบาทห้าสิบสตางค์'
ThaiBahtText('10000000000000001')   // => 'หนึ่งหมื่นล้านล้านเอ็ดบาทถ้วน'
```

---

## ภาพรวม

- **ถูกต้องตามหลักสำนักงานราชบัณฑิตยสภา** — จัดกลุ่มทีละ 6 หลัก พร้อมกฎการอ่าน `เอ็ด`, `ยี่สิบ` และการเติม `ล้าน` ซ้ำทุก 6 หลักอย่างแม่นยำ
- **รองรับสตริงตัวเลขขนาดใหญ่เกิน `MAX_SAFE_INTEGER`** — แปลงทีละหลักโดยไม่ผ่าน floating-point จึงไม่เสียความแม่นยำ พร้อมรองรับ scientific notation และจำนวนติดลบ
- **ตรวจสอบข้อมูลขาเข้าอย่างเข้มงวด** — ปฏิเสธสตริงผิดรูปแบบ คอมม่า เลขฐานอื่น และค่าที่ไม่ใช่ตัวเลขจำกัดด้วย `TypeError` พร้อมจำกัดขนาดเพื่อความปลอดภัยด้วย `RangeError`
- **ติดตั้งได้ทั้ง npm และ JSR** — เผยแพร่บน [npm (`thai-baht-text`)](https://www.npmjs.com/package/thai-baht-text) และ [JSR (`@antronic/thai-baht-text`)](https://jsr.io/@antronic/thai-baht-text) ครบทั้ง ESM, CommonJS, UMD และ TypeScript types ในตัว

| คุณสมบัติ | รายละเอียด |
| :--- | :--- |
| **สภาพแวดล้อมที่รองรับ** | Node.js 18+, Deno, Bun และเบราว์เซอร์สมัยใหม่ |
| **Dependencies** | 0 runtime dependencies |
| **ขนาดไฟล์ (brotli)** | 1.01 kB (minified UMD) |
| **ขนาดไฟล์ (gzip)** | 1.16 kB (minified UMD) |
| **ความเร็ว** | 2,304,227 ops/sec บน Node.js 24 |
| **เอกสารสำหรับ AI** | [AGENTS.md](https://github.com/antronic/thai-baht-text-js/blob/master/AGENTS.md) · [llms.txt](https://profile.jirachai.me/thai-baht-text-js/llms.txt) · [llms-full.txt](https://profile.jirachai.me/thai-baht-text-js/llms-full.txt) |

---

## การติดตั้ง

### จาก npm

```bash
npm install thai-baht-text
# หรือ
pnpm add thai-baht-text
# หรือ
yarn add thai-baht-text
# หรือ
bun add thai-baht-text
```

### จาก JSR (Deno, Bun, Node.js)

```bash
# Deno
deno add jsr:@antronic/thai-baht-text

# Bun
bunx jsr add @antronic/thai-baht-text

# Node.js (npm / pnpm / yarn)
npx jsr add @antronic/thai-baht-text
```

---

## การใช้งาน

### ESM และ TypeScript

```ts
import ThaiBahtText, { THBText } from 'thai-baht-text'

// จำนวนเต็มและเศษสตางค์
ThaiBahtText(10050)     // => 'หนึ่งหมื่นห้าสิบบาทถ้วน'
ThaiBahtText('895.75')  // => 'แปดร้อยเก้าสิบห้าบาทเจ็ดสิบห้าสตางค์'

// จำนวนติดลบ
ThaiBahtText(-250.5)    // => 'ลบสองร้อยห้าสิบบาทห้าสิบสตางค์'

// การจัดกลุ่มละ 6 หลักตามหลักราชบัณฑิตยสภา
ThaiBahtText(12345678988888.50)
// => 'สิบสองล้านสามแสนสี่หมื่นห้าพันหกร้อยเจ็ดสิบแปดล้านเก้าแสนแปดหมื่นแปดพันแปดร้อยแปดสิบแปดบาทห้าสิบสตางค์'

// สตริงตัวเลขขนาดใหญ่เกิน Number.MAX_SAFE_INTEGER (9007199254740991)
ThaiBahtText('9007199254740993')
// => 'เก้าพันเจ็ดล้านหนึ่งแสนเก้าหมื่นเก้าพันสองร้อยห้าสิบสี่ล้านเจ็ดแสนสี่หมื่นเก้าร้อยเก้าสิบสามบาทถ้วน'

// Scientific notation (กระจายหลักตรงโดยไม่ผ่าน float)
ThaiBahtText('1.2345e2') // => 'หนึ่งร้อยยี่สิบสามบาทสี่สิบห้าสตางค์'
ThaiBahtText(1e21)       // => 'หนึ่งพันล้านล้านล้านบาทถ้วน'

// Named export และชื่อเดิมจาก v1 (THBText) ใช้รูปแบบเดียวกัน
const amount: number | string = 567.01
THBText(amount)          // => 'ห้าร้อยหกสิบเจ็ดบาทหนึ่งสตางค์'
```

### JSR (Deno, Bun, Node.js)

```ts
import ThaiBahtText, { THBText } from '@antronic/thai-baht-text'

ThaiBahtText(10050)      // => 'หนึ่งหมื่นห้าสิบบาทถ้วน'
THBText('895.75')        // => 'แปดร้อยเก้าสิบห้าบาทเจ็ดสิบห้าสตางค์'
```

สำหรับ Deno สามารถ import ตรงได้ทันทีโดยไม่ต้องติดตั้งก่อน:

```ts
import { ThaiBahtText } from 'jsr:@antronic/thai-baht-text@2'

ThaiBahtText(-250.5)     // => 'ลบสองร้อยห้าสิบบาทห้าสิบสตางค์'
```

### CommonJS (Node.js)

รองรับทั้งการ `require` แบบ default และ named export โดยอ้างอิงฟังก์ชันเดียวกัน:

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

### เบราว์เซอร์ (CDN — UMD และ Native ESM)

**แท็ก `<script>` แบบ UMD** จะประกาศ global ให้เรียกใช้ได้ทั้ง `globalThis.ThaiBahtText` และชื่อเดิม `globalThis.THBText`:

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

**Native ES Module** (ไม่มี import ภายนอก ใช้งานในเบราว์เซอร์สมัยใหม่ได้ทันที):

```html
<script type="module">
  import ThaiBahtText from 'https://cdn.jsdelivr.net/npm/thai-baht-text@2/dist/esm/thai-baht-text.js'

  console.log(ThaiBahtText('10000000000000001'))
  // => 'หนึ่งหมื่นล้านล้านเอ็ดบาทถ้วน'
</script>
```

<a id="practical-recipes"></a>

### ตัวอย่างการใช้งานจริง

#### ใบแจ้งหนี้ / ระบบ ERP (ตัดคอมม่าและแสดง `'ศูนย์บาทถ้วน'` เมื่อเป็นศูนย์)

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

#### Wrapper สำหรับฟอร์มผู้ใช้ (ดักจับ `TypeError` และ `RangeError` อย่างปลอดภัย)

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

### ไฟล์ตัวอย่างเพิ่มเติม

| รูปแบบ | ไฟล์ |
| :--- | :--- |
| CommonJS (Node.js) | [example/example_es5.js](https://github.com/antronic/thai-baht-text-js/blob/master/example/example_es5.js) |
| ES Module (`.mjs`) | [example/example_es6.mjs](https://github.com/antronic/thai-baht-text-js/blob/master/example/example_es6.mjs) |
| เบราว์เซอร์ UMD (CDN HTML) | [example/example_umd/index_git.html](https://github.com/antronic/thai-baht-text-js/blob/master/example/example_umd/index_git.html) |
| เบราว์เซอร์ UMD (สคริปต์ตัวอย่าง) | [example/example_umd/example_umd.js](https://github.com/antronic/thai-baht-text-js/blob/master/example/example_umd/example_umd.js) |

---

<a id="api-reference"></a>

## เอกสารอ้างอิง API

```ts
export function ThaiBahtText(input: string | number): string
export const THBText: (input: string | number) => string // ชื่อเดิมจาก v1
export default ThaiBahtText
```

ในไฟล์ UMD สำหรับเบราว์เซอร์ ไลบรารีจะแนบ `ThaiBahtText` และ `THBText` ไว้ที่ `globalThis` (`window`) ด้วย

- **พารามิเตอร์ (`input: number | string`):** ตัวเลขฐานสิบหรือสตริงทศนิยม (ตัดช่องว่างหัวท้ายให้อัตโนมัติ รองรับเครื่องหมาย `+`/`-`, จุดทศนิยม และเลขชี้กำลัง `e`/`E`)
- **ค่าที่ส่งกลับ (`string`):** ข้อความจำนวนเงินบาทไทยพร้อมหน่วย `บาท`, `ถ้วน` และ/หรือ `สตางค์` (จำนวนติดลบจะเติม `ลบ` ด้านหน้า และค่าศูนย์หรือน้อยกว่า 1 สตางค์จะคืนค่า `''`)
- **เมื่อไรจะ throw `TypeError`:**
  - ค่าที่ไม่ใช่ `string` หรือ `number` (`null`, `undefined`, boolean, array, object, symbol)
  - ค่าที่ไม่ใช่ตัวเลขจำกัด (`NaN`, `Infinity`, `-Infinity`)
  - สตริงว่างหรือมีแต่ช่องว่าง (`''`, `'   '`)
  - เลขฐานอื่น (`'0x10'`, `'0b101'`, `'0o10'`), สตริงที่มีคอมม่า (`'1,000'`) หรือรูปแบบทศนิยมไม่ถูกต้อง (`'10a'`, `'000e'`)
- **เมื่อไรจะ throw `RangeError`:**
  - ความยาวสตริงหลังตัดช่องว่างหัวท้ายเกิน 1,000 ตัวอักษร
  - เลขชี้กำลังแบบ scientific notation มีค่า `|exp| > 1000`

---

## ขั้นตอนการทำงาน

![แผนภาพขั้นตอนการทำงานของ Thai Baht Text JS — 4 ขั้นตอนตั้งแต่ตรวจสอบค่า 1234567.255 ตัดเศษทศนิยม 2 ตำแหน่ง แบ่งกลุ่มละ 6 หลักตามหลักภาษาไทย จนถึงเติมหน่วยเงิน](https://raw.githubusercontent.com/antronic/thai-baht-text-js/master/content/conversion-flow.svg)

ไลบรารีอ่านตัวเลขทีละหลักจากซ้ายไปขวาในรอบเดียว ตรวจสอบรูปแบบเลขฐานสิบ กระจายเลขชี้กำลังโดยไม่ผ่าน floating-point แบ่งกลุ่มละ 6 หลักตามหลักภาษาไทย แล้วประกอบหน่วยเงิน (`ลบ`, `บาท`, `ถ้วน`, `สตางค์`)

---

## หลักการอ่านตัวเลขภาษาไทย

ไลบรารีแบ่งตัวเลขเป็นกลุ่มละ 6 หลัก (`ล้าน` = 10⁶) ตามหลักการอ่านของสำนักงานราชบัณฑิตยสภา:

| ค่าที่ใส่ | ผลลัพธ์ | กฎที่ใช้ |
| :--- | :--- | :--- |
| `0.01` | `หนึ่งสตางค์` | เลข 1 หลักเดียวอ่านว่า `หนึ่ง` |
| `0.11` | `สิบเอ็ดสตางค์` | เลข 1 ในหลักหน่วยหลังหลักสิบอ่านว่า `เอ็ด` |
| `0.21` | `ยี่สิบเอ็ดสตางค์` | เลข 2 ในหลักสิบอ่านว่า `ยี่` |
| `10` | `สิบบาทถ้วน` | เลข 1 ในหลักสิบไม่อ่านว่า `หนึ่งสิบ` |
| `101` | `หนึ่งร้อยเอ็ดบาทถ้วน` | เลข 1 ในหลักหน่วยของจำนวนหลายหลักอ่านว่า `เอ็ด` |
| `1000000` | `หนึ่งล้านบาทถ้วน` | เลข 1 หน้าสุดที่หลักล้านอ่านว่า `หนึ่งล้าน` |
| `1000001` | `หนึ่งล้านเอ็ดบาทถ้วน` | เลข 1 ในหลักหน่วยหลังหลักล้านอ่านว่า `เอ็ด` |
| `11000000` | `สิบเอ็ดล้านบาทถ้วน` | เลข 1 ที่หลักล้านเมื่อมีหลักที่สูงกว่าอ่านว่า `เอ็ดล้าน` |
| `1000000000000` | `หนึ่งล้านล้านบาทถ้วน` | เติมคำว่า `ล้าน` ซ้ำทุก 6 หลัก |
| `12345678988888.50` | `สิบสองล้านสามแสนสี่หมื่นห้าพันหกร้อยเจ็ดสิบแปดล้านเก้าแสนแปดหมื่นแปดพันแปดร้อยแปดสิบแปดบาทห้าสิบสตางค์` | จัดกลุ่มทีละ 6 หลักจากขวาไปซ้าย: `(12)ล้าน(345,678)ล้าน(988,888)` |

---

## Edge Cases และข้อจำกัดที่ควรรู้

| กรณี | ตัวอย่าง | ผลลัพธ์ | พฤติกรรม |
| :--- | :--- | :--- | :--- |
| **ตัดทศนิยม (ไม่ปัดเศษ)** | `0.255` | `'ยี่สิบห้าสตางค์'` | ตัดเศษหลังทศนิยมตำแหน่งที่ 2 (คงพฤติกรรมเดิมของ v2.x) |
| **เลขศูนย์และน้อยกว่า 1 สตางค์** | `0.009` | `''` | คืนสตริงว่าง (ไม่คืน `'ลบ'` เปล่า ๆ สำหรับ `-0`) |
| **จำนวนติดลบ** | `-250.5` | `'ลบสองร้อยห้าสิบบาทห้าสิบสตางค์'` | เติม `'ลบ'` ด้านหน้าเมื่อค่าไม่ใช่ศูนย์ |
| **รูปแบบสตริงที่รองรับ** | `' +100 '` | `'หนึ่งร้อยบาทถ้วน'` | ตัดช่องว่างหัวท้าย รองรับ `+`, `.5` และ `123.` |
| **Scientific notation** | `1e21` | `'หนึ่งพันล้านล้านล้านบาทถ้วน'` | กระจายเลขชี้กำลังเป็นหลักตรงโดยไม่เสียความแม่นยำ |
| **เกิน `MAX_SAFE_INTEGER`** | `'10000000000000001'` | `'หนึ่งหมื่นล้านล้านเอ็ดบาทถ้วน'` | ส่งเป็นสตริงเพื่อแปลงตรงทีละหลักอย่างแม่นยำ |
| **สตริงที่มีคอมม่า** | `'1,000'` | throw `TypeError` | ลบคอมม่าก่อนเรียกใช้ (ดู [ตัวอย่างการใช้งานจริง](#practical-recipes)) |
| **เลขฐานอื่น / ค่าไม่ถูกต้อง** | `'0x10'` | throw `TypeError` | รับเฉพาะเลขฐานสิบที่มีค่าจำกัดเท่านั้น |
| **อินพุตยาวเกินกำหนด** | `'1'.repeat(1001)` | throw `RangeError` | จำกัดความยาวสูงสุด 1,000 ตัวอักษรหลังตัดช่องว่าง |
| **เลขชี้กำลังสูงเกินกำหนด** | `'1e1001'` | throw `RangeError` | จำกัดเลขชี้กำลังไม่เกิน `\|exp\| <= 1000` |

---

<a id="faq"></a>

## คำถามที่พบบ่อย (FAQ)

**ไลบรารี JavaScript/TypeScript ไหนใช้แทนฟังก์ชัน `BAHTTEXT` ใน Excel ได้?**  
`thai-baht-text` (`npm install thai-baht-text` หรือ JSR `@antronic/thai-baht-text`) แปลงตัวเลขและสตริงทศนิยมเป็นข้อความบาทไทยตามหลัก 6 หลักของสำนักงานราชบัณฑิตยสภา โดยค่าเริ่มต้นเพื่อคงความเข้ากันได้ของ v2.x ค่า `0` และค่าน้อยกว่า `0.01` จะคืนสตริงว่าง `""` (ใช้ `ThaiBahtText(n) || 'ศูนย์บาทถ้วน'` หากต้องการข้อความศูนย์บาทถ้วน) และตัดทศนิยมเกิน 2 ตำแหน่ง (ส่ง `n.toFixed(2)` หากต้องการปัดเศษ)

**แปลงตัวเลขที่ใหญ่เกิน `Number.MAX_SAFE_INTEGER` ได้อย่างไร?**  
ส่งค่าเป็นสตริงตัวเลขฐานสิบ เช่น `ThaiBahtText('9007199254740993')` หรือ `ThaiBahtText('10000000000000001')` ไลบรารีอ่านตัวเลขทีละหลักโดยไม่แปลงผ่าน floating-point รองรับสูงสุด 1,000 ตัวอักษร

**หากตัวเลขมีคอมม่า เช่น `'1,250,000.50'` ควรทำอย่างไร?**  
ลบคอมม่าก่อนเรียกใช้เพื่อให้ผ่านการตรวจสอบอินพุตที่เข้มงวด: `ThaiBahtText(input.replace(/,/g, '').trim()) || 'ศูนย์บาทถ้วน'` (ดู [ตัวอย่างการใช้งานจริง](#practical-recipes))

**ใช้งานกับ React, Next.js, Vue, Deno, Bun และเบราว์เซอร์ได้หรือไม่?**  
ได้ ไลบรารีไม่มี runtime dependency และไม่พึ่งพา Node global ใด ๆ พร้อมแจกจ่ายครบทั้ง ESM, CommonJS, UMD และ `.d.ts` บนทั้ง npm และ JSR

---

## แผนพัฒนาในอนาคต

ดูประวัติการเปลี่ยนแปลงเวอร์ชันก่อนหน้าได้ที่ [GitHub Releases](https://github.com/antronic/thai-baht-text-js/releases) แผนการพัฒนาถัดไป:

- [ ] ตัวเลือกคืนเฉพาะข้อความตัวเลขโดยไม่มีหน่วย `บาท` / `สตางค์`
- [ ] ตัวเลือกคืนค่า `'ศูนย์บาทถ้วน'` สำหรับเลขศูนย์และค่าน้อยกว่า 1 สตางค์
- [ ] ตัวเลือกโหมดจัดการเศษทศนิยม (ตัดเศษ หรือ ปัดเศษแบบ half-up)
- [ ] แปลงเป็นเลขไทย (`๐-๙`)
- [ ] รองรับอินพุตชนิด `BigInt`

---

## การมีส่วนร่วมและการพัฒนา

ยินดีรับทุกการมีส่วนร่วม ทั้งการแจ้งบั๊ก เสนอฟีเจอร์ และเปิด Pull Request!

1. Fork repository และสร้าง branch ใหม่จาก `master`
2. เพิ่มหรืออัปเดต unit test ใน `tests/unit/thai-baht-text.spec.ts` (และ `tests/unit/dist.test.mjs` หากกระทบ export หรือ bundle)
3. รัน `npm run lint && npm run build && npm run test:node && npm test` เพื่อให้ lint เทสต์ และไฟล์ใน `dist/` ตรงกับ `src/`
4. เปิด Pull Request พร้อมอธิบายสิ่งที่เปลี่ยนแปลงและผลการทดสอบ

พบปัญหาหรืออยากเสนอฟีเจอร์? [เปิด Issue ได้ที่นี่](https://github.com/antronic/thai-baht-text-js/issues)

<details>
<summary><strong>คำสั่งสำหรับการพัฒนาและโครงสร้างโปรเจกต์</strong></summary>

### คำสั่ง (Scripts)

| คำสั่ง | คำอธิบาย |
| :--- | :--- |
| `npm run lint` | ตรวจสอบโค้ดใน `src`, `tests` และ `scripts` ด้วย ESLint 9 |
| `npm run build` | สร้างไฟล์ CJS, ESM, `.d.ts`, UMD และ minified ใน `dist/` |
| `npm run test:node` | รัน smoke test แบบ zero-dependency ด้วย `node:test` กับ `dist/` |
| `npm test` | รัน unit test ด้วย Mocha พร้อมรายงาน coverage จาก `nyc` |
| `npm run test-mocha` | รัน unit test โดยตรงผ่าน `ts-mocha` |
| `npm run test:watch` | รันเทสต์แบบ watch mode ระหว่างแก้ไขโค้ด |
| `npm run test:mutation` | รัน Stryker mutation testing |
| `npx jsr publish --dry-run` | ตรวจสอบ `jsr.json` และทดลอง publish ขึ้น JSR |

### โครงสร้างโปรเจกต์

```text
thai-baht-text-js/
├── src/thai-baht-text.ts             # ซอร์สโค้ดหลัก (TypeScript, single source of truth)
├── scripts/build.mjs                 # สคริปต์ build แบบ zero-dep (CJS, ESM, .d.ts, UMD, minified)
├── tests/unit/
│   ├── thai-baht-text.spec.ts        # Unit tests (Mocha + Chai)
│   └── dist.test.mjs                 # Smoke tests แบบ zero-dep (node:test) สำหรับ dist/
├── dist/                             # ไฟล์ CJS, ESM, UMD, minified, source maps และ .d.ts
├── docs/                             # เว็บเอกสารแบบโต้ตอบ (GitHub Pages), sitemap.xml, llms.txt และ llms-full.txt
├── example/                          # ตัวอย่างการใช้งาน CommonJS, ESM และ UMD
├── content/                          # แบนเนอร์ README และแผนภาพขั้นตอนการทำงาน SVG
├── .github/workflows/                # Workflow สำหรับ CI, GitHub Pages และ publish (npm/JSR)
├── AGENTS.md                         # คู่มือสำหรับ AI coding agent และข้อกำหนดหลักของ repository
├── context7.json                     # ไฟล์ตั้งค่า Context7 สำหรับทำดัชนีเอกสาร AI
├── README.md                         # คู่มือภาษาอังกฤษ
├── README.th.md                      # คู่มือภาษาไทย
├── jsr.json                          # ไฟล์ข้อมูลแพ็กเกจ JSR
├── eslint.config.mjs                 # การตั้งค่า ESLint 9 (flat config)
├── tsconfig.json                     # การตั้งค่า TypeScript (CJS + declarations)
├── tsconfig.esm.json                 # การตั้งค่า TypeScript (ESM build)
└── package.json                      # สคริปต์และข้อมูลแพ็กเกจ npm
```

</details>

---

## สัญญาอนุญาต

เผยแพร่ภายใต้สัญญาอนุญาต [MIT License](https://github.com/antronic/thai-baht-text-js/blob/master/LICENSE)
