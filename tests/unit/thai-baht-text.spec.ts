/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect } from 'chai'
import ThaiBahtText, { THBText } from '../../src/thai-baht-text'

const INVALID_MSG = 'Invalid input. Expected a number or a string representing a number.'

describe('Thai Baht Text', () => {
	it('should export both default and legacy THBText alias', () => {
		expect(ThaiBahtText).to.be.a('function')
		expect(THBText).to.equal(ThaiBahtText)
	})

	it('should throw TypeError for invalid strings and non-numeric types', () => {
		const invalidValues: any[] = [
			'000e',
			'10a',
			'123abc',
			'123.45.67',
			'1,000',
			'',
			'   ',
			'\t\n',
			'0x10',
			'0b101',
			'0o10',
			NaN,
			'NaN',
			Infinity,
			-Infinity,
			'Infinity',
			'-Infinity',
			null,
			undefined,
			true,
			false,
			[],
			[100],
			{},
			Symbol('x'),
		]

		for (const value of invalidValues) {
			expect(() => ThaiBahtText(value)).to.throw(TypeError, INVALID_MSG)
		}
	})

	it('should throw RangeError for overlong inputs and huge exponents', () => {
		expect(() => ThaiBahtText('1'.repeat(1001))).to.throw(RangeError)
		expect(() => ThaiBahtText('1e1001')).to.throw(RangeError)
		expect(() => ThaiBahtText('1e-1001')).to.throw(RangeError)
	})

	it('should return empty string for zero and sub-satang amounts', () => {
		expect(ThaiBahtText(0)).to.equal('')
		expect(ThaiBahtText(-0)).to.equal('')
		expect(ThaiBahtText('0')).to.equal('')
		expect(ThaiBahtText('0.00')).to.equal('')
		expect(ThaiBahtText(0.0001)).to.equal('')
		expect(ThaiBahtText(0.001)).to.equal('')
		expect(ThaiBahtText(0.009)).to.equal('')
		expect(ThaiBahtText(-0.001)).to.equal('')
		expect(ThaiBahtText('1e-7')).to.equal('')
	})

	it('should convert to Satang (truncating past 2 decimals)', () => {
		expect(ThaiBahtText(0.01)).to.equal('หนึ่งสตางค์')
		expect(ThaiBahtText('.5')).to.equal('ห้าสิบสตางค์')
		expect(ThaiBahtText(0.1)).to.equal('สิบสตางค์')
		expect(ThaiBahtText(0.10)).to.equal('สิบสตางค์')
		expect(ThaiBahtText(0.11)).to.equal('สิบเอ็ดสตางค์')
		expect(ThaiBahtText(0.12)).to.equal('สิบสองสตางค์')
		expect(ThaiBahtText(0.123)).to.equal('สิบสองสตางค์')
		expect(ThaiBahtText(0.2)).to.equal('ยี่สิบสตางค์')
		expect(ThaiBahtText(0.21)).to.equal('ยี่สิบเอ็ดสตางค์')
		expect(ThaiBahtText(0.25)).to.equal('ยี่สิบห้าสตางค์')
		expect(ThaiBahtText(0.255)).to.equal('ยี่สิบห้าสตางค์')
		expect(ThaiBahtText(0.5)).to.equal('ห้าสิบสตางค์')
		expect(ThaiBahtText(0.75)).to.equal('เจ็ดสิบห้าสตางค์')
		expect(ThaiBahtText(0.99)).to.equal('เก้าสิบเก้าสตางค์')
		expect(ThaiBahtText(0.999)).to.equal('เก้าสิบเก้าสตางค์')
	})

	it('should convert to Baht', () => {
		expect(ThaiBahtText(1)).to.equal('หนึ่งบาทถ้วน')
		expect(ThaiBahtText(' 100 ')).to.equal('หนึ่งร้อยบาทถ้วน')
		expect(ThaiBahtText('+100')).to.equal('หนึ่งร้อยบาทถ้วน')
		expect(ThaiBahtText('123.')).to.equal('หนึ่งร้อยยี่สิบสามบาทถ้วน')
		expect(ThaiBahtText('000123.45')).to.equal('หนึ่งร้อยยี่สิบสามบาทสี่สิบห้าสตางค์')
		expect(ThaiBahtText(10)).to.equal('สิบบาทถ้วน')
		expect(ThaiBahtText(11)).to.equal('สิบเอ็ดบาทถ้วน')
		expect(ThaiBahtText(12)).to.equal('สิบสองบาทถ้วน')
		expect(ThaiBahtText(20)).to.equal('ยี่สิบบาทถ้วน')
		expect(ThaiBahtText(21)).to.equal('ยี่สิบเอ็ดบาทถ้วน')
		expect(ThaiBahtText(22)).to.equal('ยี่สิบสองบาทถ้วน')
		expect(ThaiBahtText(100)).to.equal('หนึ่งร้อยบาทถ้วน')
		expect(ThaiBahtText(101)).to.equal('หนึ่งร้อยเอ็ดบาทถ้วน')
		expect(ThaiBahtText(111)).to.equal('หนึ่งร้อยสิบเอ็ดบาทถ้วน')
		expect(ThaiBahtText(121)).to.equal('หนึ่งร้อยยี่สิบเอ็ดบาทถ้วน')
	})

	it('should convert negative numbers with ลบ prefix', () => {
		expect(ThaiBahtText(-1)).to.equal('ลบหนึ่งบาทถ้วน')
		expect(ThaiBahtText(-11)).to.equal('ลบสิบเอ็ดบาทถ้วน')
		expect(ThaiBahtText(-0.25)).to.equal('ลบยี่สิบห้าสตางค์')
		expect(ThaiBahtText('-.5')).to.equal('ลบห้าสิบสตางค์')
		expect(ThaiBahtText(-100.5)).to.equal('ลบหนึ่งร้อยบาทห้าสิบสตางค์')
		expect(ThaiBahtText('-1234.56')).to.equal('ลบหนึ่งพันสองร้อยสามสิบสี่บาทห้าสิบหกสตางค์')
	})

	it('should convert millions and multiple million cycles accurately', () => {
		expect(ThaiBahtText(1000000)).to.equal('หนึ่งล้านบาทถ้วน')
		expect(ThaiBahtText(1000001)).to.equal('หนึ่งล้านเอ็ดบาทถ้วน')
		expect(ThaiBahtText(11000000)).to.equal('สิบเอ็ดล้านบาทถ้วน')
		expect(ThaiBahtText(11000001)).to.equal('สิบเอ็ดล้านเอ็ดบาทถ้วน')
		expect(ThaiBahtText(21000001)).to.equal('ยี่สิบเอ็ดล้านเอ็ดบาทถ้วน')
		expect(ThaiBahtText(1000000000)).to.equal('หนึ่งพันล้านบาทถ้วน')
		expect(ThaiBahtText(1000000000000)).to.equal('หนึ่งล้านล้านบาทถ้วน')
		expect(ThaiBahtText(1000000000001)).to.equal('หนึ่งล้านล้านเอ็ดบาทถ้วน')
		expect(ThaiBahtText(1000001000000)).to.equal('หนึ่งล้านเอ็ดล้านบาทถ้วน')
		expect(ThaiBahtText(1001000000001)).to.equal('หนึ่งล้านหนึ่งพันล้านเอ็ดบาทถ้วน')
		expect(ThaiBahtText(1001000001001)).to.equal('หนึ่งล้านหนึ่งพันล้านหนึ่งพันเอ็ดบาทถ้วน')
		expect(ThaiBahtText(1000000000000000000)).to.equal('หนึ่งล้านล้านล้านบาทถ้วน')
		expect(ThaiBahtText(12345678988888.50)).to.equal(
			'สิบสองล้านสามแสนสี่หมื่นห้าพันหกร้อยเจ็ดสิบแปดล้านเก้าแสนแปดหมื่นแปดพันแปดร้อยแปดสิบแปดบาทห้าสิบสตางค์',
		)
	})

	it('should handle scientific notation and arbitrary-precision strings', () => {
		expect(ThaiBahtText('1e2')).to.equal('หนึ่งร้อยบาทถ้วน')
		expect(ThaiBahtText('1.2345e2')).to.equal('หนึ่งร้อยยี่สิบสามบาทสี่สิบห้าสตางค์')
		expect(ThaiBahtText('1e-1')).to.equal('สิบสตางค์')
		expect(ThaiBahtText(1e21)).to.equal('หนึ่งพันล้านล้านล้านบาทถ้วน')
		expect(ThaiBahtText('1000000000000000000000000')).to.equal('หนึ่งล้านล้านล้านล้านบาทถ้วน')
		expect(ThaiBahtText('9007199254740993')).to.equal(
			'เก้าพันเจ็ดล้านหนึ่งแสนเก้าหมื่นเก้าพันสองร้อยห้าสิบสี่ล้านเจ็ดแสนสี่หมื่นเก้าร้อยเก้าสิบสามบาทถ้วน',
		)
		expect(ThaiBahtText('99999999999999999999')).to.equal(
			'เก้าสิบเก้าล้านเก้าแสนเก้าหมื่นเก้าพันเก้าร้อยเก้าสิบเก้าล้านเก้าแสนเก้าหมื่นเก้าพันเก้าร้อยเก้าสิบเก้าล้านเก้าแสนเก้าหมื่นเก้าพันเก้าร้อยเก้าสิบเก้าบาทถ้วน',
		)
	})

	it('should convert complex numbers and Baht with Satang', () => {
		expect(ThaiBahtText(6321298)).to.equal('หกล้านสามแสนสองหมื่นหนึ่งพันสองร้อยเก้าสิบแปดบาทถ้วน')
		expect(ThaiBahtText(10034567)).to.equal('สิบล้านสามหมื่นสี่พันห้าร้อยหกสิบเจ็ดบาทถ้วน')
		expect(ThaiBahtText(20034567)).to.equal('ยี่สิบล้านสามหมื่นสี่พันห้าร้อยหกสิบเจ็ดบาทถ้วน')
		expect(ThaiBahtText(30034567.00)).to.equal('สามสิบล้านสามหมื่นสี่พันห้าร้อยหกสิบเจ็ดบาทถ้วน')
		expect(ThaiBahtText(11.25)).to.equal('สิบเอ็ดบาทยี่สิบห้าสตางค์')
		expect(ThaiBahtText(100.50)).to.equal('หนึ่งร้อยบาทห้าสิบสตางค์')
		expect(ThaiBahtText(567.01)).to.equal('ห้าร้อยหกสิบเจ็ดบาทหนึ่งสตางค์')
		expect(ThaiBahtText(123456789.999)).to.equal(
			'หนึ่งร้อยยี่สิบสามล้านสี่แสนห้าหมื่นหกพันเจ็ดร้อยแปดสิบเก้าบาทเก้าสิบเก้าสตางค์',
		)
	})
})
