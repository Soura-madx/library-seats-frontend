const DAY = 24 * 60 * 60 * 1000;

export const fmtDate = (d) =>
  new Date(d).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata',
  });

// YYYY-MM-DD in IST (input[type=date] ke liye)
export const toInputDate = (d) =>
  new Date(d).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

export const todayInput = () => toInputDate(new Date());

export const addDaysInput = (str, n) =>
  toInputDate(new Date(new Date(`${str}T00:00:00+05:30`).getTime() + n * DAY));

export function reminderLink(student, library) {
  const msg =
    `Namaste ${student.name} ji,\n\n` +
    `${library.name} ki taraf se ek chhota sa reminder hai. ` +
    `Aapki Seat No. ${student.seat_number} (${student.shift}) ki fee ₹${student.fee_amount} ` +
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
  const DAY_MS = 24 * 60 * 60 * 1000;
  const a = new Date(`${toInputDate(expiry)}T00:00:00+05:30`);
  const b = new Date(`${todayInput()}T00:00:00+05:30`);
  const days_left = Math.round((a - b) / DAY_MS);
  const color_status = days_left < 0 ? 'expired' : days_left <= 3 ? 'expiring' : 'active';
  return { days_left, color_status };
}