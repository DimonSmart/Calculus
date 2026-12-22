import { X } from 'lucide-react';
import { calculate, formatNumber, type SheetRow } from '../../calculator';

type CalculationRowProps = {
  row: SheetRow;
  index: number;
  onUpdate: (id: string, patch: Partial<SheetRow>) => void;
  onDelete: (id: string) => void;
};

export function CalculationRow({ row, index, onUpdate, onDelete }: CalculationRowProps) {
  const result = calculate(row.expression);

  return (
    <div className="calc-row">
      <div className="row-index">{index + 1}</div>
      <div className="expression-cell">
        <textarea rows={1}
          onKeyDown={event => { if (event.key === 'Enter') event.preventDefault(); }}
          aria-label={`Expression ${index + 1}`}
          value={row.expression}
          onChange={event => onUpdate(row.id, { expression: event.target.value })}
          placeholder="Write a calculation with notes..."
          spellCheck={false}
        />
        {result.error && !result.incomplete
          && <span className="error-hint">{result.error}</span>}
        {result.incomplete && result.error
          && <span className="error-hint muted-error">{result.error}</span>}
      </div>
      <div className={'result-cell ' + (result.error ? 'invalid' : '')}>
        {result.value !== null
          ? formatNumber(result.value)
          : <span className="result-placeholder">—</span>}
      </div>
      <div className="unit-cell">
        <input aria-label={`Unit ${index + 1}`}
          value={row.unit}
          onChange={event => onUpdate(row.id, { unit: event.target.value })}
          placeholder="unit"
        />
      </div>
      <button className="delete-row" onClick={() => onDelete(row.id)}
        aria-label={`Delete row ${index + 1}`} title="Delete row">
        <X size={19} />
      </button>
    </div>
  );
}
