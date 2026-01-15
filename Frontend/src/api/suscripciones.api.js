import axios from './axios';

// Listar todas las suscripciones
export const getSuscripcionesRequest = () => axios.get('/suscripciones/');

// Obtener suscripción por ID
export const getSuscripcionRequest = (id) => axios.get(`/suscripciones/${id}`);

// Obtener suscripción de mi microempresa
export const getMiSuscripcionRequest = () => axios.get('/suscripciones/mi-suscripcion');

// Crear suscripción
export const crearSuscripcionRequest = (data) => axios.post('/suscripciones/', data);

// Actualizar suscripción
export const actualizarSuscripcionRequest = (id, data) => axios.put(`/suscripciones/${id}`, data);

// Cancelar suscripción
export const cancelarSuscripcionRequest = (id) => axios.delete(`/suscripciones/${id}`);
