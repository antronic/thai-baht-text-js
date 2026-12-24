/**
 * @module thai-baht-text/i18n/lo
 *
 * Tree-shakeable Lao currency & number wording using the 6-digit million cycle
 * (`ລ້ານ` = 10^6) and standard Lao orthography (`ຊາວ` = 20, `ເອັດ` = trailing 1).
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

/** Custom Lao currency unit labels (defaults to Thai Baht in Lao: `ບາດ` / `ສະຕາງ` / `ຖ້ວນ`). */
export interface LoCurrencyUnits {
	primary?: string
	secondary?: string
	whole?: string
	negative?: string
}

/** Options for {@link loBahtText}. */
export interface LoBahtTextOptions extends NormalizeOptions {
	zeroText?: string
	rounding?: RoundingMode
	currency?: LoCurrencyUnits
}

/** Options for {@link loNumberText}. */
export interface LoNumberTextOptions extends NormalizeOptions {
	negativeText?: string
	decimalPointText?: string
}

const LO_D = ['ສູນ', 'ໜຶ່ງ', 'ສອງ', 'ສາມ', 'ສີ່', 'ຫ້າ', 'ຫົກ', 'ເຈັດ', 'ແປດ', 'ເກົ້າ'] as const
const LO_P = [100000, 10000, 1000, 100] as const
const LO_PN = ['ແສນ', 'ໝື່ນ', 'ພັນ', 'ຮ້ອຍ'] as const

function readUnder100Lo(n: number): string {
	if (n < 10) return LO_D[n]
	const t = (n / 10) | 0
	const u = n % 10
	return (t === 1 ? 'ສິບ' : t === 2 ? 'ຊາວ' : LO_D[t] + 'ສິບ') + (u === 0 ? '' : u === 1 ? 'ເອັດ' : LO_D[u])
}

function readGroup6Lo(val: number, hasHigher: boolean): string {
	let out = ''
	let rem = val
	for (let i = 0; i < 4; i += 1) {
		const m = LO_P[i]
		if (rem >= m) {
			const d = (rem / m) | 0
			out += LO_D[d] + LO_PN[i]
			rem -= d * m
		}
	}
	if (rem === 1) out += hasHigher || out.length > 0 ? 'ເອັດ' : 'ໜຶ່ງ'
	else if (rem > 1) out += readUnder100Lo(rem)
	return out
}

function pick(v: string | undefined, d: string): string {
	return v !== undefined ? v : d
}

function readLoSafeInt(n: number): string {
	if (n < 1e6) return readGroup6Lo(n, false)
	const hi = Math.floor(n / 1e6)
	return readLoSafeInt(hi) + 'ລ້ານ' + readGroup6Lo(n - hi * 1e6, true)
}

function readLoDigits(digits: string): string {
	const total = digits.length
	let pos = 0
	while (pos < total && digits.charCodeAt(pos) === 48) pos += 1
	const len = total - pos
	if (len === 0) return ''

	let out = ''
	let chunkLen = ((len - 1) % 6) + 1
	let hasHigher = false
	while (pos < total) {
		let val = 0
		const end = pos + chunkLen
		for (let p = pos; p < end; p += 1) val = val * 10 + (digits.charCodeAt(p) - 48)
		if (val !== 0) out += readGroup6Lo(val, hasHigher)
		pos = end
		chunkLen = 6
		if (pos < total) {
			out += 'ລ້ານ'
			hasHigher = true
		}
	}
	return out
}

/** Converts a numeric amount into Lao wording for Thai Baht (`ບາດ` / `ສະຕາງ` / `ຖ້ວນ`) or custom currency. */
export function loBahtText(input: ThaiBahtInput, options?: LoBahtTextOptions): string {
	if (options === undefined && Number.isSafeInteger(input)) {
		const n = input as number
		return (n ? (n < 0 ? 'ລົບ' : '') + readLoSafeInt(n < 0 ? -n : n) : LO_D[0]) + 'ບາດ' + 'ຖ້ວນ'
	}

	const [negative, intPart, satang] = normalizeCurrency(input, options && options.rounding, options)
	const cur = options && options.currency
	const primary = pick(cur && cur.primary, 'ບາດ')
	const secondary = pick(cur && cur.secondary, 'ສະຕາງ')
	const whole = pick(cur && cur.whole, 'ຖ້ວນ')
	const negText = pick(cur && cur.negative, 'ລົບ')

	const intText = readLoDigits(intPart)
	const satangText = satang === 0 ? '' : readUnder100Lo(satang)
	if (!intText && !satangText) {
		return pick(options && options.zeroText, LO_D[0] + primary + whole)
	}

	let out = negative ? negText : ''
	if (intText) {
		out += intText + primary
		if (!satangText) out += whole
	}
	if (satangText) out += satangText + secondary
	return out
}

/** Converts a numeric amount into plain Lao number wording (`100.50` → `'ໜຶ່ງຮ້ອຍຈຸດຫ້າສູນ'`). */
export function loNumberText(input: ThaiBahtInput, options?: LoNumberTextOptions): string {
	const [negative, intPart, fracPart] = normalizeDecimal(input, options)
	const intText = readLoDigits(intPart)
	let fracNonZero = false
	let fracText = ''
	for (let i = 0; i < fracPart.length; i += 1) {
		const d = fracPart.charCodeAt(i) - 48
		if (d !== 0) fracNonZero = true
		fracText += LO_D[d]
	}
	const isZero = !intText && !fracNonZero
	const prefix = negative && !isZero ? pick(options && options.negativeText, 'ລົບ') : ''
	const base = intText || LO_D[0]
	const pt = pick(options && options.decimalPointText, 'ຈຸດ')
	return fracText ? prefix + base + pt + fracText : prefix + base
}

/** Lao locale pack for {@link createI18nFormatter}. */
export const loLocale: CurrencyLocalePack<LoBahtTextOptions, LoNumberTextOptions> = {
	code: 'lo',
	formatCurrency: loBahtText,
	formatNumber: loNumberText,
}

export default loBahtText
