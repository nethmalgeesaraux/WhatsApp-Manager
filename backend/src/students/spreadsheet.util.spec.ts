import * as XLSX from 'xlsx';
import { describe, expect, it } from 'vitest';
import { parseContactSpreadsheet } from './spreadsheet.util.js';

function workbookBuffer(rows: unknown[][]): Buffer {
  const sheet = XLSX.utils.aoa_to_sheet(rows);
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, 'Contacts');
  return XLSX.write(book, { type: 'buffer', bookType: 'xlsx' }) as Buffer;
}

describe('parseContactSpreadsheet', () => {
  it('keeps every number when the sheet has no header and no name', () => {
    const buffer = workbookBuffer([
      [94715588169],
      [94715593599],
      [94715599323],
    ]);

    expect(parseContactSpreadsheet(buffer)).toEqual([
      { name: '', phone: '94715588169', batch: '', district: '' },
      { name: '', phone: '94715593599', batch: '', district: '' },
      { name: '', phone: '94715599323', batch: '', district: '' },
    ]);
  });

  it('still reads a sheet that has name and phone columns', () => {
    const buffer = workbookBuffer([
      ['Name', 'Phone', 'Batch'],
      ['Nimal', '0771234567', '2026 A/L Physics'],
    ]);

    expect(parseContactSpreadsheet(buffer)).toEqual([
      {
        name: 'Nimal',
        phone: '0771234567',
        batch: '2026 A/L Physics',
        district: '',
      },
    ]);
  });
});
