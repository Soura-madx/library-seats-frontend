import { useState } from 'react';
import { X, MessageCircle, RefreshCw, LogOut, UserPlus, Loader2 } from 'lucide-react';
import { api } from '../api.js';
import {
  addMonthsInput, bestOffer, computeFee, fmtDate, fmtHour, freeStarts,
  reminderLink, slotLabel, statusText, todayInput,
} from '../utils.js';

const BADGE = {
  active: 'bg-emerald-100 text-emerald-700',
  expiring: 'bg-amber-100 text-amber-800',
  expired: 'bg-red-100 text-red-700',
};
const SEG = { active: 'bg-emerald-500', expiring: 'bg-amber-400', expired: 'bg-red-500' };
const MONTHS = [1, 2, 3, 6, 12];

function HourBar({ hours }) {
  return (
    <div>
      <div className="flex h-3 gap-px overflow-hidden rounded">
        {hours.map((h, i) => (
          <span key={i} className={`flex-1 ${h ? SEG[h.color_status] : 'bg-slate-200'}`} />
        ))}
      </div>
      <div className="mt-0.5 flex justify-between text-[10px] text-slate-400">
        <span>12A</span><span>6A</span><span>12P</span><span>6P</span><span>12A</span>
      </div>
    </div>
  );
}

function RenewPanel({ student, library, onUpdate, onDone, setMsg }) {
  const plan = (library.slot_plans || []).find((p) => p.hours === student.duration_hours);
  const monthly = plan?.monthly_fee || Math.round(student.fee_amount / (student.plan_months || 1));

  const calc = (m) => {
    const offer = bestOffer(library.offers, student.duration_hours, m);
    const percent = offer ? offer.percent : 0;
    return { offer, amount: computeFee({ monthly, months: m, percent }) };
  };

  const [months, setMonths] = useState(1);
  const [amount, setAmount] = useState(String(calc(1).amount));
  const [busy, setBusy] = useState(false);
  const offer = calc(months).offer;

  const confirm = async () => {
    const amt = Number(amount);
    if (!Number.isFinite(amt) || amt < 0) return setMsg({ type: 'err', text: 'Amount galat hai' });
    setBusy(true);
    try {
      const res = await api(`/students/${student._id}/renew`, {
        method: 'POST', role: 'owner', body: { months, amount: amt },
      });
      onUpdate(res.seat);
      setMsg({ type: 'ok', text: `${student.name} renewed till ${fmtDate(res.student.expiry_date)}` });
      onDone();
    } catch (e) {
      setMsg({ type: 'err', text: e.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-3 space-y-2 rounded-lg bg-indigo-50 p-3">
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="label">Kitne mahine</label>
          <select
            className="input"
            value={months}
            onChange={(e) => {
              const m = Number(e.target.value);
              setMonths(m);
              setAmount(String(calc(m).amount));
            }}
          >
            {MONTHS.map((m) => <option key={m} value={m}>{m} mahine</option>)}
          </select>
        </div>
        <div>
          <label className="label">Amount (₹)</label>
          <input className="input" type="number" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} />
        </div>
      </div>
      {offer && (
        <p className="text-xs font-medium text-emerald-700">
          Offer lag gaya: {offer.percent}% off {offer.label && `(${offer.label})`}
        </p>
      )}
      <button onClick={confirm} disabled={busy} className="btn btn-primary w-full">
        {busy && <Loader2 size={16} className="animate-spin" />} Renew karo
      </button>
    </div>
  );
}

function Occupant({ student, library, onUpdate, setMsg }) {
  const [busy, setBusy] = useState(false);
  const [renewing, setRenewing] = useState(false);

  const vacate = async () => {
    if (!window.confirm(`${student.name} ko seat se hatana hai?`)) return;
    setBusy(true);
    try {
      const res = await api(`/students/${student._id}/vacate`, { method: 'POST', role: 'owner' });
      onUpdate(res.seat);
      setMsg({ type: 'ok', text: `${student.name} vacated. Slot free ho gaya.` });
    } catch (e) {
      setMsg({ type: 'err', text: e.message });
      setBusy(false);
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 p-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold">{student.name}</p>
          <p className="text-xs text-slate-500">{student.phone}</p>
          <p className="text-xs font-medium text-indigo-600">{slotLabel(student)}</p>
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
        <a href={reminderLink(student, library)} target="_blank" rel="noreferrer" className="btn btn-green px-2 text-xs">
          <MessageCircle size={14} /> Remind
        </a>
        <button onClick={() => setRenewing((r) => !r)} disabled={busy} className="btn btn-primary px-2 text-xs">
          <RefreshCw size={14} /> Renew
        </button>
        <button onClick={vacate} disabled={busy} className="btn btn-red px-2 text-xs">
          {busy ? <Loader2 size={14} className="animate-spin" /> : <LogOut size={14} />} Vacate
        </button>
      </div>

      {renewing && (
        <RenewPanel
          student={student}
          library={library}
          onUpdate={onUpdate}
          onDone={() => setRenewing(false)}
          setMsg={setMsg}
        />
      )}
    </div>
  );
}

function AssignForm({ seat, library, initialDuration, onUpdate, setMsg }) {
  const monthlyFor = (d) => (library.slot_plans || []).find((p) => p.hours === d)?.monthly_fee || 0;

  const auto = (d, m, isNew) => {
    const offer = bestOffer(library.offers, d, m);
    const percent = offer ? offer.percent : 0;
    const amount = computeFee({
      monthly: monthlyFor(d), months: m, percent, isNew,
      regFee: library.registration_fee, regDiscount: library.registration_discount,
    });
    return { percent, amount: String(amount) };
  };

  const [f, setF] = useState(() => {
    const join = todayInput();
    return {
      name: '', phone: '',
      duration: initialDuration,
      start: freeStarts(seat.hours, initialDuration)[0],
      months: 1, isNew: true,
      join_date: join, expiry_date: addMonthsInput(join, 1),
      ...auto(initialDuration, 1, true),
    };
  });
  const [busy, setBusy] = useState(false);
  const set = (patch) => setF((p) => ({ ...p, ...patch }));

  const planHours = (library.slot_plans || []).map((p) => p.hours);
  const options = planHours.length ? planHours : [4, 6, 12, 24];
  const starts = freeStarts(seat.hours, f.duration);
  const monthly = monthlyFor(f.duration);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await api('/students', {
        method: 'POST',
        role: 'owner',
        body: {
          seat_id: seat._id,
          name: f.name,
          phone: f.phone,
          start_hour: f.start,
          duration_hours: f.duration,
          fee_amount: Number(f.amount),
          join_date: f.join_date,
          expiry_date: f.expiry_date,
          plan_months: f.months,
          discount_percent: Number(f.percent || 0),
          discount_flat: f.isNew ? Number(library.registration_discount || 0) : 0,
        },
      });
      onUpdate(res.seat);
      setMsg({ type: 'ok', text: `${f.name} assigned` });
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
        <input className="input" value={f.name} onChange={(e) => set({ name: e.target.value })} required />
      </div>

      <div>
        <label className="label">WhatsApp Phone</label>
        <input
          className="input" inputMode="numeric" maxLength={10} placeholder="10 digits"
          value={f.phone} onChange={(e) => set({ phone: e.target.value.replace(/\D/g, '') })} required
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="label">Slot (ghante)</label>
          <select
            className="input"
            value={f.duration}
            onChange={(e) => {
              const d = Number(e.target.value);
              set({ duration: d, start: freeStarts(seat.hours, d)[0], ...auto(d, f.months, f.isNew) });
            }}
          >
            {options.map((h) => (
              <option key={h} value={h} disabled={freeStarts(seat.hours, h).length === 0}>
                {h} hrs
              </option>
            ))}
          </select>
        </div>
        {f.duration < 24 && (
          <div>
            <label className="label">Time</label>
            <select className="input" value={f.start} onChange={(e) => set({ start: Number(e.target.value) })}>
              {starts.map((s) => (
                <option key={s} value={s}>{fmtHour(s)} - {fmtHour(s + f.duration)}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="label">Kitne mahine</label>
          <select
            className="input"
            value={f.months}
            onChange={(e) => {
              const m = Number(e.target.value);
              set({ months: m, expiry_date: addMonthsInput(f.join_date, m), ...auto(f.duration, m, f.isNew) });
            }}
          >
            {MONTHS.map((m) => <option key={m} value={m}>{m} mahine</option>)}
          </select>
        </div>
        <div>
          <label className="label">Discount (%)</label>
          <input
            className="input" type="number" min="0" max="100" value={f.percent}
            onChange={(e) => {
              const percent = e.target.value;
              set({
                percent,
                amount: String(computeFee({
                  monthly, months: f.months, percent, isNew: f.isNew,
                  regFee: library.registration_fee, regDiscount: library.registration_discount,
                })),
              });
            }}
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox" checked={f.isNew}
          onChange={(e) => set({ isNew: e.target.checked, ...auto(f.duration, f.months, e.target.checked) })}
        />
        Naya registration
        {f.isNew && library.registration_discount > 0 && (
          <span className="text-xs text-emerald-700">(₹{library.registration_discount} off)</span>
        )}
      </label>

      <div>
        <label className="label">Final Fee (₹)</label>
        <input
          className="input" type="number" min="0" value={f.amount}
          onChange={(e) => set({ amount: e.target.value })} required
        />
        <p className="mt-1 text-xs text-slate-500">
          {monthly > 0
            ? `₹${monthly} x ${f.months} mahine - ${f.percent || 0}%${f.isNew ? ' + registration' : ''} (aap badal sakte ho)`
            : 'Settings mein is slot ki monthly fee daalo to fee apne aap bharegi.'}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="label">Join Date</label>
          <input
            className="input" type="date" value={f.join_date} required
            onChange={(e) => {
              if (!e.target.value) return set({ join_date: '' });
              set({ join_date: e.target.value, expiry_date: addMonthsInput(e.target.value, f.months) });
            }}
          />
        </div>
        <div>
          <label className="label">Expiry Date</label>
          <input className="input" type="date" value={f.expiry_date} onChange={(e) => set({ expiry_date: e.target.value })} required />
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

  const planHours = (library.slot_plans || []).map((p) => p.hours);
  const options = planHours.length ? planHours : [4, 6, 12, 24];
  const firstOk = options.find((h) => freeStarts(seat.hours, h).length > 0);
  const formKey = seat.hours.map((h) => (h ? 1 : 0)).join('');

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
              {seat.is_empty ? 'Poori khaali (24 hrs)' : seat.is_fully_occupied ? 'Fully occupied' : `${seat.free_hours} ghante khaali`}
            </p>
          </div>
          <button onClick={onClose} className="rounded-full p-2 hover:bg-slate-100">
            <X size={20} />
          </button>
        </div>

        <div className="mb-3">
          <HourBar hours={seat.hours} />
        </div>

        {msg && (
          <p className={`mb-3 rounded-lg p-2 text-sm ${msg.type === 'ok' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>
            {msg.text}
          </p>
        )}

        <div className="space-y-3">
          {seat.students.map((s) => (
            <Occupant key={s._id} student={s} library={library} onUpdate={onUpdate} setMsg={setMsg} />
          ))}

          {seat.is_fully_occupied ? (
            <p className="rounded-lg bg-slate-100 p-3 text-center text-sm text-slate-600">
              Is seat par koi time khaali nahi hai.
            </p>
          ) : firstOk === undefined ? (
            <p className="rounded-lg bg-amber-50 p-3 text-center text-sm text-amber-800">
              {seat.free_hours} ghante khaali hain, lekin kisi plan mein fit nahi hote. Settings mein chhota plan (jaise 2 hrs) add karo.
            </p>
          ) : (
            <AssignForm
              key={formKey}
              seat={seat}
              library={library}
              initialDuration={firstOk}
              onUpdate={onUpdate}
              setMsg={setMsg}
            />
          )}
        </div>
      </div>
    </div>
  );
}