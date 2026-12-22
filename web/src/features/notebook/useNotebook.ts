import { useEffect, useMemo, useState } from 'react';
import type { SheetRow } from '../../calculator';
import { aggregate } from '../../calculator';
import { createRow, loadNotebook, saveNotebook } from './storage';
import type { Notebook, NotebookPage } from './types';

export function useNotebook() {
  const [notebook, setNotebook] = useState<Notebook>(loadNotebook);
  const [saved, setSaved] = useState(true);

  const page = notebook.pages[notebook.active];
  const totals = useMemo(() => aggregate(page.rows), [page.rows]);

  useEffect(() => {
    setSaved(saveNotebook(notebook));
  }, [notebook]);

  const editPage = (change: (page: NotebookPage) => NotebookPage) => {
    setNotebook(current => ({
      ...current,
      pages: current.pages.map((item, index) =>
        index === current.active ? change(item) : item),
    }));
  };

  const setPageTitle = (title: string) => {
    editPage(current => ({ ...current, title }));
  };

  const setRows = (change: SheetRow[] | ((rows: SheetRow[]) => SheetRow[])) => {
    editPage(current => ({
      ...current,
      rows: typeof change === 'function' ? change(current.rows) : change,
    }));
  };

  const setActivePage = (index: number) => {
    setNotebook(current => ({ ...current, active: index }));
  };

  const addPage = () => {
    setNotebook(current => ({
      active: current.pages.length,
      pages: [...current.pages, {
        title: `Page ${current.pages.length + 1}`,
        rows: [createRow()],
      }],
    }));
  };

  const updateRow = (id: string, patch: Partial<SheetRow>) => {
    setRows(current => {
      const updated = current.map(row => row.id === id ? { ...row, ...patch } : row);
      const last = updated.at(-1);
      if (last?.id === id && (last.expression.trim() || last.unit.trim())) {
        updated.push(createRow());
      }
      return updated;
    });
  };

  const addRow = () => setRows(current => [...current, createRow()]);
  const deleteRow = (id: string) => setRows(current => current.filter(row => row.id !== id));

  const clearCurrentPage = () => {
    if (page.rows.some(row => row.expression || row.unit)
      && !window.confirm('Clear this calculation sheet?')) return;
    setRows([createRow()]);
  };

  return {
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
  };
}
