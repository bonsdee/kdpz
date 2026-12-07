// Small wrapper around fetch for the Spring Boot API.
// In development Vite forwards /api to http://localhost:8080 (see vite.config.js).
// In production set VITE_API_URL if the API lives on another domain.
const BASE = import.meta.env.VITE_API_URL || '';

export class ApiError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    this.fields = fields || {};
  }
}

function qs(params = {}) {
  const entries = Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '');
  return entries.length ? '?' + new URLSearchParams(entries).toString() : '';
}

async function request(path, { method = 'GET', body, auth, form } = {}) {
  const headers = {};
  if (auth) headers.Authorization = 'Basic ' + auth;
  let payload;
  if (form) {
    payload = form;
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(BASE + path, { method, headers, body: payload });
  } catch {
    throw new ApiError(0, "Can't reach the shop server. Is the API running?");
  }

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }
  if (!res.ok) {
    throw new ApiError(res.status, data?.error || `Something went wrong (${res.status})`, data?.fields);
  }
  return data;
}

/** Public storefront calls. */
export const api = {
  products: (params) => request('/api/products' + qs(params)),
  product: (id) => request(`/api/products/${id}`),
  movers: (range = '7D', limit = 6) => request('/api/market/movers' + qs({ range, limit })),
  indexes: () => request('/api/market/indexes'),
  checkout: (order) => request('/api/orders', { method: 'POST', body: order }),
  track: (number, email) => request('/api/orders/track' + qs({ number, email })),
};

/** Admin calls. `auth` is the base64 "username:password" token from the login screen. */
export function adminApi(auth) {
  const r = (path, opts = {}) => request(path, { ...opts, auth });
  return {
    me: () => r('/api/admin/me'),
    dashboard: (days = 7) => r('/api/admin/dashboard' + qs({ days })),

    products: (params) => r('/api/admin/products' + qs(params)),
    product: (id) => r(`/api/admin/products/${id}`),
    createProduct: (p) => r('/api/admin/products', { method: 'POST', body: p }),
    updateProduct: (id, p) => r(`/api/admin/products/${id}`, { method: 'PUT', body: p }),
    deleteProduct: (id) => r(`/api/admin/products/${id}`, { method: 'DELETE' }),
    adjustStock: (id, delta) => r(`/api/admin/products/${id}/stock`, { method: 'PATCH', body: { delta } }),
    recordMarketPrice: (id, marketPrice) =>
      r(`/api/admin/products/${id}/market-price`, { method: 'POST', body: { marketPrice } }),
    applySuggestedPrice: (id) => r(`/api/admin/products/${id}/apply-suggested-price`, { method: 'POST' }),
    applyAllSuggestedPrices: () => r('/api/admin/products/apply-suggested-prices', { method: 'POST' }),

    orders: (status) => r('/api/admin/orders' + qs({ status })),
    updateOrderStatus: (id, status, trackingNumber) =>
      r(`/api/admin/orders/${id}/status`, { method: 'PATCH', body: { status, trackingNumber } }),

    upload: (file) => {
      const form = new FormData();
      form.append('file', file);
      return r('/api/admin/uploads', { method: 'POST', form });
    },
  };
}

/** Turns "/uploads/abc.jpg" into a full URL when the API is on another domain. */
export function imageSrc(url) {
  if (!url) return null;
  return /^https?:\/\//.test(url) ? url : BASE + url;
}

/** Base64 for "username:password" that also works with non-English characters. */
export function basicToken(username, password) {
  const bytes = new TextEncoder().encode(`${username}:${password}`);
  let binary = '';
  bytes.forEach((b) => (binary += String.fromCharCode(b)));
  return btoa(binary);
}
