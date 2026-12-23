(() => {
  'use strict'

  /* --------------------------------------------------------------------------
     Core converter (kept in sync with src/thai-baht-text.ts v2.1.2)
     -------------------------------------------------------------------------- */
  const GROUP_SIZE = 6
  const MAX_INPUT_LENGTH = 1000
  const MAX_EXPONENT = 1000
  const DIGIT_TEXTS = ['ศูนย์', 'หนึ่ง', 'สอง', 'สาม', 'สี่', 'ห้า', 'หก', 'เจ็ด', 'แปด', 'เก้า']
  const PLACE_TEXTS = ['', 'สิบ', 'ร้อย', 'พัน', 'หมื่น', 'แสน']
  const PLACE_LABELS_SHORT = ['หน่วย', 'สิบ', 'ร้อย', 'พัน', 'หมื่น', 'แสน']
  const DECIMAL_PATTERN = /^([+-]?)(?:(\d+)(?:\.(\d*))?|\.(\d+))(?:[eE]([+-]?\d+))?$/
  const INVALID_MSG = 'Invalid input. Expected a number or a string representing a number.'
  const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  function zeros(count) {
    let result = ''
    for (let i = 0; i < count; i += 1) result += '0'
    return result
  }

  function expandDecimal(intDigits, fracDigits, exponentText) {
    if (!exponentText) return { intPart: intDigits, fracPart: fracDigits }
    const exponent = parseInt(exponentText, 10)
    if (Math.abs(exponent) > MAX_EXPONENT) {
      throw new RangeError(`Exponent out of supported range (|exp| <= ${MAX_EXPONENT}).`)
    }
    const digits = intDigits + fracDigits
    const decimalPoint = intDigits.length + exponent
    if (decimalPoint <= 0) return { intPart: '0', fracPart: zeros(-decimalPoint) + digits }
    if (decimalPoint >= digits.length) return { intPart: digits + zeros(decimalPoint - digits.length), fracPart: '' }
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
    const hasExponent = Boolean(match[5])
    const expanded = expandDecimal(rawInt, rawFrac, match[5])
    const fullFrac = expanded.fracPart
    const fracPart = `${fullFrac}00`.slice(0, 2)
    const truncatedDigits = fullFrac.length > 2 ? fullFrac.slice(2) : ''
    const cleanInt = expanded.intPart.replace(/^0+(?=\d)/, '') || '0'
    const isPastSafeInt = cleanInt.length > 16 || (cleanInt.length === 16 && cleanInt > '9007199254740991')
    return {
      trimmed,
      negative,
      intPart: expanded.intPart,
      cleanInt,
      fullFrac,
      fracPart,
      truncatedDigits,
      hasExponent,
      exponentText: match[5] || '',
      isPastSafeInt,
    }
  }

  function readDigitsWithTrace(digits) {
    let start = 0
    while (start < digits.length && digits.charCodeAt(start) === 48) start += 1
    const length = digits.length - start
    if (length === 0) return { text: '', trace: [], groups: 0, digitCount: 0 }
    let output = ''
    const trace = []
    for (let i = 0; i < length; i += 1) {
      const digit = digits.charCodeAt(start + i) - 48
      const remaining = length - 1 - i
      const place = remaining % GROUP_SIZE
      let chunk = ''
      let isRule = false
      let ruleKey = 'plain'
      if (digit !== 0) {
        if (place === 1) {
          if (digit === 2) {
            chunk = 'ยี่'
            isRule = true
            ruleKey = 'yi'
          } else if (digit === 1) {
            isRule = true
            ruleKey = 'sibSilent'
          } else {
            chunk = DIGIT_TEXTS[digit]
          }
        } else if (place === 0 && digit === 1 && i > 0) {
          chunk = 'เอ็ด'
          isRule = true
          ruleKey = 'ed'
        } else {
          chunk = DIGIT_TEXTS[digit]
        }
        chunk += PLACE_TEXTS[place]
      }
      if (place === 0 && remaining > 0) {
        chunk += 'ล้าน'
        isRule = true
        ruleKey = digit === 1 && i > 0 ? 'edMillion' : 'million'
      }
      if (chunk) {
        output += chunk
        trace.push({ digit: String(digit), word: chunk, isRule, ruleKey, place })
      }
    }
    return { text: output, trace, groups: Math.ceil(length / GROUP_SIZE), digitCount: length }
  }

  function convert(input) {
    const norm = normalizeAmount(input)
    const baht = readDigitsWithTrace(norm.intPart)
    const satang = readDigitsWithTrace(norm.fracPart)
    if (!baht.text && !satang.text) {
      return { text: '', trace: [], norm, baht, satang }
    }
    let text = norm.negative ? 'ลบ' : ''
    const trace = norm.negative ? [{ digit: '−', word: 'ลบ', isRule: true, ruleKey: 'negative' }] : []
    if (baht.text) {
      text += baht.text + 'บาท'
      trace.push(...baht.trace, { digit: '฿', word: 'บาท', isRule: false, ruleKey: 'baht' })
      if (!satang.text) {
        text += 'ถ้วน'
        trace.push({ digit: '.00', word: 'ถ้วน', isRule: false, ruleKey: 'thuan' })
      }
    }
    if (satang.text) {
      text += satang.text + 'สตางค์'
      trace.push(...satang.trace, { digit: 'ส.', word: 'สตางค์', isRule: false, ruleKey: 'satang' })
    }
    return { text, trace, norm, baht, satang }
  }

  function splitSixDigitGroups(intStr) {
    const clean = intStr.replace(/^0+(?=\d)/, '') || '0'
    const groups = []
    for (let end = clean.length; end > 0; end -= GROUP_SIZE) {
      const start = Math.max(0, end - GROUP_SIZE)
      groups.unshift(clean.slice(start, end))
    }
    return groups
  }

  function formatWithCommas(intStr) {
    return intStr.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  }

  /* --------------------------------------------------------------------------
     i18n dictionary (English / ภาษาไทย)
     -------------------------------------------------------------------------- */
  const I18N = {
    en: {
      navFlow: 'Pipeline',
      navInstall: 'Install',
      navPerf: 'Performance',
      navRules: 'Rules',
      heroTitle: 'Numbers to Thai Baht text, cleanly and fast.',
      heroLead: 'Zero-dependency TypeScript library for Node.js (≥ 18), Deno, Bun, and browsers. Built for precision past MAX_SAFE_INTEGER and Royal Society 6-digit grouping.',
      ctaStart: 'Get Started',
      ctaExplore: 'Explore Pipeline',
      statDeps: 'runtime deps',
      statSpeed: 'throughput (v2.1.0 bench)',
      statBundle: 'min UMD bundle',
      statBrotli: 'brotli size',
      playgroundTitle: 'Live Playground',
      listen: 'Listen',
      listening: 'Speaking',
      noSpeech: 'Thai voice unavailable in this browser',
      copy: 'Copy',
      copied: 'Copied',
      copiedToast: 'Copied to clipboard',
      loadedToast: 'Loaded into Live Playground',
      emptyResult: '"" (empty string — v2.x rule for 0 and < 0.01)',
      viewBreakdown: 'Digit Breakdown',
      viewReceipt: 'Cheque / Slip Preview',
      ruleCaptionDefault: 'Hover or tap any highlighted tile to inspect the Thai reading rule.',
      chequeBank: 'Thai Baht Payment Slip · ใบสำคัญจ่าย',
      chequeWordsLabel: 'Amount in Thai words',
      chequeTruncNote: 'Satang truncated (not rounded)',
      chequeZeroNote: 'Empty string returned for < 0.01',
      chequeErrorNote: 'Rejected by strict decimal guard',
      chequeExactNote: 'Full precision string conversion',
      tocHeading: 'On this page',
      tocFlow: 'How It Works',
      tocInstall: 'Install & Usage',
      tocPerf: 'Performance',
      tocRules: 'Thai Reading Rules',
      tocEdges: 'Edge Cases',
      tocFaq: 'FAQ',
      tocAi: 'AI-Friendly & Publishing',
      flowTitle: 'How It Works',
      flowIntro: 'A single forward pass over ASCII digit characters — no string reversal, no float rounding past 2⁵³, and no duplicate satang conversion.',
      replayFlow: 'Replay flow',
      stage0Title: 'Strict Decimal Regex',
      stage0Desc: 'Rejects NaN, 0x, empty',
      stage1Title: 'Expand & Truncate',
      stage1Desc: 'No float cast, keeps sign',
      stage2Title: '6-Digit Million Cycle',
      stage2Desc: 'charCodeAt forward loop',
      stage3Title: 'Attach Units',
      stage3Desc: 'ลบ / บาท / ถ้วน / สตางค์',
      installTitle: 'Install & Usage',
      installIntro: 'Works seamlessly across npm (CommonJS, ESM, TypeScript), JSR (Deno, Bun, Node), and browser UMD globals.',
      perfTitle: 'Performance & Bundle',
      perfIntro: 'Measured on Node v24.22.3 across 500,000 mixed calls against the previous v2.0.6 minified bundle (v2.1.0 benchmark).',
      speedTitle: 'Throughput (ops/sec)',
      speedSub: 'Higher is better · 500k calls, identical output checksum',
      runRace: 'Race',
      raceLabel: 'Relative time for identical 500k-call batch',
      bundleTitle: 'Minified UMD Bundle (bytes)',
      bundleSub: 'Smaller raw bundle even with precision, sign & export fixes',
      rulesTitle: 'Thai Reading Rules',
      rulesIntro: 'Follows the Royal Society of Thailand (สำนักงานราชบัณฑิตยสภา) 6-digit million grouping cycle. Click any row to load it in the playground.',
      rulerTitle: 'Why 6-Digit Grouping Matters',
      rulerSub: 'Thai repeats ล้าน every 6 digits right-to-left — not every 3 comma-separated digits.',
      tryIt: 'Try ↗',
      r0: 'Single-digit 1 → หนึ่ง',
      r1: 'Trailing 1 after tens → เอ็ด',
      r2: 'Tens-place 2 → ยี่',
      r3: 'Unit 1 after higher group → เอ็ด',
      r4: '1 at 10⁶ after higher digit → เอ็ดล้าน',
      r5: 'Repeats ล้าน every 6 digits',
      edgesTitle: 'Edge Cases & Safeguards',
      edgesIntro: 'Empirical v2.1.2 behavior across tricky numeric, string, and runtime boundaries. Click any row to test it live.',
      ec0: 'Zero & sub-satang',
      ec1: 'Decimal truncation',
      ec1Out: 'ยี่สิบห้า / เก้าสิบเก้าสตางค์',
      ec2: 'Negative amounts',
      ec3: 'Beyond MAX_SAFE_INTEGER',
      ec4: 'Scientific notation',
      ec5: 'Empty / hex / Infinity',
      ec6: 'Safety cap (DoS)',
      stCompat: 'v2.x compat',
      stFixed: 'Fixed in 2.1',
      stStrict: 'Strict reject',
      stGuard: 'Guarded',
      aiTitle: 'AI-Friendly & Publishing',
      aiIntro: 'Ready for coding agents, LLM indexing, and automated OIDC Trusted Publishing to both npm and JSR.',
      aiCard1: 'Concise machine-readable index, single-fetch full handbook, Context7 config, and repository invariants for coding agents and answer engines.',
      aiCard2Title: 'OIDC Trusted Publishing',
      aiCard2: 'GitHub Actions publishes tagged releases (v*) with provenance to npm and directly from TypeScript source to JSR — zero long-lived tokens stored.',
      footerCopy: 'MIT License · © Jirachai Chansivanon · Node.js ≥ 18',
      thInput: 'Input',
      thOutput: 'Output',
      thRule: 'Rule',
      thCase: 'Case',
      thStatus: 'Status',
      rulesExplain: {
        plain: 'Standard Thai digit name + place suffix.',
        yi: 'Rule: digit 2 in the tens place reads "ยี่" (ยี่สิบ), never "สองสิบ".',
        sibSilent: 'Rule: digit 1 in the tens place omits "หนึ่ง" and reads "สิบ".',
        ed: 'Rule: trailing 1 in the ones place after a higher digit reads "เอ็ด".',
        edMillion: 'Rule: 1 at a 10⁶ boundary after a higher digit reads "เอ็ดล้าน".',
        million: 'Rule: closes every completed 6-digit Royal Society group with "ล้าน".',
        negative: 'Sign: non-zero negative values prepend "ลบ" (never bare "ลบ").',
        baht: 'Primary currency unit attached to the integer baht part.',
        thuan: 'Appended when integer baht is present and satang evaluates to zero.',
        satang: 'Secondary currency unit attached to the truncated 2-digit fraction.',
      },
      badgeTrunc: (d) => `truncated .${d}`,
      badgeNeg: 'negative',
      badgeSci: 'scientific notation',
      badgeBig: '> MAX_SAFE_INTEGER',
      badgeZero: 'empty (v2.x)',
      charsUnit: 'chars',
      pipeStopped: 'stopped',
      pipeGrp: 'grp',
      pipeDigit: 'd',
      themeToDark: 'Switch to dark theme',
      themeToLight: 'Switch to light theme',
      rulerUnitBase: 'Units (หน่วย–แสน)',
      rulerUnitSatang: 'Satang (สตางค์)',
    },
    th: {
      navFlow: 'ขั้นตอน',
      navInstall: 'ติดตั้ง',
      navPerf: 'ประสิทธิภาพ',
      navRules: 'หลักการอ่าน',
      heroTitle: 'แปลงตัวเลขเป็นข้อความบาทไทย อย่างแม่นยำและรวดเร็ว',
      heroLead: 'ไลบรารี TypeScript ไร้ runtime dependency รองรับ Node.js (≥ 18), Deno, Bun และเบราว์เซอร์ แม่นยำแม้เกิน MAX_SAFE_INTEGER ตามหลักราชบัณฑิตยสภา',
      ctaStart: 'เริ่มต้นใช้งาน',
      ctaExplore: 'ดูขั้นตอนการทำงาน',
      statDeps: 'runtime deps',
      statSpeed: 'ความเร็ว (ผลวัด v2.1.0)',
      statBundle: 'ขนาด UMD ย่อแล้ว',
      statBrotli: 'ขนาด brotli',
      playgroundTitle: 'ทดลองใช้งานจริง',
      listen: 'ฟังเสียง',
      listening: 'กำลังอ่าน',
      noSpeech: 'เบราว์เซอร์นี้ไม่รองรับเสียงภาษาไทย',
      copy: 'คัดลอก',
      copied: 'คัดลอกแล้ว',
      copiedToast: 'คัดลอกเรียบร้อยแล้ว',
      loadedToast: 'โหลดค่าเข้า Playground แล้ว',
      emptyResult: '"" (สตริงว่าง — พฤติกรรม v2.x สำหรับ 0 และค่าน้อยกว่า 0.01)',
      viewBreakdown: 'แยกหลักตัวเลข',
      viewReceipt: 'ตัวอย่างเช็ค / ใบสำคัญจ่าย',
      ruleCaptionDefault: 'ชี้หรือแตะช่องที่ไฮไลต์เพื่อดูคำอธิบายกฎการอ่านภาษาไทย',
      chequeBank: 'ใบสำคัญจ่ายเงินบาท · Thai Baht Payment Slip',
      chequeWordsLabel: 'จำนวนเงิน (ตัวอักษร)',
      chequeTruncNote: 'ตัดเศษสตางค์ที่ 2 ตำแหน่ง (ไม่ปัดเศษ)',
      chequeZeroNote: 'คืนค่าสตริงว่างเมื่อน้อยกว่า 0.01',
      chequeErrorNote: 'ถูกปฏิเสธโดยตัวตรวจสอบเลขฐานสิบ',
      chequeExactNote: 'แปลงตรงจากสตริงเต็มความแม่นยำ',
      tocHeading: 'สารบัญ',
      tocFlow: 'ขั้นตอนการทำงาน',
      tocInstall: 'การติดตั้งและใช้งาน',
      tocPerf: 'ประสิทธิภาพ',
      tocRules: 'หลักการอ่านภาษาไทย',
      tocEdges: 'กรณีขอบและการป้องกัน',
      tocFaq: 'คำถามที่พบบ่อย (FAQ)',
      tocAi: 'รองรับ AI และเผยแพร่',
      flowTitle: 'ขั้นตอนการทำงาน',
      flowIntro: 'ประมวลผลเดินหน้ารอบเดียวด้วย charCodeAt — ไม่กลับสตริง ไม่สูญเสียความแม่นยำจาก float และไม่แปลงสตางค์ซ้ำสองรอบ',
      replayFlow: 'เล่นซ้ำ',
      stage0Title: 'ตรวจสอบด้วย Regex',
      stage0Desc: 'ปฏิเสธ NaN, 0x, ค่าว่าง',
      stage1Title: 'กระจายและตัดทศนิยม',
      stage1Desc: 'ไม่แปลงเป็น float เก็บเครื่องหมาย',
      stage2Title: 'กลุ่มละ 6 หลัก (ล้าน)',
      stage2Desc: 'วนอ่านด้วย charCodeAt รอบเดียว',
      stage3Title: 'เติมหน่วยเงินไทย',
      stage3Desc: 'ลบ / บาท / ถ้วน / สตางค์',
      installTitle: 'การติดตั้งและใช้งาน',
      installIntro: 'รองรับครบทั้ง npm (CommonJS, ESM, TypeScript), JSR (Deno, Bun, Node) และเบราว์เซอร์ผ่าน UMD',
      perfTitle: 'ประสิทธิภาพและขนาดไฟล์',
      perfIntro: 'วัดผลจริงบน Node v24.22.3 จำนวน 500,000 รอบ เทียบกับไฟล์ minify เดิมของ v2.0.6 (ผลวัด v2.1.0)',
      speedTitle: 'ความเร็วในการประมวลผล (ops/sec)',
      speedSub: 'ยิ่งสูงยิ่งดี · 500k รอบ ผลลัพธ์ตรวจสอบตรงกันทุกไบต์',
      runRace: 'แข่งความเร็ว',
      raceLabel: 'เวลาเปรียบเทียบสำหรับชุดทดสอบ 500k รอบเท่ากัน',
      bundleTitle: 'ขนาดไฟล์ UMD ย่อแล้ว (ไบต์)',
      bundleSub: 'ขนาด raw เล็กลง แม้เพิ่มรองรับเลขลบ เลขยาวเกิน 2⁵³ และ named exports',
      rulesTitle: 'หลักการอ่านภาษาไทย',
      rulesIntro: 'จัดกลุ่มตัวเลขละ 6 หลักตามหลักเกณฑ์ของสำนักงานราชบัณฑิตยสภา คลิกแถวใดก็ได้เพื่อทดลองจริงใน Playground',
      rulerTitle: 'ทำไมต้องจัดกลุ่มละ 6 หลัก',
      rulerSub: 'ภาษาไทยเติม "ล้าน" ทุก 6 หลักจากขวาไปซ้าย ไม่ใช่ทุก 3 หลักตามเครื่องหมายจุลภาค',
      tryIt: 'ลอง ↗',
      r0: 'เลข 1 หลักเดียว → หนึ่ง',
      r1: 'เลข 1 ท้ายหลักสิบ → เอ็ด',
      r2: 'เลข 2 ในหลักสิบ → ยี่',
      r3: 'เลข 1 หลักหน่วยหลังหลักสูงกว่า → เอ็ด',
      r4: 'เลข 1 ที่ 10⁶ หลังหลักสูงกว่า → เอ็ดล้าน',
      r5: 'เติม "ล้าน" ซ้ำทุก 6 หลัก',
      edgesTitle: 'กรณีขอบและการป้องกัน',
      edgesIntro: 'ผลลัพธ์จริงที่ตรวจสอบแล้วใน v2.1.2 สำหรับอินพุตที่ซับซ้อนและกรณีผิดพลาด คลิกแถวใดก็ได้เพื่อทดสอบ',
      ec0: 'ศูนย์และค่าน้อยกว่า 0.01',
      ec1: 'การตัดเศษทศนิยม',
      ec1Out: 'ยี่สิบห้า / เก้าสิบเก้าสตางค์',
      ec2: 'จำนวนเงินติดลบ',
      ec3: 'เกิน MAX_SAFE_INTEGER',
      ec4: 'สัญกรณ์วิทยาศาสตร์',
      ec5: 'ค่าว่าง / เลขฐาน 16 / Infinity',
      ec6: 'ขีดจำกัดความปลอดภัย (DoS)',
      stCompat: 'คงเดิม v2.x',
      stFixed: 'แก้ใน 2.1',
      stStrict: 'ปฏิเสธเข้มงวด',
      stGuard: 'มีตัวกัน',
      aiTitle: 'รองรับ AI และการเผยแพร่แพ็กเกจ',
      aiIntro: 'มี AGENTS.md และ llms.txt พร้อมเวิร์กโฟลว์ OIDC Trusted Publishing ขึ้นทั้ง npm และ JSR',
      aiCard1: 'ดัชนีเอกสารกระชับ คู่มือฉบับเต็มในไฟล์เดียว ไฟล์ตั้งค่า Context7 และข้อกำหนดหลักของโปรเจกต์สำหรับ coding agent และ answer engine',
      aiCard2Title: 'OIDC Trusted Publishing',
      aiCard2: 'GitHub Actions เผยแพร่ tag (v*) พร้อม provenance ขึ้น npm และจากซอร์ส TypeScript ขึ้น JSR โดยไม่ต้องเก็บโทเค็นถาวร',
      footerCopy: 'MIT License · © Jirachai Chansivanon · Node.js ≥ 18',
      thInput: 'ค่าที่ใส่',
      thOutput: 'ผลลัพธ์',
      thRule: 'กฎที่ใช้',
      thCase: 'กรณี',
      thStatus: 'สถานะ',
      rulesExplain: {
        plain: 'คำอ่านตัวเลขปกติต่อด้วยชื่อหลักประจำตำแหน่ง',
        yi: 'กฎหลักสิบ: เลข 2 อ่านว่า "ยี่" (ยี่สิบ) ไม่ใช่ "สองสิบ"',
        sibSilent: 'กฎหลักสิบ: เลข 1 ไม่ต้องอ่าน "หนึ่ง" อ่านแค่ "สิบ"',
        ed: 'กฎหลักหน่วย: เลข 1 หลังหลักที่สูงกว่าอ่านว่า "เอ็ด"',
        edMillion: 'กฎหลักล้าน: เลข 1 ที่ 10⁶ หลังหลักสูงกว่าอ่านว่า "เอ็ดล้าน"',
        million: 'กฎกลุ่ม 6 หลัก: ปิดท้ายทุกกลุ่มละ 6 หลักด้วย "ล้าน"',
        negative: 'เครื่องหมาย: ค่าลบที่ไม่เป็นศูนย์เติม "ลบ" นำหน้า (ไม่คืน "ลบ" ลอยๆ)',
        baht: 'หน่วยเงินหลักสำหรับส่วนจำนวนเต็ม',
        thuan: 'เติมเมื่อมีจำนวนเต็มบาทและเศษสตางค์เป็นศูนย์',
        satang: 'หน่วยเงินย่อยสำหรับทศนิยม 2 ตำแหน่ง (แบบตัดเศษ)',
      },
      badgeTrunc: (d) => `ตัดเศษ .${d}`,
      badgeNeg: 'จำนวนลบ',
      badgeSci: 'สัญกรณ์วิทยาศาสตร์',
      badgeBig: '> MAX_SAFE_INTEGER',
      badgeZero: 'สตริงว่าง (v2.x)',
      charsUnit: 'ตัวอักษร',
      pipeStopped: 'หยุดทำงาน',
      pipeGrp: 'กลุ่ม',
      pipeDigit: 'หลัก',
      themeToDark: 'สลับเป็นธีมมืด',
      themeToLight: 'สลับเป็นธีมสว่าง',
      rulerUnitBase: 'หน่วย – แสน',
      rulerUnitSatang: 'สตางค์',
    },
  }

  const currentLang = document.documentElement.lang === 'th' ? 'th' : 'en'
  let activeStage = 0
  let lastResult = null
  let lastError = null
  let flowTimer = null

  const toastEl = document.getElementById('toast')
  let toastTimer = null
  function showToast(msg) {
    toastEl.textContent = msg
    toastEl.classList.add('show')
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 1900)
  }

  async function copyText(text, btn) {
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
      showToast(I18N[currentLang].copiedToast)
      if (btn) {
        const orig = I18N[currentLang].copy
        btn.classList.add('is-copied')
        btn.textContent = `✓ ${I18N[currentLang].copied}`
        clearTimeout(btn._copyTimer)
        btn._copyTimer = setTimeout(() => {
          btn.classList.remove('is-copied')
          btn.textContent = orig
        }, 1400)
      }
    }
  }

  /* --------------------------------------------------------------------------
     Theme toggle (light / dark) + meta theme-color
     -------------------------------------------------------------------------- */
  const themeBtn = document.getElementById('theme-toggle')
  const metaTheme = document.getElementById('meta-theme-color')
  const storedTheme = (() => {
    try { return localStorage.getItem('tbt-theme') } catch { return null }
  })()
  const initialTheme = storedTheme || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')

  function setTheme(theme) {
    document.documentElement.dataset.theme = theme
    const dict = I18N[currentLang]
    themeBtn.setAttribute('aria-label', theme === 'dark' ? dict.themeToLight : dict.themeToDark)
    if (metaTheme) metaTheme.setAttribute('content', theme === 'dark' ? '#11110e' : '#fbf9f4')
    try { localStorage.setItem('tbt-theme', theme) } catch { /* ignore */ }
  }
  setTheme(initialTheme)
  themeBtn.addEventListener('click', () => {
    setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark')
  })

  /* --------------------------------------------------------------------------
     Animated Hero Stat Counters
     -------------------------------------------------------------------------- */
  function animateCounters() {
    if (REDUCED_MOTION) return
    document.querySelectorAll('[data-count-to]').forEach((el) => {
      const target = parseFloat(el.dataset.countTo)
      const suffix = el.dataset.countSuffix || ''
      const decimals = parseInt(el.dataset.countDecimals || '0', 10)
      if (!Number.isFinite(target) || target === 0) return
      const duration = 900
      const start = performance.now()
      function tick(now) {
        const p = Math.min(1, (now - start) / duration)
        const eased = 1 - Math.pow(1 - p, 3)
        el.textContent = `${(target * eased).toFixed(decimals)}${suffix}`
        if (p < 1) requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    })
  }

  /* --------------------------------------------------------------------------
     Live Playground + 6-Digit Cycle Visualizer + Receipt Preview + Pipeline
     -------------------------------------------------------------------------- */
  const inputEl = document.getElementById('pg-input')
  const outputEl = document.getElementById('pg-output')
  const metaEl = document.getElementById('pg-meta')
  const badgesEl = document.getElementById('pg-badges')
  const cyclesEl = document.getElementById('pg-cycles')
  const breakdownEl = document.getElementById('pg-breakdown')
  const ruleCaptionEl = document.getElementById('pg-rule-caption')
  const rcTextEl = document.getElementById('rc-text')
  const rcAmountEl = document.getElementById('rc-amount')
  const rcNoteEl = document.getElementById('rc-note')
  const chequeCard = document.querySelector('.cheque-card')
  const playgroundEl = document.getElementById('playground')
  const listenBtn = document.getElementById('pg-listen')

  function makeChip(text, cls, delayMs) {
    const span = document.createElement('span')
    span.className = `cycle-chip ${cls}`
    span.textContent = text
    if (delayMs !== undefined) span.style.animationDelay = `${delayMs}ms`
    return span
  }

  function renderCycleStrip(norm) {
    cyclesEl.textContent = ''
    if (!norm) return
    let idx = 0
    if (norm.negative) {
      cyclesEl.appendChild(makeChip('−', 'is-sign', idx++ * 25))
    }
    const groups = splitSixDigitGroups(norm.cleanInt)
    groups.forEach((grp, gIdx) => {
      const isMajor = gIdx < groups.length - 1
      const label = grp.length > 3 ? `${grp.slice(0, grp.length - 3)},${grp.slice(-3)}` : grp
      cyclesEl.appendChild(makeChip(label, isMajor ? 'is-major' : 'is-base', idx++ * 30))
      if (isMajor) {
        const sep = document.createElement('span')
        sep.className = 'cycle-sep'
        sep.textContent = 'ล้าน'
        cyclesEl.appendChild(sep)
      }
    })
    if (norm.fullFrac.length > 0 || norm.fracPart !== '00') {
      const dot = document.createElement('span')
      dot.className = 'cycle-sep'
      dot.textContent = '.'
      cyclesEl.appendChild(dot)
      cyclesEl.appendChild(makeChip(norm.fracPart, 'is-satang', idx++ * 30))
      if (norm.truncatedDigits) {
        cyclesEl.appendChild(makeChip(norm.truncatedDigits, 'is-trunc', idx++ * 30))
      }
    }
  }

  function renderBadges(result) {
    badgesEl.textContent = ''
    const dict = I18N[currentLang]
    if (!result) return
    const items = []
    if (!result.text) items.push([dict.badgeZero, 'is-gold'])
    if (result.norm.negative && result.text) items.push([dict.badgeNeg, 'is-red'])
    if (result.norm.truncatedDigits) items.push([dict.badgeTrunc(result.norm.truncatedDigits), 'is-red'])
    if (result.norm.hasExponent) items.push([dict.badgeSci, 'is-teal'])
    if (result.norm.isPastSafeInt) items.push([dict.badgeBig, 'is-gold'])
    items.forEach(([label, cls]) => {
      const s = document.createElement('span')
      s.className = `out-badge ${cls}`
      s.textContent = label
      badgesEl.appendChild(s)
    })
  }

  function renderPipeline(raw, result, err) {
    const v0 = document.getElementById('pipe-val-0')
    const v1 = document.getElementById('pipe-val-1')
    const v2 = document.getElementById('pipe-val-2')
    const v3 = document.getElementById('pipe-val-3')
    const shortRaw = raw.length > 20 ? `${raw.slice(0, 17)}…` : raw
    v0.textContent = `"${shortRaw}"`
    if (err) {
      v1.textContent = err.name
      v2.textContent = I18N[currentLang].pipeStopped
      v3.textContent = err.name
    } else if (result) {
      const dict = I18N[currentLang]
      const shortInt = result.norm.cleanInt.length > 12 ? `${result.norm.cleanInt.slice(0, 9)}…` : result.norm.cleanInt
      v1.textContent = `${result.norm.negative ? '−' : ''}${shortInt} | .${result.norm.fracPart}`
      v2.textContent = `${Math.max(1, result.baht.groups)} ${dict.pipeGrp} · ${result.baht.digitCount || 1}${dict.pipeDigit}`
      const t = result.text
      v3.textContent = !t ? '""' : (t.length > 18 ? `…${t.slice(-16)}` : t)
    }
    updateFlowDetail()
  }

  function updateFlowDetail() {
    const detailEl = document.getElementById('flow-detail')
    if (!detailEl) return
    detailEl.textContent = ''
    const isTh = currentLang === 'th'
    let title = ''
    let desc = ''
    let code = ''
    if (lastError) {
      title = isTh ? 'หยุดที่ขั้นตรวจสอบ' : 'Stopped at validation'
      desc = lastError.message
      code = lastError.name
    } else if (lastResult) {
      const { norm, baht, satang, text } = lastResult
      if (activeStage === 0) {
        title = isTh ? '01 · ตรวจสอบรูปแบบอินพุต' : '01 · Input validation'
        desc = isTh ? `ผ่าน regex เลขฐานสิบ (ความยาว ${norm.trimmed.length}/1000)` : `Matched base-10 DECIMAL_PATTERN (length ${norm.trimmed.length}/1000)`
        code = `"${norm.trimmed}"`
      } else if (activeStage === 1) {
        title = isTh ? '02 · แยกจำนวนเต็มและตัดทศนิยม' : '02 · Expand & truncate'
        desc = norm.truncatedDigits
          ? (isTh ? `ตัดเลขหลัง 2 ตำแหน่ง (.${norm.truncatedDigits})` : `Truncated past 2 decimals (dropped ${norm.truncatedDigits})`)
          : (isTh ? 'ไม่ผ่าน parseFloat จึงไม่เสียความแม่นยำ' : 'No parseFloat() cast — exact digits preserved')
        code = `sign=${norm.negative ? '-' : '+'} int=${norm.cleanInt.slice(0, 24)} frac=.${norm.fracPart}`
      } else if (activeStage === 2) {
        title = isTh ? '03 · อ่านแบบเดินหน้า 6 หลัก' : '03 · Forward 6-digit pass'
        desc = isTh ? `แบ่ง ${Math.max(1, baht.groups)} กลุ่มล้าน (${baht.digitCount} หลัก) + สตางค์ ${satang.digitCount} หลัก` : `${Math.max(1, baht.groups)} million group(s) (${baht.digitCount} baht digits) + ${satang.digitCount} satang digit(s)`
        code = baht.text ? (baht.text.length > 34 ? `${baht.text.slice(0, 32)}…` : baht.text) : '""'
      } else {
        title = isTh ? '04 · ประกอบหน่วยเงินไทย' : '04 · Attach currency units'
        desc = isTh ? 'เติม ลบ / บาท / ถ้วน / สตางค์ ตามเงื่อนไข v2.x' : 'Appends ลบ / บาท / ถ้วน / สตางค์ per v2.x rules'
        code = text || '""'
      }
    }
    const left = document.createElement('div')
    const strong = document.createElement('strong')
    strong.textContent = `${title}: `
    left.append(strong, document.createTextNode(desc))
    const codeEl = document.createElement('code')
    codeEl.textContent = code
    detailEl.append(left, codeEl)
  }

  function renderReceipt(result, err) {
    const dict = I18N[currentLang]
    if (err) {
      rcTextEl.textContent = `${err.name}: ${err.message}`
      rcAmountEl.textContent = '—'
      rcNoteEl.textContent = dict.chequeErrorNote
      return
    }
    const { norm, text } = result
    rcTextEl.textContent = text ? `(${text})` : '""'
    const formattedInt = formatWithCommas(norm.cleanInt)
    rcAmountEl.textContent = `${norm.negative ? '−' : ''}${formattedInt}.${norm.fracPart}`
    if (!text) {
      rcNoteEl.textContent = dict.chequeZeroNote
    } else if (norm.truncatedDigits) {
      rcNoteEl.textContent = dict.chequeTruncNote
    } else {
      rcNoteEl.textContent = dict.chequeExactNote
    }
    chequeCard.classList.remove('is-stamped')
    void chequeCard.offsetWidth
    chequeCard.classList.add('is-stamped')
  }

  function renderPlayground(animate = false) {
    const raw = inputEl.value
    const dict = I18N[currentLang]
    document.querySelectorAll('.presets .preset-chip').forEach((chip) => {
      chip.classList.toggle('is-selected', chip.dataset.preset === raw.trim())
    })
    const t0 = performance.now()
    try {
      const result = convert(raw)
      const elapsedMs = performance.now() - t0
      const us = Math.round(elapsedMs * 1000)
      lastResult = result
      lastError = null
      metaEl.textContent = `${us < 5 ? '< 5' : us} µs · ${result.text.length} ${dict.charsUnit}`
      outputEl.className = result.text
        ? (animate ? 'output-text is-animated' : 'output-text')
        : 'output-text is-empty'
      outputEl.textContent = result.text || dict.emptyResult
      if (animate && !REDUCED_MOTION) {
        outputEl.style.animation = 'none'
        void outputEl.offsetHeight
        outputEl.style.animation = ''
      }

      renderCycleStrip(result.norm)
      renderBadges(result)
      renderReceipt(result, null)
      renderPipeline(raw, result, null)

      breakdownEl.textContent = ''
      ruleCaptionEl.textContent = dict.ruleCaptionDefault
      const capped = result.trace.slice(0, 20)
      capped.forEach((item, idx) => {
        const tile = document.createElement('button')
        tile.type = 'button'
        tile.className = [
          'digit-tile',
          item.isRule ? 'is-rule' : '',
          animate ? 'is-animated' : '',
        ].filter(Boolean).join(' ')
        if (animate && !REDUCED_MOTION) tile.style.animationDelay = `${idx * 20}ms`
        const numSpan = document.createElement('span')
        numSpan.className = 'd-num'
        numSpan.textContent = item.digit
        const wordSpan = document.createElement('span')
        wordSpan.className = 'd-word'
        wordSpan.textContent = item.word
        tile.append(numSpan, wordSpan)
        const explain = () => {
          breakdownEl.querySelectorAll('.is-focused').forEach((el) => el.classList.remove('is-focused'))
          tile.classList.add('is-focused')
          ruleCaptionEl.textContent = `${item.digit} → "${item.word}" — ${dict.rulesExplain[item.ruleKey] || ''}`
        }
        tile.addEventListener('mouseenter', explain)
        tile.addEventListener('focus', explain)
        tile.addEventListener('click', explain)
        breakdownEl.appendChild(tile)
      })
      if (result.trace.length > capped.length) {
        const more = document.createElement('span')
        more.className = 'digit-tile'
        more.textContent = `+${result.trace.length - capped.length}`
        breakdownEl.appendChild(more)
      }
    } catch (err) {
      lastResult = null
      lastError = err
      metaEl.textContent = err.name
      outputEl.className = 'output-text is-error'
      outputEl.textContent = `${err.name}: ${err.message}`
      cyclesEl.textContent = ''
      badgesEl.textContent = ''
      breakdownEl.textContent = ''
      ruleCaptionEl.textContent = ''
      renderReceipt(null, err)
      renderPipeline(raw, null, err)
    }
  }

  function loadIntoPlayground(value, scrollToPg = false) {
    inputEl.value = value
    renderPlayground(true)
    if (scrollToPg && playgroundEl) {
      playgroundEl.scrollIntoView({ behavior: REDUCED_MOTION ? 'auto' : 'smooth', block: 'center' })
      playgroundEl.classList.add('is-highlighted')
      setTimeout(() => playgroundEl.classList.remove('is-highlighted'), 1100)
      showToast(I18N[currentLang].loadedToast)
    }
  }

  inputEl.addEventListener('input', () => renderPlayground(true))
  document.querySelectorAll('[data-preset]').forEach((chip) => {
    chip.addEventListener('click', () => {
      loadIntoPlayground(chip.dataset.preset, false)
      inputEl.focus()
    })
  })

  document.getElementById('pg-copy').addEventListener('click', (e) => {
    copyText(outputEl.textContent, e.currentTarget)
  })

  // Playground view tabs (Breakdown / Cheque Preview)
  const pgViewTabs = document.querySelector('.pg-view-tabs')
  document.querySelectorAll('[data-pg-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.pgView
      if (pgViewTabs) pgViewTabs.dataset.active = target
      document.querySelectorAll('[data-pg-view]').forEach((b) => b.setAttribute('aria-selected', String(b === btn)))
      document.querySelectorAll('[data-pg-panel]').forEach((p) => p.classList.toggle('active', p.dataset.pgPanel === target))
    })
  })

  // Thai speech synthesis (graceful fallback)
  if (listenBtn) {
    listenBtn.addEventListener('click', () => {
      if (!lastResult || !lastResult.text) return
      if (!('speechSynthesis' in window)) {
        showToast(I18N[currentLang].noSpeech)
        return
      }
      window.speechSynthesis.cancel()
      const utter = new SpeechSynthesisUtterance(lastResult.text)
      utter.lang = 'th-TH'
      const thVoice = window.speechSynthesis.getVoices().find((v) => v.lang && v.lang.toLowerCase().startsWith('th'))
      if (thVoice) utter.voice = thVoice
      utter.rate = 0.95
      const labelEl = listenBtn.querySelector('.listen-label')
      listenBtn.classList.add('is-speaking')
      if (labelEl) labelEl.textContent = I18N[currentLang].listening
      const reset = () => {
        listenBtn.classList.remove('is-speaking')
        if (labelEl) labelEl.textContent = I18N[currentLang].listen
      }
      utter.onend = reset
      utter.onerror = () => {
        reset()
        showToast(I18N[currentLang].noSpeech)
      }
      window.speechSynthesis.speak(utter)
    })
  }

  /* --------------------------------------------------------------------------
     Interactive Pipeline Stage Selector & Replay
     -------------------------------------------------------------------------- */
  const pipelineWrap = document.querySelector('.pipeline-wrap')
  const stageBtns = document.querySelectorAll('.pipe-stage[data-stage]')

  function selectStage(idx) {
    activeStage = idx
    stageBtns.forEach((b) => b.classList.toggle('is-active', Number(b.dataset.stage) === idx))
    updateFlowDetail()
  }

  stageBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      clearInterval(flowTimer)
      pipelineWrap?.classList.remove('is-playing')
      selectStage(Number(btn.dataset.stage))
    })
  })

  document.getElementById('flow-replay')?.addEventListener('click', () => {
    clearInterval(flowTimer)
    pipelineWrap?.classList.remove('is-playing')
    void pipelineWrap?.offsetWidth
    if (!REDUCED_MOTION) pipelineWrap?.classList.add('is-playing')
    let step = 0
    selectStage(0)
    flowTimer = setInterval(() => {
      step += 1
      if (step > 3) {
        clearInterval(flowTimer)
        return
      }
      selectStage(step)
    }, 450)
  })

  /* --------------------------------------------------------------------------
     Interactive 6-Digit Royal Society Ruler
     -------------------------------------------------------------------------- */
  const rulerVisual = document.getElementById('ruler-visual')
  const rulerOutput = document.getElementById('ruler-output')
  let activeRulerVal = '12345678988888.50'

  function renderRuler(val) {
    activeRulerVal = val
    document.querySelectorAll('[data-ruler]').forEach((b) => {
      b.classList.toggle('is-selected', b.dataset.ruler === val)
    })
    if (!rulerVisual || !rulerOutput) return
    rulerVisual.textContent = ''
    try {
      const res = convert(val)
      const groups = splitSixDigitGroups(res.norm.cleanInt)
      groups.forEach((grp, gIdx) => {
        const isMajor = gIdx < groups.length - 1
        const box = document.createElement('div')
        box.className = `ruler-group ${isMajor ? 'is-major' : 'is-base'}`
        box.style.animationDelay = `${gIdx * 60}ms`
        const lbl = document.createElement('div')
        lbl.className = 'ruler-group-label'
        const power = groups.length - 1 - gIdx
        const sup = String(power * 6).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)])
        lbl.textContent = power === 0 ? I18N[currentLang].rulerUnitBase : `10${sup} (${'ล้าน'.repeat(power).slice(0, 8)}${power > 2 ? '…' : ''})`
        const row = document.createElement('div')
        row.className = 'ruler-digits'
        for (let i = 0; i < grp.length; i += 1) {
          const cell = document.createElement('div')
          cell.className = 'ruler-cell'
          const d = document.createElement('span')
          d.className = 'rc-d'
          d.textContent = grp[i]
          const p = document.createElement('span')
          p.className = 'rc-p'
          p.textContent = PLACE_LABELS_SHORT[grp.length - 1 - i]
          cell.append(d, p)
          row.appendChild(cell)
        }
        box.append(lbl, row)
        rulerVisual.appendChild(box)
        if (isMajor) {
          const join = document.createElement('div')
          join.className = 'ruler-join'
          join.textContent = 'ล้าน'
          rulerVisual.appendChild(join)
        }
      })
      if (res.norm.fracPart !== '00') {
        const box = document.createElement('div')
        box.className = 'ruler-group is-satang'
        const lbl = document.createElement('div')
        lbl.className = 'ruler-group-label'
        lbl.textContent = I18N[currentLang].rulerUnitSatang
        const row = document.createElement('div')
        row.className = 'ruler-digits'
        ;['สิบ', 'หน่วย'].forEach((pText, i) => {
          const cell = document.createElement('div')
          cell.className = 'ruler-cell'
          const d = document.createElement('span')
          d.className = 'rc-d'
          d.textContent = res.norm.fracPart[i]
          const p = document.createElement('span')
          p.className = 'rc-p'
          p.textContent = pText
          cell.append(d, p)
          row.appendChild(cell)
        })
        box.append(lbl, row)
        rulerVisual.appendChild(box)
      }
      rulerOutput.textContent = res.text
    } catch (err) {
      rulerOutput.textContent = err.message
    }
  }

  document.querySelectorAll('[data-ruler]').forEach((btn) => {
    btn.addEventListener('click', () => renderRuler(btn.dataset.ruler))
  })

  /* --------------------------------------------------------------------------
     Clickable Try-It Table Rows
     -------------------------------------------------------------------------- */
  document.querySelectorAll('.try-row[data-try]').forEach((row) => {
    row.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-try-btn]')
      const val = btn ? btn.dataset.tryBtn : row.dataset.try
      loadIntoPlayground(val, true)
    })
  })

  /* --------------------------------------------------------------------------
     Interactive Benchmark Race Replay
     -------------------------------------------------------------------------- */
  const raceBtn = document.getElementById('race-replay')
  const raceFast = document.getElementById('race-v210')
  const raceSlow = document.getElementById('race-v206')
  function runRace() {
    if (!raceFast || !raceSlow || REDUCED_MOTION) return
    raceFast.classList.remove('is-running-fast')
    raceSlow.classList.remove('is-running-slow')
    void raceFast.offsetWidth
    raceFast.classList.add('is-running-fast')
    raceSlow.classList.add('is-running-slow')
  }
  let hasAutoRaced = false
  raceBtn?.addEventListener('click', runRace)

  const perfSection = document.getElementById('performance')
  if (perfSection && !REDUCED_MOTION) {
    const raceObs = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting) && !hasAutoRaced) {
        hasAutoRaced = true
        setTimeout(runRace, 260)
        raceObs.disconnect()
      }
    }, { threshold: 0.3 })
    raceObs.observe(perfSection)
  }

  /* --------------------------------------------------------------------------
     Language switchers (static EN <-> TH pages with hash & input continuity)
     -------------------------------------------------------------------------- */
  const restoredInput = (() => {
    try {
      const val = sessionStorage.getItem('tbt-pg-input')
      sessionStorage.removeItem('tbt-pg-input')
      return val
    } catch {
      return null
    }
  })()
  if (restoredInput !== null && inputEl) {
    inputEl.value = restoredInput
  }

  document.querySelectorAll('[data-lang-link]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const targetLang = link.dataset.langLink
      if (targetLang === currentLang) {
        e.preventDefault()
        return
      }
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
      e.preventDefault()
      try {
        localStorage.setItem('tbt-lang', targetLang)
        if (inputEl) sessionStorage.setItem('tbt-pg-input', inputEl.value)
      } catch { /* ignore */ }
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
      if (match.index > lastIndex) appendToken(frag, code.slice(lastIndex, match.index))
      const token = match[0]
      let cls = 'tok-punct'
      if (token.startsWith('//') || token.startsWith('/*')) cls = 'tok-comment'
      else if (token.startsWith("'") || token.startsWith('"') || token.startsWith('`')) cls = 'tok-string'
      else if (/^\d/.test(token)) cls = 'tok-number'
      else if (JS_KEYWORDS.has(token)) {
        cls = (token === 'true' || token === 'false' || token === 'null' || token === 'undefined') ? 'tok-number' : 'tok-keyword'
      } else if (JS_BUILTINS.has(token)) cls = 'tok-builtin'
      else if (/^[A-Za-z_$]/.test(token)) cls = 'tok-fn'
      appendToken(frag, token, cls)
      lastIndex = JS_TOKEN_RE.lastIndex
    }
    if (lastIndex < code.length) appendToken(frag, code.slice(lastIndex))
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
      if (match.index > lastIndex) appendToken(frag, attrs.slice(lastIndex, match.index))
      appendToken(frag, match[1], 'tok-attr')
      appendToken(frag, match[2], 'tok-punct')
      appendToken(frag, match[3], 'tok-string')
      lastIndex = attrRe.lastIndex
    }
    if (lastIndex < attrs.length) appendToken(frag, attrs.slice(lastIndex))
    appendToken(frag, tagMatch[4], 'tok-punct')
  }

  function appendHtmlTokens(frag, code) {
    const htmlRe = /<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script>|<\/?[A-Za-z][\w-]*(?:\s+[^>]*)?\/?>/gi
    let lastIndex = 0
    let match
    while ((match = htmlRe.exec(code)) !== null) {
      if (match.index > lastIndex) appendToken(frag, code.slice(lastIndex, match.index))
      const chunk = match[0]
      if (chunk.startsWith('<!--')) appendToken(frag, chunk, 'tok-comment')
      else if (/^<script\b/i.test(chunk)) {
        const scriptMatch = /^(<script\b[^>]*>)([\s\S]*?)(<\/script>)$/i.exec(chunk)
        if (scriptMatch) {
          appendHtmlTagTokens(frag, scriptMatch[1])
          appendJsTokens(frag, scriptMatch[2])
          appendHtmlTagTokens(frag, scriptMatch[3])
        } else appendHtmlTagTokens(frag, chunk)
      } else appendHtmlTagTokens(frag, chunk)
      lastIndex = htmlRe.lastIndex
    }
    if (lastIndex < code.length) appendToken(frag, code.slice(lastIndex))
  }

  function highlightCodeBlocks() {
    document.querySelectorAll('pre > code[data-lang]').forEach((codeEl) => {
      const lang = codeEl.dataset.lang
      const source = codeEl.textContent
      const frag = document.createDocumentFragment()
      if (lang === 'html') appendHtmlTokens(frag, source)
      else if (lang === 'js' || lang === 'ts' || lang === 'mjs') appendJsTokens(frag, source)
      else return
      codeEl.textContent = ''
      codeEl.appendChild(frag)
    })
  }

  /* --------------------------------------------------------------------------
     Code tabs with sliding indicator + copy buttons
     -------------------------------------------------------------------------- */
  const installTabs = document.getElementById('install-tabs')
  const tabIndicator = installTabs?.querySelector('.tab-indicator')
  const tabButtons = Array.from(document.querySelectorAll('[data-tab]'))

  function positionTabIndicator(activeBtn) {
    if (!tabIndicator || !activeBtn || !installTabs) return
    const tabRect = activeBtn.getBoundingClientRect()
    const parentRect = installTabs.getBoundingClientRect()
    tabIndicator.style.width = `${tabRect.width}px`
    tabIndicator.style.transform = `translateX(${tabRect.left - parentRect.left}px)`
  }

  function activateTab(btn) {
    const target = btn.dataset.tab
    tabButtons.forEach((b) => b.setAttribute('aria-selected', String(b === btn)))
    document.querySelectorAll('[data-panel]').forEach((p) => p.classList.toggle('active', p.dataset.panel === target))
    positionTabIndicator(btn)
  }

  tabButtons.forEach((btn, idx) => {
    btn.addEventListener('click', () => activateTab(btn))
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault()
        const nextIdx = (idx + (e.key === 'ArrowRight' ? 1 : -1) + tabButtons.length) % tabButtons.length
        tabButtons[nextIdx].focus()
        activateTab(tabButtons[nextIdx])
      }
    })
  })
  window.addEventListener('resize', () => {
    const cur = tabButtons.find((b) => b.getAttribute('aria-selected') === 'true')
    if (cur) positionTabIndicator(cur)
  }, { passive: true })

  document.querySelectorAll('[data-copy-target]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const el = document.getElementById(btn.dataset.copyTarget)
      if (!el) return
      copyText(el.textContent, btn)
    })
  })

  /* --------------------------------------------------------------------------
     Scroll progress + header elevation + watermark parallax + back-to-top
     -------------------------------------------------------------------------- */
  const progressBar = document.getElementById('progress-bar')
  const headerEl = document.getElementById('site-header')
  const backTopBtn = document.getElementById('back-to-top')

  function onScroll() {
    const y = window.scrollY
    const doc = document.documentElement
    const max = doc.scrollHeight - doc.clientHeight
    const ratio = max > 0 ? y / max : 0
    progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, ratio))})`
    headerEl?.classList.toggle('is-scrolled', y > 16)
    backTopBtn?.classList.toggle('is-visible', y > 480)
    if (!REDUCED_MOTION && y < 900) {
      document.documentElement.style.setProperty('--scroll-y', `${y.toFixed(1)}px`)
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  backTopBtn?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: REDUCED_MOTION ? 'auto' : 'smooth' })
  })

  /* --------------------------------------------------------------------------
     Scroll reveal + TOC & header nav scroll-spy
     -------------------------------------------------------------------------- */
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
    if (!REDUCED_MOTION && rect.top > window.innerHeight * 0.92) {
      el.classList.add('is-pending')
      revealObs.observe(el)
    } else {
      el.classList.add('is-visible')
    }
  })

  const navLinks = new Map()
  document.querySelectorAll('.toc-list a, .header-nav a').forEach((a) => {
    const id = a.getAttribute('href').slice(1)
    if (!navLinks.has(id)) navLinks.set(id, [])
    navLinks.get(id).push(a)
  })
  const spyObs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        navLinks.forEach((arr) => arr.forEach((link) => link.classList.remove('active')))
        navLinks.get(entry.target.id)?.forEach((link) => link.classList.add('active'))
      }
    })
  }, { rootMargin: '-22% 0px -65% 0px' })

  navLinks.forEach((_, id) => {
    const section = document.getElementById(id)
    if (section) spyObs.observe(section)
  })

  // Initial render
  highlightCodeBlocks()
  renderPlayground(false)
  renderRuler(activeRulerVal)
  onScroll()
  animateCounters()
  requestAnimationFrame(() => {
    if (tabButtons[0]) positionTabIndicator(tabButtons[0])
  })
})()
