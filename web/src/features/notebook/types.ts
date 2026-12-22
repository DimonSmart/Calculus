import type { SheetRow } from '../../calculator';

export type NotebookPage = {
  title: string;
  rows: SheetRow[];
};

export type Notebook = {
  pages: NotebookPage[];
  active: number;
};
