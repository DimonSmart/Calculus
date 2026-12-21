import { useEffect, useMemo, useState } from 'react';
import {
  Plus, ArrowDownToLine, RotateCcw, X, Moon, Sun, Pencil, ChevronLeft, ChevronRight,
} from 'lucide-react';
import { aggregate, calculate, formatNumber, type SheetRow } from './calculator';

const STORAGE_KEY = 'calculus.sheet.v1';
const starterRows: SheetRow[] = [
  { id: '1', expression: '1 by the cat feeder + 2 by the table + 2 * 4 in the room', unit: 'outlets' },
  { id: '2', expression: '4 in the living room + 4 in the hallway + 1 for the vacuum', unit: 'outlets' },
  { id: '3', expression: '2 in the bedroom + 2 by the bed', unit: 'outlets' },
  { id: '4', expression: '5 ceiling lights + 2 wall lights', unit: 'lights' },
  { id: '5', expression: '', unit: '' },
];

function createRow(): SheetRow {
  return { id: crypto.randomUUID(), expression: '', unit: '' };
}

function loadRows(): SheetRow[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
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

const bookKey = 'calculus.book.v2';
type Page = { title: string; rows: SheetRow[] };
type Book = { pages: Page[]; active: number };

function loadBook(): Book {
  try {
    const book = JSON.parse(localStorage.getItem(bookKey) || 'null');
    if (Number.isInteger(book?.active) && Array.isArray(book.pages) && book.pages[book.active]
      && book.pages.every((page: Page) => typeof page.title === 'string' && Array.isArray(page.rows)
        && page.rows.every(row => typeof row.id === 'string' && typeof row.expression === 'string' && typeof row.unit === 'string'))) return book;
  } catch { /* Storage may be disabled. */ }
  return { active: 0, pages: [
    { title: 'Apartment', rows: loadRows() },
    { title: 'Road trip', rows: [
      { ...createRow(), expression: '185 to the coast + 32 detour + 185 back', unit: 'km' },
      { ...createRow(), expression: '2 nights * 85 + 24 parking', unit: '€' },
      { ...createRow(), expression: '48 fuel + 3 coffees * 2', unit: '€' }, createRow()] },
    { title: 'Scratchpad', rows: [createRow()] },
  ] };
}

function Sketch({ coffee = false }) {
  return <svg aria-hidden="true" className={coffee ? 'cup' : 'house'} viewBox="0 0 300 130" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
    {coffee ? <g transform="translate(14 0) rotate(-5 140 70)">
      <path d="M56 96C5 114 137 129 196 111S201 90 177 89M38 104Q88 132 208 109M64 46Q71 112 115 106Q167 111 173 43C180 21 55 27 64 46Q93 67 172 44M171 51C222 26 202 84 158 85M173 56Q214 39 161 81"/>
      <path fill="#a4663b" fillOpacity=".22" d="M70 48Q94 29 167 47Q116 64 70 48"/>
      <path d="M107 30C80 23 125 13 102 3M132 28Q119 23 139 12M69 56l10 23-5-21 12 31-6-27 13 33-5-20 11 22M76 111l-17 1 43 4-23 1 56 2M178 93q57 5 7 11"/>
    </g> : <g>
      <path fill="#c87c54" fillOpacity=".12" stroke="none" d="M50 73L109 20 191 33 230 75 153 65 108 28Z"/>
      <path d="M9 112Q68 105 145 111T283 109M38 114l107-6M48 75L109 22 161 72M54 71L108 18Q138 23 196 29L233 74 154 67M65 61l-2 48 88 3 68-7-2-31M148 60l3 55M84 110l2-30 20-2-1 35M101 95h1M116 75l20-1-1 18-19 1 1-20M126 74v19M114 84l23-2M101 52q9-14 16 0-5 12-16 0M174 81l25-1-1 12-24 2 1-15M186 79l1 14M168 24l-1-13 12 2 1 14"/>
      <path opacity=".6" d="M112 25l44 46 72 4M116 30l78 5-72-1 76 6-65-1 66 6-64-2 76 10-69-5 73 11-68-5 74 11-68-6 69 11M69 66l-1 41 5-45-1 32 6-36M84 83l19-4-18 10 17-6-16 12 16-7-17 13 16-7-14 12M46 118l82-4-43 7 113-7-46 6 76-10"/>
      <path d="M28 105q-18-9-5-19-2-13 9-11 0-17 10-12 8-6 9 15 13 12-2 19M39 110l1-29m-8 9 7 9 8-13M218 103q-6-10 5-12 0-15 11-7 12-13 15 5 13-1 9 12M235 28q7-5 12 1 3-7 11-6M254 42q6-5 9 0l6-5"/>
    </g>}
  </svg>;
}

export default function App() {
  const [{ pages, active }, setBook] = useState(loadBook);
  const { rows, title } = pages[active];
  const [saved, setSaved] = useState(true);
  const edit = (change: (page: Page) => Page) => setBook(book => ({
    ...book, pages: book.pages.map((page, i) => i === active ? change(page) : page)
  }));
  const setRows = (change: SheetRow[] | ((rows: SheetRow[]) => SheetRow[])) =>
    edit(page => ({ ...page, rows: typeof change === 'function' ? change(page.rows) : change }));
  const turn = (index: number) => setBook(book => ({ ...book, active: index }));
  const addPage = () => setBook({ active: pages.length, pages: [...pages,
    { title: 'Page ' + (pages.length + 1), rows: [createRow()] }] });
  const [darkPaper, setDarkPaper] = useState(false);
  const totals = useMemo(() => aggregate(rows), [rows]);

  useEffect(() => {
    try {
      localStorage.setItem(bookKey, JSON.stringify({ pages, active }));
      setSaved(true);
    } catch { setSaved(false); }
  }, [pages, active]);

  useEffect(() => {
    document.querySelector('.tabs [aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [active]);

  const updateRow = (id: string, patch: Partial<SheetRow>) => {
    setRows(current => {
      const updated = current.map(row => row.id === id ? { ...row, ...patch } : row);
      const last = updated.at(-1);
      if (last?.id === id && (last.expression.trim() || last.unit.trim())) updated.push(createRow());
      return updated;
    });
  };

  const addRow = () => setRows(current => [...current, createRow()]);
  const deleteRow = (id: string) => setRows(current => current.filter(row => row.id !== id));

  const resetSheet = () => {
    if (rows.some(row => row.expression || row.unit) && !window.confirm('Clear this calculation sheet?')) return;
    setRows([createRow()]);
  };

  const exportSheet = () => {
    const blob = new Blob([JSON.stringify({ version: 1, rows }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'calculus-sheet.json';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className={darkPaper ? 'app-shell evening' : 'app-shell'}>
      <header className="topbar">
        <a className="brand" href="#" aria-label="Calculus home">
          <span>Calculus</span>
        </a>
        <div className="topbar-right">
          <span role="status">{saved ? 'Saved locally' : 'Not saved'}</span>
          <button className="icon-button" onClick={() => setDarkPaper(value => !value)} title={darkPaper ? "Switch to light theme" : "Switch to dark theme"} aria-label="Dark theme" aria-pressed={darkPaper}>
            {darkPaper ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button className="icon-button" onClick={exportSheet} title="Export sheet" aria-label="Export sheet"><ArrowDownToLine size={19} /></button>
          <button className="icon-button" onClick={resetSheet} title="Clear sheet" aria-label="Clear sheet"><RotateCcw size={18} /></button>
        </div>
      </header>

      <section className="workspace">
        <div className="desk-layout">
          <section className="notebook" aria-label="Calculation notebook">
            <nav aria-label="Pages">
              <div className="tabs">
                {pages.map((page, i) => <button key={i} aria-current={active === i ? 'page' : undefined}
                  onClick={() => turn(i)}>{page.title.trim() || 'Page ' + (i + 1)}</button>)}
              </div>
              <button onClick={addPage} aria-label="Add page"><Plus /></button>
            </nav>
            <div className="spiral" aria-hidden="true" />
            <div className="notebook-paper" key={active}>
              <div className="notebook-header">
                <label><Pencil size={18}/><input aria-label="Page title" value={title} placeholder="Untitled"
                  maxLength={45} onChange={event => {
                    const value = event.target.value;
                    edit(page => ({ ...page, title: value }));
                  }} /></label>
                <button disabled={!active} onClick={() => turn(active - 1)} aria-label="Previous page"><ChevronLeft /></button>
                <span>{active + 1} / {pages.length}</span>
                <button disabled={active === pages.length - 1} onClick={() => turn(active + 1)} aria-label="Next page"><ChevronRight /></button>
              </div>

              <div className="rows">
                {rows.map((row, index) => {
                  const result = calculate(row.expression);
                  return (
                    <div className="calc-row" key={row.id}>
                      <div className="row-index">{index + 1}</div>
                      <div className="expression-cell">
                        <textarea rows={1} onKeyDown={event => { if (event.key === 'Enter') event.preventDefault(); }}
                          aria-label={'Expression ' + (index + 1)}
                          value={row.expression}
                          onChange={event => updateRow(row.id, { expression: event.target.value })}
                          placeholder="Write a calculation with notes..."
                          spellCheck={false}
                        />
                        {result.error && !result.incomplete && <span className="error-hint">{result.error}</span>}
                        {result.incomplete && result.error && <span className="error-hint muted-error">{result.error}</span>}
                      </div>
                      <div className={'result-cell ' + (result.error ? 'invalid' : '')}>
                        {result.value !== null ? formatNumber(result.value) : <span className="result-placeholder">—</span>}
                      </div>
                      <div className="unit-cell">
                        <input
                          aria-label={'Unit ' + (index + 1)}
                          value={row.unit}
                          onChange={event => updateRow(row.id, { unit: event.target.value })}
                          placeholder="unit"
                        />
                      </div>
                      <button className="delete-row" onClick={() => deleteRow(row.id)} aria-label={'Delete row ' + (index + 1)} title="Delete row"><X size={19} /></button>
                    </div>
                  );
                })}
              </div>

              <button className="add-row" onClick={addRow}>
                <span className="add-icon"><Plus size={19} /></span>
                <span>Add a line</span>
              </button>
              <Sketch />
            </div>
          </section>

          <aside className="totals-note" aria-label="Calculation totals">
            <div className="totals-note-title">All together</div>
            {totals.length > 0 ? (
              <div className="totals-list">
                {totals.map(total => (
                  <div className="total-card" key={total.unit.toLocaleLowerCase()}>
                    <strong>{formatNumber(total.value)}</strong>
                    <span>{total.unit}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-total">Add an expression and a unit to see your totals here.</div>
            )}
            <Sketch coffee />
          </aside>
        </div>
      </section>
    </main>
  );
}
