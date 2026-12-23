import { type ThaiNumberTextOptions } from '../number.ts';
import { type ThaiBahtInput, type ThaiBahtTextOptions } from '../thai-baht-text.ts';
export type { ThaiBahtInput, ThaiBahtTextOptions, ThaiNumberTextOptions };
export interface CurrencyLocalePack<TCurrencyOptions = unknown, TNumberOptions = TCurrencyOptions> {
    readonly code: string;
    formatCurrency(input: ThaiBahtInput, options?: TCurrencyOptions): string;
    formatNumber(input: ThaiBahtInput, options?: TNumberOptions): string;
}
export type LocaleCurrencyOptions<P> = P extends CurrencyLocalePack<infer O, unknown> ? O : never;
export type LocaleNumberOptions<P> = P extends CurrencyLocalePack<unknown, infer O> ? O : never;
export interface I18nFormatter<TMap extends Record<string, CurrencyLocalePack<unknown, unknown>>> {
    <K extends keyof TMap & string>(input: ThaiBahtInput, locale: K, options?: LocaleCurrencyOptions<TMap[K]>): string;
    number<K extends keyof TMap & string>(input: ThaiBahtInput, locale: K, options?: LocaleNumberOptions<TMap[K]>): string;
    readonly locales: readonly (keyof TMap & string)[];
}
export declare const thLocale: CurrencyLocalePack<ThaiBahtTextOptions, ThaiNumberTextOptions>;
export declare function createI18nFormatter<TMap extends Record<string, CurrencyLocalePack<any, any>>>(locales: TMap): I18nFormatter<TMap>;
export default createI18nFormatter;
