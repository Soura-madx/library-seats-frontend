import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Settings as SettingsIcon,
  LogOut,
  LayoutGrid,
  Users,
  Clock,
  Loader2,
  UserCog,
  IndianRupee,
} from "lucide-react";
import { api } from "../api.js";
import SeatBox from "../components/SeatBox.jsx";
import SeatModal from "../components/SeatModal.jsx";

const FILTERS = [
  ["all", "All"],
  ["available", "Available"],
  ["expiring", "Expiring Soon"],
  ["expired", "Expired"],
];

function Metric({ icon: Icon, label, value, color }) {
  return (
    <div className="card flex flex-col items-center p-3 text-center">
      <Icon size={18} className={color} />
      <p className="mt-1 text-xl font-bold leading-none">{value ?? "-"}</p>
      <p className="mt-1 text-[11px] leading-tight text-slate-500">{label}</p>
    </div>
  );
}

export default function OwnerDashboard() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState("all");
  const [summary, setSummary] = useState(null);
  const [seats, setSeats] = useState([]);
  const [library, setLibrary] = useState(null);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const [s, g, l] = await Promise.all([
        api("/seats/summary", { role: "owner" }),
        api(`/seats?filter=${filter}`, { role: "owner" }),
        api("/library", { role: "owner" }),
      ]);
      setSummary(s);
      setSeats(g.seats);
      setLibrary(l.library);
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    load();
  }, [load]);

  const logout = () => {
    localStorage.removeItem("owner_token");
    navigate("/login");
  };

  // 2-2 seats ke benches
  const benches = [];
  for (let i = 0; i < seats.length; i += 2) benches.push(seats.slice(i, i + 2));

  return (
    <div className="mx-auto min-h-screen max-w-3xl pb-10">
      <header className="sticky top-0 z-10 flex items-center justify-between border-b bg-white px-4 py-3">
        <div className="min-w-0">
          <h1 className="truncate text-lg font-bold">
            {library?.name || "My Library"}
          </h1>
          <p className="text-xs text-slate-500">Seat Map</p>
        </div>
        <div className="flex gap-1">
          <Link
            to="/students"
            className="rounded-full p-2 hover:bg-slate-100"
            title="Students"
          >
            <Users size={20} />
          </Link>
          <Link
            to="/payments"
            className="rounded-full p-2 hover:bg-slate-100"
            title="Payments"
          >
            <IndianRupee size={20} />
          </Link>
          <Link
            to="/account"
            className="rounded-full p-2 hover:bg-slate-100"
            title="Account"
          >
            <UserCog size={20} />
          </Link>
          <Link
            to="/settings"
            className="rounded-full p-2 hover:bg-slate-100"
            title="Settings"
          >
            <SettingsIcon size={20} />
          </Link>
          <button
            onClick={logout}
            className="rounded-full p-2 hover:bg-slate-100"
            title="Logout"
          >
            <LogOut size={20} />
          </button>
        </div>
      </header>

      <main className="space-y-4 p-4">
        <div className="grid grid-cols-3 gap-2">
          <Metric
            icon={LayoutGrid}
            label="Total Seats"
            value={summary?.total_seats}
            color="text-indigo-600"
          />
          <Metric
            icon={Users}
            label="Active Students"
            value={summary?.active_students}
            color="text-emerald-600"
          />
          <Metric
            icon={Clock}
            label="Expiring / Due"
            value={summary?.expiring_or_due}
            color="text-amber-500"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {FILTERS.map(([key, label]) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition ${
                filter === key
                  ? "bg-indigo-600 text-white"
                  : "bg-white text-slate-600 ring-1 ring-slate-200"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-600">
          <span>
            <i className="mr-1 inline-block h-2.5 w-2.5 rounded-sm bg-slate-300" />
            Available
          </span>
          <span>
            <i className="mr-1 inline-block h-2.5 w-2.5 rounded-sm bg-emerald-500" />
            Active
          </span>
          <span>
            <i className="mr-1 inline-block h-2.5 w-2.5 rounded-sm bg-amber-400" />
            Expiring (3 din)
          </span>
          <span>
            <i className="mr-1 inline-block h-2.5 w-2.5 rounded-sm bg-red-500" />
            Expired
          </span>
        </div>

        {error && (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {error}
          </p>
        )}

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="animate-spin text-indigo-600" />
          </div>
        ) : seats.length === 0 ? (
          <p className="py-16 text-center text-sm text-slate-500">
            Is filter mein koi seat nahi hai.
          </p>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-slate-100/70 p-3">
            <div className="mb-3 flex items-center justify-between text-[11px] font-medium text-slate-500">
              <span className="rounded bg-slate-200 px-2 py-0.5">
                🚪 Entrance
              </span>
              <span>📖 Reading Hall</span>
            </div>
            <div className="grid grid-cols-2 gap-x-5 gap-y-3 sm:grid-cols-3 md:grid-cols-4">
              {benches.map((pair, i) => (
                <div
                  key={i}
                  className="grid grid-cols-2 gap-2 rounded-xl bg-amber-50 p-2 ring-1 ring-amber-200"
                >
                  {pair.map((seat) => (
                    <SeatBox
                      key={seat._id}
                      seat={seat}
                      filter={filter}
                      onClick={() => setSelected(seat)}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {selected && library && (
        <SeatModal
          key={selected._id}
          seat={selected}
          library={library}
          onClose={() => setSelected(null)}
          onChanged={load}
        />
      )}
    </div>
  );
}
