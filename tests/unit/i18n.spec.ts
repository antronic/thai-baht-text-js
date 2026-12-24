/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect } from 'chai'
import createI18nFormatter, { thLocale } from '../../src/i18n/index'
import enBahtText, { enLocale, enNumberText } from '../../src/i18n/en'
import jaBahtText, { jaLocale, jaNumberText } from '../../src/i18n/ja'
import loBahtText, { loLocale, loNumberText } from '../../src/i18n/lo'
import zhBahtText, { zhLocale, zhNumberText } from '../../src/i18n/zh'

describe('Subpath: thai-baht-text/i18n/en (English)', () => {
	it('should format Thai Baht and custom currencies cleanly', () => {
		expect(enBahtText(0)).to.equal('Zero Baht Only')
		expect(enBahtText(0, { zeroText: '' })).to.equal('')
		expect(enBahtText(0, { currency: { whole: '' } })).to.equal('Zero Baht')
		expect(enBahtText(1)).to.equal('One Baht Only')
		expect(enBahtText(0.01)).to.equal('One Satang')
		expect(enBahtText(10050)).to.equal('Ten Thousand Fifty Baht Only')
		expect(enBahtText(-10050)).to.equal('Minus Ten Thousand Fifty Baht Only')
		expect(enBahtText(Number.MAX_SAFE_INTEGER)).to.equal(enBahtText(String(Number.MAX_SAFE_INTEGER)))
		expect(enBahtText(10050, { britishAnd: true })).to.equal('Ten Thousand and Fifty Baht Only')
		expect(enBahtText(101, { britishAnd: true })).to.equal('One Hundred and One Baht Only')
		expect(enBahtText('895.75')).to.equal('Eight Hundred Ninety-Five Baht and Seventy-Five Satang')
		expect(enBahtText('895.75', { hyphenate: false })).to.equal('Eight Hundred Ninety Five Baht and Seventy Five Satang')
		expect(enBahtText('20.30', { hyphenate: false })).to.equal('Twenty Baht and Thirty Satang')
		expect(enBahtText(-250.5)).to.equal('Minus Two Hundred Fifty Baht and Fifty Satang')
		expect(enBahtText(1000000n)).to.equal('One Million Baht Only')
		expect(enBahtText(100.255, { rounding: 'half-up' })).to.equal('One Hundred Baht and Twenty-Six Satang')
		expect(enBahtText(100, { caseStyle: 'lower' })).to.equal('one hundred baht only')
		expect(enBahtText(100, { caseStyle: 'upper' })).to.equal('ONE HUNDRED BAHT ONLY')
		expect(enBahtText(100, { caseStyle: 'sentence' })).to.equal('One hundred baht only')
		expect(enBahtText(0, { zeroText: '', caseStyle: 'sentence' })).to.equal('')

		// Singular/plural custom currency
		const usd = { primary: 'Dollar', primaryPlural: 'Dollars', secondary: 'Cent', secondaryPlural: 'Cents', whole: 'Only' }
		expect(enBahtText(1, { currency: usd })).to.equal('One Dollar Only')
		expect(enBahtText(2.01, { currency: usd })).to.equal('Two Dollars and One Cent')
		expect(enBahtText(2.25, { currency: usd })).to.equal('Two Dollars and Twenty-Five Cents')
		expect(enBahtText(0, { currency: usd })).to.equal('Zero Dollars Only')
	})

	it('should format plain English numbers and enforce limits/validation', () => {
		expect(enNumberText(0)).to.equal('Zero')
		expect(enNumberText(10050)).to.equal('Ten Thousand Fifty')
		expect(enNumberText(-10050)).to.equal('Minus Ten Thousand Fifty')
		expect(enNumberText('100.50')).to.equal('One Hundred Point Five Zero')
		expect(enNumberText(-3.14)).to.equal('Minus Three Point One Four')
		expect(enNumberText('-0.00')).to.equal('Zero Point Zero Zero')
		expect(enNumberText(120, { britishAnd: true, caseStyle: 'lower' })).to.equal('one hundred and twenty')
		expect(() => enBahtText('1' + '0'.repeat(66))).to.throw(RangeError)
		expect(() => enBahtText(10, { caseStyle: 'bad' as any })).to.throw(RangeError)
	})
})

describe('Subpath: thai-baht-text/i18n/zh (Chinese)', () => {
	it('should handle exact 零 zero-elision, Simplified, Traditional, and Financial 大写', () => {
		expect(zhBahtText(0)).to.equal('零泰铢整')
		expect(zhBahtText(0, { script: 'traditional' })).to.equal('零泰銖整')
		expect(zhBahtText(10)).to.equal('十泰铢整')
		expect(zhBahtText(11)).to.equal('十一泰铢整')
		expect(zhBahtText(10, { variant: 'financial' })).to.equal('壹拾泰铢整')
		expect(zhBahtText(110)).to.equal('一百一十泰铢整')
		expect(zhBahtText(1001)).to.equal('一千零一泰铢整')
		expect(zhBahtText(1010)).to.equal('一千零一十泰铢整')
		expect(zhBahtText(10050)).to.equal('一万零五十泰铢整')
		expect(zhBahtText(10005)).to.equal('一万零五泰铢整')
		expect(zhBahtText(10500)).to.equal('一万零五百泰铢整')
		expect(zhBahtText(100000000)).to.equal('一亿泰铢整')
		expect(zhBahtText(100000005)).to.equal('一亿零五泰铢整')
		expect(zhBahtText(100005000)).to.equal('一亿零五千泰铢整')
		expect(zhBahtText(1000000000000)).to.equal('一兆泰铢整')
		expect(zhBahtText(1000000000005)).to.equal('一兆零五泰铢整')
		expect(zhBahtText(1000100000000)).to.equal('一兆零一亿泰铢整')
		expect(zhBahtText(Number.MAX_SAFE_INTEGER)).to.equal(zhBahtText(String(Number.MAX_SAFE_INTEGER)))
		expect(zhBahtText(-10050)).to.equal('负一万零五十泰铢整')
		expect(zhBahtText(-10050, { script: 'traditional' })).to.equal('負一萬零五十泰銖整')
		expect(zhBahtText('100000005')).to.equal('一亿零五泰铢整')
		expect(zhBahtText('100005000')).to.equal('一亿零五千泰铢整')
		expect(zhBahtText('895.75')).to.equal('八百九十五泰铢七十五萨当')
		expect(zhBahtText('895.75', { script: 'traditional' })).to.equal('八百九十五泰銖七十五薩當')
		expect(zhBahtText(10050, { variant: 'financial' })).to.equal('壹万零伍拾泰铢整')
		expect(zhBahtText(1234, { variant: 'financial', script: 'traditional' })).to.equal('壹仟貳佰參拾肆泰銖整')
		expect(zhBahtText(-250.5)).to.equal('负二百五十泰铢五十萨当')
		expect(zhBahtText(-250.5, { script: 'traditional' })).to.equal('負二百五十泰銖五十薩當')
		expect(zhBahtText(0.05)).to.equal('五萨当')
	})

	it('should format plain Chinese numbers and validate options/bounds', () => {
		expect(zhNumberText(0)).to.equal('零')
		expect(zhNumberText(10050)).to.equal('一万零五十')
		expect(zhNumberText(-10050)).to.equal('负一万零五十')
		expect(zhNumberText('100.50')).to.equal('一百点五零')
		expect(zhNumberText('-3.14', { script: 'traditional' })).to.equal('負三點一四')
		expect(zhNumberText('-0.00')).to.equal('零点零零')
		expect(() => zhBahtText('1' + '0'.repeat(48))).to.throw(RangeError)
		expect(() => zhBahtText(10, { variant: 'bad' as any })).to.throw(RangeError)
		expect(() => zhBahtText(10, { script: 'bad' as any })).to.throw(RangeError)
	})
})

describe('Subpath: thai-baht-text/i18n/ja (Japanese)', () => {
	it('should format Japanese standard kanji and formal daiji (大字)', () => {
		expect(jaBahtText(0)).to.equal('零バーツ')
		expect(jaBahtText(10)).to.equal('十バーツ')
		expect(jaBahtText(100)).to.equal('百バーツ')
		expect(jaBahtText(1000)).to.equal('千バーツ')
		expect(jaBahtText(1111)).to.equal('千百十一バーツ')
		expect(jaBahtText(10000)).to.equal('一万バーツ')
		expect(jaBahtText(10050)).to.equal('一万五十バーツ')
		expect(jaBahtText(10000000)).to.equal('一千万バーツ')
		expect(jaBahtText(10001000)).to.equal('一千万一千バーツ')
		expect(jaBahtText(100000000)).to.equal('一億バーツ')
		expect(jaBahtText(1000000000000)).to.equal('一兆バーツ')
		expect(jaBahtText(Number.MAX_SAFE_INTEGER)).to.equal(jaBahtText(String(Number.MAX_SAFE_INTEGER)))
		expect(jaBahtText(-10050)).to.equal('マイナス一万五十バーツ')
		expect(jaBahtText('10050')).to.equal('一万五十バーツ')
		expect(jaBahtText('895.75')).to.equal('八百九十五バーツ七十五サタン')
		expect(jaBahtText(-250.5)).to.equal('マイナス二百五十バーツ五十サタン')
		expect(jaBahtText(0.25)).to.equal('二十五サタン')
		expect(jaBahtText(10050, { financial: true })).to.equal('壱萬五拾バーツ')
		expect(jaBahtText(123, { currency: { primary: '円', whole: '也' } })).to.equal('百二十三円也')
		expect(jaNumberText(0)).to.equal('零')
		expect(jaNumberText(10050)).to.equal('一万五十')
		expect(jaNumberText(-10050)).to.equal('マイナス一万五十')
		expect(jaNumberText('100.50')).to.equal('百点五零')
		expect(jaNumberText(-3.14)).to.equal('マイナス三点一四')
		expect(jaNumberText('-0.00')).to.equal('零点零零')
		expect(() => jaBahtText('1' + '0'.repeat(48))).to.throw(RangeError)
	})
})

describe('Subpath: thai-baht-text/i18n/lo (Lao)', () => {
	it('should format Lao 6-digit Royal cycle with ຊາວ and ເອັດ rules', () => {
		expect(loBahtText(0)).to.equal('ສູນບາດຖ້ວນ')
		expect(loBahtText(1)).to.equal('ໜຶ່ງບາດຖ້ວນ')
		expect(loBahtText(10)).to.equal('ສິບບາດຖ້ວນ')
		expect(loBahtText(11)).to.equal('ສິບເອັດບາດຖ້ວນ')
		expect(loBahtText(20)).to.equal('ຊາວບາດຖ້ວນ')
		expect(loBahtText(21)).to.equal('ຊາວເອັດບາດຖ້ວນ')
		expect(loBahtText(101)).to.equal('ໜຶ່ງຮ້ອຍເອັດບາດຖ້ວນ')
		expect(loBahtText(10050)).to.equal('ໜຶ່ງໝື່ນຫ້າສິບບາດຖ້ວນ')
		expect(loBahtText('21.25')).to.equal('ຊາວເອັດບາດຊາວຫ້າສະຕາງ')
		expect(loBahtText(1000001)).to.equal('ໜຶ່ງລ້ານເອັດບາດຖ້ວນ')
		expect(loBahtText(1000000000000)).to.equal('ໜຶ່ງລ້ານລ້ານບາດຖ້ວນ')
		expect(loBahtText(-10050)).to.equal('ລົບໜຶ່ງໝື່ນຫ້າສິບບາດຖ້ວນ')
		expect(loBahtText('1000000000001')).to.equal('ໜຶ່ງລ້ານລ້ານເອັດບາດຖ້ວນ')
		expect(loBahtText(0, { zeroText: '' })).to.equal('')
		expect(loBahtText(-250.5)).to.equal('ລົບສອງຮ້ອຍຫ້າສິບບາດຫ້າສິບສະຕາງ')
		expect(loBahtText(0.05)).to.equal('ຫ້າສະຕາງ')
		expect(loBahtText(100000, { currency: { primary: 'ກີບ', secondary: 'ອັດ' } })).to.equal('ໜຶ່ງແສນກີບຖ້ວນ')
		expect(loNumberText(0)).to.equal('ສູນ')
		expect(loNumberText('100.50')).to.equal('ໜຶ່ງຮ້ອຍຈຸດຫ້າສູນ')
		expect(loNumberText('-3.14')).to.equal('ລົບສາມຈຸດໜຶ່ງສີ່')
		expect(loNumberText('-0.00')).to.equal('ສູນຈຸດສູນສູນ')
	})
})

describe('Subpath: thai-baht-text/i18n (createI18nFormatter)', () => {
	it('should dispatch cleanly across imported locale packs with zero global state', () => {
		const fmt = createI18nFormatter({
			th: thLocale,
			en: enLocale,
			zh: zhLocale,
			ja: jaLocale,
			lo: loLocale,
		})

		expect(fmt.locales).to.deep.equal(['th', 'en', 'zh', 'ja', 'lo'])
		expect(fmt(10050, 'th')).to.equal('หนึ่งหมื่นห้าสิบบาทถ้วน')
		expect(fmt(10050, 'en')).to.equal('Ten Thousand Fifty Baht Only')
		expect(fmt(10050, 'zh')).to.equal('一万零五十泰铢整')
		expect(fmt(10050, 'ja')).to.equal('一万五十バーツ')
		expect(fmt(10050, 'lo')).to.equal('ໜຶ່ງໝື່ນຫ້າສິບບາດຖ້ວນ')

		expect(fmt.number('100.50', 'th')).to.equal('หนึ่งร้อยจุดห้าศูนย์')
		expect(fmt.number('100.50', 'en')).to.equal('One Hundred Point Five Zero')
		expect(fmt.number('100.50', 'zh')).to.equal('一百点五零')
		expect(fmt.number('100.50', 'ja')).to.equal('百点五零')
		expect(fmt.number('100.50', 'lo')).to.equal('ໜຶ່ງຮ້ອຍຈຸດຫ້າສູນ')

		expect(() => fmt(100, 'fr' as any)).to.throw(RangeError)
	})
})
