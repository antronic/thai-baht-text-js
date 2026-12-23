"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.enLocale = void 0;
exports.enBahtText = enBahtText;
exports.enNumberText = enNumberText;
const normalize_ts_1 = require("../shared/normalize.js");
const ONES = [
    'Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen',
];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
const SCALES = [
    '', 'Thousand', 'Million', 'Billion', 'Trillion', 'Quadrillion', 'Quintillion', 'Sextillion', 'Septillion',
    'Octillion', 'Nonillion', 'Decillion', 'Undecillion', 'Duodecillion', 'Tredecillion', 'Quattuordecillion',
    'Quindecillion', 'Sexdecillion', 'Septendecillion', 'Octodecillion', 'Novemdecillion', 'Vigintillion',
];
const MAX_EN_DIGITS = SCALES.length * 3;
function readUnder100(n, hyph) {
    if (n < 20)
        return ONES[n];
    const t = (n / 10) | 0;
    const u = n % 10;
    return u === 0 ? TENS[t] : TENS[t] + (hyph ? '-' : ' ') + ONES[u];
}
function readGroup3(n, bAnd, hyph) {
    const h = (n / 100) | 0;
    const rem = n % 100;
    if (h === 0)
        return readUnder100(rem, hyph);
    if (rem === 0)
        return ONES[h] + ' Hundred';
    return ONES[h] + ' Hundred' + (bAnd ? ' and ' : ' ') + readUnder100(rem, hyph);
}
function readEnInt(digits, bAnd, hyph) {
    let pos = 0;
    const total = digits.length;
    while (pos < total && digits.charCodeAt(pos) === 48)
        pos += 1;
    const len = total - pos;
    if (len === 0)
        return { text: '', isOne: false };
    if (len > MAX_EN_DIGITS)
        throw new RangeError(`English supports up to ${MAX_EN_DIGITS} integer digits.`);
    const groups = Math.ceil(len / 3);
    let chunkLen = ((len - 1) % 3) + 1;
    let out = '';
    let lastVal = 0;
    for (let g = groups - 1; g >= 0; g -= 1) {
        let val = 0;
        const end = pos + chunkLen;
        for (let p = pos; p < end; p += 1) {
            val = val * 10 + (digits.charCodeAt(p) - 48);
        }
        if (val !== 0) {
            const seg = g === 0 && bAnd && out.length > 0 && val < 100
                ? 'and ' + readUnder100(val, hyph)
                : readGroup3(val, bAnd, hyph) + (g > 0 ? ' ' + SCALES[g] : '');
            out = out ? out + ' ' + seg : seg;
        }
        lastVal = val;
        pos = end;
        chunkLen = 3;
    }
    return { text: out, isOne: len === 1 && lastVal === 1 };
}
function applyCase(text, style) {
    if (style === undefined || style === 'title')
        return text;
    if (style === 'lower')
        return text.toLowerCase();
    if (style === 'upper')
        return text.toUpperCase();
    if (style === 'sentence')
        return text ? text[0].toUpperCase() + text.slice(1).toLowerCase() : '';
    throw new RangeError(`Invalid caseStyle: ${String(style)}.`);
}
function enBahtText(input, options) {
    const style = options && options.caseStyle;
    const bAnd = Boolean(options && options.britishAnd);
    const hyph = options && options.hyphenate !== undefined ? options.hyphenate : true;
    const [negative, intPart, satang] = (0, normalize_ts_1.normalizeCurrency)(input, options && options.rounding, options);
    const cur = options && options.currency;
    const primary = cur && cur.primary !== undefined ? cur.primary : 'Baht';
    const primaryPlural = cur && cur.primaryPlural !== undefined ? cur.primaryPlural : primary;
    const secondary = cur && cur.secondary !== undefined ? cur.secondary : 'Satang';
    const secondaryPlural = cur && cur.secondaryPlural !== undefined ? cur.secondaryPlural : secondary;
    const whole = cur && cur.whole !== undefined ? cur.whole : 'Only';
    const negText = cur && cur.negative !== undefined ? cur.negative : 'Minus';
    const conj = cur && cur.conjunction !== undefined ? cur.conjunction : 'and';
    const intRes = readEnInt(intPart, bAnd, hyph);
    const satangWords = satang === 0 ? '' : readUnder100(satang, hyph);
    if (!intRes.text && !satangWords) {
        if (options && options.zeroText !== undefined)
            return options.zeroText;
        return applyCase('Zero ' + primaryPlural + (whole ? ' ' + whole : ''), style);
    }
    let out = negative ? negText + ' ' : '';
    if (intRes.text) {
        out += intRes.text + ' ' + (intRes.isOne ? primary : primaryPlural);
        if (!satangWords && whole)
            out += ' ' + whole;
    }
    if (satangWords) {
        if (intRes.text)
            out += (conj ? ' ' + conj + ' ' : ' ');
        out += satangWords + ' ' + (satang === 1 ? secondary : secondaryPlural);
    }
    return applyCase(out, style);
}
function enNumberText(input, options) {
    const style = options && options.caseStyle;
    const bAnd = Boolean(options && options.britishAnd);
    const hyph = options && options.hyphenate !== undefined ? options.hyphenate : true;
    const [negative, intPart, fracPart] = (0, normalize_ts_1.normalizeDecimal)(input, options);
    const intRes = readEnInt(intPart, bAnd, hyph);
    let fracNonZero = false;
    let fracStr = '';
    for (let i = 0; i < fracPart.length; i += 1) {
        const d = fracPart.charCodeAt(i) - 48;
        if (d !== 0)
            fracNonZero = true;
        fracStr += ' ' + ONES[d];
    }
    const isZero = !intRes.text && !fracNonZero;
    const prefix = negative && !isZero ? (options && options.negativeText !== undefined ? options.negativeText : 'Minus') + ' ' : '';
    const base = intRes.text || ONES[0];
    const pt = options && options.decimalPointText !== undefined ? options.decimalPointText : 'Point';
    return applyCase(fracStr ? prefix + base + ' ' + pt + fracStr : prefix + base, style);
}
exports.enLocale = {
    code: 'en',
    formatCurrency: enBahtText,
    formatNumber: enNumberText,
};
exports.default = enBahtText;
