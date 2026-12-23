import { type NormalizeOptions, type RoundingMode, type ThaiBahtInput } from '../shared/normalize.ts';
import type { CurrencyLocalePack } from './index.ts';
export type { RoundingMode, ThaiBahtInput };
export type EnCaseStyle = 'title' | 'sentence' | 'lower' | 'upper';
export interface EnCurrencyUnits {
    primary?: string;
    primaryPlural?: string;
    secondary?: string;
    secondaryPlural?: string;
    whole?: string;
    negative?: string;
    conjunction?: string;
}
export interface EnBahtTextOptions extends NormalizeOptions {
    zeroText?: string;
    rounding?: RoundingMode;
    caseStyle?: EnCaseStyle;
    britishAnd?: boolean;
    hyphenate?: boolean;
    currency?: EnCurrencyUnits;
}
export interface EnNumberTextOptions extends NormalizeOptions {
    caseStyle?: EnCaseStyle;
    britishAnd?: boolean;
    hyphenate?: boolean;
    negativeText?: string;
    decimalPointText?: string;
}
export declare function enBahtText(input: ThaiBahtInput, options?: EnBahtTextOptions): string;
export declare function enNumberText(input: ThaiBahtInput, options?: EnNumberTextOptions): string;
export declare const enLocale: CurrencyLocalePack<EnBahtTextOptions, EnNumberTextOptions>;
export default enBahtText;
