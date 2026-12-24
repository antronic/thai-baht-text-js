import { normalizeDecimal } from "./shared/normalize.js";
import { DIGIT_TEXTS, isRoyalEd, readDigitString, readSafeInt } from "./shared/thai-words.js";
export function ThaiNumberText(input, options) {
    var _a, _b;
    if (options === undefined && Number.isSafeInteger(input)) {
        const n = input;
        return n ? (n < 0 ? 'ลบ' : '') + readSafeInt(n < 0 ? -n : n) : DIGIT_TEXTS[0];
    }
    const royalEd = (options === null || options === void 0 ? void 0 : options.edRule) === undefined ? true : isRoyalEd(options.edRule);
    const [negative, intPart, fracPart] = normalizeDecimal(input, options);
    const intWords = readDigitString(intPart, royalEd);
    let fracNonZero = false;
    let fracWords = '';
    for (let i = 0; i < fracPart.length; i += 1) {
        const d = fracPart.charCodeAt(i) - 48;
        if (d !== 0) {
            fracNonZero = true;
        }
        fracWords += DIGIT_TEXTS[d];
    }
    const isZero = intWords.length === 0 && !fracNonZero;
    const prefix = negative && !isZero ? ((_a = options === null || options === void 0 ? void 0 : options.negativeText) !== null && _a !== void 0 ? _a : 'ลบ') : '';
    const base = intWords || DIGIT_TEXTS[0];
    if (fracWords) {
        return prefix + base + ((_b = options === null || options === void 0 ? void 0 : options.decimalPointText) !== null && _b !== void 0 ? _b : 'จุด') + fracWords;
    }
    return prefix + base;
}
export default ThaiNumberText;
