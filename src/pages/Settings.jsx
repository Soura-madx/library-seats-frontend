import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { api } from '../api.js';

export default function Settings() {
  const [f, setF] = useState({ name: '', upi_id: '', total_seats: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    api('/library', { role: 'owner' })
      .then(({ library }) =>
        setF({ name: library.name, upi_id: library.upi_id || '', total_seats: library.total_seats })
      )
      .catch((e) => setMsg({ type: 'err', text: e.message }))
      .finally(() => setLoading(false));
  }, []);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const { library } = await api('/library', {
        method: 'PUT',
        role: 'owner',
        body: { name: f.name, upi_id: f.upi_id, total_seats: Number(f.total_seats) },
      });
      setF({ name: library.name, upi_id: library.upi_id || '', total_seats: library.total_seats });
      setMsg({ type: 'ok', text: 'Settings save ho gayi' });
    } catch (err) {
      setMsg({ type: 'err', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto min-h-screen max-w-lg">
      <header className="flex items-center gap-2 border-b bg-white px-4 py-3">
        <Link to="/" className="rounded-full p-2 hover:bg-slate-100"><ArrowLeft size={20} /></Link>
        <h1 className="text-lg font-bold">Library Settings</h1>
      </header>

      <div className="p-4">
        {loading ? (
          <div className="flex justify-center py-16"><Loader2 className="animate-spin text-indigo-600" /></div>
        ) : (
          <form onSubmit={save} className="card space-y-4">
            <div>
              <label className="label">Library Name</label>
              <input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required />
            </div>
            <div>
              <label className="label">UPI ID</label>
              <input
                className="input"
                value={f.upi_id}
                onChange={(e) => setF({ ...f, upi_id: e.target.value })}
                placeholder="name@upi"
              />
            </div>
            <div>
              <label className="label">Total Seats</label>
              <input
                className="input"
                type="number"
                min="1"
                max="1000"
                value={f.total_seats}
                onChange={(e) => setF({ ...f, total_seats: e.target.value })}
                required
              />
              <p className="mt-1 text-xs text-slate-500">
                Seats ghatane se pehle un seats ke students ko vacate karna padega.
              </p>
            </div>

            {msg && (
              <p className={`rounded-lg p-2 text-sm ${msg.type === 'ok' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>
                {msg.text}
              </p>
            )}

            <button className="btn btn-primary w-full" disabled={saving}>
              {saving && <Loader2 size={16} className="animate-spin" />} Save
            </button>
          </form>
        )}
      </div>
    </div>
  );
}