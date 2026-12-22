import type { SheetRow } from '../../calculator';

export function exportSheet(rows: SheetRow[]): void {
  const blob = new Blob([JSON.stringify({ version: 1, rows }, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'calculus-sheet.json';
  anchor.click();
  URL.revokeObjectURL(url);
}
