import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { describe, it } from 'node:test'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'
import esmDefault, { THBText as esmAlias, ThaiBahtText as esmNamed } from '../../dist/esm/thai-baht-text.js'
import esmNumber from '../../dist/esm/number.js'
import { fromThaiNumerals as esmFromThai, toThaiNumerals as esmToThai } from '../../dist/esm/numerals.js'
import esmCreateCache, { createCachedConverter as esmCachedConv } from '../../dist/esm/cache.js'
import esmParse, {
	parseThaiBahtDecimal as esmParseDecimal,
	parseThaiNumberText as esmParseNumber,
} from '../../dist/esm/parse.js'
import esmI18n, { thLocale as esmThLocale } from '../../dist/esm/i18n/index.js'
import esmEn, { enLocale as esmEnLocale } from '../../dist/esm/i18n/en.js'
import esmZh, { zhLocale as esmZhLocale } from '../../dist/esm/i18n/zh.js'
import esmJa, { jaLocale as esmJaLocale } from '../../dist/esm/i18n/ja.js'
import esmLo, { loLocale as esmLoLocale } from '../../dist/esm/i18n/lo.js'

const require = createRequire(import.meta.url)
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const cjsDefault = require('../../dist/thai-baht-text.min.js')
const { ThaiBahtText: cjsNamed, THBText: cjsAlias } = cjsDefault

describe('dist bundles (CJS, ESM, Subpaths, UMD global)', () => {
	it('exports identical root functions across CJS default, CJS named, and ESM', () => {
		assert.equal(typeof cjsDefault, 'function')
		assert.equal(cjsNamed, cjsDefault)
		assert.equal(cjsAlias, cjsDefault)
		assert.equal(cjsDefault.default, cjsDefault)
		assert.equal(typeof esmDefault, 'function')
		assert.equal(esmNamed, esmDefault)
		assert.equal(esmAlias, esmDefault)
	})

	it('registers browser globals in standalone UMD bundles (root & parse)', () => {
		const rootCode = readFileSync(resolve(root, 'dist/thai-baht-text.min.js'), 'utf8')
		const sandbox = {}
		sandbox.globalThis = sandbox
		vm.runInNewContext(rootCode, sandbox)
		assert.equal(typeof sandbox.ThaiBahtText, 'function')
		assert.equal(sandbox.THBText, sandbox.ThaiBahtText)
		assert.equal(sandbox.ThaiBahtText(10050), 'หนึ่งหมื่นห้าสิบบาทถ้วน')
		assert.equal(sandbox.ThaiBahtText(0, { zeroText: 'ศูนย์บาทถ้วน' }), 'ศูนย์บาทถ้วน')

		const parseCode = readFileSync(resolve(root, 'dist/parse.min.js'), 'utf8')
		vm.runInNewContext(parseCode, sandbox)
		assert.equal(typeof sandbox.parseThaiBahtText, 'function')
		assert.equal(typeof sandbox.parseThaiBahtDecimal, 'function')
		assert.equal(typeof sandbox.parseThaiNumberText, 'function')
		assert.equal(sandbox.parseThaiBahtText('หนึ่งหมื่นห้าสิบบาทถ้วน'), 10050)
		assert.equal(sandbox.parseThaiBahtDecimal('หนึ่งหมื่นล้านล้านเอ็ดบาทถ้วน'), '10000000000000001')
	})

	it('matches all core, edge-case, negative, scientific, BigInt, and precision expectations', () => {
		const cases = [
			[0, ''],
			[-0, ''],
			[0n, ''],
			['0.00', ''],
			[0.001, ''],
			[0.009, ''],
			[-0.001, ''],
			['1e-7', ''],
			[0.01, 'หนึ่งสตางค์'],
			['.5', 'ห้าสิบสตางค์'],
			['-.5', 'ลบห้าสิบสตางค์'],
			[0.255, 'ยี่สิบห้าสตางค์'],
			[0.999, 'เก้าสิบเก้าสตางค์'],
			[1, 'หนึ่งบาทถ้วน'],
			[' 100 ', 'หนึ่งร้อยบาทถ้วน'],
			['+100', 'หนึ่งร้อยบาทถ้วน'],
			['123.', 'หนึ่งร้อยยี่สิบสามบาทถ้วน'],
			['000123.45', 'หนึ่งร้อยยี่สิบสามบาทสี่สิบห้าสตางค์'],
			[11, 'สิบเอ็ดบาทถ้วน'],
			[21, 'ยี่สิบเอ็ดบาทถ้วน'],
			[101, 'หนึ่งร้อยเอ็ดบาทถ้วน'],
			[-1, 'ลบหนึ่งบาทถ้วน'],
			[-0.25, 'ลบยี่สิบห้าสตางค์'],
			['-1234.56', 'ลบหนึ่งพันสองร้อยสามสิบสี่บาทห้าสิบหกสตางค์'],
			[1000000, 'หนึ่งล้านบาทถ้วน'],
			[1000001, 'หนึ่งล้านเอ็ดบาทถ้วน'],
			[11000000, 'สิบเอ็ดล้านบาทถ้วน'],
			[21000001, 'ยี่สิบเอ็ดล้านเอ็ดบาทถ้วน'],
			[1000000000000, 'หนึ่งล้านล้านบาทถ้วน'],
			[1000001000000, 'หนึ่งล้านเอ็ดล้านบาทถ้วน'],
			[12345678988888.5, 'สิบสองล้านสามแสนสี่หมื่นห้าพันหกร้อยเจ็ดสิบแปดล้านเก้าแสนแปดหมื่นแปดพันแปดร้อยแปดสิบแปดบาทห้าสิบสตางค์'],
			['1e2', 'หนึ่งร้อยบาทถ้วน'],
			['1.2345e2', 'หนึ่งร้อยยี่สิบสามบาทสี่สิบห้าสตางค์'],
			['1e-1', 'สิบสตางค์'],
			[1e21, 'หนึ่งพันล้านล้านล้านบาทถ้วน'],
			['1000000000000000000000000', 'หนึ่งล้านล้านล้านล้านบาทถ้วน'],
			[9007199254740993n, 'เก้าพันเจ็ดล้านหนึ่งแสนเก้าหมื่นเก้าพันสองร้อยห้าสิบสี่ล้านเจ็ดแสนสี่หมื่นเก้าร้อยเก้าสิบสามบาทถ้วน'],
			['9007199254740993', 'เก้าพันเจ็ดล้านหนึ่งแสนเก้าหมื่นเก้าพันสองร้อยห้าสิบสี่ล้านเจ็ดแสนสี่หมื่นเก้าร้อยเก้าสิบสามบาทถ้วน'],
			['99999999999999999999', 'เก้าสิบเก้าล้านเก้าแสนเก้าหมื่นเก้าพันเก้าร้อยเก้าสิบเก้าล้านเก้าแสนเก้าหมื่นเก้าพันเก้าร้อยเก้าสิบเก้าล้านเก้าแสนเก้าหมื่นเก้าพันเก้าร้อยเก้าสิบเก้าบาทถ้วน'],
		]

		for (const [input, expected] of cases) {
			assert.equal(cjsDefault(input), expected, `CJS failed for ${String(input)}`)
			assert.equal(esmDefault(input), expected, `ESM failed for ${String(input)}`)
		}
	})

	it('verifies all ESM and CJS subpath entrypoints', () => {
		// ESM subpaths
		assert.equal(esmNumber('100.50'), 'หนึ่งร้อยจุดห้าศูนย์')
		assert.equal(esmToThai('1,250.50'), '๑,๒๕๐.๕๐')
		assert.equal(esmFromThai('๑,๒๕๐.๕๐'), '1,250.50')

		const cached = esmCreateCache({ zeroText: 'ศูนย์บาทถ้วน', cache: { maxSize: 32 } })
		assert.equal(cached(0), 'ศูนย์บาทถ้วน')
		assert.equal(cached(10050), 'หนึ่งหมื่นห้าสิบบาทถ้วน')
		assert.equal(cached.size, 2)

		const cachedParse = esmCachedConv(esmParseDecimal, { maxSize: 16 })
		assert.equal(cachedParse('หนึ่งหมื่นห้าสิบบาทถ้วน'), '10050')

		assert.equal(esmParse('แปดร้อยเก้าสิบห้าบาทเจ็ดสิบห้าสตางค์'), 895.75)
		assert.equal(esmParseDecimal('หนึ่งหมื่นล้านล้านเอ็ดบาทถ้วน'), '10000000000000001')
		assert.equal(esmParseNumber('หนึ่งร้อยจุดห้าศูนย์'), '100.50')

		assert.equal(esmEn(10050), 'Ten Thousand Fifty Baht Only')
		assert.equal(esmZh(10050), '一万零五十泰铢整')
		assert.equal(esmJa(10050), '一万五十バーツ')
		assert.equal(esmLo(10050), 'ໜຶ່ງໝື່ນຫ້າສິບບາດຖ້ວນ')

		const fmt = esmI18n({ th: esmThLocale, en: esmEnLocale, zh: esmZhLocale, ja: esmJaLocale, lo: esmLoLocale })
		assert.equal(fmt(10050, 'th'), 'หนึ่งหมื่นห้าสิบบาทถ้วน')
		assert.equal(fmt(10050, 'en'), 'Ten Thousand Fifty Baht Only')
		assert.equal(fmt(10050, 'zh', { variant: 'financial' }), '壹万零伍拾泰铢整')
		assert.equal(fmt(10050, 'ja', { financial: true }), '壱萬五拾バーツ')
		assert.equal(fmt(10050, 'lo'), 'ໜຶ່ງໝື່ນຫ້າສິບບາດຖ້ວນ')

		// CJS subpaths
		const cjsParse = require('../../dist/cjs/parse.js')
		const cjsEn = require('../../dist/cjs/i18n/en.js')
		const cjsZh = require('../../dist/cjs/i18n/zh.js')
		const cjsJa = require('../../dist/cjs/i18n/ja.js')
		const cjsLo = require('../../dist/cjs/i18n/lo.js')
		const cjsNumber = require('../../dist/cjs/number.js')
		const cjsNumerals = require('../../dist/cjs/numerals.js')
		const cjsCache = require('../../dist/cjs/cache.js')
		assert.equal(cjsParse.parseThaiBahtText('หนึ่งหมื่นห้าสิบบาทถ้วน'), 10050)
		assert.equal(cjsEn.enBahtText(10050), 'Ten Thousand Fifty Baht Only')
		assert.equal(cjsZh.zhBahtText(10050), '一万零五十泰铢整')
		assert.equal(cjsJa.jaBahtText(10050), '一万五十バーツ')
		assert.equal(cjsLo.loBahtText(10050), 'ໜຶ່ງໝື່ນຫ້າສິບບາດຖ້ວນ')
		assert.equal(cjsNumber.ThaiNumberText(100.5), 'หนึ่งร้อยจุดห้า')
		assert.equal(cjsNumerals.toThaiNumerals(2026), '๒๐๒๖')
		assert.equal(cjsCache.createThaiBahtText({ cache: true })(100), 'หนึ่งร้อยบาทถ้วน')
	})

	it('throws TypeError on invalid inputs and RangeError on safety-limit violations', () => {
		const bad = ['000e', '10a', '', '   ', '\t\n', '0x10', '0b101', '0o10', '1,000', NaN, Infinity, -Infinity, 'Infinity', null, undefined, true, false, [], {}, Symbol('x')]
		for (const value of bad) {
			assert.throws(() => cjsDefault(value), TypeError)
			assert.throws(() => esmDefault(value), TypeError)
		}
		assert.throws(() => cjsDefault('1'.repeat(1001)), RangeError)
		assert.throws(() => cjsDefault('1e1001'), RangeError)
		assert.throws(() => cjsDefault('1e-1001'), RangeError)
	})
})
