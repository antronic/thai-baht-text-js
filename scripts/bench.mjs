import { performance } from 'node:perf_hooks'
import ThaiBahtText from '../dist/esm/thai-baht-text.js'
import ThaiNumberText from '../dist/esm/number.js'
import { createThaiBahtText } from '../dist/esm/cache.js'
import { parseThaiBahtDecimal, parseThaiBahtText } from '../dist/esm/parse.js'
import { enBahtText } from '../dist/esm/i18n/en.js'
import { zhBahtText } from '../dist/esm/i18n/zh.js'
import { jaBahtText } from '../dist/esm/i18n/ja.js'
import { loBahtText } from '../dist/esm/i18n/lo.js'

function bench(label, iterations, fn) {
	// Warmup
	for (let i = 0; i < Math.min(20000, iterations); i += 1) {
		fn(i)
	}
	const t0 = performance.now()
	let acc = 0
	for (let i = 0; i < iterations; i += 1) {
		const out = fn(i)
		acc += typeof out === 'string' ? out.length : out
	}
	const dt = performance.now() - t0
	const ops = Math.round(iterations / (dt / 1000))
	console.log(`  ${label.padEnd(44)} ${ops.toLocaleString().padStart(12)} ops/sec  (${dt.toFixed(1).padStart(6)} ms, checksum=${acc})`)
	return ops
}

const mixedInputs = [0, 1, 11, 21, 10050, 895.75, -250.5, 12345678988888.5, '9007199254740993', '10000000000000001']
const intInputs = [1, 11, 21, 100, 101, 10050, 250000, 1000000, 12345678, 999999999]
const floatInputs = [0.01, 0.25, 12.5, 895.75, -250.5, 10050.25, 123456.78, 9876543.21, 12345678988888.5, 0.29]
const hotInputs = Array.from({ length: 20 }, (_, i) => (i + 1) * 125.5)
const skewedInputs = Array.from({ length: 10000 }, (_, i) =>
	i % 5 === 0 ? `${100000 + i}.${String(i % 100).padStart(2, '0')}` : hotInputs[i % hotInputs.length],
)
const uniqueStrings = Array.from({ length: 50000 }, (_, i) => `${10000 + i}.${String(i % 100).padStart(2, '0')}`)

const thaiSamples = [
	'หนึ่งหมื่นห้าสิบบาทถ้วน',
	'แปดร้อยเก้าสิบห้าบาทเจ็ดสิบห้าสตางค์',
	'ลบสองร้อยห้าสิบบาทห้าสิบสตางค์',
	'หนึ่งล้านสองแสนสามหมื่นสี่พันห้าร้อยหกสิบเจ็ดบาทแปดสิบเก้าสตางค์',
	'หนึ่งร้อยเอ็ดบาทถ้วน',
	'ยี่สิบเอ็ดสตางค์',
]

const cachedQuickLru = createThaiBahtText({ cache: { maxSize: 1024 } })

console.log(`thai-baht-text v2.2.0 Benchmark — Node ${process.version}\n`)

bench('ThaiBahtText (mixed 10-case, stateless)', 500000, (i) => ThaiBahtText(mixedInputs[i % mixedInputs.length]))
bench('ThaiBahtText (safe ints, stateless)', 500000, (i) => ThaiBahtText(intInputs[i % intInputs.length]))
bench('ThaiBahtText (floats 2dp, stateless)', 500000, (i) => ThaiBahtText(floatInputs[i % floatInputs.length]))
bench('ThaiBahtText (unique 50k strings, 0% hit)', 500000, (i) => ThaiBahtText(uniqueStrings[i % uniqueStrings.length]))
bench('createThaiBahtText (hot 20 items, QuickLRU)', 500000, (i) => cachedQuickLru(hotInputs[i % hotInputs.length]))
bench('createThaiBahtText (skewed 80/20, QuickLRU)', 500000, (i) => cachedQuickLru(skewedInputs[i % skewedInputs.length]))
bench('ThaiNumberText (safe ints, ./number)', 500000, (i) => ThaiNumberText(intInputs[i % intInputs.length]))
bench('parseThaiBahtDecimal (TH -> exact string)', 500000, (i) => parseThaiBahtDecimal(thaiSamples[i % thaiSamples.length]))
bench('parseThaiBahtText (TH -> safe number)', 500000, (i) => parseThaiBahtText(thaiSamples[i % thaiSamples.length]))
bench('enBahtText (i18n/en)', 500000, (i) => enBahtText(intInputs[i % intInputs.length]))
bench('zhBahtText (i18n/zh)', 500000, (i) => zhBahtText(intInputs[i % intInputs.length]))
bench('jaBahtText (i18n/ja)', 500000, (i) => jaBahtText(intInputs[i % intInputs.length]))
bench('loBahtText (i18n/lo)', 500000, (i) => loBahtText(intInputs[i % intInputs.length]))
