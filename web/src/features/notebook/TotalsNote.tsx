import { formatNumber, type UnitTotal } from '../../calculator';
import { Sketch } from '../../components/Sketch';

type TotalsNoteProps = {
  totals: UnitTotal[];
};

export function TotalsNote({ totals }: TotalsNoteProps) {
  return (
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
  );
}
