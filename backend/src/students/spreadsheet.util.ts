import { BadRequestException } from '@nestjs/common';
import * as XLSX from 'xlsx';

export interface ParsedContactRow {
  name: string;
  phone: string;
  batch: string;
  district: string;
}

const HEADER_NEEDLES = [
  'name',
  'student',
  'phone',
  'mobile',
  'whatsapp',
  'tel',
  'contact',
  'number',
  'batch',
  'class',
  'course',
  'district',
  'city',
  'branch',
];

export function cellToText(value: unknown): string {
  if (value == null) return '';
  if (typeof value === 'number' && Number.isFinite(value)) {
    const rounded = Math.round(value);
    if (Math.abs(value - rounded) < 1e-6) return String(rounded);
    return String(value);
  }
  return String(value).trim();
}

export function looksLikePhone(value: string): boolean {
  const digits = value.replace(/\D/g, '');
  return digits.length >= 9 && digits.length <= 15;
}

function isHeaderLabel(text: string): boolean {
  const lower = text.toLowerCase();
  if (!lower || looksLikePhone(text)) return false;
  return HEADER_NEEDLES.some((needle) => lower.includes(needle));
}

function columnIndex(headers: string[], needles: string[]): number {
  return headers.findIndex((header) =>
    needles.some((needle) => header.includes(needle)),
  );
}

function firstPhone(row: string[]): string {
  return row.find((cell) => looksLikePhone(cell)) ?? '';
}

/**
 * Reads an .xlsx / .xls / .csv sheet.
 * A file that is only a column of numbers (no name, no header) is valid:
 * the first number is kept, and each row becomes one contact.
 */
export function parseContactSpreadsheet(buffer: Buffer): ParsedContactRow[] {
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    throw new BadRequestException('Uploaded spreadsheet has no sheets');
  }

  const sheet = workbook.Sheets[firstSheetName];
  const matrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    defval: '',
    raw: true,
    blankrows: false,
  });

  const rows = matrix
    .map((row) => (Array.isArray(row) ? row.map(cellToText) : []))
    .filter((row) => row.some((cell) => cell !== ''));

  if (rows.length === 0) {
    throw new BadRequestException('Uploaded spreadsheet has no rows');
  }

  const labeled = rows[0].some((cell) => isHeaderLabel(cell));
  if (!labeled) {
    return rows
      .map((row) => ({
        name: '',
        phone: firstPhone(row) || row.find((cell) => cell) || '',
        batch: '',
        district: '',
      }))
      .filter((row) => row.phone !== '');
  }

  const headers = rows[0].map((cell) => cell.toLowerCase());
  const nameIdx = columnIndex(headers, ['name', 'student']);
  const phoneIdx = columnIndex(headers, [
    'phone',
    'mobile',
    'whatsapp',
    'tel',
    'contact',
    'number',
  ]);
  const batchIdx = columnIndex(headers, ['batch', 'class', 'course']);
  const districtIdx = columnIndex(headers, ['district', 'city', 'branch']);

  return rows
    .slice(1)
    .map((row) => ({
      name: nameIdx >= 0 ? (row[nameIdx] ?? '') : '',
      phone:
        phoneIdx >= 0 ? (row[phoneIdx] ?? '') : firstPhone(row),
      batch: batchIdx >= 0 ? (row[batchIdx] ?? '') : '',
      district: districtIdx >= 0 ? (row[districtIdx] ?? '') : '',
    }))
    .filter((row) => row.phone !== '' || row.name !== '');
}
