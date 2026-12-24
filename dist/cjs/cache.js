"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createCachedConverter = createCachedConverter;
exports.createThaiBahtText = createThaiBahtText;
const thai_baht_text_ts_1 = require("./thai-baht-text.js");
function createCachedConverter(converter, options) {
    var _a, _b;
    const maxSize = (_a = options === null || options === void 0 ? void 0 : options.maxSize) !== null && _a !== void 0 ? _a : 1024;
    const maxKeyLength = (_b = options === null || options === void 0 ? void 0 : options.maxKeyLength) !== null && _b !== void 0 ? _b : 64;
    if (!Number.isInteger(maxSize) || maxSize < 1) {
        throw new RangeError('Cache maxSize must be a finite integer >= 1.');
    }
    if (!Number.isInteger(maxKeyLength) || maxKeyLength < 0) {
        throw new RangeError('Cache maxKeyLength must be a finite integer >= 0.');
    }
    const genLimit = Math.max(1, Math.ceil(maxSize / 2));
    let curr = new Map();
    let prev = new Map();
    let hasUndef = false;
    const cached = ((input) => {
        let hit = curr.get(input);
        if (hit !== undefined || (hasUndef && curr.has(input))) {
            return hit;
        }
        hit = prev.get(input);
        if (hit !== undefined || (hasUndef && prev.has(input))) {
            if (curr.size >= genLimit) {
                prev = curr;
                curr = new Map();
            }
            curr.set(input, hit);
            return hit;
        }
        const isCacheable = typeof input === 'number'
            ? Number.isFinite(input)
            : typeof input === 'string'
                ? input.length <= maxKeyLength
                : typeof input === 'bigint'
                    ? String(input).length <= maxKeyLength
                    : false;
        if (!isCacheable) {
            return converter(input);
        }
        const value = converter(input);
        if (value === undefined)
            hasUndef = true;
        if (curr.size >= genLimit) {
            prev = curr;
            curr = new Map();
        }
        curr.set(input, value);
        return value;
    });
    cached.clear = () => {
        curr.clear();
        prev.clear();
        hasUndef = false;
    };
    Object.defineProperty(cached, 'size', {
        get() {
            return curr.size + prev.size;
        },
        enumerable: true,
    });
    return cached;
}
function createThaiBahtText(options) {
    const cacheOpt = options === null || options === void 0 ? void 0 : options.cache;
    const frozenOptions = options
        ? {
            zeroText: options.zeroText,
            rounding: options.rounding,
            edRule: options.edRule,
            allowSeparators: options.allowSeparators,
            thaiNumerals: options.thaiNumerals,
            currency: options.currency ? Object.assign({}, options.currency) : undefined,
        }
        : undefined;
    const hasAnyOption = frozenOptions !== undefined &&
        (frozenOptions.zeroText !== undefined ||
            frozenOptions.rounding !== undefined ||
            frozenOptions.edRule !== undefined ||
            frozenOptions.allowSeparators !== undefined ||
            frozenOptions.thaiNumerals !== undefined ||
            frozenOptions.currency !== undefined);
    const bound = (input) => hasAnyOption ? (0, thai_baht_text_ts_1.ThaiBahtText)(input, frozenOptions) : (0, thai_baht_text_ts_1.ThaiBahtText)(input);
    if (!cacheOpt) {
        const uncached = ((input) => bound(input));
        uncached.clear = () => { };
        Object.defineProperty(uncached, 'size', {
            get() {
                return 0;
            },
            enumerable: true,
        });
        return uncached;
    }
    return createCachedConverter(bound, cacheOpt === true ? undefined : cacheOpt);
}
exports.default = createThaiBahtText;
