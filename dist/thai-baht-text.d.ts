import { type RoundingMode, type ThaiBahtInput } from './shared/normalize.ts';
import { type EdRule } from './shared/thai-words.ts';
export type { EdRule, RoundingMode, ThaiBahtInput };
export interface ThaiCurrencyUnits {
    primary?: string;
    secondary?: string;
    whole?: string;
    negative?: string;
}
export interface ThaiBahtTextOptions {
    zeroText?: string;
    rounding?: RoundingMode;
    edRule?: EdRule;
    allowSeparators?: boolean;
    thaiNumerals?: boolean;
    currency?: ThaiCurrencyUnits;
}
export declare function ThaiBahtText(input: ThaiBahtInput, options?: ThaiBahtTextOptions): string;
export declare const THBText: typeof ThaiBahtText;
export default ThaiBahtText;
