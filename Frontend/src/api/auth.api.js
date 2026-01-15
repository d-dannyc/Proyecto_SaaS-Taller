import axios from './axios'; //baseURL: 'http://localhost:8000'

// Esta es la ruta NUEVA que creamos en el paso 2
export const registerRequest = (user) => axios.post(`/auth/register/admin`, user);

export const loginRequest = (user) => axios.post(`/auth/login`, user);

export const verifyTokenRequest = () => axios.get(`/auth/me`);