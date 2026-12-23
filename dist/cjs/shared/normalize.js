"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.INVALID_INPUT_MESSAGE = exports.MAX_EXPONENT = exports.MAX_INPUT_LENGTH = void 0;
exports.rangeFail = rangeFail;
exports.normalizeDecimal = normalizeDecimal;
exports.normalizeCurrency = normalizeCurrency;
exports.MAX_INPUT_LENGTH = 1000;
exports.MAX_EXPONENT = 1000;
exports.INVALID_INPUT_MESSAGE = 'Invalid input. Expected a number or a string representing a number.';
const DECIMAL_RE = /^([+-]?)(?:(\d+)(?:\.(\d*))?|\.(\d+))(?:[eE]([+-]?\d+))?$/;
const ROUNDING_MODES = ['truncate', 'half-up', 'half-even', 'ceil', 'floor'];
const BAD_SEP = /(?:^|[+-])[,_]|[,_](?:$|[.eE])|[,_]{2}|[.eE].*[,_]/;
function fail() {
    throw new TypeError(exports.INVALID_INPUT_MESSAGE);
}
function rangeFail() {
    throw new RangeError('Out of range.');
}
function normalizeDecimal(input, options) {
    const isStr = typeof input === 'string';
    let s = isStr
        ? input.trim()
        : typeof input === 'bigint' || Number.isFinite(input)
            ? String(input)
            : fail();
    if (!s)
        fail();
    if (s.length > exports.MAX_INPUT_LENGTH)
        rangeFail();
    if (isStr && options) {
        if (options.thaiNumerals)
            s = s.replace(/[๐-๙]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 3616));
        if (options.allowSeparators) {
            if (BAD_SEP.test(s))
                fail();
            s = s.replace(/[,_]/g, '');
        }
    }
    const m = DECIMAL_RE.exec(s);
    if (!m)
        fail();
    const neg = m[1] === '-';
    let ip = m[2] || '0';
    let fp = m[3] || m[4] || '';
    if (m[5]) {
        const exp = parseInt(m[5], 10);
        if (Math.abs(exp) > exports.MAX_EXPONENT)
            rangeFail();
        const digits = ip + fp;
        const dp = ip.length + exp;
        if (dp <= 0) {
            ip = '0';
            fp = '0'.repeat(-dp) + digits;
        }
        else if (dp >= digits.length) {
            ip = digits + '0'.repeat(dp - digits.length);
            fp = '';
        }
        else {
            ip = digits.slice(0, dp);
            fp = digits.slice(dp);
        }
    }
    return [neg, ip, fp];
}
function normalizeCurrency(input, rounding, options) {
    const rMode = rounding === undefined ? 0 : ROUNDING_MODES.indexOf(rounding);
    if (rMode < 0)
        rangeFail();
    const [neg, intPart, frac] = normalizeDecimal(input, options);
    let satang = (frac.charCodeAt(0) - 48 || 0) * 10 + (frac.charCodeAt(1) - 48 || 0);
    if (rMode > 0 && frac.length > 2) {
        const next = frac.charCodeAt(2) - 48;
        const tail = /[^0]/.test(frac.slice(3));
        const rem = next > 0 || tail;
        const up = rMode === 1
            ? next >= 5
            : rMode === 2
                ? next > 5 || (next === 5 && (tail || (satang & 1) === 1))
                : rMode === 3
                    ? !neg && rem
                    : neg && rem;
        if (up && ++satang === 100) {
            const inc = intPart.replace(/(?:^|[^9])9*$/, (seg) => seg[0] === '9' ? '1' + '0'.repeat(seg.length) : (+seg[0] + 1) + '0'.repeat(seg.length - 1));
            return [neg, inc, 0];
        }
    }
    return [neg, intPart, satang];
}
