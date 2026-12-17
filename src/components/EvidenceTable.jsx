import { useDispatch } from 'react-redux';
import { setStatus, removeItem, STATUSES } from '../evidenceSlice';
import { formatTime } from '../utils';

const BADGE = { Collected: 'primary', 'In Lab': 'warning', Analysed: 'info', Returned: 'success' };

function Row({ item }) {
  const dispatch = useDispatch();

  const handleDelete = () => {
    if (window.confirm(`Delete ${item.id}? This cannot be undone.`)) {
      dispatch(removeItem(item.id));
    }
  };

  return (
    <tr>
      <td className="fw-semibold">{item.id}</td>
      <td>
        {item.description}
        <details className="small text-muted mt-1">
          <summary>Chain of custody ({item.custody.length})</summary>
          <ul className="mb-0">
            {item.custody.map((c, idx) => (
              <li key={idx}>
                {c.status} by {c.by} on {formatTime(c.at)}
              </li>
            ))}
          </ul>
        </details>
      </td>
      <td>{item.collectedBy}</td>
      <td>{item.date}</td>
      <td>
        <span className={`badge text-bg-${BADGE[item.status]} mb-1`}>{item.status}</span>
        <select
          className="form-select form-select-sm"
          value={item.status}
          onChange={(e) => dispatch(setStatus({ id: item.id, status: e.target.value }))}
        >
          {STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </td>
      <td>
        <button className="btn btn-sm btn-danger" onClick={handleDelete}>
          Delete
        </button>
      </td>
    </tr>
  );
}

export default function EvidenceTable({ items }) {
  return (
    <div className="table-responsive card">
      <table className="table table-hover align-middle mb-0">
        <thead className="table-dark">
          <tr>
            <th>ID</th>
            <th>Description</th>
            <th>Collected By</th>
            <th>Date</th>
            <th>Status</th>
            <th>Delete</th>
          </tr>
        </thead>
        <tbody>
          {items.length === 0 ? (
            <tr>
              <td colSpan="6" className="text-center text-muted py-4">No evidence found.</td>
            </tr>
          ) : (
            items.map((item) => <Row key={item.id} item={item} />)
          )}
        </tbody>
      </table>
    </div>
  );
}
