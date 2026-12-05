import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { api } from '../api.js';

export default function AccountForm({ role, initial }) {
  const isAdmin = role === 'admin';
  const [f, setF] = useState({
    phone: initial.phone || '',
    email: initial.email || '',
    current_password: '',
    new_password: '',
    confirm: '',
  });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setMsg(null);
    if (f.new_password && f.new_password !== f.confirm) {
      return setMsg({ type: 'err', text: 'Naya password aur confirm password match nahi karte' });
    }
    setBusy(true);
    try {
      const body = { current_password: f.current_password, email: f.email };
      if (!isAdmin) body.phone = f.phone;
      if (f.new_password) body.new_password = f.new_password;

      const data = await api(isAdmin ? '/admin/account' : '/library/account', {
        method: 'PUT',
        role,
        body,
      });
            if (f.new_password) {
        localStorage.removeItem(`${role}_token`);
        window.location.href = isAdmin ? '/admin/login' : '/login';
        return;
      }
      localStorage.setItem(`${role}_token`, data.token); // naya token, abhi wala login chalta rahe
      setF((p) => ({ ...p, current_password: '', new_password: '', confirm: '' }));
      setMsg({ type: 'ok', text: 'Account update ho gaya' });
    } catch (err) {
      setMsg({ type: 'err', text: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="card space-y-4">
      <div>
        <h2 className="font-semibold">Login details</h2>
        <p className="text-xs text-slate-500">
          Login ke liye {isAdmin ? 'email' : 'phone ya email'} yehi rahega. Badalne ke liye abhi ka password zaroori hai.
        </p>
      </div>

      {!isAdmin && (
        <div>
          <label className="label">Phone (login ID)</label>
          <input
            className="input" inputMode="numeric" maxLength={10} value={f.phone}
            onChange={(e) => set('phone', e.target.value.replace(/\D/g, ''))} required
          />
        </div>
      )}

      <div>
        <label className="label">Email {isAdmin ? '(login ID)' : '(optional)'}</label>
        <input
          className="input" type="email" value={f.email}
          onChange={(e) => set('email', e.target.value)} required={isAdmin}
        />
      </div>

      <div className="space-y-3 rounded-lg bg-slate-50 p-3">
        <p className="text-sm font-medium">Password badalna ho to</p>
        <div>
          <label className="label">Naya password (na badalna ho to khaali chhodo)</label>
          <input
            className="input" type="password" autoComplete="new-password" value={f.new_password}
            onChange={(e) => set('new_password', e.target.value)}
          />
        </div>
        <div>
          <label className="label">Naya password dobara</label>
          <input
            className="input" type="password" autoComplete="new-password" value={f.confirm}
            onChange={(e) => set('confirm', e.target.value)}
          />
        </div>
      </div>

      <div>
        <label className="label">Abhi ka password (zaroori)</label>
        <input
          className="input" type="password" autoComplete="current-password" value={f.current_password}
          onChange={(e) => set('current_password', e.target.value)} required
        />
      </div>

      {msg && (
        <p className={`rounded-lg p-2 text-sm ${msg.type === 'ok' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>
          {msg.text}
        </p>
      )}

      <button className="btn btn-primary w-full" disabled={busy}>
        {busy && <Loader2 size={16} className="animate-spin" />} Save
      </button>
    </form>
  );
}