import axios from './axios';

// Obtener microempresa por ID
export const getMicroempresaRequest = (id) => axios.get(`/microempresas/${id}`);

// Obtener lista de microempresas (según rol del usuario)
export const getMicroempresasRequest = () => axios.get('/microempresas/');

// Actualizar microempresa
export const updateMicroempresaRequest = (id, data) => axios.put(`/microempresas/${id}`, data);

// Crear microempresa (solo superadmin)
export const createMicroempresaRequest = (data) => axios.post('/microempresas/', data);

// Eliminar microempresa (baja lógica)
export const deleteMicroempresaRequest = (id) => axios.delete(`/microempresas/${id}`);

// Subir logo
export const uploadLogoRequest = (id, formData) => axios.post(`/microempresas/${id}/logo`, formData, {
    headers: {
        'Content-Type': 'multipart/form-data'
    }
});

// === ENDPOINTS DE SOLICITUDES (SuperAdmin) ===

// Listar solicitudes pendientes de aprobación
export const getSolicitudesPendientesRequest = () => axios.get('/microempresas/solicitudes/pendientes');

// Aprobar solicitud de microempresa
export const aprobarSolicitudRequest = (id) => axios.post(`/microempresas/${id}/aprobar`);

// Rechazar solicitud de microempresa
export const rechazarSolicitudRequest = (id) => axios.post(`/microempresas/${id}/rechazar`);

// Cambiar plan de suscripción de una empresa
export const cambiarPlanRequest = (id, idPlan) => axios.put(`/microempresas/${id}/cambiar-plan?id_plan=${idPlan}`);
