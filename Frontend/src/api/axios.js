import axios from 'axios';

// Creamos una instancia básica
const instance = axios.create({
    baseURL: 'http://localhost:8000',
    withCredentials: true
});

// Interceptor de REQUEST: Agregar token JWT a cada petición
instance.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Interceptor de RESPONSE: Manejar errores 401 (token expirado/inválido)
instance.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Token inválido o expirado
            localStorage.removeItem('token');
            // Redirigir a login si no estamos ya ahí
            if (window.location.pathname !== '/login') {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export default instance;