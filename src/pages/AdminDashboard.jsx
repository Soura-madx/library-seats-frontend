import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Plus, Loader2, Power, KeyRound } from 'lucide-react';
import { api } from '../api.js';
import { fmtDate } from '../utils.js';

const EMPTY = { name: '', owner_name: '', phone: '', email: '', password: '', total_seats: '', upi_id: '' };

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [libraries, setLibraries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [f, setF] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);

  const load = useCallback(async () => {
    try {
      const { libraries } = await api('/admin/libraries', { role: 'admin' });
      setLibraries(libraries);
    } catch (e) {
      setMsg({ type: 'err', text: e.message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));

  const create = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      await api('/admin/libraries', {
        method: 'POST',
        role: 'admin',
        body: { ...f, total_seats: Number(f.total_seats), email: f.email || undefined },
      });
      setMsg({ type: 'ok', text: `${f.name} create ho gayi (${f.total_seats} seats auto-generated)` });
      setF(EMPTY);
      setShowForm(false);
      load();
    } catch (err) {
      setMsg({ type: 'err', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (lib) => {
    try {
      await api(`/admin/libraries/${lib._id}/toggle`, { method: 'PATCH', role: 'admin' });
      load();
    } catch (err) {
      setMsg({ type: 'err', text: err.message });
    }
  };

  const resetPassword = async (lib) => {
    const password = window.prompt(`${lib.name} ka naya password (min 6 characters):`);
    if (!password) return;
    try {
      await api(`/admin/libraries/${lib._id}/reset-password`, { method: 'PATCH', role: 'admin', body: { password } });
      setMsg({ type: 'ok', text: 'Password update ho gaya' });
    } catch (err) {
      setMsg({ type: 'err', text: err.message });
    }
  };

  const logout = () => {
    localStorage.removeItem('admin_token');
    navigate('/admin/login');
  };

  return (
    <div className="mx-auto min-h-screen max-w-3xl pb-10">
      <header className="sticky top-0 z-10 flex items-center justify-between border-b bg-white px-4 py-3">
        <div>
          <h1 className="text-lg font-bold">Super Admin</h1>
          <p className="text-xs text-slate-500">{libraries.length} libraries</p>
        </div>
        <div className="flex gap-2">
          <button className="btn btn-primary" onClick={() => setShowForm((s) => !s)}>
            <Plus size={16} /> New Library
          </button>
          <button onClick={logout} className="rounded-full p-2 hover:bg-slate-100" title="Logout">
            <LogOut size={20} />
          </button>
        </div>
      </header>

      <main className="space-y-4 p-4">
        {msg && (
          <p className={`rounded-lg p-3 text-sm ${msg.type === 'ok' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>
            {msg.text}
          </p>
        )}

        {showForm && (
          <form onSubmit={create} className="card space-y-3">
            <h2 className="font-semibold">Nayi Library Account</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="label">Library Name</label>
                <input className="input" value={f.name} onChange={(e) => set('name', e.target.value)} required />
              </div>
              <div>
                <label className="label">Owner Name</label>
                <input className="input" value={f.owner_name} onChange={(e) => set('owner_name', e.target.value)} required />
              </div>
              <div>
                <label className="label">Phone (10 digits)</label>
                <input
                  className="input"
                  inputMode="numeric"
                  maxLength={10}
                  value={f.phone}
                  onChange={(e) => set('phone', e.target.value.replace(/\D/g, ''))}
                  required
                />
              </div>
              <div>
                <label className="label">Email (optional)</label>
                <input className="input" type="email" value={f.email} onChange={(e) => set('email', e.target.value)} />
              </div>
              <div>
                <label className="label">Password</label>
                <input className="input" type="text" minLength={6} value={f.password} onChange={(e) => set('password', e.target.value)} required />
              </div>
              <div>
                <label className="label">Total Seats</label>
                <input className="input" type="number" min="1" max="1000" value={f.total_seats} onChange={(e) => set('total_seats', e.target.value)} required />
              </div>
              <div className="sm:col-span-2">
                <label className="label">UPI ID</label>
                <input className="input" value={f.upi_id} onChange={(e) => set('upi_id', e.target.value)} placeholder="name@upi" />
              </div>
            </div>
            <button className="btn btn-primary w-full" disabled={saving}>
              {saving && <Loader2 size={16} className="animate-spin" />} Create Library
            </button>
          </form>
        )}

        {loading ? (
          <div className="flex justify-center py-16"><Loader2 className="animate-spin text-indigo-600" /></div>
        ) : libraries.length === 0 ? (
          <p className="py-16 text-center text-sm text-slate-500">Abhi koi library nahi hai.</p>
        ) : (
          <div className="space-y-3">
            {libraries.map((lib) => (
              <div key={lib._id} className="card">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{lib.name}</p>
                    <p className="text-xs text-slate-500">
                      {lib.owner_name} • {lib.phone}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      lib.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {lib.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-2 text-xs text-slate-600">
                  <p>Seats: <b>{lib.total_seats}</b></p>
                  <p>Students: <b>{lib.active_students}</b></p>
                  <p>Since: <b>{fmtDate(lib.createdAt)}</b></p>
                </div>
                <div className="mt-3 flex gap-2">
                  <button onClick={() => toggle(lib)} className={`btn flex-1 ${lib.is_active ? 'btn-red' : 'btn-green'}`}>
                    <Power size={14} /> {lib.is_active ? 'Deactivate' : 'Activate'}
                  </button>
                  <button onClick={() => resetPassword(lib)} className="btn btn-ghost flex-1">
                    <KeyRound size={14} /> Reset Password
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}