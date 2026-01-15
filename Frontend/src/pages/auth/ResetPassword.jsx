import { useState, useEffect } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { Lock, CheckCircle, AlertTriangle, ArrowLeft, Eye, EyeOff } from "lucide-react";
import axios from "../../api/axios";

const ResetPassword = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const token = searchParams.get("token");

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!token) {
            setError("Token no proporcionado. Solicita un nuevo enlace de recuperación.");
        }
    }, [token]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        // Validaciones
        if (password.length < 6) {
            setError("La contraseña debe tener al menos 6 caracteres");
            return;
        }

        if (password !== confirmPassword) {
            setError("Las contraseñas no coinciden");
            return;
        }

        setLoading(true);
        try {
            await axios.post("/auth/reset-password", {
                token: token,
                nueva_password: password
            });
            setSuccess(true);
        } catch (err) {
            setError(err.response?.data?.detail || "Error al restablecer la contraseña. El enlace puede haber expirado.");
        } finally {
            setLoading(false);
        }
    };

    const s = {
        container: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #002F2C 0%, #065F46 100%)', padding: '20px' },
        card: { backgroundColor: 'white', borderRadius: '20px', padding: '48px', maxWidth: '440px', width: '100%', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' },
        icon: { width: '64px', height: '64px', backgroundColor: '#ECFDF5', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' },
        title: { fontSize: '28px', fontWeight: 'bold', color: '#111827', textAlign: 'center', marginBottom: '8px' },
        subtitle: { color: '#6B7280', textAlign: 'center', marginBottom: '32px', fontSize: '15px' },
        inputGroup: { marginBottom: '20px', position: 'relative' },
        label: { display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500', color: '#374151' },
        input: { width: '100%', padding: '14px 16px', border: '2px solid #E5E7EB', borderRadius: '12px', fontSize: '15px', outline: 'none', transition: 'border-color 0.2s', boxSizing: 'border-box' },
        inputFocus: { borderColor: '#10B981' },
        eyeBtn: { position: 'absolute', right: '14px', top: '42px', background: 'none', border: 'none', cursor: 'pointer', color: '#6B7280' },
        btn: { width: '100%', padding: '14px', backgroundColor: '#065F46', color: 'white', border: 'none', borderRadius: '12px', fontSize: '16px', fontWeight: '600', cursor: 'pointer', marginTop: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' },
        btnDisabled: { opacity: 0.6, cursor: 'not-allowed' },
        error: { backgroundColor: '#FEE2E2', border: '1px solid #FECACA', color: '#991B1B', padding: '12px 16px', borderRadius: '10px', marginBottom: '20px', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '10px' },
        successBox: { textAlign: 'center', padding: '20px 0' },
        successIcon: { width: '80px', height: '80px', backgroundColor: '#D1FAE5', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' },
        successTitle: { fontSize: '24px', fontWeight: 'bold', color: '#065F46', marginBottom: '12px' },
        successText: { color: '#6B7280', marginBottom: '24px' },
        link: { color: '#10B981', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'center', fontSize: '14px', marginTop: '24px' },
        hint: { fontSize: '13px', color: '#9CA3AF', marginTop: '6px' }
    };

    // Vista de éxito
    if (success) {
        return (
            <div style={s.container}>
                <div style={s.card}>
                    <div style={s.successBox}>
                        <div style={s.successIcon}>
                            <CheckCircle size={40} color="#10B981" />
                        </div>
                        <h2 style={s.successTitle}>¡Contraseña actualizada!</h2>
                        <p style={s.successText}>
                            Tu contraseña ha sido restablecida correctamente.<br />
                            Ya puedes iniciar sesión con tu nueva contraseña.
                        </p>
                        <button
                            style={s.btn}
                            onClick={() => navigate("/login")}
                        >
                            Ir a Iniciar Sesión
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // Vista sin token
    if (!token) {
        return (
            <div style={s.container}>
                <div style={s.card}>
                    <div style={s.icon}>
                        <AlertTriangle size={32} color="#F59E0B" />
                    </div>
                    <h1 style={s.title}>Enlace Inválido</h1>
                    <p style={{ ...s.subtitle, marginBottom: '24px' }}>
                        El enlace de recuperación no es válido o ha expirado.
                    </p>
                    <Link to="/forgot-password" style={{ textDecoration: 'none' }}>
                        <button style={s.btn}>
                            Solicitar nuevo enlace
                        </button>
                    </Link>
                    <Link to="/login" style={s.link}>
                        <ArrowLeft size={16} /> Volver al login
                    </Link>
                </div>
            </div>
        );
    }

    // Formulario de nueva contraseña
    return (
        <div style={s.container}>
            <div style={s.card}>
                <div style={s.icon}>
                    <Lock size={32} color="#10B981" />
                </div>
                <h1 style={s.title}>Nueva Contraseña</h1>
                <p style={s.subtitle}>
                    Ingresa tu nueva contraseña para recuperar el acceso a tu cuenta.
                </p>

                {error && (
                    <div style={s.error}>
                        <AlertTriangle size={18} />
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div style={s.inputGroup}>
                        <label style={s.label}>Nueva contraseña</label>
                        <input
                            type={showPassword ? "text" : "password"}
                            style={s.input}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Mínimo 6 caracteres"
                            required
                            minLength={6}
                        />
                        <button
                            type="button"
                            style={s.eyeBtn}
                            onClick={() => setShowPassword(!showPassword)}
                        >
                            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                        </button>
                    </div>

                    <div style={s.inputGroup}>
                        <label style={s.label}>Confirmar contraseña</label>
                        <input
                            type={showPassword ? "text" : "password"}
                            style={s.input}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Repite la contraseña"
                            required
                        />
                        <p style={s.hint}>Asegúrate de que coincida con la anterior</p>
                    </div>

                    <button
                        type="submit"
                        style={{ ...s.btn, ...(loading ? s.btnDisabled : {}) }}
                        disabled={loading}
                    >
                        {loading ? "Actualizando..." : "Restablecer Contraseña"}
                    </button>
                </form>

                <Link to="/login" style={s.link}>
                    <ArrowLeft size={16} /> Volver al login
                </Link>
            </div>
        </div>
    );
};

export default ResetPassword;
