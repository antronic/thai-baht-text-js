(() => {
  'use strict'

  const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const currentLang = document.documentElement.lang === 'th' ? 'th' : 'en'

  const STRINGS = {
    en: {
      copy: 'Copy',
      copied: 'Copied',
      copiedToast: 'Copied to clipboard',
      linkCopied: 'Section link copied',
      themeToDark: 'Switch to dark theme',
      themeToLight: 'Switch to light theme',
      matches: (shown, total) => (shown === total ? `${total} API items` : `${shown} / ${total} items`),
      allCount: (total) => `${total} API items`,
    },
    th: {
      copy: 'คัดลอก',
      copied: 'คัดลอกแล้ว',
      copiedToast: 'คัดลอกเรียบร้อยแล้ว',
      linkCopied: 'คัดลอกลิงก์หัวข้อแล้ว',
      themeToDark: 'สลับเป็นธีมมืด',
      themeToLight: 'สลับเป็นธีมสว่าง',
      matches: (shown, total) => (shown === total ? `ทั้งหมด ${total} รายการ` : `พบ ${shown} / ${total} รายการ`),
      allCount: (total) => `ทั้งหมด ${total} รายการ`,
    },
  }
  const T = STRINGS[currentLang]

  /* --------------------------------------------------------------------------
     Toast & Clipboard helpers
     -------------------------------------------------------------------------- */
  const toastEl = document.getElementById('toast')
  let toastTimer = null
  function showToast(msg) {
    if (!toastEl) return
    toastEl.textContent = msg
    toastEl.classList.add('show')
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 1800)
  }

  async function copyText(text, btn, toastMsg) {
    let ok = false
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text)
        ok = true
      }
    } catch { /* fallback below */ }
    if (!ok) {
      const ta = document.createElement('textarea')
      ta.value = text
      ta.setAttribute('readonly', '')
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      try { ok = document.execCommand('copy') } catch { ok = false }
      document.body.removeChild(ta)
    }
    if (ok) {
      showToast(toastMsg || T.copiedToast)
      if (btn && btn.classList.contains('copy-btn')) {
        btn.classList.add('is-copied')
        btn.textContent = `✓ ${T.copied}`
        clearTimeout(btn._copyTimer)
        btn._copyTimer = setTimeout(() => {
          btn.classList.remove('is-copied')
          btn.textContent = T.copy
        }, 1400)
      }
    }
  }

  /* --------------------------------------------------------------------------
     Theme toggle (shared key with docs/app.js)
     -------------------------------------------------------------------------- */
  const themeBtn = document.getElementById('theme-toggle')
  const metaTheme = document.getElementById('meta-theme-color')
  const storedTheme = (() => {
    try { return localStorage.getItem('tbt-theme') } catch { return null }
  })()
  const initialTheme = storedTheme || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')

  function setTheme(theme) {
    document.documentElement.dataset.theme = theme
    themeBtn?.setAttribute('aria-label', theme === 'dark' ? T.themeToLight : T.themeToDark)
    if (metaTheme) metaTheme.setAttribute('content', theme === 'dark' ? '#11110e' : '#fbf9f4')
    try { localStorage.setItem('tbt-theme', theme) } catch { /* ignore */ }
  }
  setTheme(initialTheme)
  themeBtn?.addEventListener('click', () => {
    setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark')
  })

  /* --------------------------------------------------------------------------
     Language switcher (preserve hash + local file:// compatibility)
     -------------------------------------------------------------------------- */
  document.querySelectorAll('[data-lang-link]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const targetLang = link.dataset.langLink
      if (targetLang === currentLang) {
        e.preventDefault()
        return
      }
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
      e.preventDefault()
      try { localStorage.setItem('tbt-lang', targetLang) } catch { /* ignore */ }
      const toggle = document.querySelector('.seg-toggle')
      if (toggle) toggle.dataset.active = targetLang
      let href = link.getAttribute('href') || './'
      if (window.location.protocol === 'file:' && href.endsWith('/')) {
        href += 'index.html'
      }
      const dest = href + window.location.hash
      if (REDUCED_MOTION) {
        window.location.assign(dest)
      } else {
        setTimeout(() => window.location.assign(dest), 110)
      }
    })
  })

  // Also rewrite relative folder links on file:// for seamless local browsing
  if (window.location.protocol === 'file:') {
    document.querySelectorAll('a[href]').forEach((a) => {
      const raw = a.getAttribute('href')
      if (!raw || raw.startsWith('#') || /^[a-z]+:/i.test(raw)) return
      if (raw.endsWith('/')) a.setAttribute('href', `${raw}index.html`)
    })
  }

  /* --------------------------------------------------------------------------
     Zero-dependency syntax highlighting (TS / JS / HTML / Bash)
     -------------------------------------------------------------------------- */
  const TS_TOKEN_RE = /\/\/[^\n]*|\/\*[\s\S]*?\*\/|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`|\b\d+(?:\.\d+)?n?\b|\b(?:import|export|from|default|const|let|var|function|return|new|typeof|instanceof|try|catch|throw|if|else|as|type|interface|declare|readonly|extends|infer|keyof|never|unknown|any|boolean|string|number|bigint|void|true|false|null|undefined)\b|\b(?:ThaiBahtInput|RoundingMode|EdRule|ThaiCurrencyUnits|ThaiBahtTextOptions|ThaiNumberTextOptions|ParseThaiBahtOptions|CacheOptions|CreateThaiBahtTextOptions|CachedConverter|ThaiBahtTextFormatter|CurrencyLocalePack|I18nFormatter|EnCaseStyle|EnCurrencyUnits|EnBahtTextOptions|EnNumberTextOptions|ZhVariant|ZhScript|ZhCurrencyUnits|ZhBahtTextOptions|ZhNumberTextOptions|JaCurrencyUnits|JaBahtTextOptions|JaNumberTextOptions|LoCurrencyUnits|LoBahtTextOptions|LoNumberTextOptions|Record|Omit|TypeError|RangeError|Error|console|globalThis)\b|[A-Za-z_$][\w$]*(?=\s*\()|[{}()[\].,:;=+\-*/<>!&|?]/g
  const TS_KEYWORDS = new Set([
    'import', 'export', 'from', 'default', 'const', 'let', 'var', 'function',
    'return', 'new', 'typeof', 'instanceof', 'try', 'catch', 'throw', 'if',
    'else', 'as', 'type', 'interface', 'declare', 'readonly', 'extends', 'infer', 'keyof',
  ])
  const TS_LITERALS = new Set(['true', 'false', 'null', 'undefined'])
  const TS_TYPES = new Set([
    'never', 'unknown', 'any', 'boolean', 'string', 'number', 'bigint', 'void',
    'ThaiBahtInput', 'RoundingMode', 'EdRule', 'ThaiCurrencyUnits', 'ThaiBahtTextOptions',
    'ThaiNumberTextOptions', 'ParseThaiBahtOptions', 'CacheOptions', 'CreateThaiBahtTextOptions',
    'CachedConverter', 'ThaiBahtTextFormatter', 'CurrencyLocalePack', 'I18nFormatter',
    'EnCaseStyle', 'EnCurrencyUnits', 'EnBahtTextOptions', 'EnNumberTextOptions',
    'ZhVariant', 'ZhScript', 'ZhCurrencyUnits', 'ZhBahtTextOptions', 'ZhNumberTextOptions',
    'JaCurrencyUnits', 'JaBahtTextOptions', 'JaNumberTextOptions',
    'LoCurrencyUnits', 'LoBahtTextOptions', 'LoNumberTextOptions',
    'Record', 'Omit', 'TypeError', 'RangeError', 'Error',
  ])
  const TS_BUILTINS = new Set(['console', 'globalThis'])

  function appendToken(frag, text, cls) {
    if (!text) return
    if (!cls) {
      frag.appendChild(document.createTextNode(text))
      return
    }
    const span = document.createElement('span')
    span.className = cls
    span.textContent = text
    frag.appendChild(span)
  }

  function appendTsTokens(frag, code) {
    TS_TOKEN_RE.lastIndex = 0
    let last = 0
    let match
    while ((match = TS_TOKEN_RE.exec(code)) !== null) {
      if (match.index > last) appendToken(frag, code.slice(last, match.index))
      const tok = match[0]
      let cls = 'tok-punct'
      if (tok.startsWith('//') || tok.startsWith('/*')) cls = 'tok-comment'
      else if (tok.startsWith("'") || tok.startsWith('"') || tok.startsWith('`')) cls = 'tok-string'
      else if (/^\d/.test(tok) || TS_LITERALS.has(tok)) cls = 'tok-number'
      else if (TS_KEYWORDS.has(tok)) cls = 'tok-keyword'
      else if (TS_TYPES.has(tok)) cls = 'tok-type'
      else if (TS_BUILTINS.has(tok)) cls = 'tok-builtin'
      else if (/^[A-Za-z_$]/.test(tok)) cls = 'tok-fn'
      appendToken(frag, tok, cls)
      last = TS_TOKEN_RE.lastIndex
    }
    if (last < code.length) appendToken(frag, code.slice(last))
  }

  function appendHtmlTagTokens(frag, tag) {
    const m = /^(<\/?)([A-Za-z][\w-]*)([\s\S]*?)(\/?>)$/.exec(tag)
    if (!m) {
      appendToken(frag, tag)
      return
    }
    appendToken(frag, m[1], 'tok-punct')
    appendToken(frag, m[2], 'tok-tag')
    const attrRe = /([^\s=/>]+)(\s*=\s*)("[^"]*"|'[^']*'|[^\s"'=<>`]+)/g
    let last = 0
    let am
    while ((am = attrRe.exec(m[3])) !== null) {
      if (am.index > last) appendToken(frag, m[3].slice(last, am.index))
      appendToken(frag, am[1], 'tok-attr')
      appendToken(frag, am[2], 'tok-punct')
      appendToken(frag, am[3], 'tok-string')
      last = attrRe.lastIndex
    }
    if (last < m[3].length) appendToken(frag, m[3].slice(last))
    appendToken(frag, m[4], 'tok-punct')
  }

  function appendHtmlTokens(frag, code) {
    const htmlRe = /<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script>|<\/?[A-Za-z][\w-]*(?:\s+[^>]*)?\/?>/gi
    let last = 0
    let match
    while ((match = htmlRe.exec(code)) !== null) {
      if (match.index > last) appendToken(frag, code.slice(last, match.index))
      const chunk = match[0]
      if (chunk.startsWith('<!--')) appendToken(frag, chunk, 'tok-comment')
      else if (/^<script\b/i.test(chunk)) {
        const sm = /^(<script\b[^>]*>)([\s\S]*?)(<\/script>)$/i.exec(chunk)
        if (sm) {
          appendHtmlTagTokens(frag, sm[1])
          appendTsTokens(frag, sm[2])
          appendHtmlTagTokens(frag, sm[3])
        } else appendHtmlTagTokens(frag, chunk)
      } else appendHtmlTagTokens(frag, chunk)
      last = htmlRe.lastIndex
    }
    if (last < code.length) appendToken(frag, code.slice(last))
  }

  function appendBashTokens(frag, code) {
    const lines = code.split('\n')
    lines.forEach((line, idx) => {
      if (idx > 0) appendToken(frag, '\n')
      if (/^\s*#/.test(line)) {
        appendToken(frag, line, 'tok-comment')
        return
      }
      const re = /^(?:(\s*)(npm|pnpm|yarn|bun|bunx|deno|npx)(\s+))|(--?[\w-]+)|('(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*")/g
      let last = 0
      let m
      while ((m = re.exec(line)) !== null) {
        if (m.index > last) appendToken(frag, line.slice(last, m.index))
        if (m[2]) {
          appendToken(frag, m[1] || '')
          appendToken(frag, m[2], 'tok-cmd')
          appendToken(frag, m[3] || '')
        } else if (m[4]) appendToken(frag, m[4], 'tok-flag')
        else if (m[5]) appendToken(frag, m[5], 'tok-string')
        last = re.lastIndex
      }
      if (last < line.length) appendToken(frag, line.slice(last))
    })
  }

  function highlightCodeBlocks() {
    document.querySelectorAll('pre > code[data-lang]').forEach((codeEl) => {
      const lang = codeEl.dataset.lang
      const src = codeEl.textContent
      const frag = document.createDocumentFragment()
      if (lang === 'html') appendHtmlTokens(frag, src)
      else if (lang === 'bash' || lang === 'sh') appendBashTokens(frag, src)
      else if (lang === 'ts' || lang === 'js' || lang === 'mjs') appendTsTokens(frag, src)
      else return
      codeEl.textContent = ''
      codeEl.appendChild(frag)
    })
  }

  /* --------------------------------------------------------------------------
     Copy buttons (code blocks, signatures, anchor permalinks)
     -------------------------------------------------------------------------- */
  document.querySelectorAll('[data-copy-target]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.copyTarget)
      if (target) copyText(target.textContent, btn)
    })
  })

  document.querySelectorAll('[data-copy-anchor]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.copyAnchor
      const url = `${window.location.href.split('#')[0]}#${id}`
      if (history.replaceState) history.replaceState(null, '', `#${id}`)
      copyText(url, btn, T.linkCopied)
    })
  })

  /* --------------------------------------------------------------------------
     Reusable Tab Groups with sliding indicator
     -------------------------------------------------------------------------- */
  function initTabGroup(groupEl) {
    const indicator = groupEl.querySelector('.tab-indicator')
    const buttons = Array.from(groupEl.querySelectorAll('[role="tab"]'))
    const scope = groupEl.parentElement
    const panels = Array.from(scope.querySelectorAll(':scope > [data-panel]'))

    function moveIndicator(activeBtn) {
      if (!indicator || !activeBtn) return
      const btnRect = activeBtn.getBoundingClientRect()
      const grpRect = groupEl.getBoundingClientRect()
      indicator.style.width = `${btnRect.width}px`
      indicator.style.transform = `translateX(${btnRect.left - grpRect.left}px)`
    }

    function activate(btn) {
      const target = btn.dataset.tab
      buttons.forEach((b) => b.setAttribute('aria-selected', String(b === btn)))
      panels.forEach((p) => p.classList.toggle('active', p.dataset.panel === target))
      moveIndicator(btn)
    }

    buttons.forEach((btn, idx) => {
      btn.addEventListener('click', () => activate(btn))
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault()
          const next = (idx + (e.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length
          buttons[next].focus()
          activate(buttons[next])
        }
      })
    })

    requestAnimationFrame(() => {
      const current = buttons.find((b) => b.getAttribute('aria-selected') === 'true') || buttons[0]
      if (current) moveIndicator(current)
    })

    window.addEventListener('resize', () => {
      const current = buttons.find((b) => b.getAttribute('aria-selected') === 'true')
      if (current) moveIndicator(current)
    }, { passive: true })
  }

  document.querySelectorAll('.tabs[data-tab-group]').forEach(initTabGroup)

  /* --------------------------------------------------------------------------
     Live Search & Module Filter
     -------------------------------------------------------------------------- */
  const searchInput = document.getElementById('api-search')
  const clearBtn = document.getElementById('api-search-clear')
  const resetEmptyBtn = document.getElementById('api-empty-reset')
  const matchCountEl = document.getElementById('api-match-count')
  const emptyStateEl = document.getElementById('api-empty')
  const filterPills = Array.from(document.querySelectorAll('[data-filter]'))
  const apiCards = Array.from(document.querySelectorAll('.api-fn'))
  const moduleSections = Array.from(document.querySelectorAll('.api-module-section'))
  let activeFilter = 'all'

  // Precompute normalized lowercase haystack for fast filtering
  const cardIndex = apiCards.map((card) => ({
    el: card,
    module: card.dataset.module || '',
    text: `${card.dataset.search || ''} ${card.textContent}`.toLowerCase(),
  }))

  function applyFilter() {
    const q = (searchInput?.value || '').trim().toLowerCase()
    const hasQuery = q.length > 0
    clearBtn?.classList.toggle('is-visible', hasQuery)

    let visibleCount = 0
    cardIndex.forEach(({ el, module, text }) => {
      const modMatch = activeFilter === 'all' || module === activeFilter
      const qMatch = !hasQuery || text.includes(q)
      const show = modMatch && qMatch
      el.classList.toggle('is-filtered-out', !show)
      if (show) visibleCount += 1
    })

    moduleSections.forEach((sec) => {
      const secMod = sec.dataset.sectionModule
      const cardsInSec = sec.querySelectorAll('.api-fn')
      if (cardsInSec.length > 0) {
        const anyVisible = Array.from(cardsInSec).some((c) => !c.classList.contains('is-filtered-out'))
        sec.classList.toggle('is-filtered-out', !anyVisible)
      } else {
        const showStatic = !hasQuery && activeFilter === 'all'
        const modMatch = activeFilter !== 'all' && secMod === activeFilter
        sec.classList.toggle('is-filtered-out', !(showStatic || modMatch || (hasQuery && sec.textContent.toLowerCase().includes(q) && activeFilter === 'all')))
      }
    })

    if (matchCountEl) matchCountEl.textContent = T.matches(visibleCount, apiCards.length)
    emptyStateEl?.classList.toggle('is-visible', visibleCount === 0)
  }

  function resetFilters() {
    activeFilter = 'all'
    if (searchInput) searchInput.value = ''
    filterPills.forEach((p) => p.classList.toggle('is-active', p.dataset.filter === 'all'))
    applyFilter()
  }

  filterPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      activeFilter = pill.dataset.filter
      filterPills.forEach((p) => p.classList.toggle('is-active', p === pill))
      applyFilter()
    })
  })

  searchInput?.addEventListener('input', applyFilter)
  clearBtn?.addEventListener('click', () => {
    if (searchInput) {
      searchInput.value = ''
      searchInput.focus()
    }
    applyFilter()
  })
  resetEmptyBtn?.addEventListener('click', resetFilters)

  document.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName
    if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA' && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault()
      searchInput?.focus()
    } else if (e.key === 'Escape' && document.activeElement === searchInput) {
      searchInput.value = ''
      searchInput.blur()
      applyFilter()
    }
  })

  /* --------------------------------------------------------------------------
     Scroll progress + header elevation + back-to-top + scroll-spy TOC
     -------------------------------------------------------------------------- */
  const progressBar = document.getElementById('progress-bar')
  const headerEl = document.getElementById('site-header')
  const backTopBtn = document.getElementById('back-to-top')

  function onScroll() {
    const y = window.scrollY
    const doc = document.documentElement
    const max = doc.scrollHeight - doc.clientHeight
    const ratio = max > 0 ? y / max : 0
    if (progressBar) progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, ratio))})`
    headerEl?.classList.toggle('is-scrolled', y > 16)
    backTopBtn?.classList.toggle('is-visible', y > 480)
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  backTopBtn?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: REDUCED_MOTION ? 'auto' : 'smooth' })
  })

  const tocLinks = new Map()
  document.querySelectorAll('.toc-list a').forEach((a) => {
    const id = (a.getAttribute('href') || '').slice(1)
    if (!id) return
    if (!tocLinks.has(id)) tocLinks.set(id, [])
    tocLinks.get(id).push(a)
  })
  const spyObs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        tocLinks.forEach((arr) => arr.forEach((l) => l.classList.remove('active')))
        tocLinks.get(entry.target.id)?.forEach((l) => l.classList.add('active'))
      }
    })
  }, { rootMargin: '-18% 0px -68% 0px' })

  tocLinks.forEach((_, id) => {
    const target = document.getElementById(id)
    if (target) spyObs.observe(target)
  })

  // Initial render
  highlightCodeBlocks()
  applyFilter()
  onScroll()
})()
