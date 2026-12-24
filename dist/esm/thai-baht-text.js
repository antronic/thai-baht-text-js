import { normalizeCurrency, } from "./shared/normalize.js";
import { isRoyalEd, readDigitString, readSafeInt, UNDER_100, } from "./shared/thai-words.js";
const EMPTY_CUR = {};
function pick(v, d) {
    return v !== undefined ? v : d;
}
export function ThaiBahtText(input, options) {
    if (options === undefined && typeof input === 'number') {
        const neg = input < 0;
        const abs = neg ? -input : input;
        if (Number.isSafeInteger(abs)) {
            return abs ? (neg ? 'ลบ' : '') + readSafeInt(abs) + 'บาทถ้วน' : '';
        }
        if (abs < 4e13) {
            const scaled = Math.round(abs * 100);
            if (scaled / 100 === abs) {
                const st = scaled % 100;
                const bt = (scaled - st) / 100;
                return (neg ? 'ลบ' : '') + (bt ? readSafeInt(bt) + 'บาท' : '') + UNDER_100[st] + 'สตางค์';
            }
        }
    }
    const royalEd = isRoyalEd(options && options.edRule);
    const [neg, intPart, satang] = normalizeCurrency(input, options && options.rounding, options);
    const bahtText = readDigitString(intPart, royalEd);
    const satangText = satang ? UNDER_100[satang] : '';
    if (!bahtText && !satangText)
        return pick(options && options.zeroText, '');
    const cur = (options && options.currency) || EMPTY_CUR;
    return ((neg ? pick(cur.negative, 'ลบ') : '') +
        (bahtText ? bahtText + pick(cur.primary, 'บาท') + (satangText ? '' : pick(cur.whole, 'ถ้วน')) : '') +
        (satangText ? satangText + pick(cur.secondary, 'สตางค์') : ''));
}
export const THBText = ThaiBahtText;
export default ThaiBahtText;
