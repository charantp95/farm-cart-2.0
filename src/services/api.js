/**
 * Stage 7 API Client Layer
 *
 * Bridges the React frontend to the Stage 7 Node.js/Express backend API
 * whenever VITE_API_URL is configured (e.g. http://localhost:5000/api).
 * When no backend URL is set or the server is unreachable, contexts
 * gracefully operate in local browser persistence mode.
 */

const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

export function isApiConfigured() {
  return Boolean(API_BASE_URL);
}

async function request(endpoint, options = {}) {
  if (!API_BASE_URL) {
    return null;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(errorBody.error || `API request failed (${response.status})`);
  }

  return response.json();
}

export const marketplaceApi = {
  checkHealth: () => request('/health'),
  getCrops: () => request('/crops'),
  createCrop: (crop) =>
    request('/crops', { method: 'POST', body: JSON.stringify(crop) }),
  updateCrop: (id, fields) =>
    request(`/crops/${id}`, { method: 'PATCH', body: JSON.stringify(fields) }),
  deleteCrop: (id) => request(`/crops/${id}`, { method: 'DELETE' }),

  getOrders: () => request('/orders'),
  submitOrder: (orderPayload) =>
    request('/orders', { method: 'POST', body: JSON.stringify(orderPayload) }),
  updateOrderStatus: (orderId, status) =>
    request(`/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  getMarketPrices: () => request('/market-prices'),
  createMarketPrice: (record) =>
    request('/market-prices', { method: 'POST', body: JSON.stringify(record) }),
  updateMarketPrice: (id, fields) =>
    request(`/market-prices/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(fields),
    }),
  deleteMarketPrice: (id) =>
    request(`/market-prices/${id}`, { method: 'DELETE' }),
};
