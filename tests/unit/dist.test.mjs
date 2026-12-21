import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { describe, it } from 'node:test'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'
import esmDefault, { THBText as esmAlias, ThaiBahtText as esmNamed } from '../../dist/esm/thai-baht-text.js'

const require = createRequire(import.meta.url)
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const cjsDefault = require('../../dist/thai-baht-text.min.js')
const { ThaiBahtText: cjsNamed, THBText: cjsAlias } = cjsDefault

describe('dist bundles (CJS, ESM, UMD global)', () => {
	it('exports identical functions across CJS default, CJS named, and ESM', () => {
		assert.equal(typeof cjsDefault, 'function')
		assert.equal(cjsNamed, cjsDefault)
		assert.equal(cjsAlias, cjsDefault)
		assert.equal(cjsDefault.default, cjsDefault)
		assert.equal(typeof esmDefault, 'function')
		assert.equal(esmNamed, esmDefault)
		assert.equal(esmAlias, esmDefault)
	})

	it('registers globalThis.ThaiBahtText and globalThis.THBText in browser UMD mode', () => {
		const code = readFileSync(resolve(root, 'dist/thai-baht-text.min.js'), 'utf8')
		const sandbox = {}
		sandbox.globalThis = sandbox
		vm.runInNewContext(code, sandbox)
		assert.equal(typeof sandbox.ThaiBahtText, 'function')
		assert.equal(sandbox.THBText, sandbox.ThaiBahtText)
		assert.equal(sandbox.ThaiBahtText(10050), 'หนึ่งหมื่นห้าสิบบาทถ้วน')
	})

	it('matches all core, edge-case, negative, scientific, and precision expectations', () => {
		const cases = [
			[0, ''],
			[-0, ''],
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
			['9007199254740993', 'เก้าพันเจ็ดล้านหนึ่งแสนเก้าหมื่นเก้าพันสองร้อยห้าสิบสี่ล้านเจ็ดแสนสี่หมื่นเก้าร้อยเก้าสิบสามบาทถ้วน'],
			['99999999999999999999', 'เก้าสิบเก้าล้านเก้าแสนเก้าหมื่นเก้าพันเก้าร้อยเก้าสิบเก้าล้านเก้าแสนเก้าหมื่นเก้าพันเก้าร้อยเก้าสิบเก้าล้านเก้าแสนเก้าหมื่นเก้าพันเก้าร้อยเก้าสิบเก้าบาทถ้วน'],
		]

		for (const [input, expected] of cases) {
			assert.equal(cjsDefault(input), expected, `CJS failed for ${String(input)}`)
			assert.equal(esmDefault(input), expected, `ESM failed for ${String(input)}`)
		}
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
