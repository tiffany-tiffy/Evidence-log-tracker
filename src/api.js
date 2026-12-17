// All server calls live here. Uses fetch with async/await and JSON (AJAX).
// If VITE_API_URL is empty, the app runs in Demo mode using localStorage.

const BASE = import.meta.env.VITE_API_URL || '';
export const DEMO_MODE = !BASE;

const getToken = () => localStorage.getItem('token');

async function request(path, options = {}) {
  const token = getToken();
  const res = await fetch(BASE + path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
    },
  });
  const data = await res.json().catch(() => ({}));

  // Session expired: clear login and go back to the login page
  if (res.status === 401 && token && !path.startsWith('/api/auth')) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.reload();
  }

  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

const remote = {
  login: (body) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  register: (body) => request('/api/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  getItems: () => request('/api/evidence'),
  createItem: (body) => request('/api/evidence', { method: 'POST', body: JSON.stringify(body) }),
  changeStatus: (id, status) =>
    request(`/api/evidence/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  deleteItem: (id) => request(`/api/evidence/${id}`, { method: 'DELETE' }),
};

// ---------- Demo mode (no backend needed) ----------
const KEY = 'demo-evidence';
const load = () => JSON.parse(localStorage.getItem(KEY) || '[]');
const save = (items) => localStorage.setItem(KEY, JSON.stringify(items));
const now = () => new Date().toISOString();

const demoLogin = async ({ username }) => {
  if (!username || username.trim().length < 3) throw new Error('Username must be at least 3 characters');
  return { token: 'demo', user: { username: username.trim() } };
};

const demo = {
  login: demoLogin,
  register: demoLogin,
  async getItems() {
    return load();
  },
  async createItem(data) {
    const items = load();
    const next = items.reduce((m, i) => Math.max(m, parseInt(i.id.slice(3)) || 0), 0) + 1;
    const item = {
      id: 'EV-' + String(next).padStart(3, '0'),
      description: data.description,
      collectedBy: data.collectedBy,
      date: data.date,
      status: 'Collected',
      custody: [{ status: 'Collected', by: data.collectedBy, at: now() }],
    };
    items.push(item);
    save(items);
    return item;
  },
  async changeStatus(id, status) {
    const items = load();
    const item = items.find((i) => i.id === id);
    if (!item) throw new Error('Evidence not found');
    item.status = status;
    item.custody.push({ status, by: item.collectedBy, at: now() });
    save(items);
    return item;
  },
  async deleteItem(id) {
    save(load().filter((i) => i.id !== id));
    return { id };
  },
};

export const api = DEMO_MODE ? demo : remote;
