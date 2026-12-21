/**
 * @module thai-baht-text
 *
 * Convert numbers or numeric strings into Thai Baht currency text following
 * the 6-digit grouping convention of the Royal Society of Thailand
 * (สำนักงานราชบัณฑิตยสภา).
 *
 * Zero runtime dependencies. Works in Node.js (>= 18), Deno, Bun, and browsers.
 *
 * @example
 * ```ts
 * import ThaiBahtText, { THBText } from '@antronic/thai-baht-text' // or 'thai-baht-text' on npm
 *
 * ThaiBahtText(10050)                 // 'หนึ่งหมื่นห้าสิบบาทถ้วน'
 * THBText('895.75')                   // 'แปดร้อยเก้าสิบห้าบาทเจ็ดสิบห้าสตางค์'
 * ThaiBahtText(-250.5)                // 'ลบสองร้อยห้าสิบบาทห้าสิบสตางค์'
 * ThaiBahtText('10000000000000001')   // 'หนึ่งหมื่นล้านล้านเอ็ดบาทถ้วน'
 * ```
 *
 * @author Jirachai Chansivanon <jirachai.c@outlook.com>
 * @license MIT
 */

/** Number of digits in a Thai million cycle (หน่วย → แสน, then ล้าน). */
const GROUP_SIZE = 6

/** Safety cap for raw input strings to prevent excessive CPU/memory use. */
const MAX_INPUT_LENGTH = 1000

/** Safety cap for scientific-notation exponent expansion. */
const MAX_EXPONENT = 1000

const PRIMARY_UNIT = 'บาท'
const SECONDARY_UNIT = 'สตางค์'
const WHOLE_NUMBER_TEXT = 'ถ้วน'
const NEGATIVE_TEXT = 'ลบ'
const MILLION_TEXT = 'ล้าน'

/** Spoken Thai names for digits 0–9. */
const DIGIT_TEXTS = [
	'ศูนย์',
	'หนึ่ง',
	'สอง',
	'สาม',
	'สี่',
	'ห้า',
	'หก',
	'เจ็ด',
	'แปด',
	'เก้า',
] as const

/** Place-value suffixes within each 6-digit group (position 0 has no suffix). */
const PLACE_TEXTS = ['', 'สิบ', 'ร้อย', 'พัน', 'หมื่น', 'แสน'] as const

const DECIMAL_PATTERN = /^([+-]?)(?:(\d+)(?:\.(\d*))?|\.(\d+))(?:[eE]([+-]?\d+))?$/
const INVALID_INPUT_MESSAGE = 'Invalid input. Expected a number or a string representing a number.'

interface NormalizedAmount {
	negative: boolean
	intPart: string
	fracPart: string
}

/** Returns a string containing `count` ASCII zeros (ES5-safe alternative to `'0'.repeat`). */
function zeros(count: number): string {
	let result = ''
	for (let i = 0; i < count; i += 1) {
		result += '0'
	}
	return result
}

/**
 * Expands a base-10 mantissa and exponent into plain decimal digits without
 * passing through IEEE-754 floating point (preserving precision past MAX_SAFE_INTEGER).
 */
function expandDecimal(intDigits: string, fracDigits: string, exponentText?: string): { intPart: string; fracPart: string } {
	if (!exponentText) {
		return { intPart: intDigits, fracPart: fracDigits }
	}

	const exponent = parseInt(exponentText, 10)
	if (Math.abs(exponent) > MAX_EXPONENT) {
		throw new RangeError(`Exponent out of supported range (|exp| <= ${MAX_EXPONENT}).`)
	}

	const digits = intDigits + fracDigits
	const decimalPoint = intDigits.length + exponent

	if (decimalPoint <= 0) {
		return {
			intPart: '0',
			fracPart: zeros(-decimalPoint) + digits,
		}
	}

	if (decimalPoint >= digits.length) {
		return {
			intPart: digits + zeros(decimalPoint - digits.length),
			fracPart: '',
		}
	}

	return {
		intPart: digits.slice(0, decimalPoint),
		fracPart: digits.slice(decimalPoint),
	}
}

/**
 * Validates and normalizes input into sign, integer digits, and 2 truncated
 * satang digits. Non-decimal prefixes (0x, 0b, 0o), empty strings, Infinity,
 * NaN, and non-numeric types are rejected consistently.
 */
function normalizeAmount(input: string | number): NormalizedAmount {
	if (typeof input !== 'string' && typeof input !== 'number') {
		throw new TypeError(INVALID_INPUT_MESSAGE)
	}

	if (typeof input === 'number' && !Number.isFinite(input)) {
		throw new TypeError(INVALID_INPUT_MESSAGE)
	}

	const trimmed = typeof input === 'number' ? String(input) : input.trim()
	if (trimmed.length === 0) {
		throw new TypeError(INVALID_INPUT_MESSAGE)
	}

	if (trimmed.length > MAX_INPUT_LENGTH) {
		throw new RangeError(`Input exceeds maximum supported length (${MAX_INPUT_LENGTH} characters).`)
	}

	const match = DECIMAL_PATTERN.exec(trimmed)
	if (!match) {
		throw new TypeError(INVALID_INPUT_MESSAGE)
	}

	const negative = match[1] === '-'
	const rawInt = match[2] !== undefined ? match[2] : '0'
	const rawFrac = match[3] !== undefined ? match[3] : (match[4] !== undefined ? match[4] : '')
	const expanded = expandDecimal(rawInt, rawFrac, match[5])

	// Truncate (do not round) to 2 decimal places to preserve v2.x satang semantics.
	const fracPart = `${expanded.fracPart}00`.slice(0, 2)

	return { negative, intPart: expanded.intPart, fracPart }
}

/**
 * Converts ASCII decimal digits into Thai wording in a single forward pass
 * using the Royal Society of Thailand 6-digit grouping convention.
 */
function readDigits(digits: string): string {
	// Skip leading zeros so length reflects the true most-significant digit.
	let start = 0
	while (start < digits.length && digits.charCodeAt(start) === 48) {
		start += 1
	}

	const length = digits.length - start
	if (length === 0) {
		return ''
	}

	let output = ''
	for (let i = 0; i < length; i += 1) {
		const digit = digits.charCodeAt(start + i) - 48
		const remaining = length - 1 - i
		const place = remaining % GROUP_SIZE

		if (digit !== 0) {
			if (place === 1) {
				// Tens place: 10 is "สิบ" (omit "หนึ่ง"), 20 is "ยี่สิบ".
				if (digit === 2) {
					output += 'ยี่'
				} else if (digit !== 1) {
					output += DIGIT_TEXTS[digit]
				}
			} else if (place === 0 && digit === 1 && i > 0) {
				// Unit or million boundary after a higher digit: 1 is read "เอ็ด".
				output += 'เอ็ด'
			} else {
				output += DIGIT_TEXTS[digit]
			}
			output += PLACE_TEXTS[place]
		}

		// Close each completed 6-digit group above the base group with "ล้าน".
		if (place === 0 && remaining > 0) {
			output += MILLION_TEXT
		}
	}

	return output
}

/**
 * Converts a numeric amount into Thai Baht currency text.
 *
 * Preserves v2.x semantics:
 * - Zero and sub-satang amounts (`< 0.01`) return an empty string `""`.
 * - Decimal digits beyond 2 places (satang) are truncated, not rounded.
 * - Negative numbers are prefixed with `"ลบ"`.
 * - Numeric strings longer than `Number.MAX_SAFE_INTEGER` keep full precision.
 *
 * @param input - A finite number or decimal string (e.g. `10050`, `'895.75'`).
 * @returns Thai Baht wording with `บาท`, `ถ้วน`, and/or `สตางค์`.
 * @throws {TypeError} If `input` is not a valid finite decimal number/string.
 * @throws {RangeError} If `input` exceeds length or exponent safety limits.
 */
export function ThaiBahtText(input: string | number): string {
	const { negative, intPart, fracPart } = normalizeAmount(input)

	const bahtText = readDigits(intPart)
	const satangText = readDigits(fracPart)

	// Return empty string (never "ลบ") when both baht and satang evaluate to zero.
	if (!bahtText && !satangText) {
		return ''
	}

	let result = negative ? NEGATIVE_TEXT : ''
	if (bahtText) {
		result += bahtText + PRIMARY_UNIT
		if (!satangText) {
			result += WHOLE_NUMBER_TEXT
		}
	}
	if (satangText) {
		result += satangText + SECONDARY_UNIT
	}

	return result
}

/** Legacy v1 alias for {@link ThaiBahtText}. */
export const THBText: (input: string | number) => string = ThaiBahtText

export default ThaiBahtText
