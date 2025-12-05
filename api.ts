// API Client for the frontend

const API_BASE = '/api';

export const getAuthToken = () => localStorage.getItem('token');
export const setAuthToken = (token: string) => localStorage.setItem('token', token);
export const removeAuthToken = () => localStorage.removeItem('token');

const headers = () => {
  const token = getAuthToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const api = {
  // Auth
  register: async (data: any) => {
    const res = await fetch(`${API_BASE}/auth/register`, { method: 'POST', headers: headers(), body: JSON.stringify(data) });
    return res.json();
  },
  login: async (data: any) => {
    const res = await fetch(`${API_BASE}/auth/login`, { method: 'POST', headers: headers(), body: JSON.stringify(data) });
    if (!res.ok) throw new Error('Login failed');
    return res.json();
  },
  getMe: async () => {
      const res = await fetch(`${API_BASE}/business/me`, { headers: headers() });
      return res.json();
  },

  // Business Admin
  updateBusinessConfig: async (data: any) => {
      const res = await fetch(`${API_BASE}/business/me`, { method: 'PUT', headers: headers(), body: JSON.stringify(data) });
      return res.json();
  },
  
  // Services
  getServices: async () => {
      const res = await fetch(`${API_BASE}/services`, { headers: headers() });
      return res.json();
  },
  addService: async (data: any) => {
      const res = await fetch(`${API_BASE}/services`, { method: 'POST', headers: headers(), body: JSON.stringify(data) });
      return res.json();
  },
  deleteService: async (id: string) => {
      await fetch(`${API_BASE}/services/${id}`, { method: 'DELETE', headers: headers() });
  },

  // Bookings Admin
  getBookings: async () => {
      const res = await fetch(`${API_BASE}/bookings`, { headers: headers() });
      return res.json();
  },
  updateBooking: async (id: string, data: any) => {
      const res = await fetch(`${API_BASE}/bookings/${id}`, { method: 'PUT', headers: headers(), body: JSON.stringify(data) });
      return res.json();
  },

  // Public Widget
  getPublicConfig: async (businessId: string) => {
      const res = await fetch(`${API_BASE}/public/${businessId}/config`);
      return res.json();
  },
  getPublicServices: async (businessId: string) => {
      const res = await fetch(`${API_BASE}/public/${businessId}/services`);
      return res.json();
  },
  getPublicAvailability: async (businessId: string, date: string, serviceId: string) => {
      const res = await fetch(`${API_BASE}/public/${businessId}/availability?date=${date}&serviceId=${serviceId}`);
      return res.json();
  },
  createPublicBooking: async (businessId: string, data: any) => {
      const res = await fetch(`${API_BASE}/public/${businessId}/bookings`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error('Booking failed');
      return res.json();
  },
};
