import { useState, useEffect } from "react";
import { User, Mail, Shield, Award, Building2, Key, Save, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { getPerfilRequest, cambiarPasswordRequest } from "../../api/users.api";

const SellerProfile = () => {
  const { user: authUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordData, setPasswordData] = useState({ password_actual: "", nueva_password: "", confirmar: "" });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const res = await getPerfilRequest();
      setProfile(res.data);
    } catch (err) {
      console.error("Error cargando perfil:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordData.nueva_password !== passwordData.confirmar) {
      setMessage({ type: "error", text: "Las contraseñas no coinciden" });
      return;
    }
    if (passwordData.nueva_password.length < 6) {
      setMessage({ type: "error", text: "La contraseña debe tener al menos 6 caracteres" });
      return;
    }
    setSaving(true);
    try {
      await cambiarPasswordRequest(profile.id_usuario, {
        password_actual: passwordData.password_actual,
        nueva_password: passwordData.nueva_password
      });
      setShowPasswordModal(false);
      setPasswordData({ password_actual: "", nueva_password: "", confirmar: "" });
      setMessage({ type: "success", text: "Contraseña actualizada correctamente" });
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.detail || "Error al cambiar contraseña" });
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    if (message.text) {
      const timer = setTimeout(() => setMessage({ type: "", text: "" }), 4000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  const s = {
    container: { maxWidth: '600px', margin: '0 auto' },
    card: { backgroundColor: 'white', borderRadius: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden', border: '1px solid #E5E7EB' },
    header: { backgroundColor: '#065F46', padding: '30px', textAlign: 'center', color: 'white' },
    avatar: { width: '80px', height: '80px', backgroundColor: 'white', borderRadius: '50%', margin: '0 auto 15px auto', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#065F46', fontSize: '30px', fontWeight: 'bold' },
    name: { fontSize: '22px', fontWeight: 'bold', marginBottom: '5px' },
    roleBadge: { backgroundColor: 'rgba(255,255,255,0.2)', padding: '4px 12px', borderRadius: '99px', fontSize: '12px' },
    body: { padding: '30px' },
    item: { display: 'flex', alignItems: 'center', gap: '15px', padding: '15px 0', borderBottom: '1px solid #F3F4F6' },
    label: { fontSize: '13px', color: '#6B7280', display: 'block' },
    value: { fontSize: '16px', color: '#1F2937', fontWeight: '500' },
    note: { backgroundColor: '#F0FDF4', padding: '15px', borderRadius: '8px', marginTop: '20px', color: '#166534', fontSize: '13px', lineHeight: '1.5' },
    btnPassword: { width: '100%', marginTop: '20px', padding: '12px', backgroundColor: '#2563EB', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' },
    message: { padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', fontSize: '14px' },
    success: { backgroundColor: '#D1FAE5', color: '#065F46' },
    error: { backgroundColor: '#FEE2E2', color: '#991B1B' },
    loading: { textAlign: 'center', padding: '40px', color: '#6B7280' },
    // Modal
    modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
    modal: { backgroundColor: 'white', borderRadius: '12px', padding: '24px', width: '100%', maxWidth: '400px' },
    modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' },
    modalTitle: { fontSize: '18px', fontWeight: '600', color: '#111827' },
    closeBtn: { background: 'none', border: 'none', cursor: 'pointer', color: '#6B7280' },
    inputGroup: { marginBottom: '16px' },
    labelModal: { display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '500', color: '#374151' },
    input: { width: '100%', padding: '10px 12px', border: '1px solid #D1D5DB', borderRadius: '8px', fontSize: '14px' },
    btnSave: { width: '100%', padding: '12px', backgroundColor: '#065F46', color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }
  };

  if (loading) return <div style={s.loading}>Cargando perfil...</div>;

  const displayUser = profile || authUser;
  const initial = displayUser?.nombre?.charAt(0).toUpperCase() || displayUser?.email?.charAt(0).toUpperCase() || 'U';

  return (
    <div style={s.container}>
      <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px', color: '#111827' }}>Mi Perfil</h1>

      {message.text && (
        <div style={{ ...s.message, ...(message.type === 'success' ? s.success : s.error) }}>
          {message.text}
        </div>
      )}

      <div style={s.card}>
        <div style={s.header}>
          <div style={s.avatar}>{initial}</div>
          <div style={s.name}>{displayUser?.nombre || 'Usuario'}</div>
          <span style={s.roleBadge}>
            {profile?.rol === 'vendedor' ? 'Vendedor Autorizado' :
              profile?.rol === 'admin' ? 'Administrador' : 'Usuario'}
          </span>
        </div>

        <div style={s.body}>
          <div style={s.item}>
            <Mail size={20} color="#9CA3AF" />
            <div>
              <span style={s.label}>Correo Electrónico</span>
              <div style={s.value}>{displayUser?.email}</div>
            </div>
          </div>

          <div style={s.item}>
            <Shield size={20} color="#9CA3AF" />
            <div>
              <span style={s.label}>Rol en el sistema</span>
              <div style={s.value}>
                {profile?.rol === 'vendedor' ? 'Vendedor (Acceso Limitado)' :
                  profile?.rol === 'admin' ? 'Administrador de Microempresa' :
                    profile?.rol === 'superadmin' ? 'SuperAdministrador' : 'Usuario'}
              </div>
            </div>
          </div>

          <div style={{ ...s.item, borderBottom: 'none' }}>
            <Award size={20} color="#9CA3AF" />
            <div>
              <span style={s.label}>Estado</span>
              <div style={{ ...s.value, color: displayUser?.estado ? '#059669' : '#DC2626' }}>
                {displayUser?.estado ? 'Activo' : 'Inactivo'}
              </div>
            </div>
          </div>

          <button style={s.btnPassword} onClick={() => setShowPasswordModal(true)}>
            <Key size={18} /> Cambiar mi Contraseña
          </button>

          <div style={s.note}>
            <strong>Nota:</strong> Como vendedor, tienes acceso limitado al sistema. Para solicitar cambios adicionales, contacta a tu administrador.
          </div>
        </div>
      </div>

      {/* Modal Cambiar Contraseña */}
      {showPasswordModal && (
        <div style={s.modalOverlay}>
          <div style={s.modal}>
            <div style={s.modalHeader}>
              <h3 style={s.modalTitle}>Cambiar Contraseña</h3>
              <button style={s.closeBtn} onClick={() => setShowPasswordModal(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleChangePassword}>
              <div style={s.inputGroup}>
                <label style={s.labelModal}>Contraseña actual</label>
                <input style={s.input} type="password" value={passwordData.password_actual} onChange={(e) => setPasswordData({ ...passwordData, password_actual: e.target.value })} required />
              </div>
              <div style={s.inputGroup}>
                <label style={s.labelModal}>Nueva contraseña</label>
                <input style={s.input} type="password" value={passwordData.nueva_password} onChange={(e) => setPasswordData({ ...passwordData, nueva_password: e.target.value })} required minLength={6} />
              </div>
              <div style={s.inputGroup}>
                <label style={s.labelModal}>Confirmar nueva contraseña</label>
                <input style={s.input} type="password" value={passwordData.confirmar} onChange={(e) => setPasswordData({ ...passwordData, confirmar: e.target.value })} required minLength={6} />
              </div>
              <button type="submit" style={s.btnSave} disabled={saving}>
                <Save size={18} /> {saving ? 'Actualizando...' : 'Cambiar Contraseña'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SellerProfile;