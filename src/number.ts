/**
 * @module thai-baht-text/number
 *
 * Converts numbers, `BigInt`s, or numeric strings into plain Thai number wording
 * without currency units (`บาท` / `สตางค์`), reading decimals digit-by-digit
 * after `จุด` per Royal Society of Thailand rules.
 *
 * @license MIT
 */

import { normalizeDecimal, type ThaiBahtInput } from './shared/normalize.ts'
import { DIGIT_TEXTS, isRoyalEd, readDigitString, readSafeInt, type EdRule } from './shared/thai-words.ts'

export type { EdRule, ThaiBahtInput }

/** Options for {@link ThaiNumberText}. */
export interface ThaiNumberTextOptions {
	/** Rule for digit `1` after higher digits: `'royal'` (default) or `'tens-only'`. */
	edRule?: EdRule
	/** Accept structurally valid `,` and `_` separators in string integer parts (default: `false`). */
	allowSeparators?: boolean
	/** Accept Thai numerals `๐–๙` in string inputs (default: `false`). */
	thaiNumerals?: boolean
	/** Prefix for negative non-zero values (default: `'ลบ'`). */
	negativeText?: string
	/** Word spoken for the decimal point (default: `'จุด'`). */
	decimalPointText?: string
}

/**
 * Converts a number, `BigInt`, or decimal string into plain Thai wording without
 * currency units. Decimals are read digit-by-digit after `จุด` (e.g. `100.50` →
 * `'หนึ่งร้อยจุดห้าศูนย์'`, `0` → `'ศูนย์'`).
 *
 * @example
 * ```ts
 * import ThaiNumberText from 'thai-baht-text/number'
 * ThaiNumberText(0)         // 'ศูนย์'
 * ThaiNumberText('100.50')  // 'หนึ่งร้อยจุดห้าศูนย์'
 * ThaiNumberText(-3.14159)  // 'ลบสามจุดหนึ่งสี่หนึ่งห้าเก้า'
 * ```
 */
export function ThaiNumberText(input: ThaiBahtInput, options?: ThaiNumberTextOptions): string {
	if (options === undefined && Number.isSafeInteger(input)) {
		const n = input as number
		return n ? (n < 0 ? 'ลบ' : '') + readSafeInt(n < 0 ? -n : n) : DIGIT_TEXTS[0]
	}

	const royalEd = options?.edRule === undefined ? true : isRoyalEd(options.edRule)
	const [negative, intPart, fracPart] = normalizeDecimal(input, options)

	const intWords = readDigitString(intPart, royalEd)
	let fracNonZero = false
	let fracWords = ''
	for (let i = 0; i < fracPart.length; i += 1) {
		const d = fracPart.charCodeAt(i) - 48
		if (d !== 0) {
			fracNonZero = true
		}
		fracWords += DIGIT_TEXTS[d]
	}

	const isZero = intWords.length === 0 && !fracNonZero
	const prefix = negative && !isZero ? (options?.negativeText ?? 'ลบ') : ''
	const base = intWords || DIGIT_TEXTS[0]
	if (fracWords) {
		return prefix + base + (options?.decimalPointText ?? 'จุด') + fracWords
	}
	return prefix + base
}

export default ThaiNumberText
