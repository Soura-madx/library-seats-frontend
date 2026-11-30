import { useState } from 'react';
import { X, MessageCircle, RefreshCw, LogOut, UserPlus, Loader2 } from 'lucide-react';
import { api } from '../api.js';
import { fmtDate, reminderLink, statusText, todayInput, addDaysInput } from '../utils.js';

const BADGE = {
  active: 'bg-emerald-100 text-emerald-700',
  expiring: 'bg-amber-100 text-amber-800',
  expired: 'bg-red-100 text-red-700',
};

function Occupant({ student, library, onUpdate, setMsg }) {
  const [busy, setBusy] = useState('');

  const renew = async () => {
    setBusy('renew');
    try {
      const res = await api(`/students/${student._id}/renew`, { method: 'POST', role: 'owner', body: {} });
      onUpdate(res.seat);
      setMsg({ type: 'ok', text: `${student.name} renewed till ${fmtDate(res.student.expiry_date)}` });
    } catch (e) {
      setMsg({ type: 'err', text: e.message });
    } finally {
      setBusy('');
    }
  };

  const vacate = async () => {
    if (!window.confirm(`${student.name} ko seat se hatana hai?`)) return;
    setBusy('vacate');
    try {
      const res = await api(`/students/${student._id}/vacate`, { method: 'POST', role: 'owner' });
      onUpdate(res.seat);
      setMsg({ type: 'ok', text: `${student.name} vacated. Slot free ho gaya.` });
    } catch (e) {
      setMsg({ type: 'err', text: e.message });
    } finally {
      setBusy('');
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 p-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold">{student.name}</p>
          <p className="text-xs text-slate-500">{student.phone} • {student.shift}</p>
        </div>
        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${BADGE[student.color_status]}`}>
          {statusText(student)}
        </span>
      </div>
      <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-slate-600">
        <p>Fee: <b>₹{student.fee_amount}</b></p>
        <p>Expiry: <b>{fmtDate(student.expiry_date)}</b></p>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2">
        <a
          href={reminderLink(student, library)}
          target="_blank"
          rel="noreferrer"
          className="btn btn-green px-2 text-xs"
        >
          <MessageCircle size={14} /> Remind
        </a>
        <button onClick={renew} disabled={!!busy} className="btn btn-primary px-2 text-xs">
          {busy === 'renew' ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
          +1 Month
        </button>
        <button onClick={vacate} disabled={!!busy} className="btn btn-red px-2 text-xs">
          {busy === 'vacate' ? <Loader2 size={14} className="animate-spin" /> : <LogOut size={14} />}
          Vacate
        </button>
      </div>
    </div>
  );
}

function AssignForm({ seat, onUpdate, setMsg }) {
  const [f, setF] = useState({
    name: '',
    phone: '',
    shift: seat.available_shifts[0],
    fee_amount: '',
    join_date: todayInput(),
    expiry_date: addDaysInput(todayInput(), 30),
  });
  const [busy, setBusy] = useState(false);
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await api('/students', {
        method: 'POST',
        role: 'owner',
        body: { seat_id: seat._id, ...f, fee_amount: Number(f.fee_amount) },
      });
      onUpdate(res.seat);
      setMsg({ type: 'ok', text: `${f.name} assigned (${f.shift})` });
    } catch (err) {
      setMsg({ type: 'err', text: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3 rounded-xl border border-dashed border-indigo-300 bg-indigo-50/40 p-3">
      <p className="flex items-center gap-1.5 text-sm font-semibold text-indigo-700">
        <UserPlus size={16} /> Naya student assign karo
      </p>
      <div>
        <label className="label">Student Name</label>
        <input className="input" value={f.name} onChange={(e) => set('name', e.target.value)} required />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="label">WhatsApp Phone</label>
          <input
            className="input"
            inputMode="numeric"
            maxLength={10}
            value={f.phone}
            onChange={(e) => set('phone', e.target.value.replace(/\D/g, ''))}
            placeholder="10 digits"
            required
          />
        </div>
        <div>
          <label className="label">Shift</label>
          <select className="input" value={f.shift} onChange={(e) => set('shift', e.target.value)}>
            {seat.available_shifts.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label className="label">Fee Amount (₹)</label>
        <input
          className="input"
          type="number"
          min="0"
          value={f.fee_amount}
          onChange={(e) => set('fee_amount', e.target.value)}
          required
        />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="label">Join Date</label>
          <input
            className="input"
            type="date"
            value={f.join_date}
            onChange={(e) => {
              set('join_date', e.target.value);
              if (e.target.value) set('expiry_date', addDaysInput(e.target.value, 30));
            }}
            required
          />
        </div>
        <div>
          <label className="label">Expiry Date</label>
          <input
            className="input"
            type="date"
            value={f.expiry_date}
            onChange={(e) => set('expiry_date', e.target.value)}
            required
          />
        </div>
      </div>
      <button className="btn btn-primary w-full" disabled={busy}>
        {busy && <Loader2 size={16} className="animate-spin" />} Assign Seat
      </button>
    </form>
  );
}

export default function SeatModal({ seat: initial, library, onClose, onChanged }) {
  const [seat, setSeat] = useState(initial);
  const [msg, setMsg] = useState(null);

  const onUpdate = (newSeat) => {
    setSeat(newSeat);
    onChanged();
  };

  const occupants = [seat.full_day, seat.morning, seat.evening].filter(Boolean);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center" onClick={onClose}>
      <div
        className="max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white p-4 sm:max-w-md sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold">Seat {seat.seat_number}</h2>
            <p className="text-xs text-slate-500">
              {seat.is_empty
                ? 'Khaali seat'
                : seat.is_fully_occupied
                ? 'Fully occupied'
                : `Available: ${seat.available_shifts.join(', ')}`}
            </p>
          </div>
          <button onClick={onClose} className="rounded-full p-2 hover:bg-slate-100">
            <X size={20} />
          </button>
        </div>

        {msg && (
          <p className={`mb-3 rounded-lg p-2 text-sm ${msg.type === 'ok' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>
            {msg.text}
          </p>
        )}

        <div className="space-y-3">
          {occupants.map((s) => (
            <Occupant key={s._id} student={s} library={library} onUpdate={onUpdate} setMsg={setMsg} />
          ))}

          {seat.available_shifts.length > 0 ? (
            <AssignForm key={seat.available_shifts.join('|')} seat={seat} onUpdate={onUpdate} setMsg={setMsg} />
          ) : (
            <p className="rounded-lg bg-slate-100 p-3 text-center text-sm text-slate-600">
              Is seat par koi slot khaali nahi hai.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}