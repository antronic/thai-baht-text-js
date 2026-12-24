/**
 * @module thai-baht-text/i18n/ja
 *
 * Tree-shakeable Japanese currency & number wording using the 4-digit myriad
 * scale (`万`/`億`/`兆`...), supporting both standard kanji (`一二三`) and formal
 * financial daiji (`大字`: `壱弐参...`).
 *
 * @example
 * ```ts
 * import jaBahtText from 'thai-baht-text/i18n/ja'
 * jaBahtText(10050)                        // '一万五十バーツ'
 * jaBahtText('895.75')                     // '八百九十五バーツ七十五サタン'
 * jaBahtText(10050, { financial: true })   // '壱萬五拾バーツ'
 * ```
 *
 * @license MIT
 */

import {
	normalizeCurrency,
	normalizeDecimal,
	type NormalizeOptions,
	type RoundingMode,
	type ThaiBahtInput,
} from '../shared/normalize.ts'
import type { CurrencyLocalePack } from './index.ts'

export type { RoundingMode, ThaiBahtInput }

/** Custom Japanese currency unit labels. */
export interface JaCurrencyUnits {
	primary?: string
	secondary?: string
	whole?: string
	negative?: string
}

/** Options for {@link jaBahtText}. */
export interface JaBahtTextOptions extends NormalizeOptions {
	/** Output when effective amount is zero (default: `'零バーツ'`). */
	zeroText?: string
	/** Rounding mode past 2 decimal places (default: `'truncate'`). */
	rounding?: RoundingMode
	/** Use formal cheque daiji kanji (`大字`: `壱弐参拾萬`, default: `false`). */
	financial?: boolean
	/** Custom currency unit labels. */
	currency?: JaCurrencyUnits
}

/** Options for {@link jaNumberText}. */
export interface JaNumberTextOptions extends NormalizeOptions {
	financial?: boolean
	negativeText?: string
	decimalPointText?: string
}

const DIGITS_STD = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'] as const
const DIGITS_DAIJI = ['零', '壱', '弐', '参', '四', '五', '六', '七', '八', '九'] as const
const PLACES_STD = ['', '十', '百', '千'] as const
const PLACES_DAIJI = ['', '拾', '百', '千'] as const
const MYRIAD_STD = ['', '万', '億', '兆', '京', '垓', '𥝱', '穣', '溝', '澗', '正', '載'] as const
const MYRIAD_DAIJI = ['', '萬', '億', '兆', '京', '垓', '𥝱', '穣', '溝', '澗', '正', '載'] as const

const MAX_JA_DIGITS = MYRIAD_STD.length * 4 // 48 digits

function readGroup4Ja(
	val: number,
	myriadIdx: number,
	hasHigher: boolean,
	financial: boolean,
	digits: readonly string[],
	places: readonly string[],
): string {
	const d3 = (val / 1000) | 0
	const d2 = ((val / 100) | 0) % 10
	const d1 = ((val / 10) | 0) % 10
	const d0 = val % 10

	let out = ''
	if (d3 > 0) {
		// In Japanese, '千' omits '一' in the base group unless financial/preceded by higher myriad ('一千万', '一万一千').
		const keepOne = financial || myriadIdx > 0 || hasHigher
		out += (d3 === 1 && !keepOne ? '' : digits[d3]) + places[3]
	}
	if (d2 > 0) {
		out += (d2 === 1 && !financial ? '' : digits[d2]) + places[2]
	}
	if (d1 > 0) {
		out += (d1 === 1 && !financial ? '' : digits[d1]) + places[1]
	}
	if (d0 > 0) {
		out += digits[d0]
	}
	return out
}

function readJaSafeInt(
	n: number,
	financial: boolean,
	digits: readonly string[],
	places: readonly string[],
	myriads: readonly string[],
): string {
	if (n < 10000) return readGroup4Ja(n, 0, false, financial, digits, places)
	const g0 = n % 10000
	const r1 = (n - g0) / 10000
	const g1 = r1 % 10000
	const r2 = (r1 - g1) / 10000
	const g2 = r2 % 10000
	const g3 = (r2 - g2) / 10000

	let out = ''
	if (g3) out += readGroup4Ja(g3, 3, false, financial, digits, places) + myriads[3]
	if (g2) out += readGroup4Ja(g2, 2, out.length > 0, financial, digits, places) + myriads[2]
	if (g1) out += readGroup4Ja(g1, 1, out.length > 0, financial, digits, places) + myriads[1]
	if (g0) out += readGroup4Ja(g0, 0, out.length > 0, financial, digits, places)
	return out
}

function readJaIntString(
	digitsStr: string,
	financial: boolean,
	digits: readonly string[],
	places: readonly string[],
	myriads: readonly string[],
): string {
	let start = 0
	while (start < digitsStr.length && digitsStr.charCodeAt(start) === 48) {
		start += 1
	}
	const len = digitsStr.length - start
	if (len === 0) return ''
	if (len > MAX_JA_DIGITS) {
		throw new RangeError(`Japanese formatter supports up to ${MAX_JA_DIGITS} integer digits.`)
	}

	const groupCount = Math.ceil(len / 4)
	let pos = start
	let chunkLen = ((len - 1) % 4) + 1
	let out = ''

	for (let g = groupCount - 1; g >= 0; g -= 1) {
		let val = 0
		const end = pos + chunkLen
		for (let p = pos; p < end; p += 1) {
			val = val * 10 + (digitsStr.charCodeAt(p) - 48)
		}
		if (val !== 0) {
			out += readGroup4Ja(val, g, out.length > 0, financial, digits, places) + myriads[g]
		}
		pos = end
		chunkLen = 4
	}

	return out
}

/** Converts a numeric amount into Japanese Thai Baht wording (`バーツ` / `サタン`). */
export function jaBahtText(input: ThaiBahtInput, options?: JaBahtTextOptions): string {
	const financial = Boolean(options?.financial)
	const digits = financial ? DIGITS_DAIJI : DIGITS_STD
	const places = financial ? PLACES_DAIJI : PLACES_STD
	const myriads = financial ? MYRIAD_DAIJI : MYRIAD_STD

	if (
		Number.isSafeInteger(input) &&
		!(options && (options.rounding !== undefined || options.currency !== undefined || options.zeroText !== undefined))
	) {
		const n = input as number
		return n
			? (n < 0 ? 'マイナス' : '') + readJaSafeInt(n < 0 ? -n : n, financial, digits, places, myriads) + 'バーツ'
			: digits[0] + 'バーツ'
	}

	const [negative, intPart, satang] = normalizeCurrency(input, options?.rounding, options)

	const cur = options?.currency
	const primary = cur?.primary ?? 'バーツ'
	const secondary = cur?.secondary ?? 'サタン'
	const whole = cur?.whole ?? ''
	const negText = cur?.negative ?? 'マイナス'

	const intText = readJaIntString(intPart, financial, digits, places, myriads)
	const satangText = satang === 0 ? '' : readGroup4Ja(satang, 0, false, financial, digits, places)

	if (!intText && !satangText) {
		return options?.zeroText ?? (digits[0] + primary + whole)
	}

	let out = negative ? negText : ''
	if (intText) {
		out += intText + primary
		if (!satangText && whole) {
			out += whole
		}
	}
	if (satangText) {
		out += satangText + secondary
	}
	return out
}

/** Converts a numeric amount into plain Japanese number wording (`100.50` → `'百点五零'`). */
export function jaNumberText(input: ThaiBahtInput, options?: JaNumberTextOptions): string {
	const financial = Boolean(options?.financial)
	const digits = financial ? DIGITS_DAIJI : DIGITS_STD
	const places = financial ? PLACES_DAIJI : PLACES_STD
	const myriads = financial ? MYRIAD_DAIJI : MYRIAD_STD

	if (options === undefined && Number.isSafeInteger(input)) {
		const n = input as number
		return n ? (n < 0 ? 'マイナス' : '') + readJaSafeInt(n < 0 ? -n : n, false, digits, places, myriads) : digits[0]
	}

	const [negative, intPart, fracPart] = normalizeDecimal(input, options)
	const intText = readJaIntString(intPart, financial, digits, places, myriads)

	let fracNonZero = false
	let fracText = ''
	for (let i = 0; i < fracPart.length; i += 1) {
		const d = fracPart.charCodeAt(i) - 48
		if (d !== 0) fracNonZero = true
		fracText += digits[d]
	}

	const isZero = !intText && !fracNonZero
	const prefix = negative && !isZero ? (options?.negativeText ?? 'マイナス') : ''
	const base = intText || digits[0]
	if (fracText) {
		return prefix + base + (options?.decimalPointText ?? '点') + fracText
	}
	return prefix + base
}

/** Japanese locale pack for {@link createI18nFormatter}. */
export const jaLocale: CurrencyLocalePack<JaBahtTextOptions, JaNumberTextOptions> = {
	code: 'ja',
	formatCurrency: jaBahtText,
	formatNumber: jaNumberText,
}

export default jaBahtText
