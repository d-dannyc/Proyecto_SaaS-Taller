import { useState, useEffect } from "react";
import { CheckCircle, CreditCard, AlertTriangle, RefreshCw, Calendar, ArrowUp, X } from "lucide-react";
import { getMiSuscripcionRequest } from "../../api/suscripciones.api";
import { getPlanesRequest } from "../../api/planes.api";

const Subscription = () => {
  const [suscripcion, setSuscripcion] = useState(null);
  const [planes, setPlanes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showPlansModal, setShowPlansModal] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      // Cargar suscripción actual
      try {
        const resSub = await getMiSuscripcionRequest();
        console.log("Suscripción cargada:", resSub.data);
        setSuscripcion(resSub.data);
      } catch (err) {
        console.error("Error cargando suscripción:", err.response?.status, err.response?.data);
        if (err.response?.status === 404) {
          setError("No tienes una suscripción activa");
        } else if (err.response?.status === 400) {
          setError("No tienes una microempresa asignada");
        } else {
          setError(err.response?.data?.detail || "Error al cargar suscripción");
        }
      }

      // Cargar planes disponibles
      try {
        const resPlanes = await getPlanesRequest();
        setPlanes(resPlanes.data || []);
      } catch (e) {
        console.log("Error cargando planes:", e);
      }

    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "No definida";
    return new Date(dateStr).toLocaleDateString('es-ES', {
      day: 'numeric', month: 'long', year: 'numeric'
    });
  };

  const handleUpgradePlan = (plan) => {
    // Por ahora solo mostramos mensaje - en producción contactaría a soporte o haría upgrade
    setShowPlansModal(false);
    setMessage({
      type: "info",
      text: `Para cambiar al Plan ${plan.nombre}, contacta a soporte o espera la aprobación del administrador.`
    });
    setTimeout(() => setMessage({ type: "", text: "" }), 5000);
  };

  const s = {
    container: { maxWidth: '800px', margin: '0 auto' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' },
    headerLeft: { textAlign: 'left' },
    title: { fontSize: '28px', color: '#111827', fontWeight: 'bold' },
    subtitle: { color: '#6B7280', fontSize: '16px', marginTop: '5px' },
    btnRefresh: { padding: '10px 16px', backgroundColor: '#065F46', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '500' },
    card: { backgroundColor: 'white', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', padding: '40px', border: '1px solid #E5E7EB', position: 'relative' },
    activeBadge: { position: 'absolute', top: '20px', right: '20px', backgroundColor: '#D1FAE5', color: '#065F46', padding: '6px 16px', borderRadius: '99px', fontSize: '14px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '6px' },
    inactiveBadge: { position: 'absolute', top: '20px', right: '20px', backgroundColor: '#FEE2E2', color: '#991B1B', padding: '6px 16px', borderRadius: '99px', fontSize: '14px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '6px' },
    planName: { fontSize: '24px', fontWeight: 'bold', color: '#111827', marginBottom: '10px' },
    price: { fontSize: '48px', fontWeight: '800', color: '#111827' },
    period: { fontSize: '16px', color: '#6B7280', fontWeight: '400' },
    featuresTitle: { marginTop: '30px', marginBottom: '15px', fontWeight: '600', color: '#374151' },
    featuresList: { listStyle: 'none', padding: 0, margin: 0 },
    featureItem: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px', color: '#4B5563' },
    actions: { marginTop: '40px', borderTop: '1px solid #E5E7EB', paddingTop: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
    dateInfo: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#6B7280' },
    btnUpgrade: { backgroundColor: '#002F2C', color: 'white', padding: '12px 24px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: '600', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' },
    loading: { textAlign: 'center', padding: '60px', color: '#6B7280' },
    errorBox: { backgroundColor: '#FEF2F2', border: '1px solid #FECACA', borderRadius: '12px', padding: '40px', textAlign: 'center', color: '#991B1B' },
    alertBox: { marginTop: '20px', padding: '15px', backgroundColor: '#FFFBEB', borderRadius: '8px', border: '1px solid #FCD34D', color: '#92400E', display: 'flex', gap: '10px', fontSize: '14px' },
    infoBox: { marginTop: '20px', padding: '15px', backgroundColor: '#EFF6FF', borderRadius: '8px', border: '1px solid #93C5FD', color: '#1E40AF', display: 'flex', gap: '10px', fontSize: '14px' },
    // Modal
    modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
    modal: { backgroundColor: 'white', borderRadius: '16px', padding: '30px', width: '100%', maxWidth: '700px', maxHeight: '80vh', overflow: 'auto' },
    modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' },
    modalTitle: { fontSize: '22px', fontWeight: 'bold', color: '#111827' },
    closeBtn: { background: 'none', border: 'none', cursor: 'pointer', color: '#6B7280' },
    plansGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' },
    planCard: { border: '2px solid #E5E7EB', borderRadius: '12px', padding: '20px', textAlign: 'center', cursor: 'pointer', transition: 'all 0.2s' },
    planCardCurrent: { border: '2px solid #10B981', backgroundColor: '#F0FDF4' },
    planCardHover: { borderColor: '#002F2C' },
    planCardTitle: { fontSize: '18px', fontWeight: '600', color: '#111827', marginBottom: '8px' },
    planCardPrice: { fontSize: '28px', fontWeight: 'bold', color: '#002F2C', marginBottom: '12px' },
    planCardFeatures: { fontSize: '13px', color: '#6B7280', marginBottom: '16px' },
    planCardBtn: { width: '100%', padding: '10px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: '500', fontSize: '14px' },
    currentBadge: { backgroundColor: '#10B981', color: 'white', padding: '4px 12px', borderRadius: '99px', fontSize: '12px', fontWeight: '600', marginBottom: '10px', display: 'inline-block' }
  };

  if (loading) {
    return (
      <div style={s.container}>
        <div style={s.loading}>
          <RefreshCw size={32} style={{ marginBottom: '15px' }} />
          <p>Cargando suscripción...</p>
        </div>
      </div>
    );
  }

  if (error || !suscripcion) {
    return (
      <div style={s.container}>
        <div style={s.header}>
          <div style={s.headerLeft}>
            <h1 style={s.title}>Tu Suscripción</h1>
            <p style={s.subtitle}>Detalles de tu plan actual</p>
          </div>
          <button style={s.btnRefresh} onClick={loadData}>
            <RefreshCw size={18} /> Reintentar
          </button>
        </div>
        <div style={s.errorBox}>
          <AlertTriangle size={48} style={{ marginBottom: '15px' }} />
          <h3 style={{ marginBottom: '10px' }}>Sin suscripción activa</h3>
          <p>{error || "No tienes un plan contratado"}</p>
          <p style={{ marginTop: '15px', fontSize: '14px', color: '#6B7280' }}>
            Si acabas de registrarte, tu solicitud puede estar pendiente de aprobación.
          </p>
        </div>
      </div>
    );
  }

  const plan = suscripcion.plan;
  const currentPlanId = plan?.id_plan;

  return (
    <div style={s.container}>
      <div style={s.header}>
        <div style={s.headerLeft}>
          <h1 style={s.title}>Tu Suscripción</h1>
          <p style={s.subtitle}>Detalles de tu plan actual y facturación</p>
        </div>
        <button style={s.btnRefresh} onClick={loadData}>
          <RefreshCw size={18} /> Actualizar
        </button>
      </div>

      {message.text && (
        <div style={message.type === 'info' ? s.infoBox : s.alertBox}>
          <span>{message.text}</span>
        </div>
      )}

      <div style={s.card}>
        <div style={suscripcion.estado ? s.activeBadge : s.inactiveBadge}>
          <CheckCircle size={16} /> {suscripcion.estado ? 'Activo' : 'Inactivo'}
        </div>

        <div style={s.planName}>Plan {plan?.nombre || 'Sin nombre'}</div>
        <div style={s.price}>
          ${plan?.precio || 0} <span style={s.period}>/ mes</span>
        </div>

        <div style={s.featuresTitle}>Incluye:</div>
        <ul style={s.featuresList}>
          <li style={s.featureItem}>
            <CheckCircle size={18} color="#10B981" />
            Hasta {plan?.limite_usuarios || 0} usuarios
          </li>
          {plan?.descripcion && (
            <li style={s.featureItem}>
              <CheckCircle size={18} color="#10B981" />
              {plan.descripcion}
            </li>
          )}
          <li style={s.featureItem}>
            <CheckCircle size={18} color="#10B981" />
            Soporte por email
          </li>
          <li style={s.featureItem}>
            <CheckCircle size={18} color="#10B981" />
            Gestión de inventario completa
          </li>
        </ul>

        <div style={s.actions}>
          <div>
            <div style={s.dateInfo}>
              <Calendar size={18} />
              <span>Inicio: {formatDate(suscripcion.fecha_inicio)}</span>
            </div>
            <div style={{ ...s.dateInfo, marginTop: '8px' }}>
              <Calendar size={18} />
              <span>Vencimiento: {formatDate(suscripcion.fecha_fin)}</span>
            </div>
          </div>
          <button style={s.btnUpgrade} onClick={() => setShowPlansModal(true)}>
            <ArrowUp size={18} /> Cambiar Plan
          </button>
        </div>
      </div>

      <div style={s.alertBox}>
        <AlertTriangle size={20} />
        <span>¿Necesitas cancelar? Contacta a soporte para gestionar cambios en tu suscripción.</span>
      </div>

      {/* Modal de planes */}
      {showPlansModal && (
        <div style={s.modalOverlay}>
          <div style={s.modal}>
            <div style={s.modalHeader}>
              <h2 style={s.modalTitle}>Cambiar Plan</h2>
              <button style={s.closeBtn} onClick={() => setShowPlansModal(false)}>
                <X size={24} />
              </button>
            </div>

            <p style={{ marginBottom: '24px', color: '#6B7280' }}>
              Selecciona el plan al que deseas cambiar. El cambio se aplicará en tu próximo ciclo de facturación.
            </p>

            <div style={s.plansGrid}>
              {planes.map((p) => {
                const isCurrent = p.id_plan === currentPlanId;
                return (
                  <div
                    key={p.id_plan}
                    style={{ ...s.planCard, ...(isCurrent ? s.planCardCurrent : {}) }}
                  >
                    {isCurrent && <span style={s.currentBadge}>Plan Actual</span>}
                    <div style={s.planCardTitle}>{p.nombre}</div>
                    <div style={s.planCardPrice}>${p.precio}<span style={{ fontSize: '14px', fontWeight: '400' }}>/mes</span></div>
                    <div style={s.planCardFeatures}>
                      Hasta {p.limite_usuarios} usuarios<br />
                      {p.descripcion || 'Todas las funciones incluidas'}
                    </div>
                    <button
                      style={{
                        ...s.planCardBtn,
                        backgroundColor: isCurrent ? '#E5E7EB' : '#002F2C',
                        color: isCurrent ? '#6B7280' : 'white',
                        cursor: isCurrent ? 'not-allowed' : 'pointer'
                      }}
                      onClick={() => !isCurrent && handleUpgradePlan(p)}
                      disabled={isCurrent}
                    >
                      {isCurrent ? 'Tu plan actual' : 'Seleccionar'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Subscription;