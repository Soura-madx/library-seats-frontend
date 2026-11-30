const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// role: 'owner' | 'admin' (token localStorage se uthata hai)
export async function api(path, { method = 'GET', body, role } = {}) {
  const token = role ? localStorage.getItem(`${role}_token`) : null;
  const res = await fetch(BASE + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  let data = {};
  try { data = await res.json(); } catch { /* empty body */ }

  if (!res.ok) {
    if (res.status === 401 && role) {
      localStorage.removeItem(`${role}_token`);
      window.location.href = role === 'admin' ? '/admin/login' : '/login';
    }
    throw new Error(data.message || 'Something went wrong');
  }
  return data;
}