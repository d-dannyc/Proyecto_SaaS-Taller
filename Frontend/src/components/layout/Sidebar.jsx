import { useAuth } from "../../context/AuthContext";
import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, Users, CreditCard, User, Building2, ShieldCheck, LogOut, Inbox } from "lucide-react";

const Sidebar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  // Normalizar rol del usuario
  const normalizeRole = (role) => {
    if (!role) return 'usuario';
    const r = role.toLowerCase();
    if (r === 'adminmicroempresa' || r === 'admin_microempresa' || r === 'admin') {
      return 'admin_microempresa';
    }
    if (r === 'superadmin' || r === 'super_admin') {
      return 'superadmin';
    }
    if (r === 'vendedor' || r === 'seller') {
      return 'vendedor';
    }
    return r;
  };

  const userRole = normalizeRole(user?.role);

  const styles = {
    sidebar: { width: '260px', height: '100vh', backgroundColor: '#002F2C', color: 'white', display: 'flex', flexDirection: 'column', position: 'fixed', left: 0, top: 0 },
    logoArea: { padding: '24px', borderBottom: '1px solid rgba(255,255,255,0.1)' },
    logoTitle: { fontSize: '18px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '10px' },
    subtitle: { fontSize: '12px', color: '#9CA3AF', marginTop: '4px' },
    nav: { flex: 1, padding: '20px 10px' },
    link: { display: 'flex', alignItems: 'center', padding: '12px 16px', color: '#D1D5DB', textDecoration: 'none', borderRadius: '8px', marginBottom: '4px', transition: 'all 0.2s' },
    activeLink: { backgroundColor: '#10B981', color: 'white', fontWeight: '500' },
    footer: { padding: '20px', borderTop: '1px solid rgba(255,255,255,0.1)' },
    logoutBtn: { background: 'transparent', border: 'none', color: '#D1D5DB', display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', width: '100%', padding: '10px' },
    userInfo: { padding: '15px 20px', borderBottom: '1px solid rgba(255,255,255,0.1)', fontSize: '13px', color: '#9CA3AF' },
    userName: { color: 'white', fontWeight: '500', marginBottom: '4px' }
  };

  const menus = {
    superadmin: [
      { icon: LayoutDashboard, text: "Dashboard", path: "/superadmin/dashboard" },
      { icon: Inbox, text: "Solicitudes", path: "/superadmin/requests" },
      { icon: Building2, text: "Microempresas", path: "/superadmin/companies" },
      { icon: CreditCard, text: "Planes", path: "/superadmin/plans" },
      { icon: ShieldCheck, text: "Administradores", path: "/superadmin/admins" },
    ],
    admin_microempresa: [
      { icon: LayoutDashboard, text: "Dashboard", path: "/dashboard" },
      { icon: Users, text: "Usuarios", path: "/dashboard/users" },
      { icon: CreditCard, text: "Suscripción", path: "/dashboard/subscription" },
      { icon: Building2, text: "Mi Empresa", path: "/dashboard/profile" },
    ],
    vendedor: [
      { icon: User, text: "Mi Perfil", path: "/seller/profile" },
    ]
  };

  const currentMenu = menus[userRole] || [];

  const getTitle = () => {
    if (userRole === 'superadmin') return 'Sistema SaaS';
    if (userRole === 'vendedor') return 'Portal Vendedor';
    return 'Panel Admin';
  };

  const getSubtitle = () => {
    if (userRole === 'superadmin') return 'SuperAdministrador';
    if (userRole === 'vendedor') return 'Acceso Vendedor';
    return 'Administrador';
  };

  return (
    <div style={styles.sidebar}>
      <div style={styles.logoArea}>
        <div style={styles.logoTitle}>
          <Building2 size={28} color="#10B981" />
          <span>{getTitle()}</span>
        </div>
        <div style={styles.subtitle}>
          {getSubtitle()}
        </div>
      </div>

      <div style={styles.userInfo}>
        <div style={styles.userName}>{user?.nombre || user?.email || 'Usuario'}</div>
        <div>{user?.email}</div>
      </div>

      <nav style={styles.nav}>
        {currentMenu.length === 0 ? (
          <div style={{ color: '#9CA3AF', padding: '20px', textAlign: 'center', fontSize: '13px' }}>
            Sin menú disponible
          </div>
        ) : (
          currentMenu.map((item, index) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={index}
                to={item.path}
                style={{ ...styles.link, ...(isActive ? styles.activeLink : {}) }}
              >
                <item.icon size={20} style={{ marginRight: '12px' }} />
                {item.text}
              </Link>
            );
          })
        )}
      </nav>

      <div style={styles.footer}>
        <button onClick={logout} style={styles.logoutBtn}>
          <LogOut size={20} />
          Cerrar sesión
        </button>
      </div>
    </div>
  );
};

export default Sidebar;