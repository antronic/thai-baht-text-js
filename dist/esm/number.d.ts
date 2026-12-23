import { type ThaiBahtInput } from './shared/normalize.ts';
import { type EdRule } from './shared/thai-words.ts';
export type { EdRule, ThaiBahtInput };
export interface ThaiNumberTextOptions {
    edRule?: EdRule;
    allowSeparators?: boolean;
    thaiNumerals?: boolean;
    negativeText?: string;
    decimalPointText?: string;
}
export declare function ThaiNumberText(input: ThaiBahtInput, options?: ThaiNumberTextOptions): string;
export default ThaiNumberText;
