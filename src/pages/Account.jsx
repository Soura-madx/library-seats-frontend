import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { api } from '../api.js';
import AccountForm from '../components/AccountForm.jsx';

export default function Account({ admin = false }) {
  const role = admin ? 'admin' : 'owner';
  const [initial, setInitial] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = admin
      ? api('/admin/account', { role }).then(({ admin: a }) => ({ email: a.email }))
      : api('/library', { role }).then(({ library }) => ({ phone: library.phone, email: library.email || '' }));
    load.then(setInitial).catch((e) => setError(e.message));
  }, [admin, role]);

  return (
    <div className="mx-auto min-h-screen max-w-lg">
      <header className="flex items-center gap-2 border-b bg-white px-4 py-3">
        <Link to={admin ? '/admin' : '/'} className="rounded-full p-2 hover:bg-slate-100">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-lg font-bold">Mera Account</h1>
      </header>
      <div className="p-4">
        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}
        {!initial && !error && (
          <div className="flex justify-center py-16"><Loader2 className="animate-spin text-indigo-600" /></div>
        )}
        {initial && <AccountForm role={role} initial={initial} />}
      </div>
    </div>
  );
}