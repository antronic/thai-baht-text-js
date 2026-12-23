export type ThaiBahtInput = string | number | bigint;
export type RoundingMode = 'truncate' | 'half-up' | 'half-even' | 'ceil' | 'floor';
export interface NormalizeOptions {
    allowSeparators?: boolean;
    thaiNumerals?: boolean;
}
export type NormalizedDecimal = readonly [boolean, string, string];
export type NormalizedCurrency = readonly [boolean, string, number];
export declare const MAX_INPUT_LENGTH = 1000;
export declare const MAX_EXPONENT = 1000;
export declare const INVALID_INPUT_MESSAGE = "Invalid input. Expected a number or a string representing a number.";
export declare function rangeFail(): never;
export declare function normalizeDecimal(input: ThaiBahtInput, options?: NormalizeOptions): NormalizedDecimal;
export declare function normalizeCurrency(input: ThaiBahtInput, rounding?: RoundingMode, options?: NormalizeOptions): NormalizedCurrency;
