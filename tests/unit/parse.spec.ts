/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect } from 'chai'
import ThaiNumberText from '../../src/number'
import parseThaiBahtText, { parseThaiBahtDecimal, parseThaiNumberText } from '../../src/parse'
import ThaiBahtText from '../../src/thai-baht-text'

describe('Subpath: thai-baht-text/parse (Two-Way TH Text → Number)', () => {
	it('should parse standard Thai Baht wording accurately in strict mode', () => {
		const cases: [string, string, number][] = [
			['ศูนย์บาทถ้วน', '0', 0],
			['หนึ่งสตางค์', '0.01', 0.01],
			['สิบสตางค์', '0.10', 0.1],
			['สิบเอ็ดสตางค์', '0.11', 0.11],
			['ยี่สิบเอ็ดสตางค์', '0.21', 0.21],
			['เก้าสิบเก้าสตางค์', '0.99', 0.99],
			['หนึ่งบาทถ้วน', '1', 1],
			['สิบบาทถ้วน', '10', 10],
			['สิบเอ็ดบาทถ้วน', '11', 11],
			['ยี่สิบบาทถ้วน', '20', 20],
			['ยี่สิบเอ็ดบาทถ้วน', '21', 21],
			['หนึ่งร้อยเอ็ดบาทถ้วน', '101', 101],
			['หนึ่งหมื่นห้าสิบบาทถ้วน', '10050', 10050],
			['แปดร้อยเก้าสิบห้าบาทเจ็ดสิบห้าสตางค์', '895.75', 895.75],
			['ลบสองร้อยห้าสิบบาทห้าสิบสตางค์', '-250.50', -250.5],
			['ลบยี่สิบห้าสตางค์', '-0.25', -0.25],
			['หนึ่งล้านบาทถ้วน', '1000000', 1000000],
			['หนึ่งล้านเอ็ดบาทถ้วน', '1000001', 1000001],
			['สิบเอ็ดล้านบาทถ้วน', '11000000', 11000000],
			['หนึ่งล้านล้านบาทถ้วน', '1000000000000', 1000000000000],
			['หนึ่งล้านเอ็ดล้านบาทถ้วน', '1000001000000', 1000001000000],
			[
				'สิบสองล้านสามแสนสี่หมื่นห้าพันหกร้อยเจ็ดสิบแปดล้านเก้าแสนแปดหมื่นแปดพันแปดร้อยแปดสิบแปดบาทห้าสิบสตางค์',
				'12345678988888.50',
				12345678988888.5,
			],
		]

		for (const [text, expectedDec, expectedNum] of cases) {
			expect(parseThaiBahtDecimal(text)).to.equal(expectedDec, `decimal failed for ${text}`)
			expect(parseThaiBahtText(text)).to.equal(expectedNum, `number failed for ${text}`)
		}
	})

	it('should preserve arbitrary precision past MAX_SAFE_INTEGER and guard unsafe numbers', () => {
		const bigText = ThaiBahtText('9007199254740993')
		expect(parseThaiBahtDecimal(bigText)).to.equal('9007199254740993')
		expect(() => parseThaiBahtText(bigText)).to.throw(RangeError)
		expect(parseThaiBahtText(bigText, { allowUnsafeNumber: true })).to.equal(9007199254740992)

		const bigSatangText = ThaiBahtText('90071992547409.92')
		expect(parseThaiBahtDecimal(bigSatangText)).to.equal('90071992547409.92')
		expect(() => parseThaiBahtText(bigSatangText)).to.throw(RangeError)
		expect(parseThaiBahtText(bigSatangText, { allowUnsafeNumber: true })).to.be.a('number')

		const hugeText = ThaiBahtText('1000000000000000000000001')
		expect(parseThaiBahtDecimal(hugeText)).to.equal('1000000000000000000000001')
	})

	it('should support lenient mode for real-world cheques, OCR spaces, and colloquial phrasing', () => {
		expect(parseThaiBahtDecimal('(หนึ่งหมื่นห้าสิบบาทถ้วน)', { lenient: true })).to.equal('10050')
		expect(parseThaiBahtDecimal('หนึ่งร้อย บาท ถ้วน', { lenient: true })).to.equal('100')
		expect(parseThaiBahtDecimal('หนึ่งร้อยบาท', { lenient: true })).to.equal('100')
		expect(parseThaiBahtDecimal('ติดลบ สองร้อยบาท ห้าสิบ สตางค์', { lenient: true })).to.equal('-200.50')
		expect(parseThaiBahtDecimal('ร้อยบาทถ้วน', { lenient: true })).to.equal('100')
		expect(parseThaiBahtDecimal('พันบาท', { lenient: true })).to.equal('1000')
		expect(parseThaiBahtDecimal('ล้านบาท', { lenient: true })).to.equal('1000000')
		expect(parseThaiBahtDecimal('หนึ่งร้อยหนึ่งบาทถ้วน', { lenient: true })).to.equal('101')
		expect(parseThaiBahtDecimal('ยี่สิบหนึ่งบาท', { lenient: true })).to.equal('21')
		expect(parseThaiBahtDecimal('หนึ่งสิบบาท', { lenient: true })).to.equal('10')
		expect(parseThaiBahtDecimal('สองสิบบาท', { lenient: true })).to.equal('20')
		expect(parseThaiBahtDecimal('สิบหนึ่งล้านบาท', { lenient: true })).to.equal('11000000')
		expect(parseThaiBahtDecimal('ลบศูนย์บาทถ้วน', { lenient: true })).to.equal('0')
		expect(parseThaiBahtDecimal('หนึ่งบาทศูนย์สตางค์', { lenient: true })).to.equal('1')
		expect(parseThaiBahtDecimal('ศูนย์สตางค์', { lenient: true })).to.equal('0')
	})

	it('should reject malformed, contradictory, and adversarial Thai Baht text in strict mode', () => {
		const invalidStrict: any[] = [
			null,
			undefined,
			123,
			'',
			'   ',
			'()',
			'สวัสดีครับ',
			'หนึ่งร้อย',
			'บาทถ้วน',
			'สตางค์',
			'ลบ',
			'ลบศูนย์บาทถ้วน',
			'หนึ่งร้อยบาท',
			'หนึ่งร้อยบาทถ้วนห้าสิบสตางค์',
			'หนึ่งร้อยบาทห้าสิบ',
			'หนึ่งร้อยบาทห้าสิบสตางค์เกิน',
			'หนึ่งร้อยบาทหนึ่งบาทถ้วน',
			'หนึ่งสตางค์สองสตางค์',
			'หนึ่งสตางค์หนึ่งบาทถ้วน',
			'หนึ่งร้อยสตางค์',
			'หนึ่งบาทหนึ่งร้อยสตางค์',
			'ศูนย์สตางค์',
			'หนึ่งบาทศูนย์สตางค์',
			'ศูนย์สิบบาทถ้วน',
			'หนึ่งร้อยศูนย์บาทถ้วน',
			'ร้อยพันบาทถ้วน',
			'สิบสิบบาทถ้วน',
			'หนึ่งสองบาทถ้วน',
			'เอ็ดบาทถ้วน',
			'สิบเอ็ดหนึ่งบาทถ้วน',
			'สิบเอ็ดเอ็ดบาทถ้วน',
			'ยี่บาทถ้วน',
			'ยี่ร้อยบาทถ้วน',
			'ยี่ล้านบาทถ้วน',
			'หนึ่งยี่สิบบาทถ้วน',
			'สิบยี่สิบบาทถ้วน',
			'หนึ่งสิบบาทถ้วน',
			'สองสิบบาทถ้วน',
			'สิบหนึ่งบาทถ้วน',
			'หนึ่งร้อยหนึ่งบาทถ้วน',
			'สิบหนึ่งล้านบาทถ้วน',
			'ร้อยบาทถ้วน',
			'ล้านบาทถ้วน',
			'หนึ่งสตางค์เกิน',
			'หบาทถ้วน',
			'หนึ่บาทถ้วน',
			'สิxบาทถ้วน',
		]

		for (const bad of invalidStrict) {
			expect(() => parseThaiBahtDecimal(bad)).to.throw(TypeError, undefined, `expected TypeError for ${String(bad)}`)
		}

		expect(() => parseThaiBahtDecimal('() ', { lenient: true })).to.throw(TypeError)
		expect(() => parseThaiBahtDecimal('หนึ่ง'.repeat(1001))).to.throw(RangeError)
	})

	it('should parse plain Thai number text including จุด decimals', () => {
		expect(parseThaiNumberText('ศูนย์')).to.equal('0')
		expect(parseThaiNumberText('หนึ่งร้อยจุดห้าศูนย์')).to.equal('100.50')
		expect(parseThaiNumberText('ลบสามจุดหนึ่งสี่หนึ่งห้าเก้า')).to.equal('-3.14159')
		expect(parseThaiNumberText('ศูนย์จุดศูนย์ห้า')).to.equal('0.05')
		expect(parseThaiNumberText('หนึ่งล้านเอ็ด')).to.equal('1000001')
		expect(parseThaiNumberText('ลบ ศูนย์ จุด ศูนย์', { lenient: true })).to.equal('0.0')
		expect(parseThaiNumberText('ลบ ศูนย์', { lenient: true })).to.equal('0')
		expect(parseThaiNumberText('หนึ่งร้อย จุด ห้า ศูนย์', { lenient: true })).to.equal('100.50')

		for (const bad of ['', 'หนึ่งจุด', 'หนึ่งจุดเอ็ด', 'หนึ่งจุดสิบ', 'หนึ่งจุดสองจุดสาม', 'ลบศูนย์']) {
			expect(() => parseThaiNumberText(bad)).to.throw(TypeError)
		}
	})

	it('should pass property-based round-trip checks across hundreds of amounts and scales', () => {
		const samples: string[] = [
			'0.01', '0.09', '0.10', '0.11', '0.20', '0.21', '0.99',
			'1', '2', '9', '10', '11', '19', '20', '21', '99', '100', '101', '110', '111', '121',
			'1000', '1001', '1010', '1011', '10000', '10001', '100000', '100001',
			'1000000', '1000001', '1000011', '10000000', '11000000', '21000001',
			'1000000000000', '1000001000000', '10000000000000001',
			'9007199254740991', '9007199254740993',
			'123456789012345678901234567890.45',
		]

		// Generate deterministic sweep across all 0..99 satang and powers of 10
		for (let s = 1; s < 100; s += 1) {
			samples.push(`0.${String(s).padStart(2, '0')}`)
			samples.push(`${s * 101}.${String(s).padStart(2, '0')}`)
		}
		for (let p = 1; p <= 30; p += 1) {
			samples.push('1' + '0'.repeat(p))
			samples.push('1' + '0'.repeat(p - 1) + '1')
			samples.push('9'.repeat(p))
		}

		for (const sample of samples) {
			const posText = ThaiBahtText(sample)
			expect(parseThaiBahtDecimal(posText)).to.equal(sample, `round-trip failed for ${sample} (${posText})`)

			const negSample = '-' + sample
			const negText = ThaiBahtText(negSample)
			expect(parseThaiBahtDecimal(negText)).to.equal(negSample, `neg round-trip failed for ${negSample}`)

			const plainText = ThaiNumberText(sample)
			expect(parseThaiNumberText(plainText)).to.equal(sample, `number round-trip failed for ${sample}`)
		}
	})
})
