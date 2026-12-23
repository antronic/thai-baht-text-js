"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.toThaiNumerals = toThaiNumerals;
exports.fromThaiNumerals = fromThaiNumerals;
function mapDigits(str, lo, hi, delta) {
    let out = '';
    let last = 0;
    for (let i = 0; i < str.length; i += 1) {
        const c = str.charCodeAt(i);
        if (c >= lo && c <= hi) {
            if (i > last)
                out += str.slice(last, i);
            out += String.fromCharCode(c + delta);
            last = i + 1;
        }
    }
    return last === 0 ? str : out + str.slice(last);
}
function toThaiNumerals(input) {
    const type = typeof input;
    if ((type === 'number' && !Number.isFinite(input)) ||
        (type !== 'string' && type !== 'number' && type !== 'bigint')) {
        throw new TypeError('Invalid input.');
    }
    return mapDigits(type === 'string' ? input : String(input), 48, 57, 3616);
}
function fromThaiNumerals(input) {
    if (typeof input !== 'string')
        throw new TypeError('Invalid input.');
    return mapDigits(input, 3664, 3673, -3616);
}
