import { type ThaiBahtInput, type ThaiBahtTextOptions } from './thai-baht-text.ts';
export type { ThaiBahtInput, ThaiBahtTextOptions };
export interface CacheOptions {
    maxSize?: number;
    maxKeyLength?: number;
}
export interface CreateThaiBahtTextOptions extends ThaiBahtTextOptions {
    cache?: boolean | CacheOptions;
}
export interface CachedConverter<TInput, TOutput> {
    (input: TInput): TOutput;
    clear(): void;
    readonly size: number;
}
export type ThaiBahtTextFormatter = CachedConverter<ThaiBahtInput, string>;
export declare function createCachedConverter<TInput extends string | number | bigint, TOutput>(converter: (input: TInput) => TOutput, options?: CacheOptions): CachedConverter<TInput, TOutput>;
export declare function createThaiBahtText(options?: CreateThaiBahtTextOptions): ThaiBahtTextFormatter;
export default createThaiBahtText;
