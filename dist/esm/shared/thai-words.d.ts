export type EdRule = 'royal' | 'tens-only';
export declare const DIGIT_TEXTS: readonly ["ศูนย์", "หนึ่ง", "สอง", "สาม", "สี่", "ห้า", "หก", "เจ็ด", "แปด", "เก้า"];
export declare const UNDER_100: readonly string[];
export declare function isRoyalEd(edRule?: EdRule): boolean;
export declare function readGroup6(val: number, hasHigher: boolean, royalEd: boolean): string;
export declare function readSafeInt(n: number): string;
export declare function readDigitString(digits: string, royalEd: boolean): string;
