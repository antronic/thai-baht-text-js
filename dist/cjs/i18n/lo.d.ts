import { type NormalizeOptions, type RoundingMode, type ThaiBahtInput } from '../shared/normalize.ts';
import type { CurrencyLocalePack } from './index.ts';
export type { RoundingMode, ThaiBahtInput };
export interface LoCurrencyUnits {
    primary?: string;
    secondary?: string;
    whole?: string;
    negative?: string;
}
export interface LoBahtTextOptions extends NormalizeOptions {
    zeroText?: string;
    rounding?: RoundingMode;
    currency?: LoCurrencyUnits;
}
export interface LoNumberTextOptions extends NormalizeOptions {
    negativeText?: string;
    decimalPointText?: string;
}
export declare function loBahtText(input: ThaiBahtInput, options?: LoBahtTextOptions): string;
export declare function loNumberText(input: ThaiBahtInput, options?: LoNumberTextOptions): string;
export declare const loLocale: CurrencyLocalePack<LoBahtTextOptions, LoNumberTextOptions>;
export default loBahtText;
