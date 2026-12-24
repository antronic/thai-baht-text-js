/**
 * Shared Thai Royal Society 6-digit number reading primitives with a precomputed
 * 0–99 lookup table (`UNDER_100`) and fast `readGroup6` / `readSafeInt`.
 *
 * @internal
 */

import { rangeFail } from './normalize.ts'

/** Rule controlling how digit `1` in the ones/million position reads after a higher digit. */
export type EdRule = 'royal' | 'tens-only'

/** Spoken Thai names for digits 0–9. */
export const DIGIT_TEXTS = ['ศูนย์', 'หนึ่ง', 'สอง', 'สาม', 'สี่', 'ห้า', 'หก', 'เจ็ด', 'แปด', 'เก้า'] as const

const MILLION = 'ล้าน'

const [P5, P4, P3, P2] = ['แสน', 'หมื่น', 'พัน', 'ร้อย'].map((u) => DIGIT_TEXTS.map((d, i) => (i ? d + u : '')))

/** Precomputed spoken Thai text for integers 0–99 (index 0 is empty string). */
export const UNDER_100: readonly string[] = (() => {
	const t: string[] = ['']
	for (let i = 1; i < 100; i += 1) {
		const tens = (i / 10) | 0
		const ones = i % 10
		t.push(
			tens
				? (tens === 1 ? 'สิบ' : tens === 2 ? 'ยี่สิบ' : DIGIT_TEXTS[tens] + 'สิบ') +
					(ones ? (ones === 1 ? 'เอ็ด' : DIGIT_TEXTS[ones]) : '')
				: DIGIT_TEXTS[ones],
		)
	}
	return t
})()

/** Validates `edRule` and returns `true` for `'royal'`, `false` for `'tens-only'`. */
export function isRoyalEd(edRule?: EdRule): boolean {
	if (edRule === undefined || edRule === 'royal') return true
	if (edRule === 'tens-only') return false
	rangeFail()
}

/** Converts a single 6-digit integer chunk (`0..999_999`) to Thai wording. */
export function readGroup6(val: number, hasHigher: boolean, royalEd: boolean): string {
	if (val < 100) {
		return val === 1 ? (royalEd && hasHigher ? 'เอ็ด' : 'หนึ่ง') : UNDER_100[val]
	}
	const q2 = (val / 100) | 0
	const rem = val - q2 * 100
	let out: string
	if (q2 < 10) {
		out = P2[q2]
	} else {
		const q3 = (q2 / 10) | 0
		if (q3 < 10) {
			out = P3[q3] + P2[q2 - q3 * 10]
		} else {
			const q4 = (q3 / 10) | 0
			if (q4 < 10) {
				out = P4[q4] + P3[q3 - q4 * 10] + P2[q2 - q3 * 10]
			} else {
				const q5 = (q4 / 10) | 0
				out = P5[q5] + P4[q4 - q5 * 10] + P3[q3 - q4 * 10] + P2[q2 - q3 * 10]
			}
		}
	}
	return rem === 1 ? out + (royalEd ? 'เอ็ด' : 'หนึ่ง') : out + UNDER_100[rem]
}

/** Fast path for positive safe integers (`1 <= n <= Number.MAX_SAFE_INTEGER`). */
export function readSafeInt(n: number): string {
	if (n < 1e6) return readGroup6(n, false, true)
	if (n < 1e12) {
		const hi = (n / 1e6) | 0
		return readGroup6(hi, false, true) + MILLION + readGroup6(n - hi * 1e6, true, true)
	}
	const hi = Math.floor(n / 1e6)
	return readSafeInt(hi) + MILLION + readGroup6(n - hi * 1e6, true, true)
}

/** Converts an unsigned ASCII decimal digit string of arbitrary length into Thai wording. */
export function readDigitString(digits: string, royalEd: boolean): string {
	let pos = 0
	const totalLen = digits.length
	while (pos < totalLen && digits.charCodeAt(pos) === 48) pos += 1
	if (pos === totalLen) return ''

	let out = ''
	let chunkLen = ((totalLen - pos - 1) % 6) + 1
	let hasHigher = false
	while (pos < totalLen) {
		let val = 0
		for (const end = pos + chunkLen; pos < end; pos += 1) val = val * 10 + (digits.charCodeAt(pos) - 48)
		if (val) out += readGroup6(val, hasHigher, royalEd)
		chunkLen = 6
		if (pos < totalLen) {
			out += MILLION
			hasHigher = true
		}
	}
	return out
}
