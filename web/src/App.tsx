import { useEffect, useMemo, useState } from 'react';
import { Plus, Trash2, Calculator, ArrowDownToLine, RotateCcw, Sparkles, Command } from 'lucide-react';
import { aggregate, calculate, formatNumber, type SheetRow } from './calculator';

const STORAGE_KEY = 'calculus.sheet.v1';
const starterRows: SheetRow[] = [
  { id: '1', expression: '1 for the cat feeder + 2 by the table + 2 * 4 in the room', unit: 'outlets' },
  { id: '2', expression: '4 in the hall + 4 in the corridor + 1 for the vacuum cleaner', unit: 'outlets' },
  { id: '3', expression: '40 meters in the hall / 4 meters per skirting board', unit: 'skirting boards' },
  { id: '4', expression: '', unit: '' },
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

export default function App() {
  const [rows, setRows] = useState<SheetRow[]>(loadRows);
  const [saved, setSaved] = useState(true);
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
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="Calculus home">
          <span className="brand-mark"><Calculator size={19} strokeWidth={2.2} /></span>
          <span>calculus<span className="brand-period">.</span></span>
        </a>
        <div className="topbar-right">
          <span className="save-state"><span className={saved ? 'save-dot' : 'save-dot pending'} />{saved ? 'Saved locally' : 'Saving…'}</span>
          <button className="icon-button subtle" onClick={exportSheet} title="Export sheet" aria-label="Export sheet"><ArrowDownToLine size={17} /></button>
          <button className="icon-button subtle" onClick={resetSheet} title="Clear sheet" aria-label="Clear sheet"><RotateCcw size={17} /></button>
        </div>
      </header>

      <section className="workspace">
        <div className="intro">
          <div className="eyebrow"><span className="eyebrow-line" /> YOUR THINKING, COUNTED</div>
          <h1>Make room for<br /><span>the whole picture.</span></h1>
          <p className="intro-copy">A little context. A few numbers. Everything adds up.<br className="desktop-break" /> Write calculations the way you naturally think.</p>
        </div>

        <section className="sheet-card" aria-label="Calculation sheet">
          <div className="sheet-heading">
            <div>
              <div className="sheet-title">Untitled calculation</div>
              <div className="sheet-subtitle">{rows.filter(row => row.expression.trim()).length} entries <span>·</span> Live results</div>
            </div>
            <div className="live-pill"><span /> LIVE</div>
          </div>

          <div className="column-labels">
            <span>EXPRESSION</span><span>RESULT</span><span>UNIT</span><span />
          </div>

          <div className="rows">
            {rows.map((row, index) => {
              const result = calculate(row.expression);
              return (
                <div className="calc-row" key={row.id}>
                  <div className="row-index">{String(index + 1).padStart(2, '0')}</div>
                  <div className="expression-cell">
                    <input
                      aria-label={`Expression ${index + 1}`}
                      value={row.expression}
                      onChange={event => updateRow(row.id, { expression: event.target.value })}
                      placeholder="e.g. 2 by the window + 4 in the hall"
                      spellCheck={false}
                    />
                    {result.error && !result.incomplete && <span className="error-hint">{result.error}</span>}
                    {result.incomplete && result.error && <span className="error-hint muted-error">{result.error}</span>}
                  </div>
                  <div className={`result-cell ${result.error ? 'invalid' : ''}`}>
                    {result.value !== null ? formatNumber(result.value) : <span className="result-placeholder">—</span>}
                  </div>
                  <div className="unit-cell">
                    <input
                      aria-label={`Unit ${index + 1}`}
                      value={row.unit}
                      onChange={event => updateRow(row.id, { unit: event.target.value })}
                      placeholder="unit"
                    />
                  </div>
                  <button className="delete-row" onClick={() => deleteRow(row.id)} aria-label={`Delete row ${index + 1}`} title="Delete row"><Trash2 size={16} /></button>
                </div>
              );
            })}
          </div>

          <button className="add-row" onClick={addRow}><span className="add-icon"><Plus size={16} /></span> Add a calculation <span className="add-shortcut">↵</span></button>

          <div className="sheet-footer">
            <span><Sparkles size={14} /> Numbers are extracted automatically. Notes stay yours.</span>
            <span className="keyboard-hint"><Command size={12} /> Local first</span>
          </div>
        </section>

        <section className="totals-section">
          <div className="totals-heading">
            <div>
              <div className="eyebrow"><span className="eyebrow-line" /> THE BIG PICTURE</div>
              <h2>All together.</h2>
            </div>
            <span className="totals-count">{totals.length} {totals.length === 1 ? 'unit' : 'units'}</span>
          </div>
          {totals.length > 0 ? (
            <div className="totals-grid">
              {totals.map(total => (
                <div className="total-card" key={total.unit.toLocaleLowerCase()}>
                  <span className="total-unit">{total.unit}</span>
                  <strong>{formatNumber(total.value)}</strong>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-total">Add an expression and a unit to see your totals here.</div>
          )}
        </section>

        <footer className="page-footer">
          <span>CALCULUS <span className="brand-period">·</span> A CLEARER WAY TO COUNT</span>
          <span>Everything stays on this device.</span>
        </footer>
      </section>
    </main>
  );
}