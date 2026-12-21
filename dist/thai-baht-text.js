/*! thai-baht-text | MIT License | https://github.com/antronic/thai-baht-text-js */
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
  const GROUP_SIZE = 6;
  const MAX_INPUT_LENGTH = 1000;
  const MAX_EXPONENT = 1000;
  const PRIMARY_UNIT = 'บาท';
  const SECONDARY_UNIT = 'สตางค์';
  const WHOLE_NUMBER_TEXT = 'ถ้วน';
  const NEGATIVE_TEXT = 'ลบ';
  const MILLION_TEXT = 'ล้าน';
  const DIGIT_TEXTS = [
      'ศูนย์',
      'หนึ่ง',
      'สอง',
      'สาม',
      'สี่',
      'ห้า',
      'หก',
      'เจ็ด',
      'แปด',
      'เก้า',
  ];
  const PLACE_TEXTS = ['', 'สิบ', 'ร้อย', 'พัน', 'หมื่น', 'แสน'];
  const DECIMAL_PATTERN = /^([+-]?)(?:(\d+)(?:\.(\d*))?|\.(\d+))(?:[eE]([+-]?\d+))?$/;
  const INVALID_INPUT_MESSAGE = 'Invalid input. Expected a number or a string representing a number.';
  function zeros(count) {
      let result = '';
      for (let i = 0; i < count; i += 1) {
          result += '0';
      }
      return result;
  }
  function expandDecimal(intDigits, fracDigits, exponentText) {
      if (!exponentText) {
          return { intPart: intDigits, fracPart: fracDigits };
      }
      const exponent = parseInt(exponentText, 10);
      if (Math.abs(exponent) > MAX_EXPONENT) {
          throw new RangeError(`Exponent out of supported range (|exp| <= ${MAX_EXPONENT}).`);
      }
      const digits = intDigits + fracDigits;
      const decimalPoint = intDigits.length + exponent;
      if (decimalPoint <= 0) {
          return {
              intPart: '0',
              fracPart: zeros(-decimalPoint) + digits,
          };
      }
      if (decimalPoint >= digits.length) {
          return {
              intPart: digits + zeros(decimalPoint - digits.length),
              fracPart: '',
          };
      }
      return {
          intPart: digits.slice(0, decimalPoint),
          fracPart: digits.slice(decimalPoint),
      };
  }
  function normalizeAmount(input) {
      if (typeof input !== 'string' && typeof input !== 'number') {
          throw new TypeError(INVALID_INPUT_MESSAGE);
      }
      if (typeof input === 'number' && !Number.isFinite(input)) {
          throw new TypeError(INVALID_INPUT_MESSAGE);
      }
      const trimmed = typeof input === 'number' ? String(input) : input.trim();
      if (trimmed.length === 0) {
          throw new TypeError(INVALID_INPUT_MESSAGE);
      }
      if (trimmed.length > MAX_INPUT_LENGTH) {
          throw new RangeError(`Input exceeds maximum supported length (${MAX_INPUT_LENGTH} characters).`);
      }
      const match = DECIMAL_PATTERN.exec(trimmed);
      if (!match) {
          throw new TypeError(INVALID_INPUT_MESSAGE);
      }
      const negative = match[1] === '-';
      const rawInt = match[2] !== undefined ? match[2] : '0';
      const rawFrac = match[3] !== undefined ? match[3] : (match[4] !== undefined ? match[4] : '');
      const expanded = expandDecimal(rawInt, rawFrac, match[5]);
      const fracPart = `${expanded.fracPart}00`.slice(0, 2);
      return { negative, intPart: expanded.intPart, fracPart };
  }
  function readDigits(digits) {
      let start = 0;
      while (start < digits.length && digits.charCodeAt(start) === 48) {
          start += 1;
      }
      const length = digits.length - start;
      if (length === 0) {
          return '';
      }
      let output = '';
      for (let i = 0; i < length; i += 1) {
          const digit = digits.charCodeAt(start + i) - 48;
          const remaining = length - 1 - i;
          const place = remaining % GROUP_SIZE;
          if (digit !== 0) {
              if (place === 1) {
                  if (digit === 2) {
                      output += 'ยี่';
                  }
                  else if (digit !== 1) {
                      output += DIGIT_TEXTS[digit];
                  }
              }
              else if (place === 0 && digit === 1 && i > 0) {
                  output += 'เอ็ด';
              }
              else {
                  output += DIGIT_TEXTS[digit];
              }
              output += PLACE_TEXTS[place];
          }
          if (place === 0 && remaining > 0) {
              output += MILLION_TEXT;
          }
      }
      return output;
  }
  function ThaiBahtText(input) {
      const { negative, intPart, fracPart } = normalizeAmount(input);
      const bahtText = readDigits(intPart);
      const satangText = readDigits(fracPart);
      if (!bahtText && !satangText) {
          return '';
      }
      let result = negative ? NEGATIVE_TEXT : '';
      if (bahtText) {
          result += bahtText + PRIMARY_UNIT;
          if (!satangText) {
              result += WHOLE_NUMBER_TEXT;
          }
      }
      if (satangText) {
          result += satangText + SECONDARY_UNIT;
      }
      return result;
  }
  return ThaiBahtText;
});
