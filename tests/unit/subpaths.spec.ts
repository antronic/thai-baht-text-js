/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect } from 'chai'
import createThaiBahtText, { createCachedConverter } from '../../src/cache'
import ThaiNumberText from '../../src/number'
import { fromThaiNumerals, toThaiNumerals } from '../../src/numerals'

describe('Subpath: thai-baht-text/number (ThaiNumberText)', () => {
	it('should convert integers, decimals (digit-by-digit after จุด), zero, negatives, and BigInt', () => {
		expect(ThaiNumberText(0)).to.equal('ศูนย์')
		expect(ThaiNumberText(-0)).to.equal('ศูนย์')
		expect(ThaiNumberText(0n)).to.equal('ศูนย์')
		expect(ThaiNumberText('-0.00')).to.equal('ศูนย์จุดศูนย์ศูนย์')
		expect(ThaiNumberText(1)).to.equal('หนึ่ง')
		expect(ThaiNumberText(-10050)).to.equal('ลบหนึ่งหมื่นห้าสิบ')
		expect(ThaiNumberText(101)).to.equal('หนึ่งร้อยเอ็ด')
		expect(ThaiNumberText(101, { edRule: 'tens-only' })).to.equal('หนึ่งร้อยหนึ่ง')
		expect(ThaiNumberText('100.50')).to.equal('หนึ่งร้อยจุดห้าศูนย์')
		expect(ThaiNumberText(-3.14159)).to.equal('ลบสามจุดหนึ่งสี่หนึ่งห้าเก้า')
		expect(ThaiNumberText('0.05')).to.equal('ศูนย์จุดศูนย์ห้า')
		expect(ThaiNumberText('-0.5')).to.equal('ลบศูนย์จุดห้า')
		expect(ThaiNumberText(1000001n)).to.equal('หนึ่งล้านเอ็ด')
		expect(ThaiNumberText('1,234.56', { allowSeparators: true })).to.equal('หนึ่งพันสองร้อยสามสิบสี่จุดห้าหก')
		expect(ThaiNumberText('๑๐.๕', { thaiNumerals: true })).to.equal('สิบจุดห้า')
		expect(ThaiNumberText(-12.3, { negativeText: 'ติดลบ', decimalPointText: ' จุด ' })).to.equal(
			'ติดลบสิบสอง จุด สาม',
		)
	})
})

describe('Subpath: thai-baht-text/numerals', () => {
	it('should convert Arabic digits to Thai numerals and back cleanly', () => {
		expect(toThaiNumerals('0123456789')).to.equal('๐๑๒๓๔๕๖๗๘๙')
		expect(toThaiNumerals('1,250.50 บาท')).to.equal('๑,๒๕๐.๕๐ บาท')
		expect(toThaiNumerals('no digits')).to.equal('no digits')
		expect(toThaiNumerals(2569)).to.equal('๒๕๖๙')
		expect(toThaiNumerals(12345678901234567890n)).to.equal('๑๒๓๔๕๖๗๘๙๐๑๒๓๔๕๖๗๘๙๐')

		expect(fromThaiNumerals('๐๑๒๓๔๕๖๗๘๙')).to.equal('0123456789')
		expect(fromThaiNumerals('๑,๒๕๐.๕๐ บาท')).to.equal('1,250.50 บาท')
		expect(fromThaiNumerals('12345')).to.equal('12345')
	})

	it('should throw TypeError on invalid numeral inputs', () => {
		for (const bad of [NaN, Infinity, -Infinity, null, undefined, {}, []] as any[]) {
			expect(() => toThaiNumerals(bad)).to.throw(TypeError)
		}
		for (const bad of [123, 10n, null, undefined, {}] as any[]) {
			expect(() => fromThaiNumerals(bad)).to.throw(TypeError)
		}
	})
})

describe('Subpath: thai-baht-text/cache (2-Gen QuickLRU)', () => {
	it('should work uncached by default and bind options immutably', () => {
		const plain = createThaiBahtText()
		expect(plain(100)).to.equal('หนึ่งร้อยบาทถ้วน')
		expect(plain.size).to.equal(0)
		plain.clear()
		expect(plain.size).to.equal(0)

		const invoice = createThaiBahtText({
			zeroText: 'ศูนย์บาทถ้วน',
			rounding: 'half-up',
			currency: { whole: 'ถ้วน' },
		})
		expect(invoice(0)).to.equal('ศูนย์บาทถ้วน')
		expect(invoice(0.255)).to.equal('ยี่สิบหกสตางค์')
		expect(invoice.size).to.equal(0)
	})

	it('should cache, promote across generations, bound size, clear, and isolate options', () => {
		let calls = 0
		const tracked = createCachedConverter((x: string | number | bigint) => {
			calls += 1
			return `v:${String(x)}`
		}, { maxSize: 4, maxKeyLength: 10 })

		expect(tracked(1)).to.equal('v:1')
		expect(tracked(1)).to.equal('v:1')
		expect(calls).to.equal(1)
		expect(tracked.size).to.equal(1)

		// Fill curr (genLimit = 2), rotate to prev, promote key 1 from prev to curr
		tracked(2)
		tracked(3) // curr rotated to prev: prev={1,2}, curr={3}
		expect(tracked(1)).to.equal('v:1') // promoted from prev -> curr (curr={3,1}, size=2=genLimit)
		expect(tracked(2)).to.equal('v:2') // promoted from prev when curr.size >= genLimit triggers rotation!
		expect(calls).to.equal(3)

		// Undefined-returning converters cache cleanly without redundant .has() probes for normal strings
		let undefCalls = 0
		const undefCached = createCachedConverter((k: number) => {
			undefCalls += 1
			return k === 1 ? undefined : `v:${k}`
		}, { maxSize: 4 })
		expect(undefCached(1)).to.equal(undefined)
		expect(undefCached(1)).to.equal(undefined)
		expect(undefCalls).to.equal(1)
		undefCached(2)
		undefCached(3) // rotates key 1 into prev
		expect(undefCached(1)).to.equal(undefined) // hits prev via hasUndef
		expect(undefCalls).to.equal(3)
		undefCached.clear()
		expect(undefCached(1)).to.equal(undefined)
		expect(undefCalls).to.equal(4)

		// Push more keys so eviction occurs and total size stays bounded <= 4
		tracked(4)
		tracked(5)
		tracked(6)
		expect(tracked.size).to.be.at.most(4)

		// Overlong strings and BigInts bypass cache cleanly
		const before = calls
		expect(tracked('12345678901')).to.equal('v:12345678901')
		expect(tracked('12345678901')).to.equal('v:12345678901')
		expect(calls).to.equal(before + 2)

		expect(tracked(12345678901n)).to.equal('v:12345678901')
		expect(tracked(12345678901n)).to.equal('v:12345678901')
		expect(calls).to.equal(before + 4)

		expect(tracked(123n)).to.equal('v:123')
		expect(tracked(123n)).to.equal('v:123')
		expect(calls).to.equal(before + 5)

		tracked.clear()
		expect(tracked.size).to.equal(0)
	})

	it('should prevent cross-option cache poisoning, never cache errors, and validate cache limits', () => {
		const a = createThaiBahtText({ zeroText: '', cache: true })
		const b = createThaiBahtText({ zeroText: 'ศูนย์บาทถ้วน', cache: { maxSize: 16 } })

		expect(a(0)).to.equal('')
		expect(a(-0)).to.equal('')
		expect(b(0)).to.equal('ศูนย์บาทถ้วน')
		expect(a.size).to.equal(1)
		expect(b.size).to.equal(1)

		// Errors are never cached
		expect(() => a('bad')).to.throw(TypeError)
		expect(() => a(NaN)).to.throw(TypeError)
		expect(() => a(null as any)).to.throw(TypeError)
		expect(a.size).to.equal(1)

		// Invalid cache configuration throws RangeError
		expect(() => createCachedConverter((x) => x, { maxSize: 0 })).to.throw(RangeError)
		expect(() => createCachedConverter((x) => x, { maxSize: -5 })).to.throw(RangeError)
		expect(() => createCachedConverter((x) => x, { maxSize: NaN })).to.throw(RangeError)
		expect(() => createCachedConverter((x) => x, { maxSize: 1.5 })).to.throw(RangeError)
		expect(() => createCachedConverter((x) => x, { maxKeyLength: -1 })).to.throw(RangeError)
		expect(() => createCachedConverter((x) => x, { maxKeyLength: Infinity })).to.throw(RangeError)
	})
})
