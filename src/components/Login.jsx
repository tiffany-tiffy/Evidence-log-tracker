import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { login, register } from '../authSlice';
import { DEMO_MODE } from '../api';

export default function Login() {
  const dispatch = useDispatch();
  const { loading, error } = useSelector((s) => s.auth);
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ username: '', password: '' });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(isRegister ? register(form) : login(form));
  };

  return (
    <div className="container login-box">
      <div className="card shadow-sm p-4">
        <h1 className="h3 text-center mb-1">Evidence Log Tracker</h1>
        <p className="text-center text-muted">{isRegister ? 'Create an account' : 'Sign in to continue'}</p>

        {DEMO_MODE && (
          <div className="alert alert-info py-2">
            Demo mode: type any username{' '}
            {'(3+ characters)'}. Your data stays in this browser.
          </div>
        )}
        {error && <div className="alert alert-danger py-2">{error}</div>}

        <form onSubmit={handleSubmit}>
          <input className="form-control mb-3" name="username" placeholder="Username" value={form.username} onChange={handleChange} />
          <input className="form-control mb-3" name="password" type="password" placeholder="Password (6+ characters)" value={form.password} onChange={handleChange} />
          <button className="btn btn-primary w-100" disabled={loading}>
            {loading ? 'Please wait...' : isRegister ? 'Register' : 'Login'}
          </button>
        </form>

        <button className="btn btn-link mt-2" onClick={() => setIsRegister(!isRegister)}>
          {isRegister ? 'Already have an account? Login' : 'New here? Register'}
        </button>
      </div>
    </div>
  );
}
