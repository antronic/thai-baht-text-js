/**
 * @module thai-baht-text
 *
 * Ultra-lean zero-dependency TypeScript converter from numbers, `BigInt`s, or
 * numeric strings into Thai Baht currency wording (`บาท`, `ถ้วน`, `สตางค์`)
 * following the Royal Society of Thailand 6-digit grouping convention.
 *
 * @author Jirachai Chansivanon <jirachai.c@outlook.com>
 * @license MIT
 */

import {
	normalizeCurrency,
	type RoundingMode,
	type ThaiBahtInput,
} from './shared/normalize.ts'
import {
	isRoyalEd,
	readDigitString,
	readSafeInt,
	UNDER_100,
	type EdRule,
} from './shared/thai-words.ts'

export type { EdRule, RoundingMode, ThaiBahtInput }

/** Custom Thai currency unit labels for formatting non-THB currencies in Thai wording. */
export interface ThaiCurrencyUnits {
	primary?: string
	secondary?: string
	whole?: string
	negative?: string
}

/** Optional formatting and input-parsing configuration for {@link ThaiBahtText}. */
export interface ThaiBahtTextOptions {
	zeroText?: string
	rounding?: RoundingMode
	edRule?: EdRule
	allowSeparators?: boolean
	thaiNumerals?: boolean
	currency?: ThaiCurrencyUnits
}

function pick(v: string | undefined, d: string): string {
	return v !== undefined ? v : d
}

/**
 * Converts a numeric amount (`number`, `string`, or `bigint`) into Thai Baht currency text.
 *
 * @param input - Finite number, `BigInt`, or decimal string.
 * @param options - Optional rounding, zero wording, `เอ็ด` rule, separators, Thai numerals, or custom currency units.
 * @returns Thai currency wording.
 */
export function ThaiBahtText(input: ThaiBahtInput, options?: ThaiBahtTextOptions): string {
	if (options === undefined && Number.isSafeInteger(input)) {
		const n = input as number
		return n ? (n < 0 ? 'ลบ' : '') + readSafeInt(n < 0 ? -n : n) + 'บาทถ้วน' : ''
	}

	const royalEd = isRoyalEd(options && options.edRule)
	const [neg, intPart, satang] = normalizeCurrency(input, options && options.rounding, options)
	const bahtText = readDigitString(intPart, royalEd)
	const satangText = satang ? UNDER_100[satang] : ''

	if (!bahtText && !satangText) return pick(options && options.zeroText, '')

	const cur = (options && options.currency) || ({} as ThaiCurrencyUnits)
	return (
		(neg ? pick(cur.negative, 'ลบ') : '') +
		(bahtText ? bahtText + pick(cur.primary, 'บาท') + (satangText ? '' : pick(cur.whole, 'ถ้วน')) : '') +
		(satangText ? satangText + pick(cur.secondary, 'สตางค์') : '')
	)
}

/** Legacy v1 alias for {@link ThaiBahtText}. */
export const THBText: typeof ThaiBahtText = ThaiBahtText

export default ThaiBahtText
