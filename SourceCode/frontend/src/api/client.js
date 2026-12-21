// Small fetch wrapper: adds the JWT, parses JSON and turns API errors into Error objects.
export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/$/, '');
const TOKEN_KEY = 'waxside.token';

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export class ApiError extends Error {
  constructor(message, status, fieldErrors) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors || {};
  }
}

async function request(path, { method = 'GET', body, form, auth = true } = {}) {
  const headers = {};
  const token = tokenStore.get();
  if (auth && token) headers.Authorization = `Bearer ${token}`;
  let payload;
  if (form) payload = form;
  else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, { method, headers, body: payload });
  } catch {
    throw new ApiError('Cannot reach the WaxSide server. Is the backend running on port 8080?', 0);
  }

  const text = await res.text();
  const data = text ? safeJson(text) : null;
  if (!res.ok) {
    if (res.status === 401 && token && auth) {
      window.dispatchEvent(new Event('waxside:unauthorized'));
    }
    throw new ApiError(data?.message || `Request failed (${res.status})`, res.status, data?.fieldErrors);
  }
  return data;
}

function safeJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

const qs = (params) => {
  const s = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '' && v !== 'ALL'),
  ).toString();
  return s ? `?${s}` : '';
};

export const api = {
  // auth
  login: (email, password) => request('/api/auth/login', { method: 'POST', body: { email, password }, auth: false }),
  register: (data) => request('/api/auth/register', { method: 'POST', body: data, auth: false }),
  logout: () => request('/api/auth/logout', { method: 'POST' }),
  me: () => request('/api/auth/me'),

  // catalogue
  products: (params = {}) => request(`/api/products${qs(params)}`, { auth: false }),
  product: (id) => request(`/api/products/${id}`, { auth: false }),
  pressings: () => request('/api/products/pressings', { auth: false }),
  questions: (id) => request(`/api/products/${id}/questions`, { auth: false }),
  ask: (id, question) => request(`/api/products/${id}/questions`, { method: 'POST', body: { question } }),

  // orders
  checkout: (items, shippingAddress) => request('/api/orders', { method: 'POST', body: { items, shippingAddress } }),
  myOrders: () => request('/api/orders/me'),

  // admin
  adminStats: () => request('/api/admin/stats'),
  adminProducts: (params = {}) => request(`/api/admin/products${qs(params)}`),
  createProduct: (data) => request('/api/admin/products', { method: 'POST', body: data }),
  updateStock: (id, stock) => request(`/api/admin/products/${id}/stock`, { method: 'PUT', body: { stock } }),
  uploadCover: (file) => {
    const form = new FormData();
    form.append('file', file);
    return request('/api/admin/uploads', { method: 'POST', form });
  },
  adminQuestions: (status) => request(`/api/admin/questions${qs({ status })}`),
  answer: (id, answer) => request(`/api/admin/questions/${id}/answer`, { method: 'PUT', body: { answer } }),
};
