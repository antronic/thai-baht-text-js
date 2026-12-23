import { rangeFail } from "./normalize.js";
export const DIGIT_TEXTS = ['ศูนย์', 'หนึ่ง', 'สอง', 'สาม', 'สี่', 'ห้า', 'หก', 'เจ็ด', 'แปด', 'เก้า'];
const MILLION = 'ล้าน';
const PLACES = ['แสน', 'หมื่น', 'พัน', 'ร้อย'];
export const UNDER_100 = (() => {
    const t = [''];
    for (let i = 1; i < 100; i += 1) {
        const tens = (i / 10) | 0;
        const ones = i % 10;
        t.push(tens
            ? (tens === 1 ? 'สิบ' : tens === 2 ? 'ยี่สิบ' : DIGIT_TEXTS[tens] + 'สิบ') +
                (ones ? (ones === 1 ? 'เอ็ด' : DIGIT_TEXTS[ones]) : '')
            : DIGIT_TEXTS[ones]);
    }
    return t;
})();
export function isRoyalEd(edRule) {
    if (edRule === undefined || edRule === 'royal')
        return true;
    if (edRule === 'tens-only')
        return false;
    rangeFail();
}
export function readGroup6(val, hasHigher, royalEd) {
    if (!val)
        return '';
    let out = '';
    let rem = val;
    for (let i = 0, div = 1e5; i < 4; i += 1, div /= 10) {
        if (rem >= div) {
            const d = (rem / div) | 0;
            out += DIGIT_TEXTS[d] + PLACES[i];
            rem -= d * div;
        }
    }
    return rem === 1
        ? out + (royalEd && (hasHigher || out) ? 'เอ็ด' : 'หนึ่ง')
        : rem > 1
            ? out + UNDER_100[rem]
            : out;
}
export function readSafeInt(n) {
    if (n < 1e6)
        return readGroup6(n, false, true);
    const hi = Math.floor(n / 1e6);
    return readSafeInt(hi) + MILLION + readGroup6(n - hi * 1e6, true, true);
}
export function readDigitString(digits, royalEd) {
    const d = digits[0] === '0' ? digits.replace(/^0+/, '') : digits;
    const totalLen = d.length;
    if (!totalLen)
        return '';
    let out = '';
    let pos = 0;
    let chunkLen = ((totalLen - 1) % 6) + 1;
    let hasHigher = false;
    while (pos < totalLen) {
        let val = 0;
        for (const end = pos + chunkLen; pos < end; pos += 1)
            val = val * 10 + (d.charCodeAt(pos) - 48);
        if (val)
            out += readGroup6(val, hasHigher, royalEd);
        chunkLen = 6;
        if (pos < totalLen) {
            out += MILLION;
            hasHigher = true;
        }
    }
    return out;
}
