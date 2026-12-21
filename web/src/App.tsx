import { useEffect, useMemo, useState } from 'react';
import {
  Plus, Calculator, ArrowDownToLine, RotateCcw, MoreVertical,
  Check, Cloud, Sun, Sigma, Plug, Lightbulb, Home, Pencil,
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

function NotebookDoodles() {
  return (
    <div className="notebook-doodles" aria-hidden="true">
      <svg className="doodle-house" viewBox="0 0 310 120" fill="none">
        <path d="M22 78 100 15l78 63M47 61v49h108V61M83 110V79h34v31M62 75h14v14H62zM135 75h14v14h-14z" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M12 111h190M206 111h28M237 111h42" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
        <path d="M18 106c-7-17 1-30 13-34 2-17 25-19 31-3 15 3 19 24 7 37M188 108c-9-14-2-29 9-33 2-16 22-18 29-3 14 5 15 22 5 36" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
      </svg>
      <svg className="doodle-bulb" viewBox="0 0 80 100" fill="none">
        <path d="M40 9c-17 0-29 13-29 29 0 12 7 19 15 28 3 3 4 7 4 11h20c0-4 1-8 4-11 8-9 15-16 15-28C69 22 57 9 40 9Z" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
        <path d="M31 78h18M32 86h16M35 93h10M40 0v-5M8 16 1 10M72 16l7-6M5 48h-8M75 48h8" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
        <path d="m31 38 7 9 11-16-5 25" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    </div>
  );
}

function CoffeeDoodle() {
  return (
    <svg className="coffee-doodle" viewBox="0 0 150 130" fill="none" aria-hidden="true">
      <path d="M47 44c-9-12 9-15 0-27M72 40c-9-12 9-15 0-27M96 44c-9-12 9-15 0-27" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
      <path d="M24 55h89l-8 53c-2 10-10 15-21 15H55c-11 0-19-5-21-15l-10-53Z" stroke="currentColor" strokeWidth="3" strokeLinejoin="round"/>
      <path d="M113 67h12c13 0 16 23 3 31l-17 8" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
      <path d="M54 82c7-8 15-8 22 0 7-8 15-8 22 0M59 91h34" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
      <path d="M10 118h127" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );
}

export default function App() {
  const [rows, setRows] = useState<SheetRow[]>(loadRows);
  const [saved, setSaved] = useState(true);
  const [darkPaper, setDarkPaper] = useState(false);
  const totals = useMemo(() => aggregate(rows), [rows]);

  useEffect(() => {
    setSaved(false);
    const handle = window.setTimeout(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(rows));
      setSaved(true);
    }, 180);
    return () => window.clearTimeout(handle);
  }, [rows]);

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
          <span className="brand-mark"><Calculator size={27} strokeWidth={2} /></span>
          <span className="brand-name">Calculus</span>
        </a>
        <div className="topbar-right">
          <span className="save-state">
            {saved ? <Cloud size={18} /> : <span className="save-dot pending" />}
            {saved ? 'Saved automatically' : 'Saving…'}
          </span>
          <button className="icon-button" onClick={() => setDarkPaper(value => !value)} title="Change paper tone" aria-label="Change paper tone"><Sun size={20} /></button>
          <button className="icon-button" onClick={exportSheet} title="Export sheet" aria-label="Export sheet"><ArrowDownToLine size={19} /></button>
          <button className="icon-button" onClick={resetSheet} title="Clear sheet" aria-label="Clear sheet"><RotateCcw size={18} /></button>
        </div>
      </header>

      <section className="workspace">
        <div className="paper-title-tab">
          <span className="tab-icon"><Calculator size={31} /></span>
          <span className="tab-name">Calculus</span>
          <span className="tab-underline" />
        </div>

        <div className="desk-layout">
          <section className="notebook" aria-label="Calculation notebook">
            <div className="spiral" aria-hidden="true">
              {Array.from({ length: 28 }, (_, index) => (
                <span key={index}>
                  <svg viewBox="0 0 60 34" aria-hidden="true">
                    <defs>
                      <linearGradient id={`wire-metal-${index}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#292923" />
                        <stop offset="0.2" stopColor="#c8c5bb" />
                        <stop offset="0.42" stopColor="#55554f" />
                        <stop offset="0.58" stopColor="#eeeae0" />
                        <stop offset="0.82" stopColor="#77766e" />
                        <stop offset="1" stopColor="#252520" />
                      </linearGradient>
                      <linearGradient id={`paper-hole-${index}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#b6a78e" />
                        <stop offset="0.18" stopColor="#342d23" />
                        <stop offset="0.82" stopColor="#211d17" />
                        <stop offset="1" stopColor="#d2c4a9" />
                      </linearGradient>
                    </defs>
                    <path d="M49 8 L42 8 C32 7 12 3 7 10 C3 16 11 20 20 21 L47 25" fill="none" stroke="#292821" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M49 8 L42 8 C32 7 12 3 7 10 C3 16 11 20 20 21 L47 25" fill="none" stroke={`url(#wire-metal-${index})`} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M48 9 L42 9 C30 8 13 5 9 11 C6 15 13 18 21 19" fill="none" stroke="#fff" strokeOpacity=".48" strokeWidth=".8" />
                    <path d="M49 26 L42 26 C31 27 14 31 8 24 C4 19 12 15 21 14 L47 10" fill="none" stroke="#292821" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M49 26 L42 26 C31 27 14 31 8 24 C4 19 12 15 21 14 L47 10" fill="none" stroke={`url(#wire-metal-${index})`} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M48 25 L42 25 C31 26 15 29 10 24 C7 20 14 17 22 15" fill="none" stroke="#fff" strokeOpacity=".4" strokeWidth=".8" />
                    <rect x="44" y="5" width="10" height="24" rx="1.5" fill={`url(#paper-hole-${index})`} />
                    <rect x="46" y="7" width="6" height="20" rx=".7" fill="#211d17" opacity=".8" />
                  </svg>
                </span>
              ))}
            </div>
            <div className="notebook-paper">
              <div className="notebook-header">
                <div>
                  <div className="notebook-title">Apartment calculations <Pencil size={18} /></div>
                  <div className="notebook-subtitle">{rows.filter(row => row.expression.trim()).length} calculations <span>·</span> Results update as you type</div>
                </div>
                <span className="saved-note"><Check size={15} /> Saved</span>
              </div>

              <div className="rows">
                {rows.map((row, index) => {
                  const result = calculate(row.expression);
                  return (
                    <div className="calc-row" key={row.id}>
                      <div className="row-index">{index + 1}</div>
                      <div className="expression-cell">
                        <input
                          aria-label={'Expression ' + (index + 1)}
                          value={row.expression}
                          onChange={event => updateRow(row.id, { expression: event.target.value })}
                          placeholder="Write a calculation with notes..."
                          spellCheck={false}
                        />
                        {result.error && !result.incomplete && <span className="error-hint">{result.error}</span>}
                        {result.incomplete && result.error && <span className="error-hint muted-error">{result.error}</span>}
                      </div>
                      <div className="unit-cell">
                        <input
                          aria-label={'Unit ' + (index + 1)}
                          value={row.unit}
                          onChange={event => updateRow(row.id, { unit: event.target.value })}
                          placeholder="unit"
                        />
                      </div>
                      <div className={'result-cell ' + (result.error ? 'invalid' : '')}>
                        {result.value !== null ? formatNumber(result.value) : <span className="result-placeholder">—</span>}
                      </div>
                      <button className="delete-row" onClick={() => deleteRow(row.id)} aria-label={'Delete row ' + (index + 1)} title="Delete row"><MoreVertical size={19} /></button>
                    </div>
                  );
                })}
              </div>

              <button className="add-row" onClick={addRow}>
                <span className="add-icon"><Plus size={19} /></span>
                <span>Add another calculation…</span>
              </button>

              <NotebookDoodles />
              <div className="notebook-bottom-note">A little context. A few numbers. Everything adds up.</div>
            </div>
          </section>

          <aside className="totals-note" aria-label="Calculation totals">
            <div className="pin" aria-hidden="true" />
            <div className="totals-note-title"><Sigma size={31} /> <span>All together</span></div>
            <div className="totals-note-subtitle">Your totals by unit</div>
            {totals.length > 0 ? (
              <div className="totals-list">
                {totals.map((total, index) => (
                  <div className="total-card" key={total.unit.toLocaleLowerCase()}>
                    <div className="total-symbol">{index === 0 ? <Plug size={26} /> : index === 1 ? <Home size={26} /> : <Lightbulb size={26} />}</div>
                    <div className="total-info">
                      <span className="total-unit">{total.unit}</span>
                      <span className="total-breakdown">From {rows.filter(row => row.unit.trim().toLocaleLowerCase() === total.unit.toLocaleLowerCase() && calculate(row.expression).value !== null).length} entries</span>
                    </div>
                    <strong>{formatNumber(total.value)}</strong>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-total">Add an expression and a unit to see your totals here.</div>
            )}
            <div className="coffee-area"><CoffeeDoodle /><span>Take a little break.</span></div>
          </aside>
        </div>

        <footer className="page-footer">
          <span><span className="footer-brand">CALCULUS</span> <span className="brand-period">·</span> A CLEARER WAY TO COUNT</span>
          <span>Everything stays on this device.</span>
        </footer>
      </section>
    </main>
  );
}
