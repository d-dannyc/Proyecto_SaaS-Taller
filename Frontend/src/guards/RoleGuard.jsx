import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function RoleGuard({ allowedRoles, requireCompany = null }) {
  const { loading, isAuthenticated, user } = useAuth();

  if (loading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', color: '#6B7280' }}>Cargando...</div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;

  // Normalizar rol del usuario (backend puede enviar diferentes formatos)
  const normalizeRole = (role) => {
    if (!role) return 'usuario';
    const r = role.toLowerCase();
    // Mapear diferentes variantes del rol admin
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

  // 1. Verificar Rol
  if (allowedRoles && !allowedRoles.includes(userRole)) {
    return <Navigate to="/unauthorized" replace />;
  }

  // 2. Verificar Estado de Empresa (Solo para Admins de Microempresa)
  if (requireCompany !== null && userRole === 'admin_microempresa') {

    // Si la ruta requiere empresa (True) y NO la tiene -> Mandar a Onboarding
    if (requireCompany === true && !user.has_microempresa) {
      return <Navigate to="/onboarding/profile" replace />;
    }

    // Si la ruta es de Onboarding (requireCompany = False) y YA tiene empresa -> Mandar al Dashboard
    if (requireCompany === false && user.has_microempresa) {
      return <Navigate to="/dashboard" replace />;
    }
  }

  return <Outlet />;
}

export default RoleGuard;