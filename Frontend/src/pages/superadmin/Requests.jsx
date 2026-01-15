import { useState, useEffect } from "react";
import { Clock, CheckCircle, XCircle, Building2, CreditCard, RefreshCw, AlertCircle } from "lucide-react";
import { getSolicitudesPendientesRequest, aprobarSolicitudRequest, rechazarSolicitudRequest } from "../../api/microempresa.api";
import { getSuscripcionesRequest } from "../../api/suscripciones.api";
import { getPlanesRequest } from "../../api/planes.api";

const Requests = () => {
    const [solicitudes, setSolicitudes] = useState([]);
    const [planes, setPlanes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(null);
    const [message, setMessage] = useState({ type: "", text: "" });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const [resSolicitudes, resPlanes] = await Promise.all([
                getSolicitudesPendientesRequest(),
                getPlanesRequest()
            ]);
            setSolicitudes(resSolicitudes.data || []);
            setPlanes(resPlanes.data || []);
        } catch (err) {
            console.error("Error cargando datos:", err);
            setMessage({ type: "error", text: err.response?.data?.detail || "Error al cargar solicitudes" });
        } finally {
            setLoading(false);
        }
    };

    const handleAprobar = async (id, nombre) => {
        if (!window.confirm(`¿Aprobar la solicitud de "${nombre}"?`)) return;

        setProcessing(id);
        try {
            await aprobarSolicitudRequest(id);
            setMessage({ type: "success", text: `Solicitud de "${nombre}" aprobada correctamente` });
            loadData();
        } catch (err) {
            setMessage({ type: "error", text: err.response?.data?.detail || "Error al aprobar" });
        } finally {
            setProcessing(null);
        }
    };

    const handleRechazar = async (id, nombre) => {
        if (!window.confirm(`¿Rechazar la solicitud de "${nombre}"? Esta acción no se puede deshacer.`)) return;

        setProcessing(id);
        try {
            await rechazarSolicitudRequest(id);
            setMessage({ type: "success", text: `Solicitud de "${nombre}" rechazada` });
            loadData();
        } catch (err) {
            setMessage({ type: "error", text: err.response?.data?.detail || "Error al rechazar" });
        } finally {
            setProcessing(null);
        }
    };

    useEffect(() => {
        if (message.text) {
            const timer = setTimeout(() => setMessage({ type: "", text: "" }), 4000);
            return () => clearTimeout(timer);
        }
    }, [message]);

    const s = {
        container: { maxWidth: '1200px' },
        header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' },
        title: { fontSize: '28px', color: '#111827', fontWeight: 'bold', marginBottom: '5px' },
        subtitle: { color: '#6B7280', fontSize: '16px' },
        btnRefresh: { padding: '10px 16px', backgroundColor: '#065F46', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '500' },
        card: { backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', border: '1px solid #E5E7EB', padding: '24px', marginBottom: '20px' },
        cardHeader: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' },
        cardTitle: { fontSize: '18px', fontWeight: '600', color: '#111827' },
        cardIcon: { width: '48px', height: '48px', backgroundColor: '#FEF3C7', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' },
        detail: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px', marginBottom: '20px' },
        detailItem: { fontSize: '14px' },
        detailLabel: { color: '#6B7280', marginBottom: '4px' },
        detailValue: { color: '#111827', fontWeight: '500' },
        actions: { display: 'flex', gap: '12px', paddingTop: '16px', borderTop: '1px solid #F3F4F6' },
        btnAprobar: { padding: '10px 20px', backgroundColor: '#059669', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '8px' },
        btnRechazar: { padding: '10px 20px', backgroundColor: 'white', color: '#DC2626', border: '1px solid #FCA5A5', borderRadius: '8px', cursor: 'pointer', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '8px' },
        btnDisabled: { opacity: 0.6, cursor: 'not-allowed' },
        message: { padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', fontSize: '14px' },
        success: { backgroundColor: '#D1FAE5', color: '#065F46' },
        error: { backgroundColor: '#FEE2E2', color: '#991B1B' },
        loading: { textAlign: 'center', padding: '60px', color: '#6B7280' },
        empty: { textAlign: 'center', padding: '60px', color: '#6B7280', backgroundColor: 'white', borderRadius: '12px', border: '1px solid #E5E7EB' },
        emptyIcon: { marginBottom: '16px' },
        badge: { display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 12px', backgroundColor: '#FEF3C7', color: '#92400E', borderRadius: '99px', fontSize: '12px', fontWeight: '600' }
    };

    if (loading) {
        return <div style={s.loading}>Cargando solicitudes pendientes...</div>;
    }

    return (
        <div style={s.container}>
            <div style={s.header}>
                <div>
                    <h1 style={s.title}>Solicitudes Pendientes</h1>
                    <p style={s.subtitle}>Aprueba o rechaza las solicitudes de nuevas microempresas</p>
                </div>
                <button style={s.btnRefresh} onClick={loadData}>
                    <RefreshCw size={18} /> Actualizar
                </button>
            </div>

            {message.text && (
                <div style={{ ...s.message, ...(message.type === 'success' ? s.success : s.error) }}>
                    {message.text}
                </div>
            )}

            {solicitudes.length === 0 ? (
                <div style={s.empty}>
                    <div style={s.emptyIcon}>
                        <CheckCircle size={48} color="#10B981" />
                    </div>
                    <h3 style={{ fontSize: '18px', color: '#111827', marginBottom: '8px' }}>
                        No hay solicitudes pendientes
                    </h3>
                    <p>Todas las solicitudes han sido procesadas</p>
                </div>
            ) : (
                solicitudes.map((sol) => (
                    <div key={sol.id_microempresa} style={s.card}>
                        <div style={s.cardHeader}>
                            <div style={s.cardIcon}>
                                <Building2 size={24} color="#D97706" />
                            </div>
                            <div>
                                <h3 style={s.cardTitle}>{sol.nombre}</h3>
                                <span style={s.badge}>
                                    <Clock size={12} /> Pendiente de aprobación
                                </span>
                            </div>
                        </div>

                        <div style={s.detail}>
                            <div style={s.detailItem}>
                                <div style={s.detailLabel}>NIT</div>
                                <div style={s.detailValue}>{sol.nit}</div>
                            </div>
                            <div style={s.detailItem}>
                                <div style={s.detailLabel}>Moneda</div>
                                <div style={s.detailValue}>{sol.moneda || 'BOB'}</div>
                            </div>
                            <div style={s.detailItem}>
                                <div style={s.detailLabel}>Dirección</div>
                                <div style={s.detailValue}>{sol.direccion || 'No especificada'}</div>
                            </div>
                            <div style={s.detailItem}>
                                <div style={s.detailLabel}>Teléfono</div>
                                <div style={s.detailValue}>{sol.telefono || 'No especificado'}</div>
                            </div>
                            <div style={s.detailItem}>
                                <div style={s.detailLabel}>Fecha de Solicitud</div>
                                <div style={s.detailValue}>
                                    {new Date(sol.fecha_registro).toLocaleDateString('es-ES', {
                                        day: '2-digit', month: 'short', year: 'numeric'
                                    })}
                                </div>
                            </div>
                        </div>

                        <div style={s.actions}>
                            <button
                                style={{ ...s.btnAprobar, ...(processing === sol.id_microempresa ? s.btnDisabled : {}) }}
                                onClick={() => handleAprobar(sol.id_microempresa, sol.nombre)}
                                disabled={processing === sol.id_microempresa}
                            >
                                <CheckCircle size={18} />
                                {processing === sol.id_microempresa ? 'Procesando...' : 'Aprobar Solicitud'}
                            </button>
                            <button
                                style={{ ...s.btnRechazar, ...(processing === sol.id_microempresa ? s.btnDisabled : {}) }}
                                onClick={() => handleRechazar(sol.id_microempresa, sol.nombre)}
                                disabled={processing === sol.id_microempresa}
                            >
                                <XCircle size={18} />
                                Rechazar
                            </button>
                        </div>
                    </div>
                ))
            )}
        </div>
    );
};

export default Requests;
