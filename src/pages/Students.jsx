import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Loader2, MessageCircle, Search } from 'lucide-react';
import { api } from '../api.js';
import { expiryInfo, fmtDate, reminderLink, slotLabel, statusText } from '../utils.js';

const BADGE = {
  active: 'bg-emerald-100 text-emerald-700',
  expiring: 'bg-amber-100 text-amber-800',
  expired: 'bg-red-100 text-red-700',
};

const TABS = [
  ['active', 'Active'],
  ['vacated', 'Vacated'],
  ['all', 'All'],
];

export default function Students() {
  const [students, setStudents] = useState([]);
  const [library, setLibrary] = useState(null);
  const [tab, setTab] = useState('active');
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api('/students', { role: 'owner' }), api('/library', { role: 'owner' })])
      .then(([s, l]) => {
        setStudents(s.students);
        setLibrary(l.library);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return students
      .filter((s) => tab === 'all' || s.status === tab)
      .filter(
        (s) =>
          !term ||
          s.name.toLowerCase().includes(term) ||
          s.phone.includes(term) ||
          String(s.seat_number) === term
      );
  }, [students, tab, q]);

  return (
    <div className="mx-auto min-h-screen max-w-3xl pb-10">
      <header className="sticky top-0 z-10 flex items-center gap-2 border-b bg-white px-4 py-3">
        <Link to="/" className="rounded-full p-2 hover:bg-slate-100"><ArrowLeft size={20} /></Link>
        <div>
          <h1 className="text-lg font-bold">Students</h1>
          <p className="text-xs text-slate-500">{list.length} dikh rahe hain</p>
        </div>
      </header>

      <main className="space-y-3 p-4">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            className="input pl-9"
            placeholder="Naam, phone ya seat number"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>

        <div className="flex gap-2">
          {TABS.map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                tab === key ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}

        {loading ? (
          <div className="flex justify-center py-16"><Loader2 className="animate-spin text-indigo-600" /></div>
        ) : list.length === 0 ? (
          <p className="py-16 text-center text-sm text-slate-500">Koi student nahi mila.</p>
        ) : (
          <div className="space-y-2">
            {list.map((s) => {
              const info = expiryInfo(s.expiry_date);
              const vacated = s.status === 'vacated';
              return (
                <div key={s._id} className="card">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{s.name}</p>
                      <p className="text-xs text-slate-500">
                        {s.phone} • Seat {s.seat_number} • {slotLabel(s)}
                      </p>
                    </div>
                    {vacated ? (
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                        Vacated
                      </span>
                    ) : (
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${BADGE[info.color_status]}`}>
                        {statusText(info)}
                      </span>
                    )}
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs text-slate-600">
                    <p>Fee: <b>₹{s.fee_amount}</b></p>
                    <p>
                      {vacated ? 'Vacated' : 'Expiry'}:{' '}
                      <b>{fmtDate(vacated && s.vacated_at ? s.vacated_at : s.expiry_date)}</b>
                    </p>
                    {!vacated && library && (
                      <a
                        href={reminderLink(s, library)}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-green px-2 py-1 text-xs"
                      >
                        <MessageCircle size={14} /> Remind
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}