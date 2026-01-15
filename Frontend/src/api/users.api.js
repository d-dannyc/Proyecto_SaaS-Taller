import axios from './axios';

// Listar usuarios de mi microempresa
export const getUsuariosRequest = () => axios.get('/usuarios/');

// Obtener usuario por ID
export const getUsuarioRequest = (id) => axios.get(`/usuarios/${id}`);

// Crear vendedor
export const crearVendedorRequest = (data) => axios.post('/usuarios/crear-vendedor', data);

// Actualizar usuario
export const actualizarUsuarioRequest = (id, data) => axios.put(`/usuarios/${id}`, data);

// Activar/Desactivar usuario
export const toggleEstadoUsuarioRequest = (id) => axios.patch(`/usuarios/${id}/toggle-estado`);

// Cambiar contraseña
export const cambiarPasswordRequest = (id, data) => axios.patch(`/usuarios/${id}/cambiar-password`, data);

// Eliminar usuario
export const eliminarUsuarioRequest = (id) => axios.delete(`/usuarios/${id}`);

// Mi perfil
export const getPerfilRequest = () => axios.get('/usuarios/mi-perfil');
