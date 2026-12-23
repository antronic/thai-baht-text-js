import { ThaiNumberText } from "../number.js";
import { ThaiBahtText } from "../thai-baht-text.js";
export const thLocale = {
    code: 'th',
    formatCurrency: ThaiBahtText,
    formatNumber: ThaiNumberText,
};
export function createI18nFormatter(locales) {
    const registry = Object.create(null);
    const keys = Object.keys(locales);
    for (let i = 0; i < keys.length; i += 1) {
        const key = keys[i];
        registry[key] = locales[key];
    }
    const getPack = (locale) => {
        const pack = registry[locale];
        if (!pack) {
            throw new RangeError(`Unsupported locale: "${locale}". Available: ${keys.join(', ')}.`);
        }
        return pack;
    };
    const formatter = ((input, locale, options) => {
        return getPack(locale).formatCurrency(input, options);
    });
    formatter.number = (input, locale, options) => {
        return getPack(locale).formatNumber(input, options);
    };
    Object.defineProperty(formatter, 'locales', {
        value: Object.freeze(keys.slice()),
        enumerable: true,
    });
    return formatter;
}
export default createI18nFormatter;
