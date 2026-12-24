"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.loLocale = void 0;
exports.loBahtText = loBahtText;
exports.loNumberText = loNumberText;
const normalize_ts_1 = require("../shared/normalize.js");
const LO_D = ['ສູນ', 'ໜຶ່ງ', 'ສອງ', 'ສາມ', 'ສີ່', 'ຫ້າ', 'ຫົກ', 'ເຈັດ', 'ແປດ', 'ເກົ້າ'];
const LO_P = [100000, 10000, 1000, 100];
const LO_PN = ['ແສນ', 'ໝື່ນ', 'ພັນ', 'ຮ້ອຍ'];
function readUnder100Lo(n) {
    if (n < 10)
        return LO_D[n];
    const t = (n / 10) | 0;
    const u = n % 10;
    return (t === 1 ? 'ສິບ' : t === 2 ? 'ຊາວ' : LO_D[t] + 'ສິບ') + (u === 0 ? '' : u === 1 ? 'ເອັດ' : LO_D[u]);
}
function readGroup6Lo(val, hasHigher) {
    let out = '';
    let rem = val;
    for (let i = 0; i < 4; i += 1) {
        const m = LO_P[i];
        if (rem >= m) {
            const d = (rem / m) | 0;
            out += LO_D[d] + LO_PN[i];
            rem -= d * m;
        }
    }
    if (rem === 1)
        out += hasHigher || out.length > 0 ? 'ເອັດ' : 'ໜຶ່ງ';
    else if (rem > 1)
        out += readUnder100Lo(rem);
    return out;
}
function pick(v, d) {
    return v !== undefined ? v : d;
}
function readLoSafeInt(n) {
    if (n < 1e6)
        return readGroup6Lo(n, false);
    const hi = Math.floor(n / 1e6);
    return readLoSafeInt(hi) + 'ລ້ານ' + readGroup6Lo(n - hi * 1e6, true);
}
function readLoDigits(digits) {
    const total = digits.length;
    let pos = 0;
    while (pos < total && digits.charCodeAt(pos) === 48)
        pos += 1;
    const len = total - pos;
    if (len === 0)
        return '';
    let out = '';
    let chunkLen = ((len - 1) % 6) + 1;
    let hasHigher = false;
    while (pos < total) {
        let val = 0;
        const end = pos + chunkLen;
        for (let p = pos; p < end; p += 1)
            val = val * 10 + (digits.charCodeAt(p) - 48);
        if (val !== 0)
            out += readGroup6Lo(val, hasHigher);
        pos = end;
        chunkLen = 6;
        if (pos < total) {
            out += 'ລ້ານ';
            hasHigher = true;
        }
    }
    return out;
}
function loBahtText(input, options) {
    if (options === undefined && Number.isSafeInteger(input)) {
        const n = input;
        return (n ? (n < 0 ? 'ລົບ' : '') + readLoSafeInt(n < 0 ? -n : n) : LO_D[0]) + 'ບາດ' + 'ຖ້ວນ';
    }
    const [negative, intPart, satang] = (0, normalize_ts_1.normalizeCurrency)(input, options && options.rounding, options);
    const cur = options && options.currency;
    const primary = pick(cur && cur.primary, 'ບາດ');
    const secondary = pick(cur && cur.secondary, 'ສະຕາງ');
    const whole = pick(cur && cur.whole, 'ຖ້ວນ');
    const negText = pick(cur && cur.negative, 'ລົບ');
    const intText = readLoDigits(intPart);
    const satangText = satang === 0 ? '' : readUnder100Lo(satang);
    if (!intText && !satangText) {
        return pick(options && options.zeroText, LO_D[0] + primary + whole);
    }
    let out = negative ? negText : '';
    if (intText) {
        out += intText + primary;
        if (!satangText)
            out += whole;
    }
    if (satangText)
        out += satangText + secondary;
    return out;
}
function loNumberText(input, options) {
    const [negative, intPart, fracPart] = (0, normalize_ts_1.normalizeDecimal)(input, options);
    const intText = readLoDigits(intPart);
    let fracNonZero = false;
    let fracText = '';
    for (let i = 0; i < fracPart.length; i += 1) {
        const d = fracPart.charCodeAt(i) - 48;
        if (d !== 0)
            fracNonZero = true;
        fracText += LO_D[d];
    }
    const isZero = !intText && !fracNonZero;
    const prefix = negative && !isZero ? pick(options && options.negativeText, 'ລົບ') : '';
    const base = intText || LO_D[0];
    const pt = pick(options && options.decimalPointText, 'ຈຸດ');
    return fracText ? prefix + base + pt + fracText : prefix + base;
}
exports.loLocale = {
    code: 'lo',
    formatCurrency: loBahtText,
    formatNumber: loNumberText,
};
exports.default = loBahtText;
