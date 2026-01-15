import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import { Building2, Eye, EyeOff } from "lucide-react";

function Login() {
  const { signin, errors, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Lógica de redirección compartida
  const redirectBasedOnRole = (currentUser) => {
    console.log("Evaluando rol:", currentUser.role);

    if (currentUser.role === 'superadmin') {
      navigate('/superadmin/dashboard');
    }
    else if (currentUser.role === 'vendedor') {
      navigate('/seller/profile');
    }
    else if (currentUser.role === 'adminmicroempresa' || currentUser.role === 'admin_microempresa') {
      if (currentUser.has_microempresa) {
        navigate('/dashboard');
      } else {
        navigate('/onboarding/plans');
      }
    }
    else {
      navigate('/dashboard');
    }
  };

  // Si ya está logueado al entrar, redirigir
  useEffect(() => {
    if (isAuthenticated && user) {
      redirectBasedOnRole(user);
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const userLogged = await signin({ email, password });
      if (userLogged) {
        redirectBasedOnRole(userLogged);
      }
    } finally {
      setLoading(false);
    }
  };

  // Estilos según especificación
  const s = {
    // Página completa
    page: {
      minHeight: '100vh',
      backgroundColor: '#0a4341',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    },
    // Card principal
    card: {
      backgroundColor: '#FFFFFF',
      borderRadius: '24px',
      padding: '40px',
      width: '100%',
      maxWidth: '420px',
      boxShadow: '0 10px 40px rgba(0,0,0,0.2)'
    },
    // Icono superior
    iconContainer: {
      width: '70px',
      height: '70px',
      backgroundColor: '#115151',
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      margin: '0 auto 24px auto'
    },
    // Títulos
    title: {
      fontSize: '28px',
      fontWeight: '700',
      color: '#1a1a1a',
      textAlign: 'center',
      marginBottom: '8px',
      fontFamily: "'Inter', 'Roboto', sans-serif"
    },
    subtitle: {
      fontSize: '16px',
      color: '#115151',
      textAlign: 'center',
      marginBottom: '32px'
    },
    // Labels y inputs
    label: {
      display: 'block',
      fontSize: '14px',
      fontWeight: '600',
      color: '#1a1a1a',
      marginBottom: '8px'
    },
    inputGroup: {
      marginBottom: '20px'
    },
    input: {
      width: '100%',
      padding: '14px 16px',
      fontSize: '15px',
      border: '1px solid #d1d5db',
      borderRadius: '8px',
      outline: 'none',
      transition: 'border-color 0.2s',
      boxSizing: 'border-box'
    },
    inputFocus: {
      borderColor: '#115151'
    },
    passwordContainer: {
      position: 'relative'
    },
    passwordToggle: {
      position: 'absolute',
      right: '14px',
      top: '50%',
      transform: 'translateY(-50%)',
      background: 'none',
      border: 'none',
      cursor: 'pointer',
      color: '#6b7280'
    },
    // Link de recuperación
    forgotLink: {
      display: 'block',
      textAlign: 'right',
      fontSize: '13px',
      color: '#115151',
      textDecoration: 'none',
      marginTop: '8px',
      marginBottom: '24px'
    },
    // Botón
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
      transition: 'background-color 0.2s'
    },
    buttonDisabled: {
      opacity: 0.7,
      cursor: 'not-allowed'
    },
    // Footer
    footer: {
      textAlign: 'center',
      marginTop: '28px',
      fontSize: '14px',
      color: '#6b7280'
    },
    footerLink: {
      color: '#115151',
      fontWeight: '600',
      textDecoration: 'none',
      marginLeft: '4px'
    },
    // Errores
    errorBox: {
      backgroundColor: '#fef2f2',
      border: '1px solid #fecaca',
      borderRadius: '8px',
      padding: '12px 16px',
      marginBottom: '20px',
      color: '#dc2626',
      fontSize: '14px'
    }
  };

  return (
    <div style={s.page}>
      <div style={s.card}>
        {/* Icono superior */}
        <div style={s.iconContainer}>
          <Building2 size={32} color="#FFFFFF" />
        </div>

        {/* Títulos */}
        <h1 style={s.title}>Bienvenido</h1>
        <p style={s.subtitle}>Ingresa tus credenciales para continuar</p>

        {/* Errores */}
        {errors.length > 0 && (
          <div style={s.errorBox}>
            {errors.map((error, i) => (
              <div key={i}>{error}</div>
            ))}
          </div>
        )}

        {/* Formulario */}
        <form onSubmit={handleSubmit} autoComplete="on">
          <div style={s.inputGroup}>
            <label style={s.label}>Email</label>
            <input
              style={s.input}
              type="email"
              name="email"
              autoComplete="email"
              placeholder="usuario@ejemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div style={s.inputGroup}>
            <label style={s.label}>Contraseña</label>
            <div style={s.passwordContainer}>
              <input
                style={s.input}
                type={showPassword ? "text" : "password"}
                name="password"
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                style={s.passwordToggle}
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            <Link to="/forgot-password" style={s.forgotLink}>
              ¿Olvidaste tu contraseña?
            </Link>
          </div>

          <button
            type="submit"
            style={{ ...s.button, ...(loading ? s.buttonDisabled : {}) }}
            disabled={loading}
          >
            {loading ? 'Iniciando sesión...' : 'Iniciar sesión'}
          </button>
        </form>

        {/* Footer */}
        <div style={s.footer}>
          ¿No tienes cuenta?
          <Link to="/register" style={s.footerLink}>Crear cuenta</Link>
        </div>
      </div>
    </div>
  );
}

export default Login;