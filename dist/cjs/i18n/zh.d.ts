import { type NormalizeOptions, type RoundingMode, type ThaiBahtInput } from '../shared/normalize.ts';
import type { CurrencyLocalePack } from './index.ts';
export type { RoundingMode, ThaiBahtInput };
export type ZhVariant = 'standard' | 'financial';
export type ZhScript = 'simplified' | 'traditional';
export interface ZhCurrencyUnits {
    primary?: string;
    secondary?: string;
    whole?: string;
    negative?: string;
}
export interface ZhBahtTextOptions extends NormalizeOptions {
    zeroText?: string;
    rounding?: RoundingMode;
    variant?: ZhVariant;
    script?: ZhScript;
    currency?: ZhCurrencyUnits;
}
export interface ZhNumberTextOptions extends NormalizeOptions {
    variant?: ZhVariant;
    script?: ZhScript;
    negativeText?: string;
    decimalPointText?: string;
}
export declare function zhBahtText(input: ThaiBahtInput, options?: ZhBahtTextOptions): string;
export declare function zhNumberText(input: ThaiBahtInput, options?: ZhNumberTextOptions): string;
export declare const zhLocale: CurrencyLocalePack<ZhBahtTextOptions, ZhNumberTextOptions>;
export default zhBahtText;
