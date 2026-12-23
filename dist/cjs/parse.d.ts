export interface ParseThaiBahtOptions {
    lenient?: boolean;
    allowUnsafeNumber?: boolean;
}
export declare function parseThaiBahtDecimal(input: string, options?: Omit<ParseThaiBahtOptions, 'allowUnsafeNumber'>): string;
export declare function parseThaiBahtText(input: string, options?: ParseThaiBahtOptions): number;
export declare function parseThaiNumberText(input: string, options?: Omit<ParseThaiBahtOptions, 'allowUnsafeNumber'>): string;
export default parseThaiBahtText;
