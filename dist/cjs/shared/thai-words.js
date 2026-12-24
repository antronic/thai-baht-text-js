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
const [P5, P4, P3, P2] = ['แสน', 'หมื่น', 'พัน', 'ร้อย'].map((u) => exports.DIGIT_TEXTS.map((d, i) => (i ? d + u : '')));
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
    if (val < 100) {
        return val === 1 ? (royalEd && hasHigher ? 'เอ็ด' : 'หนึ่ง') : exports.UNDER_100[val];
    }
    const q2 = (val / 100) | 0;
    const rem = val - q2 * 100;
    let out;
    if (q2 < 10) {
        out = P2[q2];
    }
    else {
        const q3 = (q2 / 10) | 0;
        if (q3 < 10) {
            out = P3[q3] + P2[q2 - q3 * 10];
        }
        else {
            const q4 = (q3 / 10) | 0;
            if (q4 < 10) {
                out = P4[q4] + P3[q3 - q4 * 10] + P2[q2 - q3 * 10];
            }
            else {
                const q5 = (q4 / 10) | 0;
                out = P5[q5] + P4[q4 - q5 * 10] + P3[q3 - q4 * 10] + P2[q2 - q3 * 10];
            }
        }
    }
    return rem === 1 ? out + (royalEd ? 'เอ็ด' : 'หนึ่ง') : out + exports.UNDER_100[rem];
}
function readSafeInt(n) {
    if (n < 1e6)
        return readGroup6(n, false, true);
    if (n < 1e12) {
        const hi = (n / 1e6) | 0;
        return readGroup6(hi, false, true) + MILLION + readGroup6(n - hi * 1e6, true, true);
    }
    const hi = Math.floor(n / 1e6);
    return readSafeInt(hi) + MILLION + readGroup6(n - hi * 1e6, true, true);
}
function readDigitString(digits, royalEd) {
    let pos = 0;
    const totalLen = digits.length;
    while (pos < totalLen && digits.charCodeAt(pos) === 48)
        pos += 1;
    if (pos === totalLen)
        return '';
    let out = '';
    let chunkLen = ((totalLen - pos - 1) % 6) + 1;
    let hasHigher = false;
    while (pos < totalLen) {
        let val = 0;
        for (const end = pos + chunkLen; pos < end; pos += 1)
            val = val * 10 + (digits.charCodeAt(pos) - 48);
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
