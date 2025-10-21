import axios from 'axios';

const API_URL = 'http://localhost:8000/api';

// Crear instancia de axios
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar token a las peticiones
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor para manejar errores de autenticación
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refresh_token');
        const response = await axios.post(`${API_URL}/auth/refresh/`, {
          refresh: refreshToken,
        });

        const { access } = response.data;
        localStorage.setItem('access_token', access);

        originalRequest.headers.Authorization = `Bearer ${access}`;
        return api(originalRequest);
      } catch (refreshError) {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// Servicios de autenticación
export const authService = {
  login: (credentials) => api.post('/auth/login/', credentials),
  register: (userData) => api.post('/auth/register/', userData),
  getCurrentUser: () => api.get('/auth/user/'),
  logout: () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
  },
};

// Servicios de categorías
export const categoriaService = {
  getAll: (params) => api.get('/categorias/', { params }),
  getById: (id) => api.get(`/categorias/${id}/`),
  create: (data) => api.post('/categorias/', data),
  update: (id, data) => api.put(`/categorias/${id}/`, data),
  delete: (id) => api.delete(`/categorias/${id}/`),
};

// Servicios de productos
export const productoService = {
  getAll: (params) => api.get('/productos/', { params }),
  getById: (id) => api.get(`/productos/${id}/`),
  create: (data) => api.post('/productos/', data),
  update: (id, data) => api.put(`/productos/${id}/`, data),
  delete: (id) => api.delete(`/productos/${id}/`),
  getEstadisticas: () => api.get('/productos/estadisticas/'),
};

// Servicios de movimientos
export const movimientoService = {
  getAll: (params) => api.get('/movimientos/', { params }),
  getById: (id) => api.get(`/movimientos/${id}/`),
  create: (data) => api.post('/movimientos/', data),
  getEstadisticas: () => api.get('/movimientos/estadisticas/'),
};

// Servicios de alertas
export const alertaService = {
  getAll: (params) => api.get('/alertas/', { params }),
  getNoLeidas: () => api.get('/alertas/no_leidas/'),
  marcarLeida: (id) => api.post(`/alertas/${id}/marcar_leida/`),
  marcarTodasLeidas: () => api.post('/alertas/marcar_todas_leidas/'),
};

// Servicios de usuarios
export const usuarioService = {
  getAll: (params) => api.get('/usuarios/', { params }),
  getById: (id) => api.get(`/usuarios/${id}/`),
  create: (data) => api.post('/usuarios/', data),
  update: (id, data) => api.put(`/usuarios/${id}/`, data),
  cambiarEstado: (id) => api.post(`/usuarios/${id}/cambiar_estado/`),
};

// Servicio de dashboard
export const dashboardService = {
  getData: () => api.get('/dashboard/'),
};

export default api;