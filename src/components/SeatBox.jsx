const SEG = {
  active: 'bg-emerald-500',
  expiring: 'bg-amber-400',
  expired: 'bg-red-500',
};

export default function SeatBox({ seat, onClick, filter }) {
  const focus = filter === 'expiring' || filter === 'expired';

  // filter lagne par sirf matching ghante bright, baaki halke
  const seg = (h) => {
    if (!h) return 'bg-slate-200';
    return focus && h.color_status !== filter ? `${SEG[h.color_status]} opacity-25` : SEG[h.color_status];
  };

  const statuses = seat.students.map((s) => s.color_status);
  let chairStatus = null;
  if (focus) chairStatus = statuses.includes(filter) ? filter : null;
  else if (statuses.includes('expired')) chairStatus = 'expired';
  else if (statuses.includes('expiring')) chairStatus = 'expiring';
  else if (statuses.length) chairStatus = 'active';
  const chair = chairStatus ? SEG[chairStatus] : 'bg-slate-300';

  const label = seat.is_empty ? 'Free' : seat.is_fully_occupied ? 'Full' : `${seat.free_hours}h free`;

  return (
    <button onClick={onClick} className="flex w-full flex-col items-center transition active:scale-95">
      {/* desk */}
      <div className="w-full rounded-md border border-amber-300 bg-white px-1 pb-1 pt-0.5 shadow-sm">
        <p className="text-center text-sm font-bold leading-tight text-slate-800">{seat.seat_number}</p>
        <div className="mt-0.5 flex h-2 w-full gap-px overflow-hidden rounded-sm">
          {seat.hours.map((h, i) => (
            <span key={i} className={`flex-1 ${seg(h)}`} />
          ))}
        </div>
      </div>
      {/* chair */}
      <div className={`h-3.5 w-3/5 rounded-b-xl rounded-t-sm ${chair}`} />
      <span className="mt-0.5 text-[10px] leading-none text-slate-500">{label}</span>
    </button>
  );
}