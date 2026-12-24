"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.zhLocale = void 0;
exports.zhBahtText = zhBahtText;
exports.zhNumberText = zhNumberText;
const normalize_ts_1 = require("../shared/normalize.js");
const DIGITS_STD = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
const DIGITS_FIN_SC = ['零', '壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖'];
const DIGITS_FIN_TC = ['零', '壹', '貳', '參', '肆', '伍', '陸', '柒', '捌', '玖'];
const PLACES_STD = ['', '十', '百', '千'];
const PLACES_FIN = ['', '拾', '佰', '仟'];
const MYRIAD_SC = ['', '万', '亿', '兆', '京', '垓', '秭', '穰', '沟', '涧', '正', '载'];
const MYRIAD_TC = ['', '萬', '億', '兆', '京', '垓', '秭', '穰', '溝', '澗', '正', '載'];
const MAX_ZH_DIGITS = MYRIAD_SC.length * 4;
const CS_STD_SC = { isFin: false, isTrad: false, digits: DIGITS_STD, places: PLACES_STD, myriads: MYRIAD_SC };
const CS_STD_TC = { isFin: false, isTrad: true, digits: DIGITS_STD, places: PLACES_STD, myriads: MYRIAD_TC };
const CS_FIN_SC = { isFin: true, isTrad: false, digits: DIGITS_FIN_SC, places: PLACES_FIN, myriads: MYRIAD_SC };
const CS_FIN_TC = { isFin: true, isTrad: true, digits: DIGITS_FIN_TC, places: PLACES_FIN, myriads: MYRIAD_TC };
function resolveCharset(variant = 'standard', script = 'simplified') {
    if (variant !== 'standard' && variant !== 'financial') {
        throw new RangeError(`Invalid Chinese variant: ${String(variant)}.`);
    }
    if (script !== 'simplified' && script !== 'traditional') {
        throw new RangeError(`Invalid Chinese script: ${String(script)}.`);
    }
    return variant === 'financial'
        ? script === 'traditional' ? CS_FIN_TC : CS_FIN_SC
        : script === 'traditional' ? CS_STD_TC : CS_STD_SC;
}
function readGroup4(val, isLeadingGroup, isFin, digits, places) {
    const d3 = (val / 1000) | 0;
    const d2 = ((val / 100) | 0) % 10;
    const d1 = ((val / 10) | 0) % 10;
    const d0 = val % 10;
    let out = '';
    let seen = false;
    let zero = false;
    if (d3) {
        out += digits[d3] + places[3];
        seen = true;
    }
    if (d2) {
        out += digits[d2] + places[2];
        seen = true;
    }
    else if (seen) {
        zero = true;
    }
    if (d1) {
        if (zero) {
            out += digits[0];
            zero = false;
        }
        if (!(d1 === 1 && !seen && isLeadingGroup && !isFin)) {
            out += digits[d1];
        }
        out += places[1];
        seen = true;
    }
    else if (seen) {
        zero = true;
    }
    if (d0) {
        if (zero)
            out += digits[0];
        out += digits[d0];
    }
    return out;
}
function readZhSafeInt(n, cs) {
    if (n < 10000)
        return readGroup4(n, true, cs.isFin, cs.digits, cs.places);
    const g0 = n % 10000;
    const r1 = (n - g0) / 10000;
    const g1 = r1 % 10000;
    const r2 = (r1 - g1) / 10000;
    const g2 = r2 % 10000;
    const g3 = (r2 - g2) / 10000;
    let out = '';
    let needZero = false;
    if (g3) {
        out += readGroup4(g3, true, cs.isFin, cs.digits, cs.places) + cs.myriads[3];
    }
    if (g2) {
        if (out && g2 < 1000)
            out += cs.digits[0];
        out += readGroup4(g2, !out, cs.isFin, cs.digits, cs.places) + cs.myriads[2];
    }
    else if (out) {
        needZero = true;
    }
    if (g1) {
        if (out && (needZero || g1 < 1000))
            out += cs.digits[0];
        out += readGroup4(g1, !out, cs.isFin, cs.digits, cs.places) + cs.myriads[1];
        needZero = false;
    }
    else if (out) {
        needZero = true;
    }
    if (g0) {
        if (out && (needZero || g0 < 1000))
            out += cs.digits[0];
        out += readGroup4(g0, !out, cs.isFin, cs.digits, cs.places);
    }
    return out;
}
function readZhIntString(digitsStr, isFin, digits, places, myriads) {
    let start = 0;
    while (start < digitsStr.length && digitsStr.charCodeAt(start) === 48) {
        start += 1;
    }
    const len = digitsStr.length - start;
    if (len === 0)
        return '';
    if (len > MAX_ZH_DIGITS) {
        throw new RangeError(`Chinese formatter supports up to ${MAX_ZH_DIGITS} integer digits.`);
    }
    const groupCount = Math.ceil(len / 4);
    let pos = start;
    let chunkLen = ((len - 1) % 4) + 1;
    let out = '';
    let needZero = false;
    for (let g = groupCount - 1; g >= 0; g -= 1) {
        let val = 0;
        const end = pos + chunkLen;
        for (let p = pos; p < end; p += 1) {
            val = val * 10 + (digitsStr.charCodeAt(p) - 48);
        }
        if (val === 0) {
            if (out.length > 0) {
                needZero = true;
            }
        }
        else {
            if (out.length > 0 && (needZero || val < 1000)) {
                out += digits[0];
            }
            out += readGroup4(val, out.length === 0, isFin, digits, places) + myriads[g];
            needZero = false;
        }
        pos = end;
        chunkLen = 4;
    }
    return out;
}
function zhBahtText(input, options) {
    var _a, _b, _c, _d, _e;
    const cs = resolveCharset(options === null || options === void 0 ? void 0 : options.variant, options === null || options === void 0 ? void 0 : options.script);
    if (Number.isSafeInteger(input) &&
        !(options && (options.rounding !== undefined || options.currency !== undefined || options.zeroText !== undefined))) {
        const n = input;
        const primary = cs.isTrad ? '泰銖' : '泰铢';
        if (!n)
            return cs.digits[0] + primary + '整';
        return (n < 0 ? (cs.isTrad ? '負' : '负') : '') + readZhSafeInt(n < 0 ? -n : n, cs) + primary + '整';
    }
    const [negative, intPart, satang] = (0, normalize_ts_1.normalizeCurrency)(input, options === null || options === void 0 ? void 0 : options.rounding, options);
    const cur = options === null || options === void 0 ? void 0 : options.currency;
    const primary = (_a = cur === null || cur === void 0 ? void 0 : cur.primary) !== null && _a !== void 0 ? _a : (cs.isTrad ? '泰銖' : '泰铢');
    const secondary = (_b = cur === null || cur === void 0 ? void 0 : cur.secondary) !== null && _b !== void 0 ? _b : (cs.isTrad ? '薩當' : '萨当');
    const whole = (_c = cur === null || cur === void 0 ? void 0 : cur.whole) !== null && _c !== void 0 ? _c : '整';
    const negText = (_d = cur === null || cur === void 0 ? void 0 : cur.negative) !== null && _d !== void 0 ? _d : (cs.isTrad ? '負' : '负');
    const intText = readZhIntString(intPart, cs.isFin, cs.digits, cs.places, cs.myriads);
    const satangText = satang === 0 ? '' : readGroup4(satang, true, cs.isFin, cs.digits, cs.places);
    if (!intText && !satangText) {
        return (_e = options === null || options === void 0 ? void 0 : options.zeroText) !== null && _e !== void 0 ? _e : (cs.digits[0] + primary + whole);
    }
    let out = negative ? negText : '';
    if (intText) {
        out += intText + primary;
        if (!satangText) {
            out += whole;
        }
    }
    if (satangText) {
        out += satangText + secondary;
    }
    return out;
}
function zhNumberText(input, options) {
    var _a, _b;
    const cs = resolveCharset(options === null || options === void 0 ? void 0 : options.variant, options === null || options === void 0 ? void 0 : options.script);
    if (options === undefined && Number.isSafeInteger(input)) {
        const n = input;
        return n ? (n < 0 ? '负' : '') + readZhSafeInt(n < 0 ? -n : n, cs) : cs.digits[0];
    }
    const [negative, intPart, fracPart] = (0, normalize_ts_1.normalizeDecimal)(input, options);
    const intText = readZhIntString(intPart, cs.isFin, cs.digits, cs.places, cs.myriads);
    let fracNonZero = false;
    let fracText = '';
    for (let i = 0; i < fracPart.length; i += 1) {
        const d = fracPart.charCodeAt(i) - 48;
        if (d !== 0)
            fracNonZero = true;
        fracText += cs.digits[d];
    }
    const isZero = !intText && !fracNonZero;
    const prefix = negative && !isZero ? ((_a = options === null || options === void 0 ? void 0 : options.negativeText) !== null && _a !== void 0 ? _a : (cs.isTrad ? '負' : '负')) : '';
    const base = intText || cs.digits[0];
    if (fracText) {
        return prefix + base + ((_b = options === null || options === void 0 ? void 0 : options.decimalPointText) !== null && _b !== void 0 ? _b : (cs.isTrad ? '點' : '点')) + fracText;
    }
    return prefix + base;
}
exports.zhLocale = {
    code: 'zh',
    formatCurrency: zhBahtText,
    formatNumber: zhNumberText,
};
exports.default = zhBahtText;
