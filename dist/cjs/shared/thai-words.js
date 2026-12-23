"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UNDER_100 = exports.DIGIT_TEXTS = void 0;
exports.isRoyalEd = isRoyalEd;
exports.readGroup6 = readGroup6;
exports.readSafeInt = readSafeInt;
exports.readDigitString = readDigitString;
const normalize_ts_1 = require("./normalize.js");
exports.DIGIT_TEXTS = ['ศูนย์', 'หนึ่ง', 'สอง', 'สาม', 'สี่', 'ห้า', 'หก', 'เจ็ด', 'แปด', 'เก้า'];
const MILLION = 'ล้าน';
const PLACES = ['แสน', 'หมื่น', 'พัน', 'ร้อย'];
exports.UNDER_100 = (() => {
    const t = [''];
    for (let i = 1; i < 100; i += 1) {
        const tens = (i / 10) | 0;
        const ones = i % 10;
        t.push(tens
            ? (tens === 1 ? 'สิบ' : tens === 2 ? 'ยี่สิบ' : exports.DIGIT_TEXTS[tens] + 'สิบ') +
                (ones ? (ones === 1 ? 'เอ็ด' : exports.DIGIT_TEXTS[ones]) : '')
            : exports.DIGIT_TEXTS[ones]);
    }
    return t;
})();
function isRoyalEd(edRule) {
    if (edRule === undefined || edRule === 'royal')
        return true;
    if (edRule === 'tens-only')
        return false;
    (0, normalize_ts_1.rangeFail)();
}
function readGroup6(val, hasHigher, royalEd) {
    if (!val)
        return '';
    let out = '';
    let rem = val;
    for (let i = 0, div = 1e5; i < 4; i += 1, div /= 10) {
        if (rem >= div) {
            const d = (rem / div) | 0;
            out += exports.DIGIT_TEXTS[d] + PLACES[i];
            rem -= d * div;
        }
    }
    return rem === 1
        ? out + (royalEd && (hasHigher || out) ? 'เอ็ด' : 'หนึ่ง')
        : rem > 1
            ? out + exports.UNDER_100[rem]
            : out;
}
function readSafeInt(n) {
    if (n < 1e6)
        return readGroup6(n, false, true);
    const hi = Math.floor(n / 1e6);
    return readSafeInt(hi) + MILLION + readGroup6(n - hi * 1e6, true, true);
}
function readDigitString(digits, royalEd) {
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
