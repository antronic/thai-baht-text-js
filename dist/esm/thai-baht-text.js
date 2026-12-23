import { normalizeCurrency, } from "./shared/normalize.js";
import { isRoyalEd, readDigitString, readSafeInt, UNDER_100, } from "./shared/thai-words.js";
function pick(v, d) {
    return v !== undefined ? v : d;
}
export function ThaiBahtText(input, options) {
    if (options === undefined && Number.isSafeInteger(input)) {
        const n = input;
        return n ? (n < 0 ? 'ลบ' : '') + readSafeInt(n < 0 ? -n : n) + 'บาทถ้วน' : '';
    }
    const royalEd = isRoyalEd(options && options.edRule);
    const [neg, intPart, satang] = normalizeCurrency(input, options && options.rounding, options);
    const bahtText = readDigitString(intPart, royalEd);
    const satangText = satang ? UNDER_100[satang] : '';
    if (!bahtText && !satangText)
        return pick(options && options.zeroText, '');
    const cur = (options && options.currency) || {};
    return ((neg ? pick(cur.negative, 'ลบ') : '') +
        (bahtText ? bahtText + pick(cur.primary, 'บาท') + (satangText ? '' : pick(cur.whole, 'ถ้วน')) : '') +
        (satangText ? satangText + pick(cur.secondary, 'สตางค์') : ''));
}
export const THBText = ThaiBahtText;
export default ThaiBahtText;
