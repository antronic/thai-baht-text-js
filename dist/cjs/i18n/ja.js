"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.jaLocale = void 0;
exports.jaBahtText = jaBahtText;
exports.jaNumberText = jaNumberText;
const normalize_ts_1 = require("../shared/normalize.js");
const DIGITS_STD = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
const DIGITS_DAIJI = ['零', '壱', '弐', '参', '四', '五', '六', '七', '八', '九'];
const PLACES_STD = ['', '十', '百', '千'];
const PLACES_DAIJI = ['', '拾', '百', '千'];
const MYRIAD_STD = ['', '万', '億', '兆', '京', '垓', '𥝱', '穣', '溝', '澗', '正', '載'];
const MYRIAD_DAIJI = ['', '萬', '億', '兆', '京', '垓', '𥝱', '穣', '溝', '澗', '正', '載'];
const MAX_JA_DIGITS = MYRIAD_STD.length * 4;
function readGroup4Ja(val, myriadIdx, hasHigher, financial, digits, places) {
    const d3 = (val / 1000) | 0;
    const d2 = ((val / 100) | 0) % 10;
    const d1 = ((val / 10) | 0) % 10;
    const d0 = val % 10;
    let out = '';
    if (d3 > 0) {
        const keepOne = financial || myriadIdx > 0 || hasHigher;
        out += (d3 === 1 && !keepOne ? '' : digits[d3]) + places[3];
    }
    if (d2 > 0) {
        out += (d2 === 1 && !financial ? '' : digits[d2]) + places[2];
    }
    if (d1 > 0) {
        out += (d1 === 1 && !financial ? '' : digits[d1]) + places[1];
    }
    if (d0 > 0) {
        out += digits[d0];
    }
    return out;
}
function readJaSafeInt(n, financial, digits, places, myriads) {
    if (n < 10000)
        return readGroup4Ja(n, 0, false, financial, digits, places);
    const g0 = n % 10000;
    const r1 = (n - g0) / 10000;
    const g1 = r1 % 10000;
    const r2 = (r1 - g1) / 10000;
    const g2 = r2 % 10000;
    const g3 = (r2 - g2) / 10000;
    let out = '';
    if (g3)
        out += readGroup4Ja(g3, 3, false, financial, digits, places) + myriads[3];
    if (g2)
        out += readGroup4Ja(g2, 2, out.length > 0, financial, digits, places) + myriads[2];
    if (g1)
        out += readGroup4Ja(g1, 1, out.length > 0, financial, digits, places) + myriads[1];
    if (g0)
        out += readGroup4Ja(g0, 0, out.length > 0, financial, digits, places);
    return out;
}
function readJaIntString(digitsStr, financial, digits, places, myriads) {
    let start = 0;
    while (start < digitsStr.length && digitsStr.charCodeAt(start) === 48) {
        start += 1;
    }
    const len = digitsStr.length - start;
    if (len === 0)
        return '';
    if (len > MAX_JA_DIGITS) {
        throw new RangeError(`Japanese formatter supports up to ${MAX_JA_DIGITS} integer digits.`);
    }
    const groupCount = Math.ceil(len / 4);
    let pos = start;
    let chunkLen = ((len - 1) % 4) + 1;
    let out = '';
    for (let g = groupCount - 1; g >= 0; g -= 1) {
        let val = 0;
        const end = pos + chunkLen;
        for (let p = pos; p < end; p += 1) {
            val = val * 10 + (digitsStr.charCodeAt(p) - 48);
        }
        if (val !== 0) {
            out += readGroup4Ja(val, g, out.length > 0, financial, digits, places) + myriads[g];
        }
        pos = end;
        chunkLen = 4;
    }
    return out;
}
function jaBahtText(input, options) {
    var _a, _b, _c, _d, _e;
    const financial = Boolean(options === null || options === void 0 ? void 0 : options.financial);
    const digits = financial ? DIGITS_DAIJI : DIGITS_STD;
    const places = financial ? PLACES_DAIJI : PLACES_STD;
    const myriads = financial ? MYRIAD_DAIJI : MYRIAD_STD;
    if (Number.isSafeInteger(input) &&
        !(options && (options.rounding !== undefined || options.currency !== undefined || options.zeroText !== undefined))) {
        const n = input;
        return n
            ? (n < 0 ? 'マイナス' : '') + readJaSafeInt(n < 0 ? -n : n, financial, digits, places, myriads) + 'バーツ'
            : digits[0] + 'バーツ';
    }
    const [negative, intPart, satang] = (0, normalize_ts_1.normalizeCurrency)(input, options === null || options === void 0 ? void 0 : options.rounding, options);
    const cur = options === null || options === void 0 ? void 0 : options.currency;
    const primary = (_a = cur === null || cur === void 0 ? void 0 : cur.primary) !== null && _a !== void 0 ? _a : 'バーツ';
    const secondary = (_b = cur === null || cur === void 0 ? void 0 : cur.secondary) !== null && _b !== void 0 ? _b : 'サタン';
    const whole = (_c = cur === null || cur === void 0 ? void 0 : cur.whole) !== null && _c !== void 0 ? _c : '';
    const negText = (_d = cur === null || cur === void 0 ? void 0 : cur.negative) !== null && _d !== void 0 ? _d : 'マイナス';
    const intText = readJaIntString(intPart, financial, digits, places, myriads);
    const satangText = satang === 0 ? '' : readGroup4Ja(satang, 0, false, financial, digits, places);
    if (!intText && !satangText) {
        return (_e = options === null || options === void 0 ? void 0 : options.zeroText) !== null && _e !== void 0 ? _e : (digits[0] + primary + whole);
    }
    let out = negative ? negText : '';
    if (intText) {
        out += intText + primary;
        if (!satangText && whole) {
            out += whole;
        }
    }
    if (satangText) {
        out += satangText + secondary;
    }
    return out;
}
function jaNumberText(input, options) {
    var _a, _b;
    const financial = Boolean(options === null || options === void 0 ? void 0 : options.financial);
    const digits = financial ? DIGITS_DAIJI : DIGITS_STD;
    const places = financial ? PLACES_DAIJI : PLACES_STD;
    const myriads = financial ? MYRIAD_DAIJI : MYRIAD_STD;
    if (options === undefined && Number.isSafeInteger(input)) {
        const n = input;
        return n ? (n < 0 ? 'マイナス' : '') + readJaSafeInt(n < 0 ? -n : n, false, digits, places, myriads) : digits[0];
    }
    const [negative, intPart, fracPart] = (0, normalize_ts_1.normalizeDecimal)(input, options);
    const intText = readJaIntString(intPart, financial, digits, places, myriads);
    let fracNonZero = false;
    let fracText = '';
    for (let i = 0; i < fracPart.length; i += 1) {
        const d = fracPart.charCodeAt(i) - 48;
        if (d !== 0)
            fracNonZero = true;
        fracText += digits[d];
    }
    const isZero = !intText && !fracNonZero;
    const prefix = negative && !isZero ? ((_a = options === null || options === void 0 ? void 0 : options.negativeText) !== null && _a !== void 0 ? _a : 'マイナス') : '';
    const base = intText || digits[0];
    if (fracText) {
        return prefix + base + ((_b = options === null || options === void 0 ? void 0 : options.decimalPointText) !== null && _b !== void 0 ? _b : '点') + fracText;
    }
    return prefix + base;
}
exports.jaLocale = {
    code: 'ja',
    formatCurrency: jaBahtText,
    formatNumber: jaNumberText,
};
exports.default = jaBahtText;
