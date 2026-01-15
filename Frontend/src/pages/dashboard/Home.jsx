import { useState, useEffect } from "react";
import { Users, UserCheck, Box, CreditCard, Building2, RefreshCw } from "lucide-react";
import { getMicroempresasRequest } from "../../api/microempresa.api";
import { getUsuariosRequest } from "../../api/users.api";
import { useAuth } from "../../context/AuthContext";

const Home = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [empresa, setEmpresa] = useState(null);
  const [usuarios, setUsuarios] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      // Cargar microempresas
      const resEmpresa = await getMicroempresasRequest();
      if (resEmpresa.data && resEmpresa.data.length > 0) {
        setEmpresa(resEmpresa.data[0]);
      }

      // Cargar usuarios
      try {
        const resUsuarios = await getUsuariosRequest();
        setUsuarios(resUsuarios.data || []);
      } catch (e) {
        console.log("Error cargando usuarios:", e);
      }
    } catch (error) {
      console.error("Error cargando datos:", error);
    } finally {
      setLoading(false);
    }
  };

  const usuariosActivos = usuarios.filter(u => u.estado).length;

  const s = {
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' },
    headerLeft: {},
    title: { fontSize: '28px', color: '#111827', fontWeight: 'bold' },
    subtitle: { color: '#6B7280', fontSize: '16px' },
    btnRefresh: { padding: '10px 16px', backgroundColor: '#065F46', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '500' },
    grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px', marginBottom: '30px' },
    card: { backgroundColor: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
    cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' },
    cardLabel: { fontSize: '14px', color: '#6B7280', fontWeight: '500' },
    cardValue: { fontSize: '30px', fontWeight: 'bold', color: '#111827' },
    cardDesc: { fontSize: '12px', color: '#6B7280', marginTop: '5px' },
    iconBox: { padding: '8px', borderRadius: '8px', backgroundColor: '#ECFDF5', color: '#059669' },
    section: { backgroundColor: 'white', padding: '30px', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
    sectionTitle: { fontSize: '18px', fontWeight: 'bold', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' },
    infoGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' },
    label: { display: 'block', fontSize: '13px', color: '#6B7280', marginBottom: '5px' },
    value: { fontSize: '16px', color: '#111827', fontWeight: '500' },
    badge: { display: 'inline-block', padding: '4px 12px', borderRadius: '999px', fontSize: '12px', fontWeight: '600', backgroundColor: '#D1FAE5', color: '#065F46' },
    badgeInactive: { display: 'inline-block', padding: '4px 12px', borderRadius: '999px', fontSize: '12px', fontWeight: '600', backgroundColor: '#FEE2E2', color: '#991B1B' },
    loading: { textAlign: 'center', padding: '40px', color: '#6B7280' }
  };

  return (
    <div>
      <div style={s.header}>
        <div style={s.headerLeft}>
          <h1 style={s.title}>Dashboard</h1>
          <p style={s.subtitle}>Vista general de tu microempresa</p>
        </div>
        <button style={s.btnRefresh} onClick={loadData} disabled={loading}>
          <RefreshCw size={18} /> Actualizar
        </button>
      </div>

      {/* Cards Superiores */}
      <div style={s.grid}>
        <Card
          title="Total Usuarios"
          value={loading ? '...' : usuarios.length}
          icon={Users}
          desc="Todos los roles"
          styles={s}
        />
        <Card
          title="Usuarios Activos"
          value={loading ? '...' : usuariosActivos}
          icon={UserCheck}
          desc="Acceso permitido"
          styles={s}
        />
        <Card
          title="Moneda"
          value={loading ? '...' : (empresa?.moneda || 'BOB')}
          icon={Box}
          desc="Configuración"
          styles={s}
        />
        <Card
          title="Impuestos"
          value={loading ? '...' : `${empresa?.impuestos || 0}%`}
          icon={CreditCard}
          desc="Tasa aplicada"
          styles={s}
        />
      </div>

      {/* Información de la empresa */}
      <div style={s.section}>
        <div style={s.sectionTitle}>
          <Building2 size={20} /> Información de la microempresa
        </div>
        {loading ? (
          <div style={s.loading}>Cargando información...</div>
        ) : empresa ? (
          <div style={s.infoGrid}>
            <div>
              <span style={s.label}>Nombre</span>
              <div style={s.value}>{empresa.nombre}</div>
            </div>
            <div>
              <span style={s.label}>NIT / Razón Social</span>
              <div style={s.value}>{empresa.nit}</div>
            </div>
            <div>
              <span style={s.label}>Estado</span>
              <span style={empresa.estado ? s.badge : s.badgeInactive}>
                {empresa.estado ? 'Activo' : 'Inactivo'}
              </span>
            </div>
            <div>
              <span style={s.label}>Teléfono</span>
              <div style={s.value}>{empresa.telefono || 'No registrado'}</div>
            </div>
            <div>
              <span style={s.label}>Dirección</span>
              <div style={s.value}>{empresa.direccion || 'No registrada'}</div>
            </div>
            <div>
              <span style={s.label}>Horario de Atención</span>
              <div style={s.value}>{empresa.horario_atencion || 'No definido'}</div>
            </div>
          </div>
        ) : (
          <div style={s.loading}>No se encontró información de la empresa</div>
        )}
      </div>
    </div>
  );
};

// Componente para las tarjetas
const Card = ({ title, value, icon: Icon, desc, styles }) => (
  <div style={styles.card}>
    <div style={styles.cardHeader}>
      <span style={styles.cardLabel}>{title}</span>
      <div style={styles.iconBox}><Icon size={20} /></div>
    </div>
    <div style={styles.cardValue}>{value}</div>
    {desc && <div style={styles.cardDesc}>{desc}</div>}
  </div>
);

export default Home;