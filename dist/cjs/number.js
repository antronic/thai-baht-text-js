"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ThaiNumberText = ThaiNumberText;
const normalize_ts_1 = require("./shared/normalize.js");
const thai_words_ts_1 = require("./shared/thai-words.js");
function ThaiNumberText(input, options) {
    var _a, _b;
    if (options === undefined && Number.isSafeInteger(input)) {
        const n = input;
        return n ? (n < 0 ? 'ลบ' : '') + (0, thai_words_ts_1.readSafeInt)(n < 0 ? -n : n) : thai_words_ts_1.DIGIT_TEXTS[0];
    }
    const royalEd = (options === null || options === void 0 ? void 0 : options.edRule) === undefined ? true : (0, thai_words_ts_1.isRoyalEd)(options.edRule);
    const [negative, intPart, fracPart] = (0, normalize_ts_1.normalizeDecimal)(input, options);
    const intWords = (0, thai_words_ts_1.readDigitString)(intPart, royalEd);
    let fracNonZero = false;
    let fracWords = '';
    for (let i = 0; i < fracPart.length; i += 1) {
        const d = fracPart.charCodeAt(i) - 48;
        if (d !== 0) {
            fracNonZero = true;
        }
        fracWords += thai_words_ts_1.DIGIT_TEXTS[d];
    }
    const isZero = intWords.length === 0 && !fracNonZero;
    const prefix = negative && !isZero ? ((_a = options === null || options === void 0 ? void 0 : options.negativeText) !== null && _a !== void 0 ? _a : 'ลบ') : '';
    const base = intWords || thai_words_ts_1.DIGIT_TEXTS[0];
    if (fracWords) {
        return prefix + base + ((_b = options === null || options === void 0 ? void 0 : options.decimalPointText) !== null && _b !== void 0 ? _b : 'จุด') + fracWords;
    }
    return prefix + base;
}
exports.default = ThaiNumberText;
