"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.thLocale = void 0;
exports.createI18nFormatter = createI18nFormatter;
const number_ts_1 = require("../number.js");
const thai_baht_text_ts_1 = require("../thai-baht-text.js");
exports.thLocale = {
    code: 'th',
    formatCurrency: thai_baht_text_ts_1.ThaiBahtText,
    formatNumber: number_ts_1.ThaiNumberText,
};
function createI18nFormatter(locales) {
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
exports.default = createI18nFormatter;
