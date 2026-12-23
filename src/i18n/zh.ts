/**
 * @module thai-baht-text/i18n/zh
 *
 * Tree-shakeable Chinese currency & number wording using the 4-digit myriad
 * scale (`万`/`亿`/`兆`...), supporting Simplified (`zh-CN`), Traditional (`zh-TW`),
 * and Financial Accounting (`大写` `壹贰叁...` / `壹貳參...`) forms with exact `零`
 * zero-elision rules.
 *
 * @example
 * ```ts
 * import zhBahtText from 'thai-baht-text/i18n/zh'
 * zhBahtText(10050)                          // '一万零五十泰铢整'
 * zhBahtText(10050, { variant: 'financial' }) // '壹万零伍拾泰铢整'
 * zhBahtText('895.75', { script: 'traditional' }) // '八百九十五泰銖七十五薩當'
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

/** Chinese numeral formality: standard (`一二三`) or formal financial (`大写`: `壹贰叁`). */
export type ZhVariant = 'standard' | 'financial'

/** Chinese character script: Simplified (`zh-CN`) or Traditional (`zh-TW`). */
export type ZhScript = 'simplified' | 'traditional'

/** Custom Chinese currency unit labels. */
export interface ZhCurrencyUnits {
	primary?: string
	secondary?: string
	whole?: string
	negative?: string
}

/** Options for {@link zhBahtText}. */
export interface ZhBahtTextOptions extends NormalizeOptions {
	/** Output when effective amount is zero (default: `'零泰铢整'` / `'零泰銖整'`). */
	zeroText?: string
	/** Rounding mode past 2 decimal places (default: `'truncate'`). */
	rounding?: RoundingMode
	/** Numeral formality: `'standard'` (default) or `'financial'` (`大写`). */
	variant?: ZhVariant
	/** Script: `'simplified'` (default) or `'traditional'`. */
	script?: ZhScript
	/** Custom currency unit labels. */
	currency?: ZhCurrencyUnits
}

/** Options for {@link zhNumberText}. */
export interface ZhNumberTextOptions extends NormalizeOptions {
	variant?: ZhVariant
	script?: ZhScript
	negativeText?: string
	decimalPointText?: string
}

const DIGITS_STD = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'] as const
const DIGITS_FIN_SC = ['零', '壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖'] as const
const DIGITS_FIN_TC = ['零', '壹', '貳', '參', '肆', '伍', '陸', '柒', '捌', '玖'] as const

const PLACES_STD = ['', '十', '百', '千'] as const
const PLACES_FIN = ['', '拾', '佰', '仟'] as const

const MYRIAD_SC = ['', '万', '亿', '兆', '京', '垓', '秭', '穰', '沟', '涧', '正', '载'] as const
const MYRIAD_TC = ['', '萬', '億', '兆', '京', '垓', '秭', '穰', '溝', '澗', '正', '載'] as const

const MAX_ZH_DIGITS = MYRIAD_SC.length * 4 // 48 digits

function resolveCharset(variant: ZhVariant = 'standard', script: ZhScript = 'simplified') {
	if (variant !== 'standard' && variant !== 'financial') {
		throw new RangeError(`Invalid Chinese variant: ${String(variant)}.`)
	}
	if (script !== 'simplified' && script !== 'traditional') {
		throw new RangeError(`Invalid Chinese script: ${String(script)}.`)
	}
	const isFin = variant === 'financial'
	const isTrad = script === 'traditional'
	return {
		isFin,
		isTrad,
		digits: isFin ? (isTrad ? DIGITS_FIN_TC : DIGITS_FIN_SC) : DIGITS_STD,
		places: isFin ? PLACES_FIN : PLACES_STD,
		myriads: isTrad ? MYRIAD_TC : MYRIAD_SC,
	}
}

/** Reads a non-zero 4-digit Chinese group (`1..9999`) with exact internal `零` and `十` rules. */
function readGroup4(
	val: number,
	isLeadingGroup: boolean,
	isFin: boolean,
	digits: readonly string[],
	places: readonly string[],
): string {
	const d3 = (val / 1000) | 0
	const d2 = ((val / 100) | 0) % 10
	const d1 = ((val / 10) | 0) % 10
	const d0 = val % 10
	const arr = [d3, d2, d1, d0]

	let out = ''
	let seenNonZero = false
	let pendingZero = false

	for (let i = 0; i < 4; i += 1) {
		const d = arr[i]
		const placeIdx = 3 - i
		if (d === 0) {
			if (seenNonZero) {
				pendingZero = true
			}
		} else {
			if (pendingZero) {
				out += digits[0]
				pendingZero = false
			}
			// Omit leading '一' before '十' ONLY for standalone 10..19 in standard (non-financial) mode.
			if (!(placeIdx === 1 && d === 1 && !seenNonZero && isLeadingGroup && !isFin)) {
				out += digits[d]
			}
			out += places[placeIdx]
			seenNonZero = true
		}
	}

	return out
}

function readZhIntString(
	digitsStr: string,
	isFin: boolean,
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
	if (len > MAX_ZH_DIGITS) {
		throw new RangeError(`Chinese formatter supports up to ${MAX_ZH_DIGITS} integer digits.`)
	}

	const groupCount = Math.ceil(len / 4)
	let pos = start
	let chunkLen = ((len - 1) % 4) + 1
	let out = ''
	let needZero = false

	for (let g = groupCount - 1; g >= 0; g -= 1) {
		let val = 0
		const end = pos + chunkLen
		for (let p = pos; p < end; p += 1) {
			val = val * 10 + (digitsStr.charCodeAt(p) - 48)
		}

		if (val === 0) {
			if (out.length > 0) {
				needZero = true
			}
		} else {
			if (out.length > 0 && (needZero || val < 1000)) {
				out += digits[0]
			}
			out += readGroup4(val, out.length === 0, isFin, digits, places) + myriads[g]
			needZero = false
		}

		pos = end
		chunkLen = 4
	}

	return out
}

/** Converts a numeric amount into Chinese Thai Baht wording (Simplified, Traditional, or Financial `大写`). */
export function zhBahtText(input: ThaiBahtInput, options?: ZhBahtTextOptions): string {
	const cs = resolveCharset(options?.variant, options?.script)
	const [negative, intPart, satang] = normalizeCurrency(input, options?.rounding, options)

	const cur = options?.currency
	const primary = cur?.primary ?? (cs.isTrad ? '泰銖' : '泰铢')
	const secondary = cur?.secondary ?? (cs.isTrad ? '薩當' : '萨当')
	const whole = cur?.whole ?? '整'
	const negText = cur?.negative ?? (cs.isTrad ? '負' : '负')

	const intText = readZhIntString(intPart, cs.isFin, cs.digits, cs.places, cs.myriads)
	const satangText = satang === 0 ? '' : readGroup4(satang, true, cs.isFin, cs.digits, cs.places)

	if (!intText && !satangText) {
		return options?.zeroText ?? (cs.digits[0] + primary + whole)
	}

	let out = negative ? negText : ''
	if (intText) {
		out += intText + primary
		if (!satangText) {
			out += whole
		}
	}
	if (satangText) {
		out += satangText + secondary
	}
	return out
}

/** Converts a numeric amount into plain Chinese number wording (`100.50` → `'一百点五零'`). */
export function zhNumberText(input: ThaiBahtInput, options?: ZhNumberTextOptions): string {
	const cs = resolveCharset(options?.variant, options?.script)
	const [negative, intPart, fracPart] = normalizeDecimal(input, options)

	const intText = readZhIntString(intPart, cs.isFin, cs.digits, cs.places, cs.myriads)
	let fracNonZero = false
	let fracText = ''
	for (let i = 0; i < fracPart.length; i += 1) {
		const d = fracPart.charCodeAt(i) - 48
		if (d !== 0) fracNonZero = true
		fracText += cs.digits[d]
	}

	const isZero = !intText && !fracNonZero
	const prefix = negative && !isZero ? (options?.negativeText ?? (cs.isTrad ? '負' : '负')) : ''
	const base = intText || cs.digits[0]
	if (fracText) {
		return prefix + base + (options?.decimalPointText ?? (cs.isTrad ? '點' : '点')) + fracText
	}
	return prefix + base
}

/** Chinese locale pack for {@link createI18nFormatter}. */
export const zhLocale: CurrencyLocalePack<ZhBahtTextOptions, ZhNumberTextOptions> = {
	code: 'zh',
	formatCurrency: zhBahtText,
	formatNumber: zhNumberText,
}

export default zhBahtText
