import { Link } from "react-router-dom";
import { ShieldX, LogOut, Home } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

function Unauthorized() {
    const { logout, isAuthenticated } = useAuth();

    const handleLogout = () => {
        logout();
    };

    const s = {
        container: {
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#111827',
            flexDirection: 'column',
            padding: '20px'
        },
        card: {
            width: '100%',
            maxWidth: '450px',
            padding: '40px',
            backgroundColor: '#1F2937',
            borderRadius: '16px',
            textAlign: 'center',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.5)'
        },
        icon: {
            marginBottom: '20px'
        },
        title: {
            fontSize: '28px',
            fontWeight: 'bold',
            color: '#F87171',
            marginBottom: '10px'
        },
        subtitle: {
            color: '#9CA3AF',
            marginBottom: '30px',
            fontSize: '14px',
            lineHeight: '1.5'
        },
        buttonGroup: {
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
        },
        btnPrimary: {
            width: '100%',
            padding: '12px',
            backgroundColor: '#2563EB',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '8px',
            textDecoration: 'none'
        },
        btnSecondary: {
            width: '100%',
            padding: '12px',
            backgroundColor: 'transparent',
            color: '#9CA3AF',
            border: '1px solid #4B5563',
            borderRadius: '8px',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '8px',
            textDecoration: 'none'
        }
    };

    return (
        <div style={s.container}>
            <div style={s.card}>
                <div style={s.icon}>
                    <ShieldX size={64} color="#F87171" />
                </div>
                <h1 style={s.title}>Acceso Denegado</h1>
                <p style={s.subtitle}>
                    No tienes permiso para acceder a esta página.<br />
                    Por favor, inicia sesión con una cuenta autorizada o contacta al administrador.
                </p>

                <div style={s.buttonGroup}>
                    {isAuthenticated ? (
                        <button onClick={handleLogout} style={s.btnPrimary}>
                            <LogOut size={18} /> Cerrar Sesión e Ir al Login
                        </button>
                    ) : (
                        <Link to="/login" style={s.btnPrimary}>
                            <Home size={18} /> Ir al Login
                        </Link>
                    )}

                    <Link to="/login" style={s.btnSecondary}>
                        Volver al Inicio
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default Unauthorized;
