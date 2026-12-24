/*! thai-baht-text/parse | MIT */
(function (root, factory) {
  var api = factory();
  if (typeof module < 'u' && module && module.exports) {
    module.exports = api;
  } else {
    Object.assign(root, api);
  }
})(typeof globalThis < 'u' ? globalThis : this, function () {
  'use strict';
  const MAX_PARSE_LENGTH = 5000;
  const PLACE_MULT = [1, 10, 100, 1000, 10000, 100000];
  const WORDS = [
      'ศูนย์', 'หนึ่ง', 'สอง', 'สาม', 'สี่', 'ห้า', 'หก', 'เจ็ด', 'แปด', 'เก้า',
      'ยี่', 'เอ็ด', 'สิบ', 'ร้อย', 'พัน', 'หมื่น', 'แสน', 'ล้าน',
  ];
  const KINDS = [0x00, 0x11, 0x12, 0x13, 0x14, 0x15, 0x16, 0x17, 0x18, 0x19, 0x22, 0x31, 0x41, 0x42, 0x43, 0x44, 0x45, 0x56];
  const LUT = new Int8Array(36 << 7);
  for (let i = 0; i < WORDS.length; i += 1) {
      const w = WORDS[i];
      LUT[((w.charCodeAt(0) - 3614) << 7) | (w.charCodeAt(1) - 3585)] = i + 1;
  }
  function fail() {
      throw new TypeError('Invalid Thai text.');
  }
  function rangeFail() {
      throw new RangeError('Out of range.');
  }
  function matchWord(s, p, end) {
      if (p + 1 >= end)
          return -1;
      const a = s.charCodeAt(p) - 3614;
      const b = s.charCodeAt(p + 1) - 3585;
      const hit = (a | b) >= 0 && b < 128 ? LUT[(a << 7) | b] : 0;
      if (!hit)
          return -1;
      const idx = hit - 1;
      const w = WORDS[idx];
      const wLen = w.length;
      if (p + wLen > end)
          return -1;
      for (let k = 2; k < wLen; k += 1) {
          if (s.charCodeAt(p + k) !== w.charCodeAt(k))
              return -1;
      }
      return (KINDS[idx] << 4) | wLen;
  }
  function skip(s, pos, end, lenient) {
      if (lenient)
          while (pos < end && s.charCodeAt(pos) <= 32)
              pos += 1;
      return pos;
  }
  function parseThaiInteger(s, start, end, lenient) {
      let pos = skip(s, start, end, lenient);
      if (pos >= end)
          fail();
      if (matchWord(s, pos, end) === 5) {
          if (skip(s, pos + 5, end, lenient) !== end)
              fail();
          return '0';
      }
      let groups = null;
      let group = 0;
      let pending = -1;
      let isYi = false;
      let maxPlace = 6;
      let hasToken = false;
      while (pos < end) {
          const packed = matchWord(s, pos, end);
          if (packed <= 5)
              fail();
          const kind = packed >> 8;
          const val = (packed >> 4) & 15;
          pos = skip(s, pos + (packed & 15), end, lenient);
          if (kind <= 2) {
              if (pending !== -1 || maxPlace <= kind - 1)
                  fail();
              pending = val;
              isYi = kind === 2;
              hasToken = true;
          }
          else if (kind === 3) {
              if (pending !== -1 || !maxPlace || (!group && !groups))
                  fail();
              group += 1;
              maxPlace = 0;
              hasToken = true;
          }
          else if (kind === 4) {
              if (val >= maxPlace || (isYi && val !== 1))
                  fail();
              if (pending === -1) {
                  if (val > 1 && !lenient)
                      fail();
                  group += PLACE_MULT[val];
              }
              else {
                  if (val === 1 && !isYi && !lenient && pending <= 2)
                      fail();
                  group += pending * PLACE_MULT[val];
                  pending = -1;
                  isYi = false;
              }
              maxPlace = val;
              hasToken = true;
          }
          else {
              if (isYi)
                  fail();
              if (pending !== -1) {
                  if (!lenient && pending === 1 && (group || groups))
                      fail();
                  group += pending;
                  pending = -1;
              }
              if (!hasToken && !groups) {
                  if (!lenient)
                      fail();
                  group = 1;
              }
              ;
              (groups || (groups = [])).push(group);
              group = 0;
              maxPlace = 6;
              hasToken = false;
          }
      }
      if (isYi)
          fail();
      if (pending !== -1) {
          if (!lenient && pending === 1 && (group || groups))
              fail();
          group += pending;
      }
      if (!groups)
          return String(group);
      groups.push(group);
      let out = String(groups[0]);
      for (let i = 1; i < groups.length; i += 1) {
          const chunk = String(groups[i]);
          out += '0'.repeat(6 - chunk.length) + chunk;
      }
      return out;
  }
  function prepare(input, lenient) {
      if (typeof input !== 'string')
          fail();
      let s = input.trim();
      if (!s)
          fail();
      if (s.length > MAX_PARSE_LENGTH)
          rangeFail();
      if (lenient && s[0] === '(' && s[s.length - 1] === ')') {
          s = s.slice(1, -1).trim();
          if (!s)
              fail();
      }
      if (s.startsWith('ลบ'))
          return [s, true, skip(s, 2, s.length, lenient)];
      if (lenient && s.startsWith('ติดลบ'))
          return [s, true, skip(s, 5, s.length, true)];
      return [s, false, 0];
  }
  function parseSatang(s, start, lenient) {
      const idx = s.indexOf('สตางค์', start);
      if (idx === -1 || skip(s, idx + 6, s.length, lenient) !== s.length)
          fail();
      const str = parseThaiInteger(s, start, idx, lenient);
      if (str.length > 2)
          fail();
      const val = +str;
      if (!val && !lenient)
          fail();
      return val;
  }
  function parseThaiBahtDecimal(input, options) {
      const lenient = Boolean(options && options.lenient);
      const [s, neg, bodyStart] = prepare(input, lenient);
      const len = s.length;
      const bahtIdx = s.indexOf('บาท', bodyStart);
      let intPart = '0';
      let satang = 0;
      if (bahtIdx !== -1) {
          intPart = parseThaiInteger(s, bodyStart, bahtIdx, lenient);
          const after = skip(s, bahtIdx + 3, len, lenient);
          if (after === len) {
              if (!lenient)
                  fail();
          }
          else if (s.startsWith('ถ้วน', after)) {
              if (skip(s, after + 4, len, lenient) !== len)
                  fail();
          }
          else {
              satang = parseSatang(s, after, lenient);
          }
      }
      else {
          satang = parseSatang(s, bodyStart, lenient);
      }
      if (intPart === '0' && !satang) {
          if (neg && !lenient)
              fail();
          return '0';
      }
      const sign = neg ? '-' : '';
      return satang ? sign + intPart + '.' + (satang < 10 ? '0' + satang : satang) : sign + intPart;
  }
  function parseThaiBahtText(input, options) {
      const decimal = parseThaiBahtDecimal(input, options);
      if (decimal.length > 15 && !(options && options.allowUnsafeNumber)) {
          if (!Number.isSafeInteger(Number(decimal.replace(/[-.]/g, ''))))
              rangeFail();
      }
      return Number(decimal);
  }
  function parseThaiNumberText(input, options) {
      const lenient = Boolean(options && options.lenient);
      const [s, neg, bodyStart] = prepare(input, lenient);
      const len = s.length;
      const dotIdx = s.indexOf('จุด', bodyStart);
      const intPart = parseThaiInteger(s, bodyStart, dotIdx === -1 ? len : dotIdx, lenient);
      let fracPart = '';
      let fracNonZero = false;
      if (dotIdx !== -1) {
          let pos = skip(s, dotIdx + 3, len, lenient);
          if (pos >= len)
              fail();
          while (pos < len) {
              const packed = matchWord(s, pos, len);
              if (packed === 5)
                  fracPart += '0';
              else if (packed > 5 && (packed >> 8) === 1) {
                  fracPart += String((packed >> 4) & 15);
                  fracNonZero = true;
              }
              else
                  fail();
              pos = skip(s, pos + (packed & 15), len, lenient);
          }
      }
      const isZero = intPart === '0' && !fracNonZero;
      if (isZero && neg && !lenient)
          fail();
      return (neg && !isZero ? '-' : '') + (fracPart ? intPart + '.' + fracPart : intPart);
  }
  return {
    default: parseThaiBahtText,
    parseThaiBahtText: parseThaiBahtText,
    parseThaiBahtDecimal: parseThaiBahtDecimal,
    parseThaiNumberText: parseThaiNumberText
  };
});
