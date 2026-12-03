import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Loader2, Plus, Trash2 } from 'lucide-react';
import { api } from '../api.js';

export default function Settings() {
  const [f, setF] = useState({ name: '', upi_id: '', total_seats: '', registration_fee: 0, registration_discount: 0 });
  const [plans, setPlans] = useState([]);
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);

  const fill = (library) => {
    setF({
      name: library.name,
      upi_id: library.upi_id || '',
      total_seats: library.total_seats,
      registration_fee: library.registration_fee || 0,
      registration_discount: library.registration_discount || 0,
    });
    setPlans(library.slot_plans || []);
    setOffers(library.offers || []);
  };

  useEffect(() => {
    api('/library', { role: 'owner' })
      .then(({ library }) => fill(library))
      .catch((e) => setMsg({ type: 'err', text: e.message }))
      .finally(() => setLoading(false));
  }, []);

  const updPlan = (i, patch) => setPlans((p) => p.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const updOffer = (i, patch) => setOffers((p) => p.map((x, j) => (j === i ? { ...x, ...patch } : x)));

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const { library } = await api('/library', {
        method: 'PUT',
        role: 'owner',
        body: {
          name: f.name,
          upi_id: f.upi_id,
          total_seats: Number(f.total_seats),
          registration_fee: Number(f.registration_fee || 0),
          registration_discount: Number(f.registration_discount || 0),
          slot_plans: plans.map((p) => ({ hours: Number(p.hours), monthly_fee: Number(p.monthly_fee || 0) })),
          offers: offers.map((o) => ({
            label: o.label, hours: Number(o.hours || 0), months: Number(o.months), percent: Number(o.percent),
          })),
        },
      });
      fill(library);
      setMsg({ type: 'ok', text: 'Settings save ho gayi' });
    } catch (err) {
      setMsg({ type: 'err', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto min-h-screen max-w-lg pb-10">
      <header className="flex items-center gap-2 border-b bg-white px-4 py-3">
        <Link to="/" className="rounded-full p-2 hover:bg-slate-100"><ArrowLeft size={20} /></Link>
        <h1 className="text-lg font-bold">Library Settings</h1>
      </header>

      <div className="p-4">
        {loading ? (
          <div className="flex justify-center py-16"><Loader2 className="animate-spin text-indigo-600" /></div>
        ) : (
          <form onSubmit={save} className="space-y-4">
            <div className="card space-y-4">
              <div>
                <label className="label">Library Name</label>
                <input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required />
              </div>
              <div>
                <label className="label">UPI ID</label>
                <input className="input" value={f.upi_id} onChange={(e) => setF({ ...f, upi_id: e.target.value })} placeholder="name@upi" />
              </div>
              <div>
                <label className="label">Total Seats</label>
                <input
                  className="input" type="number" min="1" max="1000" value={f.total_seats}
                  onChange={(e) => setF({ ...f, total_seats: e.target.value })} required
                />
                <p className="mt-1 text-xs text-slate-500">Seats ghatane se pehle un seats ke students ko vacate karna padega.</p>
              </div>
            </div>

            <div className="card space-y-3">
              <div>
                <h2 className="font-semibold">Slot Plans</h2>
                <p className="text-xs text-slate-500">Ghante aur 1 mahine ki fee (jaise 12 hrs = ₹800)</p>
              </div>
              {plans.map((p, i) => (
                <div key={i} className="flex items-end gap-2">
                  <div className="flex-1">
                    <label className="label">Ghante</label>
                    <input className="input" type="number" min="1" max="24" value={p.hours} onChange={(e) => updPlan(i, { hours: e.target.value })} />
                  </div>
                  <div className="flex-1">
                    <label className="label">Monthly fee (₹)</label>
                    <input className="input" type="number" min="0" value={p.monthly_fee} onChange={(e) => updPlan(i, { monthly_fee: e.target.value })} />
                  </div>
                  <button type="button" onClick={() => setPlans((x) => x.filter((_, j) => j !== i))} className="btn btn-red px-2.5">
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
              <button type="button" onClick={() => setPlans((x) => [...x, { hours: '', monthly_fee: 0 }])} className="btn btn-ghost w-full">
                <Plus size={16} /> Plan add karo
              </button>
            </div>

            <div className="card space-y-3">
              <div>
                <h2 className="font-semibold">Offers / Discount</h2>
                <p className="text-xs text-slate-500">Jaise: 12 ghante, 3 mahine, 33% off. Ghante 0 = sab plans par.</p>
              </div>
              {offers.map((o, i) => (
                <div key={i} className="space-y-2 rounded-lg bg-slate-50 p-2">
                  <input className="input" placeholder="Naam (jaise Quarterly offer)" value={o.label} onChange={(e) => updOffer(i, { label: e.target.value })} />
                  <div className="flex items-end gap-2">
                    <div className="flex-1">
                      <label className="label">Ghante</label>
                      <input className="input" type="number" min="0" max="24" value={o.hours} onChange={(e) => updOffer(i, { hours: e.target.value })} />
                    </div>
                    <div className="flex-1">
                      <label className="label">Mahine (kam se kam)</label>
                      <input className="input" type="number" min="1" value={o.months} onChange={(e) => updOffer(i, { months: e.target.value })} />
                    </div>
                    <div className="flex-1">
                      <label className="label">Off (%)</label>
                      <input className="input" type="number" min="0" max="100" value={o.percent} onChange={(e) => updOffer(i, { percent: e.target.value })} />
                    </div>
                    <button type="button" onClick={() => setOffers((x) => x.filter((_, j) => j !== i))} className="btn btn-red px-2.5">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
              <button type="button" onClick={() => setOffers((x) => [...x, { label: '', hours: 0, months: 3, percent: 10 }])} className="btn btn-ghost w-full">
                <Plus size={16} /> Offer add karo
              </button>
            </div>

            <div className="card space-y-3">
              <h2 className="font-semibold">Naya Registration</h2>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="label">Registration fee (₹)</label>
                  <input className="input" type="number" min="0" value={f.registration_fee} onChange={(e) => setF({ ...f, registration_fee: e.target.value })} />
                </div>
                <div>
                  <label className="label">Registration off (₹)</label>
                  <input className="input" type="number" min="0" value={f.registration_discount} onChange={(e) => setF({ ...f, registration_discount: e.target.value })} />
                </div>
              </div>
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