import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, Pencil, Plus } from 'lucide-react';
import type { SheetRow } from '../../calculator';
import { Sketch } from '../../components/Sketch';
import { CalculationRow } from './CalculationRow';
import type { Notebook } from './types';

type NotebookViewProps = {
  notebook: Notebook;
  onSelectPage: (index: number) => void;
  onAddPage: () => void;
  onSetPageTitle: (title: string) => void;
  onUpdateRow: (id: string, patch: Partial<SheetRow>) => void;
  onAddRow: () => void;
  onDeleteRow: (id: string) => void;
};

export function NotebookView({
  notebook,
  onSelectPage,
  onAddPage,
  onSetPageTitle,
  onUpdateRow,
  onAddRow,
  onDeleteRow,
}: NotebookViewProps) {
  const { pages, active } = notebook;
  const page = pages[active];

  useEffect(() => {
    document.querySelector('.tabs [aria-current]')?.scrollIntoView({
      block: 'nearest',
      inline: 'nearest',
    });
  }, [active]);

  return (
    <section className="notebook" aria-label="Calculation notebook">
      <nav aria-label="Pages">
        <div className="tabs">
          {pages.map((item, index) => (
            <button key={index} aria-current={active === index ? 'page' : undefined}
              onClick={() => onSelectPage(index)}>
              {item.title.trim() || `Page ${index + 1}`}
            </button>
          ))}
        </div>
        <button onClick={onAddPage} aria-label="Add page"><Plus /></button>
      </nav>
      <div className="spiral" aria-hidden="true" />
      <div className="notebook-paper" key={active}>
        <div className="notebook-header">
          <label>
            <Pencil size={18} />
            <input aria-label="Page title" value={page.title} placeholder="Untitled"
              maxLength={45} onChange={event => onSetPageTitle(event.target.value)} />
          </label>
          <button disabled={!active} onClick={() => onSelectPage(active - 1)}
            aria-label="Previous page"><ChevronLeft /></button>
          <span>{active + 1} / {pages.length}</span>
          <button disabled={active === pages.length - 1}
            onClick={() => onSelectPage(active + 1)} aria-label="Next page">
            <ChevronRight />
          </button>
        </div>

        <div className="rows">
          {page.rows.map((row, index) => (
            <CalculationRow key={row.id} row={row} index={index}
              onUpdate={onUpdateRow} onDelete={onDeleteRow} />
          ))}
        </div>

        <button className="add-row" onClick={onAddRow}>
          <span className="add-icon"><Plus size={19} /></span>
          <span>Add a line</span>
        </button>
        <Sketch />
      </div>
    </section>
  );
}
