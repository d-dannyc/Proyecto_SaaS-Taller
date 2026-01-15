import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { User, LogOut, ArrowRight, Building2, Mail, Shield, CheckCircle } from "lucide-react";
import { getPerfilRequest } from "../../api/users.api";

function UserProfile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const res = await getPerfilRequest();
      setProfile(res.data);
    } catch (e) {
      console.log("Error cargando perfil:", e);
    } finally {
      setLoading(false);
    }
  };

  const displayName = profile?.nombre || user?.nombre || user?.username || user?.email || "Usuario";
  const displayEmail = profile?.email || user?.email || "";
  const displayRole = profile?.rol || user?.role || "admin";

  const s = {
    page: {
      minHeight: '100vh',
      backgroundColor: '#0a4341',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    },
    card: {
      backgroundColor: '#FFFFFF',
      borderRadius: '20px',
      padding: '40px',
      width: '100%',
      maxWidth: '450px',
      boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
      textAlign: 'center'
    },
    iconContainer: {
      width: '70px',
      height: '70px',
      backgroundColor: '#115151',
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      margin: '0 auto 20px auto'
    },
    title: {
      fontSize: '26px',
      fontWeight: '700',
      color: '#1a1a1a',
      marginBottom: '8px'
    },
    subtitle: {
      fontSize: '15px',
      color: '#115151',
      marginBottom: '24px'
    },
    alertBox: {
      backgroundColor: '#FEF3C7',
      border: '1px solid #F59E0B',
      borderRadius: '10px',
      padding: '14px 16px',
      marginBottom: '24px',
      textAlign: 'left'
    },
    alertTitle: {
      fontSize: '14px',
      fontWeight: '600',
      color: '#92400E',
      marginBottom: '4px'
    },
    alertText: {
      fontSize: '13px',
      color: '#92400E',
      lineHeight: '1.4'
    },
    infoBox: {
      backgroundColor: '#F9FAFB',
      padding: '20px',
      borderRadius: '12px',
      border: '1px solid #E5E7EB',
      marginBottom: '24px',
      textAlign: 'left'
    },
    infoItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '10px 0',
      borderBottom: '1px solid #E5E7EB'
    },
    infoItemLast: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '10px 0'
    },
    infoLabel: {
      fontSize: '12px',
      color: '#6B7280',
      marginBottom: '2px'
    },
    infoValue: {
      fontSize: '15px',
      color: '#1a1a1a',
      fontWeight: '500'
    },
    badge: {
      backgroundColor: '#FEF3C7',
      color: '#92400E',
      padding: '4px 10px',
      borderRadius: '6px',
      fontSize: '12px',
      fontWeight: '600'
    },
    badgeActive: {
      backgroundColor: '#D1FAE5',
      color: '#065F46',
      padding: '4px 10px',
      borderRadius: '6px',
      fontSize: '12px',
      fontWeight: '600'
    },
    button: {
      width: '100%',
      padding: '14px',
      fontSize: '16px',
      fontWeight: '600',
      backgroundColor: '#115151',
      color: '#FFFFFF',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '10px'
    },
    logoutBtn: {
      marginTop: '16px',
      background: 'transparent',
      border: 'none',
      color: '#6B7280',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      fontSize: '14px',
      margin: '16px auto 0 auto'
    },
    loading: {
      textAlign: 'center',
      padding: '60px',
      color: '#6B7280'
    }
  };

  if (loading) {
    return (
      <div style={s.page}>
        <div style={s.loading}>Cargando perfil...</div>
      </div>
    );
  }

  return (
    <div style={s.page}>
      <div style={s.card}>
        <div style={s.iconContainer}>
          <Building2 size={32} color="#FFFFFF" />
        </div>

        <h1 style={s.title}>¡Hola, {displayName}!</h1>
        <p style={s.subtitle}>Tu cuenta ha sido creada exitosamente</p>

        {/* Alert Box - Mensaje importante */}
        <div style={s.alertBox}>
          <div style={s.alertTitle}>⚠️ Aún no tienes una microempresa creada</div>
          <p style={s.alertText}>
            Para acceder al sistema completo, debes elegir un plan y crear tu microempresa.
          </p>
        </div>

        {/* Información del usuario */}
        <div style={s.infoBox}>
          <div style={s.infoItem}>
            <User size={20} color="#9CA3AF" />
            <div>
              <div style={s.infoLabel}>Nombre</div>
              <div style={s.infoValue}>{displayName}</div>
            </div>
          </div>
          <div style={s.infoItem}>
            <Mail size={20} color="#9CA3AF" />
            <div>
              <div style={s.infoLabel}>Email</div>
              <div style={s.infoValue}>{displayEmail}</div>
            </div>
          </div>
          <div style={s.infoItem}>
            <Shield size={20} color="#9CA3AF" />
            <div>
              <div style={s.infoLabel}>Rol</div>
              <div style={s.infoValue}>Administrador de Microempresa</div>
            </div>
          </div>
          <div style={s.infoItemLast}>
            <CheckCircle size={20} color="#9CA3AF" />
            <div>
              <div style={s.infoLabel}>Estado de la cuenta</div>
              <span style={s.badge}>Sin Microempresa</span>
            </div>
          </div>
        </div>

        {/* Botón de Acción Principal */}
        <button onClick={() => navigate("/onboarding/plans")} style={s.button}>
          Elegir Plan <ArrowRight size={18} />
        </button>

        {/* Botón Cerrar Sesión */}
        <button onClick={logout} style={s.logoutBtn}>
          <LogOut size={16} /> Cerrar Sesión
        </button>
      </div>
    </div>
  );
}

export default UserProfile;