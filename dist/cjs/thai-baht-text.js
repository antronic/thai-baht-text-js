"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.THBText = void 0;
exports.ThaiBahtText = ThaiBahtText;
const normalize_ts_1 = require("./shared/normalize.js");
const thai_words_ts_1 = require("./shared/thai-words.js");
const EMPTY_CUR = {};
function pick(v, d) {
    return v !== undefined ? v : d;
}
function ThaiBahtText(input, options) {
    if (options === undefined && typeof input === 'number') {
        const neg = input < 0;
        const abs = neg ? -input : input;
        if (Number.isSafeInteger(abs)) {
            return abs ? (neg ? 'ลบ' : '') + (0, thai_words_ts_1.readSafeInt)(abs) + 'บาทถ้วน' : '';
        }
        if (abs < 4e13) {
            const scaled = Math.round(abs * 100);
            if (scaled / 100 === abs) {
                const st = scaled % 100;
                const bt = (scaled - st) / 100;
                return (neg ? 'ลบ' : '') + (bt ? (0, thai_words_ts_1.readSafeInt)(bt) + 'บาท' : '') + thai_words_ts_1.UNDER_100[st] + 'สตางค์';
            }
        }
    }
    const royalEd = (0, thai_words_ts_1.isRoyalEd)(options && options.edRule);
    const [neg, intPart, satang] = (0, normalize_ts_1.normalizeCurrency)(input, options && options.rounding, options);
    const bahtText = (0, thai_words_ts_1.readDigitString)(intPart, royalEd);
    const satangText = satang ? thai_words_ts_1.UNDER_100[satang] : '';
    if (!bahtText && !satangText)
        return pick(options && options.zeroText, '');
    const cur = (options && options.currency) || EMPTY_CUR;
    return ((neg ? pick(cur.negative, 'ลบ') : '') +
        (bahtText ? bahtText + pick(cur.primary, 'บาท') + (satangText ? '' : pick(cur.whole, 'ถ้วน')) : '') +
        (satangText ? satangText + pick(cur.secondary, 'สตางค์') : ''));
}
exports.THBText = ThaiBahtText;
exports.default = ThaiBahtText;
