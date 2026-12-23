"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.THBText = void 0;
exports.ThaiBahtText = ThaiBahtText;
const normalize_ts_1 = require("./shared/normalize.js");
const thai_words_ts_1 = require("./shared/thai-words.js");
function pick(v, d) {
    return v !== undefined ? v : d;
}
function ThaiBahtText(input, options) {
    if (options === undefined && Number.isSafeInteger(input)) {
        const n = input;
        return n ? (n < 0 ? 'ลบ' : '') + (0, thai_words_ts_1.readSafeInt)(n < 0 ? -n : n) + 'บาทถ้วน' : '';
    }
    const royalEd = (0, thai_words_ts_1.isRoyalEd)(options && options.edRule);
    const [neg, intPart, satang] = (0, normalize_ts_1.normalizeCurrency)(input, options && options.rounding, options);
    const bahtText = (0, thai_words_ts_1.readDigitString)(intPart, royalEd);
    const satangText = satang ? thai_words_ts_1.UNDER_100[satang] : '';
    if (!bahtText && !satangText)
        return pick(options && options.zeroText, '');
    const cur = (options && options.currency) || {};
    return ((neg ? pick(cur.negative, 'ลบ') : '') +
        (bahtText ? bahtText + pick(cur.primary, 'บาท') + (satangText ? '' : pick(cur.whole, 'ถ้วน')) : '') +
        (satangText ? satangText + pick(cur.secondary, 'สตางค์') : ''));
}
exports.THBText = ThaiBahtText;
exports.default = ThaiBahtText;
