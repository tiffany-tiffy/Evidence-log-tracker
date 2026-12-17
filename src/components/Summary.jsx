import { STATUSES } from '../evidenceSlice';

const COLORS = { Collected: 'primary', 'In Lab': 'warning', Analysed: 'info', Returned: 'success' };

export default function Summary({ items }) {
  return (
    <div className="row g-3 mb-4">
      {STATUSES.map((s) => (
        <div className="col-6 col-md-3" key={s}>
          <div className={`card text-center border-${COLORS[s]} border-2`}>
            <div className="card-body py-3">
              <div className="fs-2 fw-bold">{items.filter((i) => i.status === s).length}</div>
              <div className="text-muted">{s}</div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
