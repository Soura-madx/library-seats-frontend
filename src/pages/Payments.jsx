import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { api } from '../api.js';
import { fmtDate, todayInput } from '../utils.js';

const inr = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

function Stat({ label, value, sub, color }) {
  return (
    <div className="card p-3 text-center">
      <p className={`text-xl font-bold ${color}`}>{value}</p>
      <p className="text-[11px] text-slate-500">{label}</p>
      {sub && <p className="text-[11px] text-slate-400">{sub}</p>}
    </div>
  );
}

export default function Payments() {
  const [month, setMonth] = useState(todayInput().slice(0, 7));
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!month) return;
    setLoading(true);
    api(`/payments/report?month=${month}`, { role: 'owner' })
      .then((r) => {
        setReport(r);
        setError('');
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [month]);

  return (
    <div className="mx-auto min-h-screen max-w-3xl pb-10">
      <header className="sticky top-0 z-10 flex items-center gap-2 border-b bg-white px-4 py-3">
        <Link to="/" className="rounded-full p-2 hover:bg-slate-100"><ArrowLeft size={20} /></Link>
        <h1 className="flex-1 text-lg font-bold">Payments</h1>
        <input
          type="month"
          className="input w-auto"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
        />
      </header>

      <main className="space-y-4 p-4">
        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}

        {loading ? (
          <div className="flex justify-center py-16"><Loader2 className="animate-spin text-indigo-600" /></div>
        ) : report && (
          <>
            <div className="grid grid-cols-3 gap-2">
              <Stat label="Total Collection" value={inr(report.total)} sub={`${report.count} payments`} color="text-indigo-600" />
              <Stat label="New Admission" value={inr(report.admission_total)} sub={`${report.admission_count} students`} color="text-emerald-600" />
              <Stat label="Renewals" value={inr(report.renewal_total)} sub={`${report.renewal_count} renewals`} color="text-amber-600" />
            </div>

            {report.payments.length === 0 ? (
              <p className="py-12 text-center text-sm text-slate-500">Is mahine koi payment nahi hui.</p>
            ) : (
              <div className="space-y-2">
                {report.payments.map((p) => (
                  <div key={p._id} className="card flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{p.student_name}</p>
                      <p className="text-xs text-slate-500">
                        Seat {p.seat_number} • {fmtDate(p.paid_on)} • Till {fmtDate(p.new_expiry)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">{inr(p.amount)}</p>
                                            <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                          p.type === 'admission'
                            ? 'bg-emerald-100 text-emerald-700'
                            : p.type === 'renewal'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-indigo-100 text-indigo-700'
                        }`}
                      >
                        {p.type === 'admission' ? 'Admission' : p.type === 'renewal' ? 'Renewal' : 'Shift change'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}