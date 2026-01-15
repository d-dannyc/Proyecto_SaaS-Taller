import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, ArrowLeft, CheckCircle, AlertTriangle } from "lucide-react";
import axios from "../../api/axios";

const ForgotPassword = () => {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);
    const [error, setError] = useState("");
    const [devToken, setDevToken] = useState(""); // Solo para desarrollo

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const res = await axios.post("/auth/recover", { email });
            console.log("Respuesta recover:", res.data);

            // Siempre mostrar éxito (por seguridad)
            setSent(true);

            // En desarrollo, si SMTP no está configurado, mostramos el token
            if (res.data.reset_token) {
                setDevToken(res.data.reset_token);
            }
        } catch (err) {
            console.error("Error en recover:", err.response?.status, err.response?.data);

            // Si es 4xx, aún mostramos mensaje de éxito por seguridad
            // Solo mostramos error real si es problema de servidor (5xx)
            if (err.response?.status >= 500) {
                setError("Error del servidor. Intenta más tarde.");
            } else {
                // Para cualquier otro caso, mostramos éxito (no revelar si existe el email)
                setSent(true);
            }
        } finally {
            setLoading(false);
        }
    };

    const s = {
        container: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #002F2C 0%, #065F46 100%)', padding: '20px' },
        card: { backgroundColor: 'white', borderRadius: '20px', padding: '48px', maxWidth: '440px', width: '100%', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' },
        icon: { width: '64px', height: '64px', backgroundColor: '#ECFDF5', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' },
        title: { fontSize: '28px', fontWeight: 'bold', color: '#111827', textAlign: 'center', marginBottom: '8px' },
        subtitle: { color: '#6B7280', textAlign: 'center', marginBottom: '32px', fontSize: '15px', lineHeight: '1.5' },
        inputGroup: { marginBottom: '24px' },
        label: { display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500', color: '#374151' },
        input: { width: '100%', padding: '14px 16px', border: '2px solid #E5E7EB', borderRadius: '12px', fontSize: '15px', outline: 'none', transition: 'border-color 0.2s', boxSizing: 'border-box' },
        btn: { width: '100%', padding: '14px', backgroundColor: '#065F46', color: 'white', border: 'none', borderRadius: '12px', fontSize: '16px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' },
        btnDisabled: { opacity: 0.6, cursor: 'not-allowed' },
        error: { backgroundColor: '#FEE2E2', border: '1px solid #FECACA', color: '#991B1B', padding: '12px 16px', borderRadius: '10px', marginBottom: '20px', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '10px' },
        successBox: { textAlign: 'center', padding: '20px 0' },
        successIcon: { width: '80px', height: '80px', backgroundColor: '#D1FAE5', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' },
        successTitle: { fontSize: '24px', fontWeight: 'bold', color: '#065F46', marginBottom: '12px' },
        successText: { color: '#6B7280', marginBottom: '8px', lineHeight: '1.6' },
        link: { color: '#10B981', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'center', fontSize: '14px', marginTop: '24px' },
        devBox: { marginTop: '24px', padding: '16px', backgroundColor: '#FEF3C7', borderRadius: '10px', border: '1px solid #FCD34D' },
        devTitle: { fontSize: '12px', fontWeight: '600', color: '#92400E', marginBottom: '8px' },
        devToken: { fontSize: '11px', color: '#78350F', wordBreak: 'break-all', fontFamily: 'monospace' },
        devLink: { display: 'block', marginTop: '12px', fontSize: '13px', color: '#065F46', fontWeight: '500' }
    };

    // Vista de correo enviado
    if (sent) {
        return (
            <div style={s.container}>
                <div style={s.card}>
                    <div style={s.successBox}>
                        <div style={s.successIcon}>
                            <CheckCircle size={40} color="#10B981" />
                        </div>
                        <h2 style={s.successTitle}>¡Revisa tu correo!</h2>
                        <p style={s.successText}>
                            Hemos enviado un enlace de recuperación a:<br />
                            <strong>{email}</strong>
                        </p>
                        <p style={{ ...s.successText, fontSize: '14px', color: '#9CA3AF' }}>
                            El enlace expirará en 15 minutos.<br />
                            Revisa también tu carpeta de spam.
                        </p>

                        {/* Solo para desarrollo - mostrar token si SMTP no está configurado */}
                        {devToken && (
                            <div style={s.devBox}>
                                <p style={s.devTitle}>🛠️ MODO DESARROLLO (SMTP no configurado)</p>
                                <p style={s.devToken}>Token: {devToken}</p>
                                <Link
                                    to={`/reset-password?token=${devToken}`}
                                    style={s.devLink}
                                >
                                    👉 Click aquí para resetear contraseña
                                </Link>
                            </div>
                        )}
                    </div>

                    <Link to="/login" style={s.link}>
                        <ArrowLeft size={16} /> Volver al login
                    </Link>
                </div>
            </div>
        );
    }

    // Formulario de solicitud
    return (
        <div style={s.container}>
            <div style={s.card}>
                <div style={s.icon}>
                    <Mail size={32} color="#10B981" />
                </div>
                <h1 style={s.title}>¿Olvidaste tu contraseña?</h1>
                <p style={s.subtitle}>
                    No te preocupes, ingresa tu correo electrónico y te enviaremos un enlace para restablecer tu contraseña.
                </p>

                {error && (
                    <div style={s.error}>
                        <AlertTriangle size={18} />
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div style={s.inputGroup}>
                        <label style={s.label}>Correo electrónico</label>
                        <input
                            type="email"
                            style={s.input}
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="tu@email.com"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        style={{ ...s.btn, ...(loading ? s.btnDisabled : {}) }}
                        disabled={loading}
                    >
                        {loading ? "Enviando..." : (
                            <>
                                <Mail size={18} /> Enviar enlace de recuperación
                            </>
                        )}
                    </button>
                </form>

                <Link to="/login" style={s.link}>
                    <ArrowLeft size={16} /> Volver al login
                </Link>
            </div>
        </div>
    );
};

export default ForgotPassword;
