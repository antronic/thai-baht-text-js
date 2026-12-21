import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dist = resolve(root, 'dist')

function run(bin, args) {
	execFileSync(bin, args, { cwd: root, stdio: 'inherit' })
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

// Mirror declarations at dist root for legacy TypeScript resolvers.
copyFileSync(resolve(dist, 'cjs', 'thai-baht-text.d.ts'), resolve(dist, 'thai-baht-text.d.ts'))

// 3. Build standalone UMD bundle (works in browsers <script>, CommonJS require(), and bundlers).
const esmSource = readFileSync(resolve(dist, 'esm', 'thai-baht-text.js'), 'utf8')
	.replace(/^export\s+default\s+ThaiBahtText;?\s*$/gm, '')
	.replace(/^export\s+const\s+THBText\s*=\s*ThaiBahtText;?\s*$/gm, '')
	.replace(/^export\s+function\s+ThaiBahtText/gm, 'function ThaiBahtText')
	.replace(/^\/\/#\s*sourceMappingURL=.*$/gm, '')
	.trim()

const umdBundle = `/*! thai-baht-text | MIT License | https://github.com/antronic/thai-baht-text-js */
(function (root, factory) {
  var api = factory();
  api.ThaiBahtText = api;
  api.THBText = api;
  api.default = api;
  if (typeof module !== 'undefined' && module && typeof module.exports !== 'undefined') {
    module.exports = api;
  } else {
    root.ThaiBahtText = api;
    root.THBText = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function () {
  'use strict';
${esmSource.split('\n').map((line) => (line ? '  ' + line : '')).join('\n')}
  return ThaiBahtText;
});
`

const umdPath = resolve(dist, 'thai-baht-text.js')
const minPath = resolve(dist, 'thai-baht-text.min.js')
writeFileSync(umdPath, umdBundle, 'utf8')

// 4. Minify UMD bundle with terser (compress + toplevel mangling inside factory).
run('terser', [
	umdPath,
	'--compress', 'passes=2',
	'--mangle',
	'--comments', '/^!/',
	'--source-map', "url='thai-baht-text.min.js.map'",
	'-o', minPath,
])

console.log('Built dist/cjs, dist/esm, dist/thai-baht-text.js, and dist/thai-baht-text.min.js')
