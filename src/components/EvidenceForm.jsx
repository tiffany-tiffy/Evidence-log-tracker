import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { addItem } from '../evidenceSlice';

export default function EvidenceForm() {
  const dispatch = useDispatch();
  const today = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState({ description: '', collectedBy: '', date: today });
  const [error, setError] = useState('');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Client-side data validation
    if (!form.description.trim() || !form.collectedBy.trim()) {
      setError('Description and "Collected by" are required.');
      return;
    }
    setError('');
    await dispatch(addItem(form));
    setForm({ description: '', collectedBy: '', date: today });
  };

  return (
    <form className="card card-body mb-4" onSubmit={handleSubmit}>
      <h2 className="h5">Add Evidence</h2>
      {error && <div className="alert alert-warning py-2">{error}</div>}
      <div className="row g-2">
        <div className="col-12 col-md-5">
          <input className="form-control" name="description" placeholder="Evidence description" value={form.description} onChange={handleChange} />
        </div>
        <div className="col-12 col-md-3">
          <input className="form-control" name="collectedBy" placeholder="Collected by" value={form.collectedBy} onChange={handleChange} />
        </div>
        <div className="col-6 col-md-2">
          <input className="form-control" type="date" name="date" value={form.date} onChange={handleChange} />
        </div>
        <div className="col-6 col-md-2">
          <button className="btn btn-primary w-100" type="submit">Add</button>
        </div>
      </div>
    </form>
  );
}
