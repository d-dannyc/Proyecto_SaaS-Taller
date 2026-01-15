import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import { Building2, Eye, EyeOff, Info, CheckCircle } from "lucide-react";

function Register() {
  const { signup, errors } = useAuth();
  const navigate = useNavigate();

  const [nombre_usuario, setNombreUsuario] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [validationError, setValidationError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError("");

    if (password !== confirmPassword) {
      setValidationError("Las contraseñas no coinciden");
      return;
    }

    if (password.length < 6) {
      setValidationError("La contraseña debe tener al menos 6 caracteres");
      return;
    }

    setLoading(true);
    try {
      const result = await signup({
        nombre: nombre_usuario,
        email,
        password,
        // nombre_empresa: "" // Ya no enviamos empresa
      });

      // Mostrar mensaje de éxito y redirigir
      setSuccess(true);
      setTimeout(() => {
        navigate('/login');
      }, 2500);

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const s = {
    page: {
      minHeight: '100vh',
      backgroundColor: '#0a4341',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '15px'
    },
    card: {
      backgroundColor: '#FFFFFF',
      borderRadius: '20px',
      padding: '28px 32px',
      width: '100%',
      maxWidth: '400px',
      boxShadow: '0 10px 40px rgba(0,0,0,0.2)'
    },
    iconContainer: {
      width: '50px',
      height: '50px',
      backgroundColor: '#115151',
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      margin: '0 auto 16px auto'
    },
    successIcon: {
      width: '70px',
      height: '70px',
      backgroundColor: '#D1FAE5',
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      margin: '0 auto 20px auto'
    },
    title: {
      fontSize: '24px',
      fontWeight: '700',
      color: '#1a1a1a',
      textAlign: 'center',
      marginBottom: '4px'
    },
    successTitle: {
      fontSize: '22px',
      fontWeight: '700',
      color: '#065F46',
      textAlign: 'center',
      marginBottom: '12px'
    },
    subtitle: {
      fontSize: '14px',
      color: '#115151',
      textAlign: 'center',
      marginBottom: '16px'
    },
    successText: {
      fontSize: '14px',
      color: '#4B5563',
      textAlign: 'center',
      lineHeight: '1.5',
      marginBottom: '20px'
    },
    alertBox: {
      backgroundColor: '#eff6ff',
      border: '1px solid #bfdbfe',
      borderRadius: '8px',
      padding: '10px 12px',
      marginBottom: '16px',
      display: 'flex',
      alignItems: 'flex-start',
      gap: '10px'
    },
    alertText: {
      fontSize: '12px',
      color: '#1e40af',
      lineHeight: '1.4'
    },
    label: {
      display: 'block',
      fontSize: '13px',
      fontWeight: '600',
      color: '#1a1a1a',
      marginBottom: '5px'
    },
    inputGroup: {
      marginBottom: '12px'
    },
    input: {
      width: '100%',
      padding: '10px 12px',
      fontSize: '14px',
      border: '1px solid #d1d5db',
      borderRadius: '6px',
      outline: 'none',
      boxSizing: 'border-box'
    },
    passwordContainer: {
      position: 'relative'
    },
    passwordToggle: {
      position: 'absolute',
      right: '10px',
      top: '50%',
      transform: 'translateY(-50%)',
      background: 'none',
      border: 'none',
      cursor: 'pointer',
      color: '#6b7280',
      padding: '0'
    },
    row: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '12px'
    },
    button: {
      width: '100%',
      padding: '12px',
      fontSize: '15px',
      fontWeight: '600',
      backgroundColor: '#115151',
      color: '#FFFFFF',
      border: 'none',
      borderRadius: '6px',
      cursor: 'pointer',
      marginTop: '6px'
    },
    buttonDisabled: {
      opacity: 0.7,
      cursor: 'not-allowed'
    },
    footer: {
      textAlign: 'center',
      marginTop: '16px',
      fontSize: '13px',
      color: '#6b7280'
    },
    footerLink: {
      color: '#115151',
      fontWeight: '600',
      textDecoration: 'none',
      marginLeft: '4px'
    },
    errorBox: {
      backgroundColor: '#fef2f2',
      border: '1px solid #fecaca',
      borderRadius: '6px',
      padding: '8px 12px',
      marginBottom: '12px',
      color: '#dc2626',
      fontSize: '13px'
    },
    redirectText: {
      fontSize: '13px',
      color: '#6B7280',
      textAlign: 'center'
    }
  };

  // Vista de éxito
  if (success) {
    return (
      <div style={s.page}>
        <div style={s.card}>
          <div style={s.successIcon}>
            <CheckCircle size={36} color="#065F46" />
          </div>
          <h1 style={s.successTitle}>¡Cuenta creada exitosamente!</h1>
          <p style={s.successText}>
            Tu cuenta de administrador ha sido creada correctamente.<br />
            Ahora podrás iniciar sesión y elegir un plan para tu microempresa.
          </p>
          <p style={s.redirectText}>Redirigiendo al login...</p>
          <button onClick={() => navigate('/login')} style={{ ...s.button, marginTop: '16px' }}>
            Ir al Login ahora
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={s.page}>
      <div style={s.card}>
        <div style={s.iconContainer}>
          <Building2 size={24} color="#FFFFFF" />
        </div>

        <h1 style={s.title}>Crear cuenta</h1>
        <p style={s.subtitle}>Registra tu cuenta de administrador</p>

        <div style={s.alertBox}>
          <Info size={16} color="#3b82f6" style={{ flexShrink: 0, marginTop: '1px' }} />
          <p style={s.alertText}>
            <strong>El registro no crea automáticamente una microempresa.</strong> Después de registrarte, deberás elegir un plan para crear tu empresa.
          </p>
        </div>

        {(errors.length > 0 || validationError) && (
          <div style={s.errorBox}>
            {validationError && <div>{validationError}</div>}
            {errors.map((error, i) => <div key={i}>{error}</div>)}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={s.inputGroup}>
            <label style={s.label}>Nombre completo</label>
            <input style={s.input} type="text" placeholder="Tu nombre" value={nombre_usuario} onChange={(e) => setNombreUsuario(e.target.value)} required />
          </div>

          <div style={s.inputGroup}>
            <label style={s.label}>Email</label>
            <input style={s.input} type="email" placeholder="usuario@ejemplo.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>

          <div style={s.row}>
            <div style={s.inputGroup}>
              <label style={s.label}>Contraseña</label>
              <div style={s.passwordContainer}>
                <input style={{ ...s.input, paddingRight: '32px' }} type={showPassword ? "text" : "password"} placeholder="••••••" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
                <button type="button" style={s.passwordToggle} onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <div style={s.inputGroup}>
              <label style={s.label}>Confirmar</label>
              <input style={s.input} type="password" placeholder="••••••" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required minLength={6} />
            </div>
          </div>

          <button type="submit" style={{ ...s.button, ...(loading ? s.buttonDisabled : {}) }} disabled={loading}>
            {loading ? 'Registrando...' : 'Crear cuenta'}
          </button>
        </form>

        <div style={s.footer}>
          ¿Ya tienes cuenta?<Link to="/login" style={s.footerLink}>Iniciar sesión</Link>
        </div>
      </div>
    </div>
  );
}

export default Register;