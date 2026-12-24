/**
 * @module thai-baht-text/cache
 *
 * Opt-in bounded 2-generation QuickLRU cache wrapper for high-throughput
 * repeating or skewed workloads (POS, ERP, invoice batching).
 *
 * Zero mutable global state: every factory instance owns its own isolated cache.
 *
 * @license MIT
 */

import { ThaiBahtText, type ThaiBahtInput, type ThaiBahtTextOptions } from './thai-baht-text.ts'

export type { ThaiBahtInput, ThaiBahtTextOptions }

/** Bounded 2-generation QuickLRU cache configuration. */
export interface CacheOptions {
	/** Maximum cached entries across 2 generations (finite integer >= 1, default: `1024`). */
	maxSize?: number
	/** Skip caching string inputs longer than this length (finite integer >= 0, default: `64`). */
	maxKeyLength?: number
}

/** Configuration for {@link createThaiBahtText}. */
export interface CreateThaiBahtTextOptions extends ThaiBahtTextOptions {
	/** Enable opt-in bounded 2-generation QuickLRU cache (`true` uses default limits). */
	cache?: boolean | CacheOptions
}

/** Callable converter with cache inspection and lifecycle controls. */
export interface CachedConverter<TInput, TOutput> {
	(input: TInput): TOutput
	/** Clears all cached entries (no-op when cache is disabled). */
	clear(): void
	/** Current number of cached entries (`0` when cache is disabled). */
	readonly size: number
}

/** Options-bound Thai Baht formatter returned by {@link createThaiBahtText}. */
export type ThaiBahtTextFormatter = CachedConverter<ThaiBahtInput, string>

/**
 * Wraps any pure single-argument converter function with a bounded 2-generation
 * QuickLRU cache. Never caches thrown errors, skips overlong string keys, and
 * validates `maxSize`/`maxKeyLength` strictly.
 */
export function createCachedConverter<TInput extends string | number | bigint, TOutput>(
	converter: (input: TInput) => TOutput,
	options?: CacheOptions,
): CachedConverter<TInput, TOutput> {
	const maxSize = options?.maxSize ?? 1024
	const maxKeyLength = options?.maxKeyLength ?? 64

	if (!Number.isInteger(maxSize) || maxSize < 1) {
		throw new RangeError('Cache maxSize must be a finite integer >= 1.')
	}
	if (!Number.isInteger(maxKeyLength) || maxKeyLength < 0) {
		throw new RangeError('Cache maxKeyLength must be a finite integer >= 0.')
	}

	const genLimit = Math.max(1, Math.ceil(maxSize / 2))
	let curr = new Map<TInput, TOutput>()
	let prev = new Map<TInput, TOutput>()
	let hasUndef = false

	const cached = ((input: TInput): TOutput => {
		let hit = curr.get(input)
		if (hit !== undefined || (hasUndef && curr.has(input))) {
			return hit as TOutput
		}

		hit = prev.get(input)
		if (hit !== undefined || (hasUndef && prev.has(input))) {
			if (curr.size >= genLimit) {
				prev = curr
				curr = new Map()
			}
			curr.set(input, hit as TOutput)
			return hit as TOutput
		}

		const isCacheable =
			typeof input === 'number'
				? Number.isFinite(input)
				: typeof input === 'string'
					? input.length <= maxKeyLength
					: typeof input === 'bigint'
						? String(input).length <= maxKeyLength
						: false

		if (!isCacheable) {
			return converter(input)
		}

		const value = converter(input)
		if (value === undefined) hasUndef = true
		if (curr.size >= genLimit) {
			prev = curr
			curr = new Map()
		}
		curr.set(input, value)
		return value
	}) as CachedConverter<TInput, TOutput>

	cached.clear = () => {
		curr.clear()
		prev.clear()
		hasUndef = false
	}

	Object.defineProperty(cached, 'size', {
		get() {
			return curr.size + prev.size
		},
		enumerable: true,
	})

	return cached
}

/**
 * Creates an options-bound {@link ThaiBahtText} formatter with an optional
 * bounded 2-generation QuickLRU cache. Options are captured once at construction
 * time to eliminate cross-option cache poisoning.
 *
 * @example
 * ```ts
 * import { createThaiBahtText } from 'thai-baht-text/cache'
 *
 * const formatInvoice = createThaiBahtText({
 *   zeroText: 'ศูนย์บาทถ้วน',
 *   rounding: 'half-up',
 *   cache: { maxSize: 2048 },
 * })
 * formatInvoice(10050) // 'หนึ่งหมื่นห้าสิบบาทถ้วน'
 * ```
 */
export function createThaiBahtText(options?: CreateThaiBahtTextOptions): ThaiBahtTextFormatter {
	const cacheOpt = options?.cache
	const frozenOptions: ThaiBahtTextOptions | undefined = options
		? {
			zeroText: options.zeroText,
			rounding: options.rounding,
			edRule: options.edRule,
			allowSeparators: options.allowSeparators,
			thaiNumerals: options.thaiNumerals,
			currency: options.currency ? { ...options.currency } : undefined,
		}
		: undefined

	const hasAnyOption =
		frozenOptions !== undefined &&
		(frozenOptions.zeroText !== undefined ||
			frozenOptions.rounding !== undefined ||
			frozenOptions.edRule !== undefined ||
			frozenOptions.allowSeparators !== undefined ||
			frozenOptions.thaiNumerals !== undefined ||
			frozenOptions.currency !== undefined)

	const bound = (input: ThaiBahtInput): string =>
		hasAnyOption ? ThaiBahtText(input, frozenOptions) : ThaiBahtText(input)

	if (!cacheOpt) {
		const uncached = ((input: ThaiBahtInput): string => bound(input)) as ThaiBahtTextFormatter
		uncached.clear = () => {}
		Object.defineProperty(uncached, 'size', {
			get() {
				return 0
			},
			enumerable: true,
		})
		return uncached
	}

	return createCachedConverter(bound, cacheOpt === true ? undefined : cacheOpt)
}

export default createThaiBahtText
