import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { BookOpen, Loader2 } from 'lucide-react';
import { api } from '../api.js';

export default function Login({ admin = false }) {
  const role = admin ? 'admin' : 'owner';
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (localStorage.getItem(`${role}_token`)) {
    return <Navigate to={admin ? '/admin' : '/'} replace />;
  }

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = admin
        ? await api('/auth/admin/login', { method: 'POST', body: { email: identifier, password } })
        : await api('/auth/login', { method: 'POST', body: { identifier, password } });
      localStorage.setItem(`${role}_token`, data.token);
      navigate(admin ? '/admin' : '/', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <form onSubmit={submit} className="card w-full max-w-sm space-y-4 p-6">
        <div className="text-center">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
            <BookOpen size={24} />
          </div>
          <h1 className="text-xl font-bold">{admin ? 'Super Admin Login' : 'Library Login'}</h1>
          <p className="text-xs text-slate-500">Seat & Fee Management</p>
        </div>

        <div>
          <label className="label">{admin ? 'Email' : 'Phone ya Email'}</label>
          <input
            className="input"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder={admin ? 'admin@test.com' : '9876543210'}
            required
          />
        </div>
        <div>
          <label className="label">Password</label>
          <input
            className="input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        {error && <p className="rounded-lg bg-red-50 p-2 text-sm text-red-600">{error}</p>}

        <button className="btn btn-primary w-full" disabled={loading}>
          {loading && <Loader2 size={16} className="animate-spin" />} Login
        </button>
      </form>
    </div>
  );
}