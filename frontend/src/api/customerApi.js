const API_BASE = process.env.REACT_APP_API_URL || '/api';

class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
    this.name = 'ApiError';
  }
}

async function request(url, options = {}) {
  const response = await fetch(`${API_BASE}${url}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new ApiError(body.message || body.error || 'Request failed', response.status);
  }

  return response.json();
}

export const customerApi = {
  getProfile: (customerId) =>
    request(`/customers/${customerId}/profile`),

  getSpendingSummary: (customerId, period = '30d') =>
    request(`/customers/${customerId}/spending/summary?period=${period}`),

  getSpendingCategories: (customerId, params = {}) => {
    const query = new URLSearchParams();
    if (params.period) query.set('period', params.period);
    if (params.startDate) query.set('startDate', params.startDate);
    if (params.endDate) query.set('endDate', params.endDate);
    return request(`/customers/${customerId}/spending/categories?${query}`);
  },

  getSpendingTrends: (customerId, months = 12) =>
    request(`/customers/${customerId}/spending/trends?months=${months}`),

  getTransactions: (customerId, params = {}) => {
    const query = new URLSearchParams();
    if (params.limit) query.set('limit', params.limit);
    if (params.offset) query.set('offset', params.offset);
    if (params.category) query.set('category', params.category);
    if (params.startDate) query.set('startDate', params.startDate);
    if (params.endDate) query.set('endDate', params.endDate);
    if (params.sortBy) query.set('sortBy', params.sortBy);
    return request(`/customers/${customerId}/transactions?${query}`);
  },

  getGoals: (customerId) =>
    request(`/customers/${customerId}/goals`),

  getFilters: (customerId) =>
    request(`/customers/${customerId}/filters`),

  healthCheck: () =>
    request('/health'),
};

export default customerApi;
