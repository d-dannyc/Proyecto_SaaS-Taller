import { useState, useEffect } from "react";
import { UserPlus, Edit2, Power, Key, X, Save, Eye, EyeOff, Trash2, AlertTriangle } from "lucide-react";
import {
  getUsuariosRequest,
  crearVendedorRequest,
  actualizarUsuarioRequest,
  toggleEstadoUsuarioRequest,
  cambiarPasswordRequest,
  eliminarUsuarioRequest
} from "../../api/users.api";

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  // Form states
  const [formData, setFormData] = useState({ nombre: "", email: "", password: "" });
  const [passwordData, setPasswordData] = useState({ nueva_password: "", confirmar: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  // Cargar usuarios
  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const res = await getUsuariosRequest();
      setUsers(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Error al cargar usuarios");
    } finally {
      setLoading(false);
    }
  };

  // Crear vendedor
  const handleCreateVendedor = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await crearVendedorRequest(formData);
      setShowCreateModal(false);
      setFormData({ nombre: "", email: "", password: "" });
      setMessage({ type: "success", text: "Vendedor creado correctamente" });
      loadUsers();
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.detail || "Error al crear vendedor" });
    } finally {
      setSaving(false);
    }
  };

  // Editar usuario
  const handleEditUser = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await actualizarUsuarioRequest(selectedUser.id_usuario, {
        nombre: formData.nombre,
        email: formData.email
      });
      setShowEditModal(false);
      setMessage({ type: "success", text: "Usuario actualizado correctamente" });
      loadUsers();
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.detail || "Error al actualizar" });
    } finally {
      setSaving(false);
    }
  };

  // Toggle estado
  const handleToggleEstado = async (userId) => {
    try {
      await toggleEstadoUsuarioRequest(userId);
      setMessage({ type: "success", text: "Estado cambiado correctamente" });
      loadUsers();
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.detail || "Error al cambiar estado" });
    }
  };

  // Cambiar contraseña
  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordData.nueva_password !== passwordData.confirmar) {
      setMessage({ type: "error", text: "Las contraseñas no coinciden" });
      return;
    }
    setSaving(true);
    try {
      await cambiarPasswordRequest(selectedUser.id_usuario, {
        nueva_password: passwordData.nueva_password
      });
      setShowPasswordModal(false);
      setPasswordData({ nueva_password: "", confirmar: "" });
      setMessage({ type: "success", text: "Contraseña actualizada correctamente" });
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.detail || "Error al cambiar contraseña" });
    } finally {
      setSaving(false);
    }
  };

  // Abrir modal de edición
  const openEditModal = (user) => {
    setSelectedUser(user);
    setFormData({ nombre: user.nombre, email: user.email, password: "" });
    setShowEditModal(true);
  };

  // Abrir modal de contraseña
  const openPasswordModal = (user) => {
    setSelectedUser(user);
    setPasswordData({ nueva_password: "", confirmar: "" });
    setShowPasswordModal(true);
  };

  // Abrir modal de eliminar
  const openDeleteModal = (user) => {
    setSelectedUser(user);
    setShowDeleteModal(true);
  };

  // Eliminar usuario
  const handleDeleteUser = async () => {
    try {
      await eliminarUsuarioRequest(selectedUser.id_usuario);
      setShowDeleteModal(false);
      setMessage({ type: "success", text: "Usuario eliminado correctamente" });
      loadUsers();
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.detail || "Error al eliminar usuario" });
    }
  };

  // Limpiar mensaje
  useEffect(() => {
    if (message.text) {
      const timer = setTimeout(() => setMessage({ type: "", text: "" }), 4000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  const s = {
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' },
    title: { fontSize: '28px', color: '#111827', fontWeight: 'bold' },
    subtitle: { color: '#6B7280', fontSize: '16px' },
    btnPrimary: { backgroundColor: '#065F46', color: 'white', padding: '10px 20px', borderRadius: '8px', border: 'none', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: '500' },
    card: { backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' },
    table: { width: '100%', borderCollapse: 'collapse', textAlign: 'left' },
    th: { padding: '16px 24px', borderBottom: '1px solid #E5E7EB', backgroundColor: '#F9FAFB', color: '#374151', fontSize: '12px', textTransform: 'uppercase', fontWeight: '600' },
    td: { padding: '16px 24px', borderBottom: '1px solid #E5E7EB', color: '#111827', fontSize: '14px' },
    badgeActive: { backgroundColor: '#D1FAE5', color: '#065F46', padding: '2px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: '600' },
    badgeInactive: { backgroundColor: '#FEE2E2', color: '#991B1B', padding: '2px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: '600' },
    badgeAdmin: { backgroundColor: '#DBEAFE', color: '#1D4ED8', padding: '2px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: '600' },
    badgeVendedor: { backgroundColor: '#FEF3C7', color: '#92400E', padding: '2px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: '600' },
    actionBtn: { padding: '6px 10px', borderRadius: '6px', border: '1px solid #D1D5DB', backgroundColor: 'white', cursor: 'pointer', fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '4px', marginRight: '6px' },
    // Modal
    modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
    modal: { backgroundColor: 'white', borderRadius: '12px', padding: '24px', width: '100%', maxWidth: '400px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' },
    modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' },
    modalTitle: { fontSize: '18px', fontWeight: '600', color: '#111827' },
    closeBtn: { background: 'none', border: 'none', cursor: 'pointer', color: '#6B7280' },
    inputGroup: { marginBottom: '16px' },
    label: { display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '500', color: '#374151' },
    input: { width: '100%', padding: '10px 12px', border: '1px solid #D1D5DB', borderRadius: '8px', fontSize: '14px' },
    btnSave: { width: '100%', padding: '12px', backgroundColor: '#065F46', color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' },
    message: { padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', fontSize: '14px' },
    success: { backgroundColor: '#D1FAE5', color: '#065F46' },
    error: { backgroundColor: '#FEE2E2', color: '#991B1B' },
    loading: { textAlign: 'center', padding: '40px', color: '#6B7280' }
  };

  if (loading) {
    return <div style={s.loading}>Cargando usuarios...</div>;
  }

  return (
    <div>
      <div style={s.header}>
        <div>
          <h1 style={s.title}>Gestión de Usuarios</h1>
          <p style={s.subtitle}>Administra los usuarios de tu microempresa</p>
        </div>
        <button style={s.btnPrimary} onClick={() => { setFormData({ nombre: "", email: "", password: "" }); setShowCreateModal(true); }}>
          <UserPlus size={18} /> Crear Vendedor
        </button>
      </div>

      {message.text && (
        <div style={{ ...s.message, ...(message.type === 'success' ? s.success : s.error) }}>
          {message.text}
        </div>
      )}

      {error && <div style={{ ...s.message, ...s.error }}>{error}</div>}

      <div style={s.card}>
        <table style={s.table}>
          <thead>
            <tr>
              <th style={s.th}>Nombre</th>
              <th style={s.th}>Email</th>
              <th style={s.th}>Rol</th>
              <th style={s.th}>Estado</th>
              <th style={s.th}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ ...s.td, textAlign: 'center', color: '#6B7280' }}>
                  No hay usuarios registrados
                </td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u.id_usuario}>
                  <td style={s.td}>{u.nombre}</td>
                  <td style={s.td}>{u.email}</td>
                  <td style={s.td}>
                    <span style={u.rol === 'admin' ? s.badgeAdmin : s.badgeVendedor}>
                      {u.rol === 'admin' ? 'Administrador' : 'Vendedor'}
                    </span>
                  </td>
                  <td style={s.td}>
                    <span style={u.estado ? s.badgeActive : s.badgeInactive}>
                      {u.estado ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td style={s.td}>
                    <button style={s.actionBtn} onClick={() => openEditModal(u)} title="Editar">
                      <Edit2 size={14} />
                    </button>
                    <button style={s.actionBtn} onClick={() => openPasswordModal(u)} title="Cambiar contraseña">
                      <Key size={14} />
                    </button>
                    <button
                      style={{ ...s.actionBtn, borderColor: u.estado ? '#FCA5A5' : '#86EFAC' }}
                      onClick={() => handleToggleEstado(u.id_usuario)}
                      title={u.estado ? 'Desactivar' : 'Activar'}
                    >
                      <Power size={14} color={u.estado ? '#DC2626' : '#16A34A'} />
                    </button>
                    {u.rol === 'vendedor' && (
                      <button
                        style={{ ...s.actionBtn, borderColor: '#FCA5A5' }}
                        onClick={() => openDeleteModal(u)}
                        title="Eliminar"
                      >
                        <Trash2 size={14} color="#DC2626" />
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Crear Vendedor */}
      {showCreateModal && (
        <div style={s.modalOverlay}>
          <div style={s.modal}>
            <div style={s.modalHeader}>
              <h3 style={s.modalTitle}>Crear Nuevo Vendedor</h3>
              <button style={s.closeBtn} onClick={() => setShowCreateModal(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleCreateVendedor}>
              <div style={s.inputGroup}>
                <label style={s.label}>Nombre completo</label>
                <input style={s.input} type="text" value={formData.nombre} onChange={(e) => setFormData({ ...formData, nombre: e.target.value })} required />
              </div>
              <div style={s.inputGroup}>
                <label style={s.label}>Correo electrónico</label>
                <input style={s.input} type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required />
              </div>
              <div style={s.inputGroup}>
                <label style={s.label}>Contraseña</label>
                <div style={{ position: 'relative' }}>
                  <input style={{ ...s.input, paddingRight: '40px' }} type={showPassword ? "text" : "password"} value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} required />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: '10px', top: '10px', background: 'none', border: 'none', cursor: 'pointer' }}>
                    {showPassword ? <EyeOff size={18} color="#6B7280" /> : <Eye size={18} color="#6B7280" />}
                  </button>
                </div>
              </div>
              <button type="submit" style={s.btnSave} disabled={saving}>
                <Save size={18} /> {saving ? 'Guardando...' : 'Crear Vendedor'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal Editar Usuario */}
      {showEditModal && selectedUser && (
        <div style={s.modalOverlay}>
          <div style={s.modal}>
            <div style={s.modalHeader}>
              <h3 style={s.modalTitle}>Editar Usuario</h3>
              <button style={s.closeBtn} onClick={() => setShowEditModal(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleEditUser}>
              <div style={s.inputGroup}>
                <label style={s.label}>Nombre completo</label>
                <input style={s.input} type="text" value={formData.nombre} onChange={(e) => setFormData({ ...formData, nombre: e.target.value })} required />
              </div>
              <div style={s.inputGroup}>
                <label style={s.label}>Correo electrónico</label>
                <input style={s.input} type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required />
              </div>
              <button type="submit" style={s.btnSave} disabled={saving}>
                <Save size={18} /> {saving ? 'Guardando...' : 'Guardar Cambios'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal Cambiar Contraseña */}
      {showPasswordModal && selectedUser && (
        <div style={s.modalOverlay}>
          <div style={s.modal}>
            <div style={s.modalHeader}>
              <h3 style={s.modalTitle}>Cambiar Contraseña</h3>
              <button style={s.closeBtn} onClick={() => setShowPasswordModal(false)}><X size={20} /></button>
            </div>
            <p style={{ fontSize: '14px', color: '#6B7280', marginBottom: '16px' }}>
              Cambiando contraseña de: <strong>{selectedUser.nombre}</strong>
            </p>
            <form onSubmit={handleChangePassword}>
              <div style={s.inputGroup}>
                <label style={s.label}>Nueva contraseña</label>
                <input style={s.input} type="password" value={passwordData.nueva_password} onChange={(e) => setPasswordData({ ...passwordData, nueva_password: e.target.value })} required minLength={6} />
              </div>
              <div style={s.inputGroup}>
                <label style={s.label}>Confirmar contraseña</label>
                <input style={s.input} type="password" value={passwordData.confirmar} onChange={(e) => setPasswordData({ ...passwordData, confirmar: e.target.value })} required minLength={6} />
              </div>
              <button type="submit" style={s.btnSave} disabled={saving}>
                <Key size={18} /> {saving ? 'Actualizando...' : 'Cambiar Contraseña'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal Confirmar Eliminación */}
      {showDeleteModal && selectedUser && (
        <div style={s.modalOverlay}>
          <div style={s.modal}>
            <div style={s.modalHeader}>
              <h3 style={s.modalTitle}>Confirmar Eliminación</h3>
              <button style={s.closeBtn} onClick={() => setShowDeleteModal(false)}><X size={20} /></button>
            </div>
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <AlertTriangle size={48} color="#DC2626" style={{ marginBottom: '15px' }} />
              <p style={{ fontSize: '16px', color: '#1F2937', marginBottom: '10px' }}>
                ¿Estás seguro de eliminar a <strong>{selectedUser.nombre}</strong>?
              </p>
              <p style={{ fontSize: '14px', color: '#6B7280' }}>
                Esta acción no se puede deshacer. El usuario perderá acceso permanentemente.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={() => setShowDeleteModal(false)}
                style={{ flex: 1, padding: '12px', border: '1px solid #D1D5DB', borderRadius: '8px', backgroundColor: 'white', cursor: 'pointer', fontWeight: '500' }}
              >
                Cancelar
              </button>
              <button
                onClick={handleDeleteUser}
                style={{ flex: 1, padding: '12px', backgroundColor: '#DC2626', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
              >
                <Trash2 size={16} /> Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;