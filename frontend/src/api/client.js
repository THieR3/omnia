const BASE_URL = '/api'

async function request(path, options = {}) {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })

  const isJson = response.headers.get('content-type')?.includes('application/json')
  const body = isJson ? await response.json() : null

  if (!response.ok) {
    const message = body?.erreur || `Erreur ${response.status}`
    throw new Error(message)
  }

  return body
}

export const api = {
  getUsers: (params = {}) => request(`/users?${new URLSearchParams(params)}`),
  getUser: (id) => request(`/users/${id}`),
  createUser: (payload) => request('/users', { method: 'POST', body: JSON.stringify(payload) }),
  login: (telephone, password) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify({ telephone, password }) }),

  getProducts: (params = {}) => request(`/products?${new URLSearchParams(params)}`),
  getProduct: (id) => request(`/products/${id}`),
  createProduct: (payload) =>
    request('/products', { method: 'POST', body: JSON.stringify(payload) }),

  createOrder: (payload) =>
    request('/orders', { method: 'POST', body: JSON.stringify(payload) }),
  getOrder: (id) => request(`/orders/${id}`),
  getOrders: (params = {}) => request(`/orders?${new URLSearchParams(params)}`),
  updateOrderStatus: (id, statut) =>
    request(`/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ statut }) }),

  initiatePayment: (orderId, methode) =>
    request('/payments/initiate', {
      method: 'POST',
      body: JSON.stringify({ order_id: orderId, methode }),
    }),
  confirmReception: (orderId) =>
    request(`/payments/confirm-reception/${orderId}`, { method: 'POST' }),

  getBuyerStats: (buyerId) => request(`/buyers/${buyerId}/stats`),
}
