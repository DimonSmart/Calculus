import { useState } from 'react';
import { ArrowDownToLine, Moon, RotateCcw, Sun } from 'lucide-react';
import { exportSheet } from '../features/notebook/export';
import { NotebookView } from '../features/notebook/NotebookView';
import { TotalsNote } from '../features/notebook/TotalsNote';
import { useNotebook } from '../features/notebook/useNotebook';

export default function App() {
  const {
    notebook,
    page,
    totals,
    saved,
    setActivePage,
    setPageTitle,
    addPage,
    updateRow,
    addRow,
    deleteRow,
    clearCurrentPage,
  } = useNotebook();
  const [darkPaper, setDarkPaper] = useState(false);

  return (
    <main className={darkPaper ? 'app-shell evening' : 'app-shell'}>
      <header className="topbar">
        <a className="brand" href="#" aria-label="Calculus home">
          <span>Calculus</span>
        </a>
        <div className="topbar-right">
          <span role="status">{saved ? 'Saved locally' : 'Not saved'}</span>
          <button className="icon-button" onClick={() => setDarkPaper(value => !value)}
            title={darkPaper ? 'Switch to light theme' : 'Switch to dark theme'}
            aria-label="Dark theme" aria-pressed={darkPaper}>
            {darkPaper ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button className="icon-button" onClick={() => exportSheet(page.rows)}
            title="Export sheet" aria-label="Export sheet">
            <ArrowDownToLine size={19} />
          </button>
          <button className="icon-button" onClick={clearCurrentPage}
            title="Clear sheet" aria-label="Clear sheet">
            <RotateCcw size={18} />
          </button>
        </div>
      </header>

      <section className="workspace">
        <div className="desk-layout">
          <NotebookView notebook={notebook}
            onSelectPage={setActivePage}
            onAddPage={addPage}
            onSetPageTitle={setPageTitle}
            onUpdateRow={updateRow}
            onAddRow={addRow}
            onDeleteRow={deleteRow}
          />
          <TotalsNote totals={totals} />
        </div>
      </section>
    </main>
  );
}
