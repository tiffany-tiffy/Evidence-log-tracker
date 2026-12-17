import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from './authSlice';
import { fetchItems, clearError, STATUSES } from './evidenceSlice';
import { DEMO_MODE } from './api';
import { toCSV } from './utils';
import Login from './components/Login.jsx';
import Summary from './components/Summary.jsx';
import EvidenceForm from './components/EvidenceForm.jsx';
import EvidenceTable from './components/EvidenceTable.jsx';

function Dashboard() {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const { items, loading, error } = useSelector((s) => s.evidence);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    dispatch(fetchItems());
  }, [dispatch]);

  const handleExport = () => {
    const blob = new Blob([toCSV(items)], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'evidence-log.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const visible = items.filter(
    (i) =>
      (filter === 'All' || i.status === filter) &&
      (i.id + i.description + i.collectedBy).toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <nav className="navbar navbar-dark bg-dark mb-4">
        <div className="container">
          <span className="navbar-brand">Evidence Log Tracker</span>
          <div className="d-flex align-items-center gap-2">
            {DEMO_MODE && <span className="badge text-bg-info">Demo mode</span>}
            <span className="text-light d-none d-sm-inline">{user.username}</span>
            <button className="btn btn-outline-light btn-sm" onClick={() => dispatch(logout())}>
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="container pb-5">
        {error && (
          <div className="alert alert-danger d-flex justify-content-between">
            {error}
            <button className="btn-close" onClick={() => dispatch(clearError())} />
          </div>
        )}

        <Summary items={items} />
        <EvidenceForm />

        <div className="row g-2 mb-3">
          <div className="col-12 col-md-6">
            <input className="form-control" placeholder="Search by ID, description or name" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="col-7 col-md-3">
            <select className="form-select" value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option>All</option>
              {STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="col-5 col-md-3">
            <button className="btn btn-outline-secondary w-100" onClick={handleExport} disabled={items.length === 0}>
              Export CSV
            </button>
          </div>
        </div>

        {loading ? <p className="text-center">Loading...</p> : <EvidenceTable items={visible} />}
      </div>
    </>
  );
}

export default function App() {
  const user = useSelector((s) => s.auth.user);
  return user ? <Dashboard /> : <Login />;
}
