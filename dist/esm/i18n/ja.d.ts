import { type NormalizeOptions, type RoundingMode, type ThaiBahtInput } from '../shared/normalize.ts';
import type { CurrencyLocalePack } from './index.ts';
export type { RoundingMode, ThaiBahtInput };
export interface JaCurrencyUnits {
    primary?: string;
    secondary?: string;
    whole?: string;
    negative?: string;
}
export interface JaBahtTextOptions extends NormalizeOptions {
    zeroText?: string;
    rounding?: RoundingMode;
    financial?: boolean;
    currency?: JaCurrencyUnits;
}
export interface JaNumberTextOptions extends NormalizeOptions {
    financial?: boolean;
    negativeText?: string;
    decimalPointText?: string;
}
export declare function jaBahtText(input: ThaiBahtInput, options?: JaBahtTextOptions): string;
export declare function jaNumberText(input: ThaiBahtInput, options?: JaNumberTextOptions): string;
export declare const jaLocale: CurrencyLocalePack<JaBahtTextOptions, JaNumberTextOptions>;
export default jaBahtText;
