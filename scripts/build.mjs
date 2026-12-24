import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { brotliCompressSync, constants as zlibConstants, gzipSync } from 'node:zlib'
import { minify } from 'terser'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dist = resolve(root, 'dist')

function run(bin, args, cwd = root) {
	execFileSync(bin, args, { cwd, stdio: 'inherit' })
}

/** Strips ESM import/export syntax cleanly so internal shared modules can be stitched into standalone UMD bundles. */
function stripEsmModuleSyntax(source) {
	return source
		.replace(/^import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '')
		.replace(/^export\s+type\s+[\s\S]*?;?\s*$/gm, '')
		.replace(/^export\s+\{[^}]*\};?\s*$/gm, '')
		.replace(/^export\s+default\s+[\w$]+;?\s*$/gm, '')
		.replace(/^export\s+(?=(?:const|let|var|function|class)\s)/gm, '')
		.replace(/^\/\/#\s*sourceMappingURL=.*$/gm, '')
		.trim()
}

function indent(code) {
	return code
		.split('\n')
		.map((line) => (line ? '  ' + line : ''))
		.join('\n')
}

function measureBuf(buf) {
	return {
		raw: buf.length,
		gzip: gzipSync(buf, { level: 9 }).length,
		brotli: brotliCompressSync(buf, {
			params: { [zlibConstants.BROTLI_PARAM_QUALITY]: 11 },
		}).length,
	}
}

// 1. Clean output directory.
rmSync(dist, { recursive: true, force: true })
mkdirSync(resolve(dist, 'cjs'), { recursive: true })
mkdirSync(resolve(dist, 'esm'), { recursive: true })

// 2. Compile CommonJS + declarations and ES Module builds.
run('tsc', ['-p', 'tsconfig.json'])
run('tsc', ['-p', 'tsconfig.esm.json'])

// Mark dist/esm as ESM for Node.js module resolution.
writeFileSync(resolve(dist, 'esm', 'package.json'), JSON.stringify({ type: 'module' }, null, 2) + '\n')

// Mirror root declaration at dist/thai-baht-text.d.ts for legacy TypeScript resolvers.
copyFileSync(resolve(dist, 'cjs', 'thai-baht-text.d.ts'), resolve(dist, 'thai-baht-text.d.ts'))

// 3. Build ultra-minimal standalone root UMD bundle (ThaiBahtText + THBText only).
const normSrc = stripEsmModuleSyntax(readFileSync(resolve(dist, 'esm', 'shared', 'normalize.js'), 'utf8'))
const wordsSrc = stripEsmModuleSyntax(readFileSync(resolve(dist, 'esm', 'shared', 'thai-words.js'), 'utf8'))
const rootSrc = stripEsmModuleSyntax(readFileSync(resolve(dist, 'esm', 'thai-baht-text.js'), 'utf8'))

const umdRoot = `/*! thai-baht-text | MIT */
(function (root, factory) {
  var api = factory();
  api.ThaiBahtText = api.THBText = api.default = api;
  if (typeof module < 'u' && module && module.exports) {
    module.exports = api;
  } else {
    root.ThaiBahtText = root.THBText = api;
  }
})(typeof globalThis < 'u' ? globalThis : this, function () {
  'use strict';
${indent(normSrc)}
${indent(wordsSrc)}
${indent(rootSrc)}
  return ThaiBahtText;
});
`

const umdPath = resolve(dist, 'thai-baht-text.js')
const minPath = resolve(dist, 'thai-baht-text.min.js')
writeFileSync(umdPath, umdRoot, 'utf8')

// 4. Build standalone reverse-parser UMD bundle (dist/parse.min.js) for browser CDN users.
const parseSrc = stripEsmModuleSyntax(readFileSync(resolve(dist, 'esm', 'parse.js'), 'utf8'))
const umdParse = `/*! thai-baht-text/parse | MIT */
(function (root, factory) {
  var api = factory();
  if (typeof module < 'u' && module && module.exports) {
    module.exports = api;
  } else {
    Object.assign(root, api);
  }
})(typeof globalThis < 'u' ? globalThis : this, function () {
  'use strict';
${indent(parseSrc)}
  return {
    default: parseThaiBahtText,
    parseThaiBahtText: parseThaiBahtText,
    parseThaiBahtDecimal: parseThaiBahtDecimal,
    parseThaiNumberText: parseThaiNumberText
  };
});
`

const parseUmdPath = resolve(dist, 'parse.js')
const parseMinPath = resolve(dist, 'parse.min.js')
writeFileSync(parseUmdPath, umdParse, 'utf8')

// 5. Minify standalone UMD bundles with terser (3-pass compress + mangle) using relative source map paths.
for (const [srcFile, outFile, mapName] of [
	['thai-baht-text.js', 'thai-baht-text.min.js', 'thai-baht-text.min.js.map'],
	['parse.js', 'parse.min.js', 'parse.min.js.map'],
]) {
	run(resolve(root, 'node_modules', '.bin', 'terser'), [
		srcFile,
		'--ecma', '2015',
		'--compress', 'passes=3,pure_getters=true,inline=3',
		'--mangle',
		'--comments', '/^!/',
		'--source-map', `url='${mapName}'`,
		'-o', outFile,
	], dist)
}

// 6. Measure & enforce strict minified brotli size budgets across all entrypoints.
const budgets = [
	{ label: 'root UMD (dist/thai-baht-text.min.js)', path: minPath, preMin: true, maxBrotli: 1750 },
	{ label: 'parse UMD (dist/parse.min.js)', path: parseMinPath, preMin: true, maxBrotli: 1500 },
	{ label: 'subpath ./number (min ESM)', path: resolve(dist, 'esm', 'number.js'), preMin: false, maxBrotli: 600 },
	{ label: 'subpath ./numerals (min ESM)', path: resolve(dist, 'esm', 'numerals.js'), preMin: false, maxBrotli: 350 },
	{ label: 'subpath ./cache (min ESM)', path: resolve(dist, 'esm', 'cache.js'), preMin: false, maxBrotli: 650 },
	{ label: 'subpath ./i18n (min ESM)', path: resolve(dist, 'esm', 'i18n', 'index.js'), preMin: false, maxBrotli: 450 },
	{ label: 'subpath ./i18n/en (min ESM)', path: resolve(dist, 'esm', 'i18n', 'en.js'), preMin: false, maxBrotli: 1400 },
	{ label: 'subpath ./i18n/zh (min ESM)', path: resolve(dist, 'esm', 'i18n', 'zh.js'), preMin: false, maxBrotli: 1500 },
	{ label: 'subpath ./i18n/ja (min ESM)', path: resolve(dist, 'esm', 'i18n', 'ja.js'), preMin: false, maxBrotli: 1300 },
	{ label: 'subpath ./i18n/lo (min ESM)', path: resolve(dist, 'esm', 'i18n', 'lo.js'), preMin: false, maxBrotli: 900 },
]

console.log('\nBundle & Entrypoint Size Report (minified):')
let exceeded = false
for (const entry of budgets) {
	let buf
	if (entry.preMin) {
		buf = readFileSync(entry.path)
	} else {
		const code = readFileSync(entry.path, 'utf8')
		const res = await minify(code, { module: true, compress: { passes: 3 }, mangle: true })
		buf = Buffer.from(res.code || '', 'utf8')
	}
	const m = measureBuf(buf)
	const status = m.brotli <= entry.maxBrotli ? 'OK' : 'OVER BUDGET'
	if (m.brotli > entry.maxBrotli) exceeded = true
	const rawCol = String(m.raw).padStart(5)
	const gzipCol = String(m.gzip).padStart(4)
	const brCol = String(m.brotli).padStart(4)
	console.log(`  ${entry.label.padEnd(38)} min: ${rawCol} B | gzip: ${gzipCol} B | brotli: ${brCol} B / ${entry.maxBrotli} B [${status}]`)
}

if (exceeded) {
	throw new Error('One or more entrypoints exceeded their brotli size budget!')
}

console.log('\nBuilt dist/cjs, dist/esm, dist/thai-baht-text.min.js, and dist/parse.min.js cleanly.')
