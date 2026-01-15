import axios from './axios';

// Listar todos los planes disponibles
export const getPlanesRequest = () => axios.get('/planes/');

// Obtener un plan por ID
export const getPlanRequest = (id) => axios.get(`/planes/${id}`);

// Crear plan (solo SuperAdmin)
export const crearPlanRequest = (data) => axios.post('/planes/', data);

// Actualizar plan (solo SuperAdmin)
export const actualizarPlanRequest = (id, data) => axios.put(`/planes/${id}`, data);

// Eliminar plan (solo SuperAdmin)
export const eliminarPlanRequest = (id) => axios.delete(`/planes/${id}`);
