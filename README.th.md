<div align="center">

[English](./README.md) · **ภาษาไทย**

# Thai Baht Text JS

แปลงตัวเลขจำนวนเงินเป็นข้อความภาษาไทย (หน่วยบาท/สตางค์) — ไม่มี runtime dependency, เขียนด้วย TypeScript และใช้งานได้ทั้ง Node.js และเบราว์เซอร์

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

## สารบัญ

- [ภาพรวม](#ภาพรวม)
- [ขั้นตอนการทำงาน](#ขั้นตอนการทำงาน)
- [การติดตั้ง](#การติดตั้ง)
- [เริ่มต้นใช้งาน](#เริ่มต้นใช้งาน)
  - [CommonJS (Node.js)](#commonjs-nodejs)
  - [ES Modules (ESM)](#es-modules-esm)
  - [TypeScript](#typescript)
  - [เบราว์เซอร์ (UMD / CDN)](#เบราว์เซอร์-umd--cdn)
  - [ไฟล์ตัวอย่างเพิ่มเติม](#ไฟล์ตัวอย่างเพิ่มเติม)
- [อ้างอิง API](#อ้างอิง-api)
- [หลักการอ่านตัวเลขภาษาไทย](#หลักการอ่านตัวเลขภาษาไทย)
- [กรณีขอบและข้อจำกัดที่ควรรู้](#กรณีขอบและข้อจำกัดที่ควรรู้)
- [การพัฒนาต่อ (Development)](#การพัฒนาต่อ-development)
- [แผนพัฒนาในอนาคต](#แผนพัฒนาในอนาคต)
- [การมีส่วนร่วม (Contributing)](#การมีส่วนร่วม-contributing)
- [สัญญาอนุญาต (License)](#สัญญาอนุญาต-license)

---

## ภาพรวม

**Thai Baht Text JS** แปลงจำนวนเงิน (รับได้ทั้ง `number` และ `string` ที่เป็นตัวเลข) ให้เป็นข้อความภาษาไทยตามหลักการจัดกลุ่มละ 6 หลักของสำนักงานราชบัณฑิตยสภา

| คุณสมบัติ | รายละเอียด |
| :--- | :--- |
| **เวอร์ชัน / Node** | `v2.1.0` · Node.js `>= 18` (ทดสอบ `18`, `20`, `22`, `24`) |
| **Runtime dependencies** | `0` (TypeScript ESM ล้วน + คอมไพล์ CJS/UMD) |
| **ขนาดไฟล์** (`dist/thai-baht-text.min.js`) | `2.22 KB` (raw) · `1.16 KB` (gzip) · `1.01 KB` (brotli) |
| **ความเร็ว** (500k รอบ, Node v24) | `2,304,227 ops/sec` (`7.04×` เร็วกว่า `v2.0.6`) |
| **รีจิสตรี** | [npm (`thai-baht-text`)](https://www.npmjs.com/package/thai-baht-text) · [JSR (`@antronic/thai-baht-text`)](https://jsr.io/@antronic/thai-baht-text) |
| **เอกสารสำหรับ AI** | [AGENTS.md](./AGENTS.md) · [docs/llms.txt](./docs/llms.txt) · [หน้าเอกสารแบบโต้ตอบ](./docs/index.html) |

> [!TIP]
> ต้องการอ่านคู่มือภาษาอังกฤษ? ดูได้ที่ **[README.md (English)](./README.md)**.

---

## ขั้นตอนการทำงาน

![แผนภาพขั้นตอนการแปลง Thai Baht Text JS](./content/conversion-flow.svg)

```mermaid
flowchart LR
    A["รับค่า<br/>number | string"] --> B{"เป็นตัวเลขที่ถูกต้อง?"}
    B -- ไม่ใช่ --> E["โยน TypeError"]
    B -- ใช่ --> C["แยกจำนวนเต็ม / สตางค์<br/>(ตัดเศษหลังทศนิยม 2 ตำแหน่ง)"]
    C --> D["แบ่งกลุ่มละ 6 หลัก<br/>(สิบ · ร้อย · พัน · หมื่น · แสน · ล้าน)"]
    D --> F["ใช้กฎภาษาไทย<br/>(1 → เอ็ด, 20 → ยี่สิบ)"]
    F --> G{"มีเศษสตางค์?"}
    G -- ไม่มี --> H["...บาทถ้วน"]
    G -- มี --> I["...บาท...สตางค์"]
```

---

## การติดตั้ง

ติดตั้งผ่านแพ็กเกจเมเนเจอร์ที่คุณใช้งาน:

```bash
# npm
npm install thai-baht-text

# yarn
yarn add thai-baht-text

# JSR (Deno / Bun / Node)
npx jsr add @antronic/thai-baht-text
```

---

## เริ่มต้นใช้งาน

### CommonJS (Node.js)

```js
const ThaiBahtText = require('thai-baht-text')

console.log(ThaiBahtText(10050))
// หนึ่งหมื่นห้าสิบบาทถ้วน

console.log(ThaiBahtText(12345678988888.50))
// สิบสองล้านสามแสนสี่หมื่นห้าพันหกร้อยเจ็ดสิบแปดล้านเก้าแสนแปดหมื่นแปดพันแปดร้อยแปดสิบแปดบาทห้าสิบสตางค์
```

> [!TIP]
> ใน `v2.1.0` รองรับทั้งการ import แบบ default (`const ThaiBahtText = require('thai-baht-text')`) และ named (`const { ThaiBahtText, THBText } = require('thai-baht-text')`) ใน CommonJS แล้ว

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

### เบราว์เซอร์ (UMD / CDN)

โหลดไฟล์ UMD จาก CDN ได้ทันที โดยไลบรารีจะลงทะเบียนทั้ง `window.ThaiBahtText` และชื่อเก่า `window.THBText`:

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

### ไฟล์ตัวอย่างเพิ่มเติม

| รูปแบบ | ไฟล์ |
| :--- | :--- |
| CommonJS (Node.js) | [example/example_es5.js](./example/example_es5.js) |
| ES Module (`.mjs`) | [example/example_es6.mjs](./example/example_es6.mjs) |
| เบราว์เซอร์ UMD (CDN) | [example/example_umd/index_git.html](./example/example_umd/index_git.html) |
| เบราว์เซอร์ UMD (script) | [example/example_umd/example_umd.js](./example/example_umd/example_umd.js) |

---

## อ้างอิง API

### `ThaiBahtText(input)`

แปลงค่าตัวเลขให้เป็นข้อความจำนวนเงินบาทไทย

| พารามิเตอร์ | ชนิดข้อมูล | คำอธิบาย |
| :--- | :--- | :--- |
| `input` | `number \| string` | จำนวนเงินที่ต้องการแปลง (เช่น `100`, `'100.50'`) |

| ค่าที่คืนกลับ | คำอธิบาย |
| :--- | :--- |
| `string` | ข้อความภาษาไทยพร้อมหน่วย `บาท`, `ถ้วน` และ/หรือ `สตางค์` |

| ข้อผิดพลาด | เงื่อนไข |
| :--- | :--- |
| `TypeError` | เมื่อ `isNaN(Number(`${input}`))` เป็น `true` (เช่น `'10a'`, `'000e'`, `NaN`, `null`, `undefined`, `{}`) |

---

## หลักการอ่านตัวเลขภาษาไทย

ไลบรารีแบ่งตัวเลขเป็นกลุ่มละ 6 หลัก (`ล้าน` = `10⁶`) ตามหลักการอ่านของสำนักงานราชบัณฑิตยสภา:

| ค่าที่ใส่ | ผลลัพธ์ | กฎที่ใช้ |
| :--- | :--- | :--- |
| `0.01` | `หนึ่งสตางค์` | เลข `1` หลักเดียวอ่านว่า `หนึ่ง` |
| `0.11` | `สิบเอ็ดสตางค์` | เลข `1` ในหลักหน่วยหลังหลักสิบอ่านว่า `เอ็ด` |
| `0.21` | `ยี่สิบเอ็ดสตางค์` | เลข `2` ในหลักสิบอ่านว่า `ยี่` |
| `101` | `หนึ่งร้อยเอ็ดบาทถ้วน` | เลข `1` ในหลักหน่วยของจำนวนหลายหลักอ่านว่า `เอ็ด` |
| `1000000` | `หนึ่งล้านบาทถ้วน` | เลข `1` หน้าสุดที่หลักล้านอ่านว่า `หนึ่งล้าน` |
| `1000001` | `หนึ่งล้านเอ็ดบาทถ้วน` | เลข `1` ในหลักหน่วยหลังหลักล้านอ่านว่า `เอ็ด` |
| `11000000` | `สิบเอ็ดล้านบาทถ้วน` | เลข `1` ที่หลักล้านเมื่อมีหลักที่สูงกว่าอ่านว่า `เอ็ดล้าน` |
| `1000000000000` | `หนึ่งล้านล้านบาทถ้วน` | เพิ่มคำว่า `ล้าน` ทุก ๆ 6 หลัก |
| `12345678988888.50` | `สิบสองล้านสามแสนสี่หมื่นห้าพันหกร้อยเจ็ดสิบแปดล้านเก้าแสนแปดหมื่นแปดพันแปดร้อยแปดสิบแปดบาทห้าสิบสตางค์` | จัดกลุ่มเป็น `(12,345,678)ล้าน(988,888)` |

---

## กรณีขอบและข้อจำกัดที่ควรรู้

ตารางด้านล่างสรุป **พฤติกรรมจริงที่ตรวจสอบแล้วของ `v2.1.0`**:

| กรณี | ตัวอย่าง | ผลลัพธ์ใน `v2.1.0` | หมายเหตุ |
| :--- | :--- | :--- | :--- |
| **ตัดทศนิยม (ไม่ปัดเศษ)** | `0.255`, `0.999` | `'ยี่สิบห้าสตางค์'`, `'เก้าสิบเก้าสตางค์'` | ตัดเศษหลังทศนิยมตำแหน่งที่ 2 (คงความเข้ากันได้ `v2.x`) |
| **เลขศูนย์และน้อยกว่า 1 สตางค์** | `0`, `-0`, `0.009`, `1e-7` | `''` (สตริงว่าง) | คงความเข้ากันได้ `v2.x` (ไม่คืนค่า `'ลบ'` เปล่า ๆ) |
| **เลขติดลบ** | `-1`, `-0.25`, `-.5` | `'ลบหนึ่งบาทถ้วน'`, `'ลบยี่สิบห้าสตางค์'`, `'ลบห้าสิบสตางค์'` | แก้ไขแล้วใน `v2.1.0` |
| **สตริงว่าง / ช่องว่าง / `[]`** | `''`, `'   '`, `[]` | โยน `TypeError` | ตรวจสอบด้วย regex ทศนิยมเข้มงวด |
| **`Infinity` / `-Infinity` / `0x10`** | `Infinity`, `'0x10'`, `'0b101'` | โยน `TypeError` | ปฏิเสธค่าไม่จำกัดและเลขฐานอื่น |
| **สัญกรณ์วิทยาศาสตร์** | `'1e2'`, `'1.2345e2'`, `1e21` | `'หนึ่งร้อยบาทถ้วน'`, `'หนึ่งร้อยยี่สิบสามบาทสี่สิบห้าสตางค์'`, `'หนึ่งพันล้านล้านล้านบาทถ้วน'` | ขยายหลักตรงไม่ผ่าน float |
| **เกิน `MAX_SAFE_INTEGER`** | `'9007199254740993'` | ลงท้ายด้วย `...เก้าร้อยเก้าสิบสามบาทถ้วน` | แปลงตรงทีละหลักไม่สูญเสียความแม่นยำ |
| **ยาวเกิน / เลขชี้กำลังสูงเกิน** | `'1'.repeat(1001)`, `'1e1001'` | โยน `RangeError` | จำกัดความปลอดภัย (`MAX_INPUT_LENGTH = 1000`, `MAX_EXPONENT = 1000`) |
| **สตริงมีลูกน้ำ** | `'1,000'` | โยน `TypeError` | ลบลูกน้ำ (`.replace(/,/g, '')`) ก่อนส่งเข้าฟังก์ชัน |

<details>
<summary><strong>ตัวอย่าง wrapper สำหรับป้องกันข้อผิดพลาดในงานจริง</strong></summary>

```js
const ThaiBahtText = require('thai-baht-text')

function safeThaiBahtText(input) {
  const num = Number(typeof input === 'string' ? input.trim() : input)
  if (input === '' || !Number.isFinite(num) || Math.abs(num) > Number.MAX_SAFE_INTEGER) {
    throw new RangeError('กรุณาระบุตัวเลขที่อยู่ในช่วงที่ปลอดภัย')
  }
  if (num === 0) return 'ศูนย์บาทถ้วน'
  return num < 0 ? `ลบ${ThaiBahtText(Math.abs(num))}` : ThaiBahtText(num)
}
```

</details>

---

## การพัฒนาต่อ (Development)

### คำสั่ง (Scripts)

| คำสั่ง | คำอธิบาย |
| :--- | :--- |
| `npm test` | รัน unit test ด้วย Mocha พร้อมรายงาน coverage จาก `nyc` |
| `npm run test-mocha` | รัน unit test โดยตรงผ่าน `ts-mocha` |
| `npm run test:watch` | รันเทสต์แบบ watch mode ระหว่างแก้ไขโค้ด |
| `npm run test:mutation` | รัน Stryker mutation testing |
| `npm run build` | คอมไพล์ TypeScript (`dist/thai-baht-text.js`) และย่อไฟล์ (`dist/thai-baht-text.min.js`) |

### โครงสร้างโปรเจกต์

```text
thai-baht-text-js/
├── src/thai-baht-text.ts         # ซอร์สโค้ดหลัก (TypeScript)
├── tests/unit/thai-baht-text.spec.ts  # Unit tests (Mocha + Chai)
├── dist/                         # ไฟล์คอมไพล์และ minified UMD + source map
├── example/                      # ตัวอย่างการใช้งาน CommonJS, ESM และ UMD
├── content/                      # ภาพหน้าปก README และแผนภาพ SVG
├── index.d.ts                    # ไฟล์ประกาศ Type สำหรับ TypeScript
├── tsconfig.json                 # การตั้งค่า TypeScript
└── package.json                  # สคริปต์และข้อมูลแพ็กเกจ
```

---

## แผนพัฒนาในอนาคต

- [ ] ตัวเลือกคืนเฉพาะข้อความตัวเลขโดยไม่มีหน่วย `บาท`/`สตางค์`
- [ ] แปลงเป็นเลขไทย (`๐-๙`)
- [ ] รองรับเลขศูนย์ (`ศูนย์บาทถ้วน`), เลขติดลบ (`ลบ...`) และการตรวจสอบอินพุตที่เข้มงวดขึ้น
- [ ] ตัวเลือกโหมดการจัดการเศษทศนิยม (ตัดเศษ vs ปัดเศษ)
- [ ] แก้ไข CommonJS named exports (`ThaiBahtText`, `THBText`, `default`)
- [ ] รองรับสตริงตัวเลขขนาดใหญ่เกิน `Number.MAX_SAFE_INTEGER` และ `BigInt`

---

## การมีส่วนร่วม (Contributing)

ยินดีรับทุกการมีส่วนร่วม ทั้งการแจ้งบั๊ก เสนอฟีเจอร์ และเปิด Pull Request!

1. Fork รีโพสิทอรีและสร้าง branch ใหม่จาก `develop` (หรือ `master`)
2. เพิ่มหรืออัปเดต unit test ใน `tests/unit/thai-baht-text.spec.ts`
3. รัน `npm test && npm run build` เพื่อให้ไฟล์ใน `dist/` ตรงกับ `src/`
4. เปิด Pull Request พร้อมอธิบายสิ่งที่เปลี่ยนแปลงและผลการทดสอบ

พบปัญหาหรืออยากเสนอฟีเจอร์? [เปิด Issue ได้ที่นี่](https://github.com/antronic/thai-baht-text-js/issues)

---

## สัญญาอนุญาต (License)

เผยแพร่ภายใต้สัญญาอนุญาต [MIT License](https://opensource.org/licenses/MIT)

<details>
<summary>คำค้นหา / Search Keywords</summary>

แปลงเลขเป็นบาทไทย, แปลงเลขเงินไทย, แปลงตัวเลขเป็นตัวอักษรภาษาไทย, แปลงจำนวนเงินเป็นข้อความ, thai baht text javascript, thai baht text js, thai-baht-text typescript, convert number to thai baht text

</details>
