import ThaiBahtText, { THBText } from '../dist/esm/thai-baht-text.js'

// Pass a finite number or base-10 numeric string: ThaiBahtText(input)
console.log(ThaiBahtText(10050))
// => 'หนึ่งหมื่นห้าสิบบาทถ้วน'

console.log(ThaiBahtText(-250.5))
// => 'ลบสองร้อยห้าสิบบาทห้าสิบสตางค์'

console.log(ThaiBahtText('1.2345e2'))
// => 'หนึ่งร้อยยี่สิบสามบาทสี่สิบห้าสตางค์'

console.log(ThaiBahtText(12345678988888.50))
// => 'สิบสองล้านสามแสนสี่หมื่นห้าพันหกร้อยเจ็ดสิบแปดล้านเก้าแสนแปดหมื่นแปดพันแปดร้อยแปดสิบแปดบาทห้าสิบสตางค์'

// For integers past Number.MAX_SAFE_INTEGER (9007199254740991), pass a string
// to preserve exact digit-by-digit precision.
console.log(THBText('9007199254740993'))
// => 'เก้าพันเจ็ดล้านหนึ่งแสนเก้าหมื่นเก้าพันสองร้อยห้าสิบสี่ล้านเจ็ดแสนสี่หมื่นเก้าร้อยเก้าสิบสามบาทถ้วน'
