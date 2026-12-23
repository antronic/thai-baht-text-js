/**
 * @module thai-baht-text/i18n
 *
 * Pure, tree-shakeable multi-language currency & number formatter dispatcher.
 * Zero global mutable registry (`"sideEffects": false`): only locale packs you
 * explicitly import and pass into {@link createI18nFormatter} enter your bundle.
 *
 * @example
 * ```ts
 * import { createI18nFormatter, thLocale } from 'thai-baht-text/i18n'
 * import { enLocale } from 'thai-baht-text/i18n/en'
 *
 * const format = createI18nFormatter({ th: thLocale, en: enLocale })
 * format(10050, 'th')        // 'หนึ่งหมื่นห้าสิบบาทถ้วน'
 * format(10050, 'en')        // 'Ten Thousand Fifty Baht Only'
 * format.number(100.5, 'en') // 'One Hundred Point Five'
 * ```
 *
 * @license MIT
 */

import { ThaiNumberText, type ThaiNumberTextOptions } from '../number.ts'
import { ThaiBahtText, type ThaiBahtInput, type ThaiBahtTextOptions } from '../thai-baht-text.ts'

export type { ThaiBahtInput, ThaiBahtTextOptions, ThaiNumberTextOptions }

/** Contract implemented by every tree-shakeable locale pack (`th`, `en`, `zh`, `ja`, `lo`, or custom). */
export interface CurrencyLocalePack<TCurrencyOptions = unknown, TNumberOptions = TCurrencyOptions> {
	/** BCP-47 / short locale identifier (e.g. `'th'`, `'en'`, `'zh'`, `'ja'`, `'lo'`). */
	readonly code: string
	/** Format a numeric amount into currency wording in this locale. */
	formatCurrency(input: ThaiBahtInput, options?: TCurrencyOptions): string
	/** Format a numeric amount into plain unitless number wording in this locale. */
	formatNumber(input: ThaiBahtInput, options?: TNumberOptions): string
}

/** Options type inferred for a given {@link CurrencyLocalePack}. */
export type LocaleCurrencyOptions<P> = P extends CurrencyLocalePack<infer O, unknown> ? O : never

/** Plain number options type inferred for a given {@link CurrencyLocalePack}. */
export type LocaleNumberOptions<P> = P extends CurrencyLocalePack<unknown, infer O> ? O : never

/** Strongly-typed multi-locale formatter returned by {@link createI18nFormatter}. */
export interface I18nFormatter<TMap extends Record<string, CurrencyLocalePack<unknown, unknown>>> {
	<K extends keyof TMap & string>(
		input: ThaiBahtInput,
		locale: K,
		options?: LocaleCurrencyOptions<TMap[K]>,
	): string
	/** Formats a plain number without currency units in the requested locale. */
	number<K extends keyof TMap & string>(
		input: ThaiBahtInput,
		locale: K,
		options?: LocaleNumberOptions<TMap[K]>,
	): string
	/** Readonly list of locale keys registered on this formatter instance. */
	readonly locales: readonly (keyof TMap & string)[]
}

/** Built-in Thai (`th`) locale pack wrapping {@link ThaiBahtText} and {@link ThaiNumberText}. */
export const thLocale: CurrencyLocalePack<ThaiBahtTextOptions, ThaiNumberTextOptions> = {
	code: 'th',
	formatCurrency: ThaiBahtText,
	formatNumber: ThaiNumberText,
}

/**
 * Creates a pure, stateless multi-language currency & number formatter from an
 * explicit map of imported locale packs.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function createI18nFormatter<TMap extends Record<string, CurrencyLocalePack<any, any>>>(
	locales: TMap,
): I18nFormatter<TMap> {
	const registry: Record<string, CurrencyLocalePack<unknown, unknown>> = Object.create(null)
	const keys = Object.keys(locales) as (keyof TMap & string)[]
	for (let i = 0; i < keys.length; i += 1) {
		const key = keys[i]
		registry[key] = locales[key]
	}

	const getPack = (locale: string): CurrencyLocalePack<unknown, unknown> => {
		const pack = registry[locale]
		if (!pack) {
			throw new RangeError(`Unsupported locale: "${locale}". Available: ${keys.join(', ')}.`)
		}
		return pack
	}

	const formatter = ((input: ThaiBahtInput, locale: string, options?: unknown): string => {
		return getPack(locale).formatCurrency(input, options)
	}) as I18nFormatter<TMap>

	formatter.number = (input: ThaiBahtInput, locale: string, options?: unknown): string => {
		return getPack(locale).formatNumber(input, options)
	}

	Object.defineProperty(formatter, 'locales', {
		value: Object.freeze(keys.slice()),
		enumerable: true,
	})

	return formatter
}

export default createI18nFormatter
