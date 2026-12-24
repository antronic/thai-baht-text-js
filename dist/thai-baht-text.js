/*! thai-baht-text | MIT */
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
  const MAX_INPUT_LENGTH = 1000;
  const MAX_EXPONENT = 1000;
  const INVALID_INPUT_MESSAGE = 'Invalid input. Expected a number or a string representing a number.';
  const ROUNDING_MODES = ['truncate', 'half-up', 'half-even', 'ceil', 'floor'];
  const BAD_SEP = /(?:^|[+-])[,_]|[,_](?:$|[.eE])|[,_]{2}|[.eE].*[,_]/;
  function fail() {
      throw new TypeError(INVALID_INPUT_MESSAGE);
  }
  function rangeFail() {
      throw new RangeError('Out of range.');
  }
  function scanDigits(s, p) {
      let c;
      while (p < s.length && (c = s.charCodeAt(p)) >= 48 && c <= 57)
          p += 1;
      return p;
  }
  function normalizeDecimal(input, options) {
      const isStr = typeof input === 'string';
      let s = isStr
          ? input.trim()
          : typeof input === 'bigint' || Number.isFinite(input)
              ? String(input)
              : fail();
      if (!s)
          fail();
      if (s.length > MAX_INPUT_LENGTH)
          rangeFail();
      if (isStr && options) {
          if (options.thaiNumerals)
              s = s.replace(/[๐-๙]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 3616));
          if (options.allowSeparators) {
              if (BAD_SEP.test(s))
                  fail();
              s = s.replace(/[,_]/g, '');
          }
      }
      const len = s.length;
      let c = s.charCodeAt(0);
      const neg = c === 45;
      let p = neg || c === 43 ? 1 : 0;
      let ip = s.slice(p, (p = scanDigits(s, p)));
      let fp = '';
      if (p < len && s.charCodeAt(p) === 46) {
          fp = s.slice(++p, (p = scanDigits(s, p)));
      }
      if (!ip) {
          if (!fp)
              fail();
          ip = '0';
      }
      if (p < len) {
          if ((s.charCodeAt(p) | 32) !== 101)
              fail();
          const eStart = ++p;
          if (p < len && ((c = s.charCodeAt(p)) === 45 || c === 43))
              p += 1;
          if (p === len || scanDigits(s, p) !== len)
              fail();
          const exp = +s.slice(eStart);
          if (Math.abs(exp) > MAX_EXPONENT)
              rangeFail();
          const digits = ip + fp;
          const dp = ip.length + exp;
          if (dp <= 0) {
              ip = '0';
              fp = '0'.repeat(-dp) + digits;
          }
          else if (dp >= digits.length) {
              ip = digits + '0'.repeat(dp - digits.length);
              fp = '';
          }
          else {
              ip = digits.slice(0, dp);
              fp = digits.slice(dp);
          }
      }
      return [neg, ip, fp];
  }
  function normalizeCurrency(input, rounding, options) {
      const rMode = rounding === undefined ? 0 : ROUNDING_MODES.indexOf(rounding);
      if (rMode < 0)
          rangeFail();
      const [neg, intPart, frac] = normalizeDecimal(input, options);
      const fLen = frac.length;
      let satang = fLen ? (frac.charCodeAt(0) - 48) * 10 + (fLen > 1 ? frac.charCodeAt(1) - 48 : 0) : 0;
      if (rMode > 0 && fLen > 2) {
          const next = frac.charCodeAt(2) - 48;
          const tail = /[^0]/.test(frac.slice(3));
          const rem = next > 0 || tail;
          const up = rMode === 1
              ? next >= 5
              : rMode === 2
                  ? next > 5 || (next === 5 && (tail || (satang & 1) === 1))
                  : rMode === 3
                      ? !neg && rem
                      : neg && rem;
          if (up && ++satang === 100) {
              const inc = intPart.replace(/(?:^|[^9])9*$/, (seg) => seg[0] === '9' ? '1' + '0'.repeat(seg.length) : (+seg[0] + 1) + '0'.repeat(seg.length - 1));
              return [neg, inc, 0];
          }
      }
      return [neg, intPart, satang];
  }
  const DIGIT_TEXTS = ['ศูนย์', 'หนึ่ง', 'สอง', 'สาม', 'สี่', 'ห้า', 'หก', 'เจ็ด', 'แปด', 'เก้า'];
  const MILLION = 'ล้าน';
  const [P5, P4, P3, P2] = ['แสน', 'หมื่น', 'พัน', 'ร้อย'].map((u) => DIGIT_TEXTS.map((d, i) => (i ? d + u : '')));
  const UNDER_100 = (() => {
      const t = [''];
      for (let i = 1; i < 100; i += 1) {
          const tens = (i / 10) | 0;
          const ones = i % 10;
          t.push(tens
              ? (tens === 1 ? 'สิบ' : tens === 2 ? 'ยี่สิบ' : DIGIT_TEXTS[tens] + 'สิบ') +
                  (ones ? (ones === 1 ? 'เอ็ด' : DIGIT_TEXTS[ones]) : '')
              : DIGIT_TEXTS[ones]);
      }
      return t;
  })();
  function isRoyalEd(edRule) {
      if (edRule === undefined || edRule === 'royal')
          return true;
      if (edRule === 'tens-only')
          return false;
      rangeFail();
  }
  function readGroup6(val, hasHigher, royalEd) {
      if (val < 100) {
          return val === 1 ? (royalEd && hasHigher ? 'เอ็ด' : 'หนึ่ง') : UNDER_100[val];
      }
      const q2 = (val / 100) | 0;
      const rem = val - q2 * 100;
      let out;
      if (q2 < 10) {
          out = P2[q2];
      }
      else {
          const q3 = (q2 / 10) | 0;
          if (q3 < 10) {
              out = P3[q3] + P2[q2 - q3 * 10];
          }
          else {
              const q4 = (q3 / 10) | 0;
              if (q4 < 10) {
                  out = P4[q4] + P3[q3 - q4 * 10] + P2[q2 - q3 * 10];
              }
              else {
                  const q5 = (q4 / 10) | 0;
                  out = P5[q5] + P4[q4 - q5 * 10] + P3[q3 - q4 * 10] + P2[q2 - q3 * 10];
              }
          }
      }
      return rem === 1 ? out + (royalEd ? 'เอ็ด' : 'หนึ่ง') : out + UNDER_100[rem];
  }
  function readSafeInt(n) {
      if (n < 1e6)
          return readGroup6(n, false, true);
      if (n < 1e12) {
          const hi = (n / 1e6) | 0;
          return readGroup6(hi, false, true) + MILLION + readGroup6(n - hi * 1e6, true, true);
      }
      const hi = Math.floor(n / 1e6);
      return readSafeInt(hi) + MILLION + readGroup6(n - hi * 1e6, true, true);
  }
  function readDigitString(digits, royalEd) {
      let pos = 0;
      const totalLen = digits.length;
      while (pos < totalLen && digits.charCodeAt(pos) === 48)
          pos += 1;
      if (pos === totalLen)
          return '';
      let out = '';
      let chunkLen = ((totalLen - pos - 1) % 6) + 1;
      let hasHigher = false;
      while (pos < totalLen) {
          let val = 0;
          for (const end = pos + chunkLen; pos < end; pos += 1)
              val = val * 10 + (digits.charCodeAt(pos) - 48);
          if (val)
              out += readGroup6(val, hasHigher, royalEd);
          chunkLen = 6;
          if (pos < totalLen) {
              out += MILLION;
              hasHigher = true;
          }
      }
      return out;
  }
  const EMPTY_CUR = {};
  function pick(v, d) {
      return v !== undefined ? v : d;
  }
  function ThaiBahtText(input, options) {
      if (options === undefined && typeof input === 'number') {
          const neg = input < 0;
          const abs = neg ? -input : input;
          if (Number.isSafeInteger(abs)) {
              return abs ? (neg ? 'ลบ' : '') + readSafeInt(abs) + 'บาทถ้วน' : '';
          }
          if (abs < 4e13) {
              const scaled = Math.round(abs * 100);
              if (scaled / 100 === abs) {
                  const st = scaled % 100;
                  const bt = (scaled - st) / 100;
                  return (neg ? 'ลบ' : '') + (bt ? readSafeInt(bt) + 'บาท' : '') + UNDER_100[st] + 'สตางค์';
              }
          }
      }
      const royalEd = isRoyalEd(options && options.edRule);
      const [neg, intPart, satang] = normalizeCurrency(input, options && options.rounding, options);
      const bahtText = readDigitString(intPart, royalEd);
      const satangText = satang ? UNDER_100[satang] : '';
      if (!bahtText && !satangText)
          return pick(options && options.zeroText, '');
      const cur = (options && options.currency) || EMPTY_CUR;
      return ((neg ? pick(cur.negative, 'ลบ') : '') +
          (bahtText ? bahtText + pick(cur.primary, 'บาท') + (satangText ? '' : pick(cur.whole, 'ถ้วน')) : '') +
          (satangText ? satangText + pick(cur.secondary, 'สตางค์') : ''));
  }
  const THBText = ThaiBahtText;
  return ThaiBahtText;
});
