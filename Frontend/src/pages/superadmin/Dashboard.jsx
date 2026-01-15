import { useState, useEffect } from "react";
import { Building2, CheckCircle, XCircle, CreditCard, Users, RefreshCw, Inbox } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getMicroempresasRequest, getSolicitudesPendientesRequest } from "../../api/microempresa.api";
import { getUsuariosRequest } from "../../api/users.api";

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalEmpresas: 0,
    empresasActivas: 0,
    empresasInactivas: 0,
    totalUsuarios: 0,
    solicitudesPendientes: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    setLoading(true);
    try {
      // Cargar microempresas aprobadas
      const resEmpresas = await getMicroempresasRequest();
      const empresas = resEmpresas.data || [];

      // Cargar solicitudes pendientes
      let solicitudes = [];
      try {
        const resSolicitudes = await getSolicitudesPendientesRequest();
        solicitudes = resSolicitudes.data || [];
      } catch (e) {
        console.log("No se pudieron cargar solicitudes:", e);
      }

      // Cargar usuarios
      let usuarios = [];
      try {
        const resUsuarios = await getUsuariosRequest();
        usuarios = resUsuarios.data || [];
      } catch (e) {
        console.log("No se pudieron cargar usuarios:", e);
      }

      setStats({
        totalEmpresas: empresas.length,
        empresasActivas: empresas.filter(e => e.estado).length,
        empresasInactivas: empresas.filter(e => !e.estado).length,
        totalUsuarios: usuarios.length,
        solicitudesPendientes: solicitudes.length
      });
    } catch (error) {
      console.error("Error cargando estadísticas:", error);
    } finally {
      setLoading(false);
    }
  };

  const s = {
    container: { maxWidth: '1200px' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' },
    headerLeft: {},
    title: { fontSize: '28px', color: '#111827', fontWeight: 'bold', marginBottom: '5px' },
    subtitle: { color: '#6B7280', fontSize: '16px' },
    btnRefresh: { padding: '10px 16px', backgroundColor: '#065F46', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '500' },
    grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px' },
    card: { backgroundColor: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', border: '1px solid #E5E7EB', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '160px' },
    cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' },
    cardLabel: { fontSize: '14px', color: '#4B5563', fontWeight: '500' },
    cardValue: { fontSize: '32px', fontWeight: 'bold', color: '#111827', marginTop: '10px' },
    cardFooter: { fontSize: '13px', color: '#6B7280', marginTop: 'auto' },
    iconGreen: { color: '#059669' },
    iconRed: { color: '#DC2626' },
    iconBlue: { color: '#2563EB' }
  };

  return (
    <div style={s.container}>
      <div style={s.header}>
        <div style={s.headerLeft}>
          <h1 style={s.title}>Dashboard SuperAdmin</h1>
          <p style={s.subtitle}>Vista general del sistema SaaS</p>
        </div>
        <button style={s.btnRefresh} onClick={loadStats} disabled={loading}>
          <RefreshCw size={18} className={loading ? 'spin' : ''} /> Actualizar
        </button>
      </div>

      <div style={s.grid}>
        {/* Tarjeta de Solicitudes Pendientes */}
        <div
          style={{ ...s.card, cursor: 'pointer', borderColor: stats.solicitudesPendientes > 0 ? '#F59E0B' : '#E5E7EB' }}
          onClick={() => navigate('/superadmin/requests')}
        >
          <div style={s.cardHeader}>
            <span style={s.cardLabel}>Solicitudes Pendientes</span>
            <Inbox size={20} style={{ color: '#F59E0B' }} />
          </div>
          <div style={{ ...s.cardValue, color: stats.solicitudesPendientes > 0 ? '#D97706' : '#111827' }}>
            {loading ? '...' : stats.solicitudesPendientes}
          </div>
          <div style={s.cardFooter}>Click para ver solicitudes</div>
        </div>

        <div style={s.card}>
          <div style={s.cardHeader}>
            <span style={s.cardLabel}>Total Microempresas</span>
            <Building2 size={20} style={s.iconGreen} />
          </div>
          <div style={s.cardValue}>{loading ? '...' : stats.totalEmpresas}</div>
          <div style={s.cardFooter}>Todas las microempresas aprobadas</div>
        </div>

        <div style={s.card}>
          <div style={s.cardHeader}>
            <span style={s.cardLabel}>Microempresas Activas</span>
            <CheckCircle size={20} style={s.iconGreen} />
          </div>
          <div style={s.cardValue}>{loading ? '...' : stats.empresasActivas}</div>
          <div style={s.cardFooter}>Con suscripción activa</div>
        </div>

        <div style={s.card}>
          <div style={s.cardHeader}>
            <span style={s.cardLabel}>Total Usuarios</span>
            <Users size={20} style={s.iconBlue} />
          </div>
          <div style={s.cardValue}>{loading ? '...' : stats.totalUsuarios}</div>
          <div style={s.cardFooter}>Usuarios en el sistema</div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;