(() => {
  'use strict'

  /* --------------------------------------------------------------------------
     Core converter (kept in sync with src/thai-baht-text.ts v2.1.0)
     -------------------------------------------------------------------------- */
  const GROUP_SIZE = 6
  const MAX_INPUT_LENGTH = 1000
  const MAX_EXPONENT = 1000
  const DIGIT_TEXTS = ['ศูนย์', 'หนึ่ง', 'สอง', 'สาม', 'สี่', 'ห้า', 'หก', 'เจ็ด', 'แปด', 'เก้า']
  const PLACE_TEXTS = ['', 'สิบ', 'ร้อย', 'พัน', 'หมื่น', 'แสน']
  const DECIMAL_PATTERN = /^([+-]?)(?:(\d+)(?:\.(\d*))?|\.(\d+))(?:[eE]([+-]?\d+))?$/
  const INVALID_MSG = 'Invalid input. Expected a number or a string representing a number.'

  function expandDecimal(intDigits, fracDigits, exponentText) {
    if (!exponentText) return { intPart: intDigits, fracPart: fracDigits }
    const exponent = parseInt(exponentText, 10)
    if (Math.abs(exponent) > MAX_EXPONENT) {
      throw new RangeError(`Exponent out of supported range (|exp| <= ${MAX_EXPONENT}).`)
    }
    const digits = intDigits + fracDigits
    const decimalPoint = intDigits.length + exponent
    if (decimalPoint <= 0) return { intPart: '0', fracPart: '0'.repeat(-decimalPoint) + digits }
    if (decimalPoint >= digits.length) return { intPart: digits + '0'.repeat(decimalPoint - digits.length), fracPart: '' }
    return { intPart: digits.slice(0, decimalPoint), fracPart: digits.slice(decimalPoint) }
  }

  function normalizeAmount(input) {
    const trimmed = String(input).trim()
    if (!trimmed.length) throw new TypeError(INVALID_MSG)
    if (trimmed.length > MAX_INPUT_LENGTH) {
      throw new RangeError(`Input exceeds maximum supported length (${MAX_INPUT_LENGTH} characters).`)
    }
    const match = DECIMAL_PATTERN.exec(trimmed)
    if (!match) throw new TypeError(INVALID_MSG)
    const negative = match[1] === '-'
    const rawInt = match[2] !== undefined ? match[2] : '0'
    const rawFrac = match[3] !== undefined ? match[3] : (match[4] !== undefined ? match[4] : '')
    const expanded = expandDecimal(rawInt, rawFrac, match[5])
    return { negative, intPart: expanded.intPart, fracPart: `${expanded.fracPart}00`.slice(0, 2) }
  }

  function readDigitsWithTrace(digits) {
    let start = 0
    while (start < digits.length && digits.charCodeAt(start) === 48) start += 1
    const length = digits.length - start
    if (length === 0) return { text: '', trace: [] }
    let output = ''
    const trace = []
    for (let i = 0; i < length; i += 1) {
      const digit = digits.charCodeAt(start + i) - 48
      const remaining = length - 1 - i
      const place = remaining % GROUP_SIZE
      let chunk = ''
      let isRule = false
      if (digit !== 0) {
        if (place === 1) {
          if (digit === 2) {
            chunk = 'ยี่'
            isRule = true
          } else if (digit === 1) {
            isRule = true
          } else {
            chunk = DIGIT_TEXTS[digit]
          }
        } else if (place === 0 && digit === 1 && i > 0) {
          chunk = 'เอ็ด'
          isRule = true
        } else {
          chunk = DIGIT_TEXTS[digit]
        }
        chunk += PLACE_TEXTS[place]
      }
      if (place === 0 && remaining > 0) {
        chunk += 'ล้าน'
        isRule = true
      }
      if (chunk) {
        output += chunk
        trace.push({ digit: String(digit), word: chunk, isRule })
      }
    }
    return { text: output, trace }
  }

  function convert(input) {
    const { negative, intPart, fracPart } = normalizeAmount(input)
    const baht = readDigitsWithTrace(intPart)
    const satang = readDigitsWithTrace(fracPart)
    if (!baht.text && !satang.text) return { text: '', trace: [] }
    let text = negative ? 'ลบ' : ''
    const trace = negative ? [{ digit: '−', word: 'ลบ', isRule: true }] : []
    if (baht.text) {
      text += baht.text + 'บาท'
      trace.push(...baht.trace, { digit: '฿', word: 'บาท', isRule: false })
      if (!satang.text) {
        text += 'ถ้วน'
        trace.push({ digit: '.00', word: 'ถ้วน', isRule: false })
      }
    }
    if (satang.text) {
      text += satang.text + 'สตางค์'
      trace.push(...satang.trace, { digit: 'ส.', word: 'สตางค์', isRule: false })
    }
    return { text, trace }
  }

  /* --------------------------------------------------------------------------
     i18n dictionary (English / ภาษาไทย)
     -------------------------------------------------------------------------- */
  const I18N = {
    en: {
      heroTitle: 'Numbers to Thai Baht text, cleanly and fast.',
      heroLead: 'Zero-dependency TypeScript library for Node.js (≥ 18), Deno, Bun, and browsers. Built for precision past MAX_SAFE_INTEGER and Royal Society 6-digit grouping.',
      ctaStart: 'Get Started',
      ctaGithub: 'View on GitHub',
      statDeps: 'runtime deps',
      statSpeed: 'throughput (v2.1.0)',
      statBundle: 'min UMD bundle',
      playgroundTitle: 'Live Playground',
      copy: 'Copy',
      copied: 'Copied to clipboard',
      emptyResult: '"" (empty string — v2.x rule for 0 and < 0.01)',
      tocHeading: 'On this page',
      tocFlow: 'How It Works',
      tocInstall: 'Install & Usage',
      tocPerf: 'Performance',
      tocRules: 'Thai Reading Rules',
      tocEdges: 'Edge Cases',
      tocAi: 'AI-Friendly & Publishing',
      flowTitle: 'How It Works',
      flowIntro: 'A single forward pass over ASCII digit characters — no string reversal, no float rounding past 2⁵³, and no duplicate satang conversion.',
      installTitle: 'Install & Usage',
      installIntro: 'Works seamlessly across npm (CommonJS, ESM, TypeScript), JSR (Deno, Bun, Node), and browser UMD globals.',
      perfTitle: 'Performance & Bundle',
      perfIntro: 'Measured on Node v24.22.3 across 500,000 mixed calls against the previous v2.0.6 minified bundle.',
      speedTitle: 'Throughput (ops/sec)',
      speedSub: 'Higher is better · 500k calls, identical output checksum',
      bundleTitle: 'Minified UMD Bundle (bytes)',
      bundleSub: 'Smaller raw bundle even with precision, sign & export fixes',
      rulesTitle: 'Thai Reading Rules',
      rulesIntro: 'Follows the Royal Society of Thailand (สำนักงานราชบัณฑิตยสภา) 6-digit million grouping cycle.',
      edgesTitle: 'Edge Cases & Safeguards',
      edgesIntro: 'Empirical v2.1.0 behavior across tricky numeric, string, and runtime boundaries.',
      aiTitle: 'AI-Friendly & Publishing',
      aiIntro: 'Ready for coding agents, LLM indexing, and automated OIDC publishing to both npm and JSR.',
      thInput: 'Input',
      thOutput: 'Output',
      thRule: 'Rule',
      thCase: 'Case',
      thStatus: 'Status',
    },
    th: {
      heroTitle: 'แปลงตัวเลขเป็นข้อความบาทไทย อย่างแม่นยำและรวดเร็ว',
      heroLead: 'ไลบรารี TypeScript ไร้ runtime dependency รองรับ Node.js (≥ 18), Deno, Bun และเบราว์เซอร์ แม่นยำแม้เกิน MAX_SAFE_INTEGER ตามหลักราชบัณฑิตยสภา',
      ctaStart: 'เริ่มต้นใช้งาน',
      ctaGithub: 'ดูบน GitHub',
      statDeps: 'runtime deps',
      statSpeed: 'ความเร็ว (v2.1.0)',
      statBundle: 'ขนาด UMD ย่อแล้ว',
      playgroundTitle: 'ทดลองใช้งานจริง',
      copy: 'คัดลอก',
      copied: 'คัดลอกเรียบร้อยแล้ว',
      emptyResult: '"" (สตริงว่าง — พฤติกรรม v2.x สำหรับ 0 และค่าน้อยกว่า 0.01)',
      tocHeading: 'สารบัญ',
      tocFlow: 'ขั้นตอนการทำงาน',
      tocInstall: 'การติดตั้งและใช้งาน',
      tocPerf: 'ประสิทธิภาพ',
      tocRules: 'หลักการอ่านภาษาไทย',
      tocEdges: 'กรณีขอบและการป้องกัน',
      tocAi: 'รองรับ AI และเผยแพร่',
      flowTitle: 'ขั้นตอนการทำงาน',
      flowIntro: 'ประมวลผลเดินหน้ารอบเดียวด้วย charCodeAt — ไม่กลับสตริง ไม่สูญเสียความแม่นยำจาก float และไม่แปลงสตางค์ซ้ำสองรอบ',
      installTitle: 'การติดตั้งและใช้งาน',
      installIntro: 'รองรับครบทั้ง npm (CommonJS, ESM, TypeScript), JSR (Deno, Bun, Node) และเบราว์เซอร์ผ่าน UMD',
      perfTitle: 'ประสิทธิภาพและขนาดไฟล์',
      perfIntro: 'วัดผลจริงบน Node v24.22.3 จำนวน 500,000 รอบ เทียบกับไฟล์ minify เดิมของ v2.0.6',
      speedTitle: 'ความเร็วในการประมวลผล (ops/sec)',
      speedSub: 'ยิ่งสูงยิ่งดี · 500k รอบ ผลลัพธ์ตรวจสอบตรงกันทุกไบต์',
      bundleTitle: 'ขนาดไฟล์ UMD ย่อแล้ว (ไบต์)',
      bundleSub: 'ขนาด raw เล็กลง แม้เพิ่มรองรับเลขลบ เลขยาวเกิน 2⁵³ และ named exports',
      rulesTitle: 'หลักการอ่านภาษาไทย',
      rulesIntro: 'จัดกลุ่มตัวเลขละ 6 หลักตามหลักเกณฑ์ของสำนักงานราชบัณฑิตยสภา',
      edgesTitle: 'กรณีขอบและการป้องกัน',
      edgesIntro: 'ผลลัพธ์จริงที่ตรวจสอบแล้วใน v2.1.0 สำหรับอินพุตที่ซับซ้อนและกรณีผิดพลาด',
      aiTitle: 'รองรับ AI และการเผยแพร่แพ็กเกจ',
      aiIntro: 'มี AGENTS.md และ llms.txt พร้อมเวิร์กโฟลว์เผยแพร่อัตโนมัติขึ้นทั้ง npm และ JSR',
      thInput: 'ค่าที่ใส่',
      thOutput: 'ผลลัพธ์',
      thRule: 'กฎที่ใช้',
      thCase: 'กรณี',
      thStatus: 'สถานะ',
    },
  }

  let currentLang = 'en'
  const toastEl = document.getElementById('toast')
  let toastTimer = null

  function showToast(msg) {
    toastEl.textContent = msg
    toastEl.classList.add('show')
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 1900)
  }

  function applyLang(lang) {
    currentLang = lang
    document.documentElement.lang = lang
    document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.langBtn === lang))
    })
    const dict = I18N[lang]
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.dataset.i18n
      if (dict[key]) el.textContent = dict[key]
    })
    renderPlayground()
  }

  /* --------------------------------------------------------------------------
     Theme toggle (light / dark)
     -------------------------------------------------------------------------- */
  const themeBtn = document.getElementById('theme-toggle')
  const storedTheme = (() => {
    try { return localStorage.getItem('tbt-theme') } catch { return null }
  })()
  const initialTheme = storedTheme || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
  function setTheme(theme) {
    document.documentElement.dataset.theme = theme
    themeBtn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme')
    themeBtn.textContent = theme === 'dark' ? '☀' : '☾'
    try { localStorage.setItem('tbt-theme', theme) } catch { /* ignore */ }
  }
  setTheme(initialTheme)
  themeBtn.addEventListener('click', () => {
    setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark')
  })

  /* --------------------------------------------------------------------------
     Live Playground
     -------------------------------------------------------------------------- */
  const inputEl = document.getElementById('pg-input')
  const outputEl = document.getElementById('pg-output')
  const metaEl = document.getElementById('pg-meta')
  const breakdownEl = document.getElementById('pg-breakdown')

  function renderPlayground(animate = false) {
    const raw = inputEl.value
    const t0 = performance.now()
    try {
      const { text, trace } = convert(raw)
      const us = Math.max(1, Math.round((performance.now() - t0) * 1000))
      metaEl.textContent = `${us} µs · ${text.length} chars`
      outputEl.className = text
        ? (animate ? 'output-text is-animated' : 'output-text')
        : 'output-text is-empty'
      outputEl.textContent = text || I18N[currentLang].emptyResult
      if (animate) {
        outputEl.style.animation = 'none'
        void outputEl.offsetHeight
        outputEl.style.animation = ''
      }

      breakdownEl.innerHTML = ''
      const capped = trace.slice(0, 18)
      capped.forEach((item, idx) => {
        const tile = document.createElement('span')
        tile.className = [
          'digit-tile',
          item.isRule ? 'is-rule' : '',
          animate ? 'is-animated' : '',
        ].filter(Boolean).join(' ')
        if (animate) tile.style.animationDelay = `${idx * 22}ms`
        const numSpan = document.createElement('span')
        numSpan.className = 'd-num'
        numSpan.textContent = item.digit
        const wordSpan = document.createElement('span')
        wordSpan.className = 'd-word'
        wordSpan.textContent = item.word
        tile.append(numSpan, wordSpan)
        breakdownEl.appendChild(tile)
      })
      if (trace.length > capped.length) {
        const more = document.createElement('span')
        more.className = 'digit-tile'
        more.textContent = `+${trace.length - capped.length}`
        breakdownEl.appendChild(more)
      }
    } catch (err) {
      metaEl.textContent = err.name
      outputEl.className = 'output-text is-error'
      outputEl.textContent = `${err.name}: ${err.message}`
      breakdownEl.innerHTML = ''
    }
  }

  inputEl.addEventListener('input', () => renderPlayground(true))
  document.querySelectorAll('[data-preset]').forEach((chip) => {
    chip.addEventListener('click', () => {
      inputEl.value = chip.dataset.preset
      renderPlayground(true)
      inputEl.focus()
    })
  })

  document.getElementById('pg-copy').addEventListener('click', () => {
    navigator.clipboard?.writeText(outputEl.textContent).then(() => showToast(I18N[currentLang].copied))
  })

  /* --------------------------------------------------------------------------
     Language switchers
     -------------------------------------------------------------------------- */
  document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
    btn.addEventListener('click', () => applyLang(btn.dataset.langBtn))
  })

  /* --------------------------------------------------------------------------
     Lightweight zero-dependency syntax highlighting (JS / HTML)
     -------------------------------------------------------------------------- */
  const JS_TOKEN_RE = /\/\/[^\n]*|\/\*[\s\S]*?\*\/|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`|\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b|\b(?:import|export|from|default|const|let|var|function|return|new|typeof|instanceof|try|catch|throw|if|else|as|true|false|null|undefined)\b|\b(?:console|window|document|globalThis)\b|[A-Za-z_$][\w$]*(?=\s*\()|[{}()[\].,:;=+\-*/<>!&|?]/g
  const JS_KEYWORDS = new Set([
    'import', 'export', 'from', 'default', 'const', 'let', 'var', 'function',
    'return', 'new', 'typeof', 'instanceof', 'try', 'catch', 'throw', 'if',
    'else', 'as', 'true', 'false', 'null', 'undefined',
  ])
  const JS_BUILTINS = new Set(['console', 'window', 'document', 'globalThis'])

  function appendToken(frag, text, tokenClass) {
    if (!text) return
    if (!tokenClass) {
      frag.appendChild(document.createTextNode(text))
      return
    }
    const span = document.createElement('span')
    span.className = tokenClass
    span.textContent = text
    frag.appendChild(span)
  }

  function appendJsTokens(frag, code) {
    JS_TOKEN_RE.lastIndex = 0
    let lastIndex = 0
    let match
    while ((match = JS_TOKEN_RE.exec(code)) !== null) {
      if (match.index > lastIndex) {
        appendToken(frag, code.slice(lastIndex, match.index))
      }
      const token = match[0]
      let cls = ''
      if (token.startsWith('//') || token.startsWith('/*')) {
        cls = 'tok-comment'
      } else if (token.startsWith("'") || token.startsWith('"') || token.startsWith('`')) {
        cls = 'tok-string'
      } else if (/^\d/.test(token)) {
        cls = 'tok-number'
      } else if (JS_KEYWORDS.has(token)) {
        cls = (token === 'true' || token === 'false' || token === 'null' || token === 'undefined')
          ? 'tok-number'
          : 'tok-keyword'
      } else if (JS_BUILTINS.has(token)) {
        cls = 'tok-builtin'
      } else if (/^[A-Za-z_$]/.test(token)) {
        cls = 'tok-fn'
      } else {
        cls = 'tok-punct'
      }
      appendToken(frag, token, cls)
      lastIndex = JS_TOKEN_RE.lastIndex
    }
    if (lastIndex < code.length) {
      appendToken(frag, code.slice(lastIndex))
    }
  }

  function appendHtmlTagTokens(frag, tag) {
    const tagMatch = /^(<\/?)([A-Za-z][\w-]*)([\s\S]*?)(\/?>)$/.exec(tag)
    if (!tagMatch) {
      appendToken(frag, tag)
      return
    }
    appendToken(frag, tagMatch[1], 'tok-punct')
    appendToken(frag, tagMatch[2], 'tok-tag')
    const attrs = tagMatch[3]
    const attrRe = /([^\s=/>]+)(\s*=\s*)("[^"]*"|'[^']*'|[^\s"'=<>`]+)/g
    let lastIndex = 0
    let match
    while ((match = attrRe.exec(attrs)) !== null) {
      if (match.index > lastIndex) {
        appendToken(frag, attrs.slice(lastIndex, match.index))
      }
      appendToken(frag, match[1], 'tok-attr')
      appendToken(frag, match[2], 'tok-punct')
      appendToken(frag, match[3], 'tok-string')
      lastIndex = attrRe.lastIndex
    }
    if (lastIndex < attrs.length) {
      appendToken(frag, attrs.slice(lastIndex))
    }
    appendToken(frag, tagMatch[4], 'tok-punct')
  }

  function appendHtmlTokens(frag, code) {
    const htmlRe = /<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script>|<\/?[A-Za-z][\w-]*(?:\s+[^>]*)?\/?>/gi
    let lastIndex = 0
    let match
    while ((match = htmlRe.exec(code)) !== null) {
      if (match.index > lastIndex) {
        appendToken(frag, code.slice(lastIndex, match.index))
      }
      const chunk = match[0]
      if (chunk.startsWith('<!--')) {
        appendToken(frag, chunk, 'tok-comment')
      } else if (/^<script\b/i.test(chunk)) {
        const scriptMatch = /^(<script\b[^>]*>)([\s\S]*?)(<\/script>)$/i.exec(chunk)
        if (scriptMatch) {
          appendHtmlTagTokens(frag, scriptMatch[1])
          appendJsTokens(frag, scriptMatch[2])
          appendHtmlTagTokens(frag, scriptMatch[3])
        } else {
          appendHtmlTagTokens(frag, chunk)
        }
      } else {
        appendHtmlTagTokens(frag, chunk)
      }
      lastIndex = htmlRe.lastIndex
    }
    if (lastIndex < code.length) {
      appendToken(frag, code.slice(lastIndex))
    }
  }

  function highlightCodeBlocks() {
    document.querySelectorAll('pre > code[data-lang]').forEach((codeEl) => {
      const lang = codeEl.dataset.lang
      const source = codeEl.textContent
      const frag = document.createDocumentFragment()
      if (lang === 'html') {
        appendHtmlTokens(frag, source)
      } else if (lang === 'js' || lang === 'ts' || lang === 'mjs') {
        appendJsTokens(frag, source)
      } else {
        return
      }
      codeEl.textContent = ''
      codeEl.appendChild(frag)
    })
  }

  /* --------------------------------------------------------------------------
     Code tabs & copy buttons
     -------------------------------------------------------------------------- */
  document.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab
      document.querySelectorAll('[data-tab]').forEach((b) => {
        b.setAttribute('aria-selected', String(b === btn))
      })
      document.querySelectorAll('[data-panel]').forEach((p) => {
        p.classList.toggle('active', p.dataset.panel === target)
      })
    })
  })

  document.querySelectorAll('[data-copy-target]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const el = document.getElementById(btn.dataset.copyTarget)
      if (!el) return
      navigator.clipboard?.writeText(el.textContent).then(() => showToast(I18N[currentLang].copied))
    })
  })

  /* --------------------------------------------------------------------------
     Scroll progress + reveal + TOC scroll-spy
     -------------------------------------------------------------------------- */
  const progressBar = document.getElementById('progress-bar')
  window.addEventListener('scroll', () => {
    const doc = document.documentElement
    const max = doc.scrollHeight - doc.clientHeight
    const ratio = max > 0 ? window.scrollY / max : 0
    progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, ratio))})`
  }, { passive: true })

  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.remove('is-pending')
        entry.target.classList.add('is-visible')
        revealObs.unobserve(entry.target)
      }
    })
  }, { threshold: 0.08 })

  document.querySelectorAll('.reveal').forEach((el) => {
    const rect = el.getBoundingClientRect()
    if (rect.top > window.innerHeight * 0.92) {
      el.classList.add('is-pending')
      revealObs.observe(el)
    } else {
      el.classList.add('is-visible')
    }
  })

  const tocLinks = new Map()
  document.querySelectorAll('.toc-list a').forEach((a) => {
    tocLinks.set(a.getAttribute('href').slice(1), a)
  })
  const spyObs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        tocLinks.forEach((link) => link.classList.remove('active'))
        tocLinks.get(entry.target.id)?.classList.add('active')
      }
    })
  }, { rootMargin: '-25% 0px -65% 0px' })

  tocLinks.forEach((_, id) => {
    const section = document.getElementById(id)
    if (section) spyObs.observe(section)
  })

  // Initial render
  highlightCodeBlocks()
  renderPlayground()
})()
