import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { KeyRound, Mail, Lock, ArrowLeft, CheckCircle } from "lucide-react";
import axios from "../../api/axios";

function Recovery() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    // Modo: 'request' = pedir email, 'reset' = cambiar contraseña
    const [mode, setMode] = useState(searchParams.get('token') ? 'reset' : 'request');

    const [email, setEmail] = useState("");
    const [token, setToken] = useState(searchParams.get('token') || "");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [showToken, setShowToken] = useState(false);
    const [generatedToken, setGeneratedToken] = useState("");

    const s = {
        container: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#111827' },
        card: { width: '100%', maxWidth: '400px', padding: '40px', backgroundColor: '#1F2937', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.5)' },
        title: { fontSize: '24px', fontWeight: 'bold', color: 'white', textAlign: 'center', marginBottom: '10px' },
        subtitle: { color: '#9CA3AF', textAlign: 'center', marginBottom: '30px', fontSize: '14px' },
        input: { width: '100%', padding: '12px', marginBottom: '15px', backgroundColor: '#374151', border: '1px solid #4B5563', borderRadius: '8px', color: 'white', fontSize: '14px', outline: 'none' },
        button: { width: '100%', padding: '12px', backgroundColor: '#2563EB', color: 'white', border: 'none', borderRadius: '8px', fontSize: '16px', fontWeight: '600', cursor: 'pointer', display: 'flex', justifyContent: 'center', gap: '8px', transition: 'background 0.2s' },
        buttonDisabled: { opacity: 0.6, cursor: 'not-allowed' },
        linkText: { color: '#9CA3AF', textAlign: 'center', marginTop: '20px', fontSize: '14px' },
        link: { color: '#60A5FA', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '5px', justifyContent: 'center' },
        error: { backgroundColor: '#7F1D1D', color: '#FECACA', padding: '10px', borderRadius: '6px', marginBottom: '15px', fontSize: '14px', textAlign: 'center' },
        success: { backgroundColor: '#065F46', color: '#A7F3D0', padding: '10px', borderRadius: '6px', marginBottom: '15px', fontSize: '14px', textAlign: 'center' },
        tokenBox: { backgroundColor: '#374151', border: '1px solid #4B5563', borderRadius: '8px', padding: '12px', marginBottom: '15px', wordBreak: 'break-all', color: '#FCD34D', fontSize: '12px', fontFamily: 'monospace' }
    };

    // Solicitar recuperación (envía email)
    const handleRequestRecovery = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");
        setLoading(true);

        try {
            const res = await axios.post('/auth/recover', { email });

            // En desarrollo mostramos el token (en producción se enviaría por email)
            if (res.data.reset_token) {
                setGeneratedToken(res.data.reset_token);
                setShowToken(true);
                setMessage("Token generado. En producción se enviaría por email.");
            }
        } catch (err) {
            setError(err.response?.data?.detail || "Error al procesar la solicitud");
        } finally {
            setLoading(false);
        }
    };

    // Resetear contraseña
    const handleResetPassword = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");

        if (newPassword !== confirmPassword) {
            setError("Las contraseñas no coinciden");
            return;
        }

        if (newPassword.length < 6) {
            setError("La contraseña debe tener al menos 6 caracteres");
            return;
        }

        setLoading(true);

        try {
            await axios.post('/auth/reset-password', {
                token: token,
                nueva_password: newPassword
            });

            setMessage("¡Contraseña actualizada! Redirigiendo al login...");
            setTimeout(() => navigate('/login'), 2000);
        } catch (err) {
            setError(err.response?.data?.detail || "Error al cambiar la contraseña");
        } finally {
            setLoading(false);
        }
    };

    // Usar el token generado
    const handleUseToken = () => {
        setToken(generatedToken);
        setMode('reset');
        setShowToken(false);
    };

    return (
        <div style={s.container}>
            <div style={s.card}>
                <div style={{ textAlign: 'center', marginBottom: '10px' }}>
                    <KeyRound size={40} color="#2563EB" />
                </div>

                {mode === 'request' ? (
                    <>
                        <h2 style={s.title}>Recuperar Contraseña</h2>
                        <p style={s.subtitle}>Ingresa tu email para recibir instrucciones</p>

                        {error && <div style={s.error}>{error}</div>}
                        {message && <div style={s.success}>{message}</div>}

                        {showToken && (
                            <div>
                                <p style={{ color: '#FCD34D', fontSize: '12px', marginBottom: '5px' }}>Token de desarrollo:</p>
                                <div style={s.tokenBox}>{generatedToken}</div>
                                <button
                                    type="button"
                                    onClick={handleUseToken}
                                    style={{ ...s.button, marginBottom: '15px', backgroundColor: '#065F46' }}
                                >
                                    <CheckCircle size={18} /> Usar este token
                                </button>
                            </div>
                        )}

                        <form onSubmit={handleRequestRecovery}>
                            <div style={{ position: 'relative' }}>
                                <Mail size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: '#9CA3AF' }} />
                                <input
                                    type="email"
                                    placeholder="Tu correo electrónico"
                                    style={{ ...s.input, paddingLeft: '40px' }}
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                style={{ ...s.button, ...(loading ? s.buttonDisabled : {}) }}
                                disabled={loading}
                            >
                                {loading ? "Enviando..." : "Solicitar Recuperación"}
                            </button>
                        </form>
                    </>
                ) : (
                    <>
                        <h2 style={s.title}>Nueva Contraseña</h2>
                        <p style={s.subtitle}>Ingresa tu nueva contraseña</p>

                        {error && <div style={s.error}>{error}</div>}
                        {message && <div style={s.success}>{message}</div>}

                        <form onSubmit={handleResetPassword}>
                            <input
                                type="text"
                                placeholder="Token de recuperación"
                                style={s.input}
                                value={token}
                                onChange={(e) => setToken(e.target.value)}
                                required
                            />

                            <div style={{ position: 'relative' }}>
                                <Lock size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: '#9CA3AF' }} />
                                <input
                                    type="password"
                                    placeholder="Nueva contraseña"
                                    style={{ ...s.input, paddingLeft: '40px' }}
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    required
                                />
                            </div>

                            <div style={{ position: 'relative' }}>
                                <Lock size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: '#9CA3AF' }} />
                                <input
                                    type="password"
                                    placeholder="Confirmar contraseña"
                                    style={{ ...s.input, paddingLeft: '40px' }}
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                style={{ ...s.button, ...(loading ? s.buttonDisabled : {}) }}
                                disabled={loading}
                            >
                                {loading ? "Actualizando..." : "Cambiar Contraseña"}
                            </button>
                        </form>

                        <p style={s.linkText}>
                            <span
                                onClick={() => setMode('request')}
                                style={{ ...s.link, cursor: 'pointer' }}
                            >
                                <ArrowLeft size={14} /> Volver a solicitar token
                            </span>
                        </p>
                    </>
                )}

                <p style={s.linkText}>
                    <Link to="/login" style={s.link}>
                        <ArrowLeft size={14} /> Volver al Login
                    </Link>
                </p>
            </div>
        </div>
    );
}

export default Recovery;
