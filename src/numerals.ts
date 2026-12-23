/**
 * @module thai-baht-text/numerals
 *
 * Lightweight zero-dependency Arabic (`0–9`) ↔ Thai (`๐–๙`) numeral conversion.
 *
 * @license MIT
 */

function mapDigits(str: string, lo: number, hi: number, delta: number): string {
	let out = ''
	let last = 0
	for (let i = 0; i < str.length; i += 1) {
		const c = str.charCodeAt(i)
		if (c >= lo && c <= hi) {
			if (i > last) out += str.slice(last, i)
			out += String.fromCharCode(c + delta)
			last = i + 1
		}
	}
	return last === 0 ? str : out + str.slice(last)
}

/** Converts ASCII digits (`0–9`) in a string, finite number, or `BigInt` into Thai numerals (`๐–๙`). */
export function toThaiNumerals(input: string | number | bigint): string {
	const type = typeof input
	if (
		(type === 'number' && !Number.isFinite(input as number)) ||
		(type !== 'string' && type !== 'number' && type !== 'bigint')
	) {
		throw new TypeError('Invalid input.')
	}
	return mapDigits(type === 'string' ? (input as string) : String(input), 48, 57, 3616)
}

/** Converts Thai numerals (`๐–๙`) in a string into ASCII digits (`0–9`). */
export function fromThaiNumerals(input: string): string {
	if (typeof input !== 'string') throw new TypeError('Invalid input.')
	return mapDigits(input, 3664, 3673, -3616)
}
