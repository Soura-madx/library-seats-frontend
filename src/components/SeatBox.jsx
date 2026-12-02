const COLORS = {
  empty: 'bg-slate-200 text-slate-500',
  active: 'bg-emerald-500 text-white',
  expiring: 'bg-amber-400 text-slate-900',
  expired: 'bg-red-500 text-white',
};

// filter ke hisaab se: jo half match nahi karta use faded dikhao
const cls = (student, filter) => {
  if (!student) return COLORS.empty;
  const base = COLORS[student.color_status];
  const focus = filter === 'expiring' || filter === 'expired';
  return focus && student.color_status !== filter ? `${base} opacity-25` : base;
};

export default function SeatBox({ seat, onClick, filter }) {
  const full = seat.full_day;

  return (
    <button
      onClick={onClick}
      className="relative aspect-square w-full overflow-hidden rounded-xl shadow ring-1 ring-slate-300 transition active:scale-95"
    >
      {full ? (
        <div className={`h-full w-full ${cls(full, filter)}`} />
      ) : (
        <div className="flex h-full w-full flex-col">
          <div className={`relative flex-1 border-b border-white ${cls(seat.morning, filter)}`}>
            <span className="absolute right-1.5 top-0.5 text-[10px] font-bold opacity-80">M</span>
          </div>
          <div className={`relative flex-1 ${cls(seat.evening, filter)}`}>
            <span className="absolute bottom-0.5 right-1.5 text-[10px] font-bold opacity-80">E</span>
          </div>
        </div>
      )}

      <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <span className="rounded-md bg-white/90 px-1.5 text-sm font-bold text-slate-800">
          {seat.seat_number}
        </span>
      </span>

      {full && (
        <span className="absolute bottom-1 right-1 rounded bg-white/90 px-1 text-[10px] font-bold text-slate-700">
          Full
        </span>
      )}
    </button>
  );
}