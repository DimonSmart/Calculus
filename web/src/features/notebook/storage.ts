import type { SheetRow } from '../../calculator';
import type { Notebook, NotebookPage } from './types';

const STORAGE_KEY = 'calculus.book.v2';
const LEGACY_STORAGE_KEY = 'calculus.sheet.v1';

export function createRow(): SheetRow {
  return { id: crypto.randomUUID(), expression: '', unit: '' };
}

const starterRows: SheetRow[] = [
  { id: '1', expression: '1 by the cat feeder + 2 by the table + 2 * 4 in the room', unit: 'outlets' },
  { id: '2', expression: '4 in the living room + 4 in the hallway + 1 for the vacuum', unit: 'outlets' },
  { id: '3', expression: '2 in the bedroom + 2 by the bed', unit: 'outlets' },
  { id: '4', expression: '5 ceiling lights + 2 wall lights', unit: 'lights' },
  { id: '5', expression: '', unit: '' },
];

function loadLegacyRows(): SheetRow[] {
  try {
    const saved = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!saved) return starterRows;

    const parsed: unknown = JSON.parse(saved);
    if (Array.isArray(parsed) && parsed.every((row) =>
      row && typeof row.id === 'string' && typeof row.expression === 'string' && typeof row.unit === 'string')) {
      return parsed.length === 0 || parsed.at(-1)?.expression || parsed.at(-1)?.unit
        ? [...parsed, createRow()]
        : parsed;
    }
  } catch {
    // Recover with a fresh sheet if stored data is malformed.
  }

  return starterRows;
}

function isNotebook(value: unknown): value is Notebook {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Notebook;
  return Number.isInteger(candidate.active)
    && Array.isArray(candidate.pages)
    && candidate.pages.length > 0
    && candidate.active >= 0
    && candidate.active < candidate.pages.length
    && candidate.pages.every((page: NotebookPage) =>
      page && typeof page.title === 'string'
      && Array.isArray(page.rows)
      && page.rows.every((row) =>
        row && typeof row.id === 'string'
        && typeof row.expression === 'string'
        && typeof row.unit === 'string'));
}

export function loadNotebook(): Notebook {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed: unknown = JSON.parse(saved);
      if (isNotebook(parsed)) return parsed;
    }
  } catch {
    // Storage may be disabled or contain malformed data.
  }

  return {
    active: 0,
    pages: [
      { title: 'Apartment', rows: loadLegacyRows() },
      {
        title: 'Road trip',
        rows: [
          { ...createRow(), expression: '185 to the coast + 32 detour + 185 back', unit: 'km' },
          { ...createRow(), expression: '2 nights * 85 + 24 parking', unit: '€' },
          { ...createRow(), expression: '48 fuel + 3 coffees * 2', unit: '€' },
          createRow(),
        ],
      },
      { title: 'Scratchpad', rows: [createRow()] },
    ],
  };
}

export function saveNotebook(notebook: Notebook): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notebook));
    return true;
  } catch {
    return false;
  }
}
