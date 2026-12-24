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
const UNDER_100_HYPH = (() => {
    const t = [];
    for (let i = 0; i < 100; i += 1) {
        t.push(i < 20 ? ONES[i] : i % 10 === 0 ? TENS[(i / 10) | 0] : TENS[(i / 10) | 0] + '-' + ONES[i % 10]);
    }
    return t;
})();
function readUnder100(n, hyph) {
    if (hyph)
        return UNDER_100_HYPH[n];
    if (n < 20)
        return ONES[n];
    const u = n % 10;
    return u === 0 ? TENS[(n / 10) | 0] : TENS[(n / 10) | 0] + ' ' + ONES[u];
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
function readEnSafeInt(n) {
    if (n < 1000)
        return readGroup3(n, false, true);
    let out = '';
    let g = 0;
    let rem = n;
    while (rem > 0) {
        const chunk = rem % 1000;
        rem = (rem - chunk) / 1000;
        if (chunk !== 0) {
            const seg = g > 0 ? readGroup3(chunk, false, true) + ' ' + SCALES[g] : readGroup3(chunk, false, true);
            out = out ? seg + ' ' + out : seg;
        }
        g += 1;
    }
    return out;
}
function readEnInt(digits, bAnd, hyph) {
    let pos = 0;
    const total = digits.length;
    while (pos < total && digits.charCodeAt(pos) === 48)
        pos += 1;
    const len = total - pos;
    if (len === 0)
        return '';
    if (len > MAX_EN_DIGITS)
        throw new RangeError(`English supports up to ${MAX_EN_DIGITS} integer digits.`);
    const groups = Math.ceil(len / 3);
    let chunkLen = ((len - 1) % 3) + 1;
    let out = '';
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
        pos = end;
        chunkLen = 3;
    }
    return out;
}
function pick(v, d) {
    return v !== undefined ? v : d;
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
    if (options === undefined && Number.isSafeInteger(input)) {
        const n = input;
        return n ? (n < 0 ? 'Minus ' : '') + readEnSafeInt(n < 0 ? -n : n) + ' Baht Only' : 'Zero Baht Only';
    }
    const style = options && options.caseStyle;
    const bAnd = Boolean(options && options.britishAnd);
    const hyph = options && options.hyphenate !== undefined ? options.hyphenate : true;
    const [negative, intPart, satang] = (0, normalize_ts_1.normalizeCurrency)(input, options && options.rounding, options);
    const cur = options && options.currency;
    const primary = pick(cur && cur.primary, 'Baht');
    const primaryPlural = pick(cur && cur.primaryPlural, primary);
    const secondary = pick(cur && cur.secondary, 'Satang');
    const secondaryPlural = pick(cur && cur.secondaryPlural, secondary);
    const whole = pick(cur && cur.whole, 'Only');
    const negText = pick(cur && cur.negative, 'Minus');
    const conj = pick(cur && cur.conjunction, 'and');
    const intText = readEnInt(intPart, bAnd, hyph);
    const satangWords = satang === 0 ? '' : readUnder100(satang, hyph);
    if (!intText && !satangWords) {
        if (options && options.zeroText !== undefined)
            return options.zeroText;
        return applyCase('Zero ' + primaryPlural + (whole ? ' ' + whole : ''), style);
    }
    let out = negative ? negText + ' ' : '';
    if (intText) {
        out += intText + ' ' + (intText === 'One' ? primary : primaryPlural);
        if (!satangWords && whole)
            out += ' ' + whole;
    }
    if (satangWords) {
        if (intText)
            out += (conj ? ' ' + conj + ' ' : ' ');
        out += satangWords + ' ' + (satang === 1 ? secondary : secondaryPlural);
    }
    return applyCase(out, style);
}
function enNumberText(input, options) {
    if (options === undefined && Number.isSafeInteger(input)) {
        const n = input;
        return n ? (n < 0 ? 'Minus ' : '') + readEnSafeInt(n < 0 ? -n : n) : 'Zero';
    }
    const style = options && options.caseStyle;
    const bAnd = Boolean(options && options.britishAnd);
    const hyph = options && options.hyphenate !== undefined ? options.hyphenate : true;
    const [negative, intPart, fracPart] = (0, normalize_ts_1.normalizeDecimal)(input, options);
    const intText = readEnInt(intPart, bAnd, hyph);
    let fracNonZero = false;
    let fracStr = '';
    for (let i = 0; i < fracPart.length; i += 1) {
        const d = fracPart.charCodeAt(i) - 48;
        if (d !== 0)
            fracNonZero = true;
        fracStr += ' ' + ONES[d];
    }
    const isZero = !intText && !fracNonZero;
    const prefix = negative && !isZero ? pick(options && options.negativeText, 'Minus') + ' ' : '';
    const base = intText || ONES[0];
    const pt = pick(options && options.decimalPointText, 'Point');
    return applyCase(fracStr ? prefix + base + ' ' + pt + fracStr : prefix + base, style);
}
exports.enLocale = {
    code: 'en',
    formatCurrency: enBahtText,
    formatNumber: enNumberText,
};
exports.default = enBahtText;
