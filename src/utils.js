const DAY = 24 * 60 * 60 * 1000;

export const fmtDate = (d) =>
  new Date(d).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata',
  });

export const toInputDate = (d) =>
  new Date(d).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

export const todayInput = () => toInputDate(new Date());

export const addDaysInput = (str, n) =>
  toInputDate(new Date(new Date(`${str}T00:00:00+05:30`).getTime() + n * DAY));

// Calendar months (backend ke addMonths jaisa)
export const addMonthsInput = (str, n) => {
  const [y, m, d] = str.split('-').map(Number);
  const total = m - 1 + n;
  const ny = y + Math.floor(total / 12);
  const nm = total % 12;
  const last = new Date(Date.UTC(ny, nm + 1, 0)).getUTCDate();
  return `${ny}-${String(nm + 1).padStart(2, '0')}-${String(Math.min(d, last)).padStart(2, '0')}`;
};

export const fmtHour = (h) => {
  const x = ((h % 24) + 24) % 24;
  return `${x % 12 === 0 ? 12 : x % 12} ${x >= 12 ? 'PM' : 'AM'}`;
};

export const slotLabel = (s) => {
  if (!Number.isInteger(s.duration_hours)) return s.shift || '';
  if (s.duration_hours >= 24) return '24 hrs (Full Day)';
  return `${s.duration_hours} hrs • ${fmtHour(s.start_hour)} - ${fmtHour(s.start_hour + s.duration_hours)}`;
};

// hours = seat.hours (24 entries). Wo start times jahan `duration` ghante khaali hain
export function freeStarts(hours, duration) {
  if (duration >= 24) return hours.every((h) => !h) ? [0] : [];
  const out = [];
  for (let s = 0; s < 24; s++) {
    let ok = true;
    for (let i = 0; i < duration; i++) {
      if (hours[(s + i) % 24]) { ok = false; break; }
    }
    if (ok) out.push(s);
  }
  return out;
}

export function bestOffer(offers = [], hours, months) {
  return (
    offers
      .filter((o) => (o.hours === 0 || o.hours === hours) && months >= o.months)
      .sort((a, b) => b.percent - a.percent)[0] || null
  );
}

// final = monthly x months - percent% (+ registration fee - registration discount, naye student par)
export function computeFee({ monthly, months, percent, isNew, regFee, regDiscount }) {
  const base = Number(monthly || 0) * months;
  const afterPct = base - (base * Number(percent || 0)) / 100;
  const reg = isNew ? Number(regFee || 0) - Number(regDiscount || 0) : 0;
  return Math.max(Math.round(afterPct + reg), 0);
}

export function reminderLink(student, library) {
  const msg =
    `Namaste ${student.name} ji,\n\n` +
    `${library.name} ki taraf se ek chhota sa reminder hai. ` +
    `Aapki Seat No. ${student.seat_number} (${slotLabel(student)}) ki fee ₹${student.fee_amount} ` +
    `ki expiry date ${fmtDate(student.expiry_date)} hai.\n\n` +
    `Kripya fee jama kar dein.` +
    (library.upi_id ? `\nUPI ID: ${library.upi_id}` : '') +
    `\n\nDhanyavaad,\n${library.owner_name}\n${library.name}`;
  return `https://wa.me/91${student.phone}?text=${encodeURIComponent(msg)}`;
}

export function statusText(s) {
  if (s.color_status === 'expired') return `Expired ${Math.abs(s.days_left)}d ago`;
  if (s.days_left === 0) return 'Due today';
  return `${s.days_left}d left`;
}

export function expiryInfo(expiry) {
  const a = new Date(`${toInputDate(expiry)}T00:00:00+05:30`);
  const b = new Date(`${todayInput()}T00:00:00+05:30`);
  const days_left = Math.round((a - b) / DAY);
  const color_status = days_left < 0 ? 'expired' : days_left <= 3 ? 'expiring' : 'active';
  return { days_left, color_status };
}