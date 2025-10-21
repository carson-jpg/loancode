import axios from 'axios';

// Function to get the backend port from Electron or fallback to default
const getBackendPort = () => {
  if (window.electronAPI) {
    try {
      return window.electronAPI.getBackendPort();
    } catch (error) {
      console.warn('Failed to get backend port from Electron, using default');
    }
  }
  return Promise.resolve(5000); // Default port
};

// Initialize API base URL asynchronously
let API_BASE_URL: string;
let api: any;

const initializeApi = async () => {
  const port = await getBackendPort();
  API_BASE_URL = `http://localhost:${port}/api`;

  api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // Request interceptor to add auth token
  api.interceptors.request.use(
    (config: any) => {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error: any) => {
      return Promise.reject(error);
    }
  );

  // Response interceptor to handle auth errors
  api.interceptors.response.use(
    (response: any) => response,
    (error: any) => {
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/';
      }
      return Promise.reject(error);
    }
  );
};

// Initialize immediately
initializeApi();

export const authAPI = {
  login: (credentials: { email: string; password: string }) =>
    api.post('/auth/login', credentials),
  register: (userData: { username: string; email: string; password: string; role?: string }) =>
    api.post('/auth/register', userData),
  getProfile: () => api.get('/auth/profile'),
};

export const borrowersAPI = {
  getAll: () => api.get('/borrowers'),
  getById: (id: string) => api.get(`/borrowers/${id}`),
  create: (borrower: any) => api.post('/borrowers', borrower),
  update: (id: string, borrower: any) => api.put(`/borrowers/${id}`, borrower),
  delete: (id: string) => api.delete(`/borrowers/${id}`),
};

export const loansAPI = {
  getAll: () => api.get('/loans'),
  getById: (id: string) => api.get(`/loans/${id}`),
  create: (loan: any) => api.post('/loans', loan),
  update: (id: string, loan: any) => api.put(`/loans/${id}`, loan),
  delete: (id: string) => api.delete(`/loans/${id}`),
};

export const paymentsAPI = {
  getAll: () => api.get('/payments'),
  getByLoanId: (loanId: string) => api.get(`/payments/${loanId}`),
  create: (payment: any) => api.post('/payments', payment),
  update: (id: string, payment: any) => api.put(`/payments/${id}`, payment),
  delete: (id: string) => api.delete(`/payments/${id}`),
};

export const guarantorsAPI = {
  getAll: () => api.get('/guarantors'),
  getById: (id: string) => api.get(`/guarantors/${id}`),
  create: (guarantor: any) => api.post('/guarantors', guarantor),
  update: (id: string, guarantor: any) => api.put(`/guarantors/${id}`, guarantor),
  verify: (id: string) => api.put(`/guarantors/${id}/verify`),
  delete: (id: string) => api.delete(`/guarantors/${id}`),
};

export const reportsAPI = {
  getAll: () => api.get('/reports'),
  generate: (params: { type: string; startDate?: string; endDate?: string; paymentId?: string }) => {
    // For receipt type, don't use blob response type
    if (params.type === 'receipt') {
      return api.post('/reports/generate', params);
    }
    // For other reports, use blob for PDF downloads
    return api.post('/reports/generate', params, { responseType: 'blob' });
  },
};

export default api;
