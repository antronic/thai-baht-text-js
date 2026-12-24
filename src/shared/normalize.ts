/**
 * Shared base-10 input normalization, exponent expansion, and
 * arbitrary-precision string-level rounding.
 *
 * @internal
 */

/** Supported numeric input types across all converters. */
export type ThaiBahtInput = string | number | bigint

/** Supported decimal rounding strategies for 2-decimal currency conversion. */
export type RoundingMode = 'truncate' | 'half-up' | 'half-even' | 'ceil' | 'floor'

/** Shared normalization options accepted by forward converters. */
export interface NormalizeOptions {
	allowSeparators?: boolean
	thaiNumerals?: boolean
}

/** Normalized decimal tuple: `[negative, intPart, fracPart]`. */
export type NormalizedDecimal = readonly [boolean, string, string]

/** Normalized 2-decimal currency tuple: `[negative, intPart, satang]`. */
export type NormalizedCurrency = readonly [boolean, string, number]

/** Safety cap for raw input strings and BigInt digit length. */
export const MAX_INPUT_LENGTH = 1000

/** Safety cap for scientific-notation exponent expansion. */
export const MAX_EXPONENT = 1000

/** Canonical v2.x TypeError message for invalid inputs. */
export const INVALID_INPUT_MESSAGE = 'Invalid input. Expected a number or a string representing a number.'

const ROUNDING_MODES = ['truncate', 'half-up', 'half-even', 'ceil', 'floor'] as const
const BAD_SEP = /(?:^|[+-])[,_]|[,_](?:$|[.eE])|[,_]{2}|[.eE].*[,_]/

function fail(): never {
	throw new TypeError(INVALID_INPUT_MESSAGE)
}

/** Throws a standardized `RangeError` for out-of-range inputs or invalid option values. */
export function rangeFail(): never {
	throw new RangeError('Out of range.')
}

function scanDigits(s: string, p: number): number {
	let c: number
	while (p < s.length && (c = s.charCodeAt(p)) >= 48 && c <= 57) p += 1
	return p
}

/** Validates and normalizes `string | number | bigint` into `[negative, intPart, fracPart]`. */
export function normalizeDecimal(input: ThaiBahtInput, options?: NormalizeOptions): NormalizedDecimal {
	const isStr = typeof input === 'string'
	let s = isStr
		? (input as string).trim()
		: typeof input === 'bigint' || Number.isFinite(input)
			? String(input)
			: fail()

	if (!s) fail()
	if (s.length > MAX_INPUT_LENGTH) rangeFail()
	if (isStr && options) {
		if (options.thaiNumerals) s = s.replace(/[๐-๙]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 3616))
		if (options.allowSeparators) {
			if (BAD_SEP.test(s)) fail()
			s = s.replace(/[,_]/g, '')
		}
	}

	const len = s.length
	let c = s.charCodeAt(0)
	const neg = c === 45
	let p = neg || c === 43 ? 1 : 0

	let ip = s.slice(p, (p = scanDigits(s, p)))
	let fp = ''
	if (p < len && s.charCodeAt(p) === 46) {
		fp = s.slice(++p, (p = scanDigits(s, p)))
	}
	if (!ip) {
		if (!fp) fail()
		ip = '0'
	}

	if (p < len) {
		if ((s.charCodeAt(p) | 32) !== 101) fail()
		const eStart = ++p
		if (p < len && ((c = s.charCodeAt(p)) === 45 || c === 43)) p += 1
		if (p === len || scanDigits(s, p) !== len) fail()
		const exp = +s.slice(eStart)
		if (Math.abs(exp) > MAX_EXPONENT) rangeFail()
		const digits = ip + fp
		const dp = ip.length + exp
		if (dp <= 0) {
			ip = '0'
			fp = '0'.repeat(-dp) + digits
		} else if (dp >= digits.length) {
			ip = digits + '0'.repeat(dp - digits.length)
			fp = ''
		} else {
			ip = digits.slice(0, dp)
			fp = digits.slice(dp)
		}
	}

	return [neg, ip, fp]
}

/** Normalizes a numeric amount to `[negative, intPart, satang]` (`0..99`) with arbitrary-precision rounding. */
export function normalizeCurrency(
	input: ThaiBahtInput,
	rounding?: RoundingMode,
	options?: NormalizeOptions,
): NormalizedCurrency {
	const rMode = rounding === undefined ? 0 : ROUNDING_MODES.indexOf(rounding)
	if (rMode < 0) rangeFail()

	const [neg, intPart, frac] = normalizeDecimal(input, options)
	const fLen = frac.length
	let satang = fLen ? (frac.charCodeAt(0) - 48) * 10 + (fLen > 1 ? frac.charCodeAt(1) - 48 : 0) : 0
	if (rMode > 0 && fLen > 2) {
		const next = frac.charCodeAt(2) - 48
		const tail = /[^0]/.test(frac.slice(3))
		const rem = next > 0 || tail
		const up =
			rMode === 1
				? next >= 5
				: rMode === 2
					? next > 5 || (next === 5 && (tail || (satang & 1) === 1))
					: rMode === 3
						? !neg && rem
						: neg && rem
		if (up && ++satang === 100) {
			const inc = intPart.replace(/(?:^|[^9])9*$/, (seg) =>
				seg[0] === '9' ? '1' + '0'.repeat(seg.length) : (+seg[0] + 1) + '0'.repeat(seg.length - 1),
			)
			return [neg, inc, 0]
		}
	}

	return [neg, intPart, satang]
}
