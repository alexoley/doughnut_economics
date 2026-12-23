export interface QrMatrix {
  version: number;
  level: 'L' | 'M' | 'Q' | 'H';
  mask: number;
  size: number;
  /** Rows of modules, true = dark, without the quiet zone. */
  rows: boolean[][];
}
export declare const QR_ORIGIN: string;
export declare const QUIET: number;
export function qrUrl(lang: string): string;
export function qrMatrix(text: string, level?: 'L' | 'M' | 'Q' | 'H'): QrMatrix;
export function qrSvg(m: QrMatrix): string;
export function qrPng(m: QrMatrix, scale?: number): Buffer;
export function formatBits(level: 'L' | 'M' | 'Q' | 'H', mask: number): number;
