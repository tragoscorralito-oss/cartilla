const API_BASE = '/api';

export async function apiFetch<T = any>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
  
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  // Get token from localStorage if exists as fallback to HttpOnly cookies
  const token = localStorage.getItem('tc_token');
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(url, {
    ...options,
    headers,
    credentials: 'include', // Include HttpOnly cookies
  });

  const data = await response.json().catch(() => ({ success: false, message: 'Respuesta inválida del servidor' }));

  if (!response.ok) {
    throw new Error(data.message || `Error ${response.status}: ${response.statusText}`);
  }

  return data;
}

export const api = {
  // Public
  getPublicSettings: () => apiFetch('/settings/public'),
  getCategories: (all = false) => apiFetch(`/categories${all ? '?all=true' : ''}`),
  getProducts: (params?: { category?: string; search?: string; sort?: string; tag?: string; all?: boolean }) => {
    const searchParams = new URLSearchParams();
    if (params?.category) searchParams.set('category', params.category);
    if (params?.search) searchParams.set('search', params.search);
    if (params?.sort) searchParams.set('sort', params.sort);
    if (params?.tag) searchParams.set('tag', params.tag);
    if (params?.all) searchParams.set('all', 'true');
    const qs = searchParams.toString();
    return apiFetch(`/products${qs ? `?${qs}` : ''}`);
  },
  getProductById: (id: string) => apiFetch(`/products/${id}`),
  createOrder: (payload: any) => apiFetch('/orders', { method: 'POST', body: JSON.stringify(payload) }),
  trackOrder: (orderNumber: string) => apiFetch(`/orders/track/${encodeURIComponent(orderNumber)}`),
  createMercadoPagoPreference: (orderId: string) => apiFetch(`/orders/${orderId}/mercadopago/preference`, { method: 'POST' }),
  createEventRequest: (payload: any) => apiFetch('/events/request', { method: 'POST', body: JSON.stringify(payload) }),
  trackEventRequest: (requestCode: string) => apiFetch(`/events/track/${encodeURIComponent(requestCode)}`),

  // Admin Auth
  login: (credentials: { email: string; password: string }) => apiFetch('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  logout: () => apiFetch('/auth/logout', { method: 'POST' }),
  getMe: () => apiFetch('/auth/me'),

  // Admin Dashboard
  getDashboardMetrics: (params?: { period?: string; startDate?: string; endDate?: string }) => {
    const qs = new URLSearchParams(params as any).toString();
    return apiFetch(`/dashboard/metrics${qs ? `?${qs}` : ''}`);
  },

  // Admin Products
  createProduct: (payload: any) => apiFetch('/products', { method: 'POST', body: JSON.stringify(payload) }),
  updateProduct: (id: string, payload: any) => apiFetch(`/products/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  toggleProductActive: (id: string) => apiFetch(`/products/${id}/toggle-active`, { method: 'PATCH' }),
  toggleProductAvailable: (id: string) => apiFetch(`/products/${id}/toggle-available`, { method: 'PATCH' }),
  deleteProduct: (id: string) => apiFetch(`/products/${id}`, { method: 'DELETE' }),
  uploadImage: (formData: FormData) => apiFetch('/upload', { method: 'POST', body: formData }),

  // Admin Categories
  createCategory: (payload: any) => apiFetch('/categories', { method: 'POST', body: JSON.stringify(payload) }),
  updateCategory: (id: string, payload: any) => apiFetch(`/categories/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteCategory: (id: string) => apiFetch(`/categories/${id}`, { method: 'DELETE' }),

  // Admin Orders
  getOrders: (params?: { status?: string; paymentStatus?: string; paymentMethod?: string; search?: string }) => {
    const qs = new URLSearchParams(params as any).toString();
    return apiFetch(`/orders${qs ? `?${qs}` : ''}`);
  },
  getOrderById: (id: string) => apiFetch(`/orders/${id}`),
  updateOrderStatus: (id: string, payload: { status?: string; paymentStatus?: string; paymentReference?: string }) =>
    apiFetch(`/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify(payload) }),

  // Admin Events
  getEventRequests: (params?: { status?: string }) => {
    const qs = new URLSearchParams(params as any).toString();
    return apiFetch(`/events/requests${qs ? `?${qs}` : ''}`);
  },
  updateEventRequestStatus: (id: string, payload: { status: string; notes?: string }) =>
    apiFetch(`/events/requests/${id}/status`, { method: 'PATCH', body: JSON.stringify(payload) }),
  confirmEventReservation: (id: string, payload: { notes?: string; force?: boolean }) =>
    apiFetch(`/events/requests/${id}/confirm`, { method: 'POST', body: JSON.stringify(payload) }),
  getCalendarEvents: () => apiFetch('/events/calendar'),

  // Admin Customers
  getCustomers: (search?: string) => apiFetch(`/customers${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  getCustomerById: (id: string) => apiFetch(`/customers/${id}`),

  // Admin Settings
  getAdminSettings: () => apiFetch('/settings/admin'),
  updateBusinessSettings: (payload: Record<string, string>) => apiFetch('/settings/business', { method: 'PUT', body: JSON.stringify(payload) }),
  updatePaymentMethod: (id: string, payload: any) => apiFetch(`/settings/payment-methods/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  updateDeliverySetting: (id: string, payload: any) => apiFetch(`/settings/delivery/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),

  // Admin Notifications
  getNotifications: () => apiFetch('/notifications'),
  markNotificationRead: (id: string) => apiFetch(`/notifications/${id}/read`, { method: 'PATCH' }),
  markAllNotificationsRead: () => apiFetch('/notifications/read-all', { method: 'PATCH' }),
};
