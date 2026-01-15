import { useState, useEffect } from "react";
import { CreditCard, Lock, ArrowLeft, CheckCircle, Clock, Building2 } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { getPlanesRequest } from "../../api/planes.api";
import { createMicroempresaRequest } from "../../api/microempresa.api";
import { crearSuscripcionRequest } from "../../api/suscripciones.api";

const Payment = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Datos del formulario de empresa
  const [nombreEmpresa, setNombreEmpresa] = useState("");
  const [nit, setNit] = useState("");

  useEffect(() => {
    loadPlan();
  }, []);

  const loadPlan = async () => {
    try {
      const planId = location.state?.planId || 2; // Default al plan profesional
      const res = await getPlanesRequest();
      const planes = res.data || [];
      const selectedPlan = planes.find(p => p.id_plan === planId) || planes[1] || { nombre: "Profesional", precio: 59 };
      setPlan(selectedPlan);
    } catch (e) {
      setPlan({ nombre: "Profesional", precio: 59 });
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      // 1. Crear la microempresa
      const resEmpresa = await createMicroempresaRequest({
        nombre: nombreEmpresa,
        nit: nit,
        moneda: "BOB" // Default
      });

      const nuevaEmpresaId = resEmpresa.data.id_microempresa;

      // 2. Crear la suscripción
      if (plan) {
        await crearSuscripcionRequest({
          id_microempresa: nuevaEmpresaId,
          id_plan: plan.id_plan
        });
      }

      // 3. Mostrar éxito
      setSubmitted(true);
    } catch (error) {
      console.error("Error al procesar pago/registro:", error);
      alert("Error al registrar la empresa: " + (error.response?.data?.detail || error.message));
    } finally {
      setSubmitting(false);
    }
  };

  const s = {
    page: {
      minHeight: '100vh',
      backgroundColor: '#0a4341',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    },
    card: {
      backgroundColor: '#FFFFFF',
      borderRadius: '20px',
      padding: '32px',
      width: '100%',
      maxWidth: '480px',
      boxShadow: '0 10px 40px rgba(0,0,0,0.2)'
    },
    header: {
      display: 'flex',
      alignItems: 'center',
      gap: '15px',
      marginBottom: '24px'
    },
    backBtn: {
      border: 'none',
      background: 'transparent',
      cursor: 'pointer',
      padding: '8px',
      borderRadius: '8px',
      display: 'flex',
      alignItems: 'center'
    },
    title: {
      fontSize: '22px',
      fontWeight: 'bold',
      color: '#1a1a1a'
    },
    summary: {
      backgroundColor: '#F3F4F6',
      padding: '16px',
      borderRadius: '10px',
      marginBottom: '20px'
    },
    summaryRow: {
      display: 'flex',
      justifyContent: 'space-between',
      marginBottom: '6px',
      fontSize: '14px',
      color: '#4B5563'
    },
    summaryTotal: {
      display: 'flex',
      justifyContent: 'space-between',
      marginTop: '12px',
      paddingTop: '12px',
      borderTop: '1px solid #D1D5DB',
      fontWeight: 'bold',
      fontSize: '16px',
      color: '#1a1a1a'
    },
    form: {
      display: 'flex',
      flexDirection: 'column',
      gap: '14px'
    },
    section: {
      marginBottom: '8px'
    },
    sectionTitle: {
      fontSize: '13px',
      fontWeight: '600',
      color: '#374151',
      marginBottom: '10px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    inputGroup: {
      marginBottom: '12px'
    },
    label: {
      fontSize: '13px',
      fontWeight: '500',
      color: '#374151',
      marginBottom: '5px',
      display: 'block'
    },
    input: {
      width: '100%',
      padding: '11px 12px',
      borderRadius: '8px',
      border: '1px solid #D1D5DB',
      fontSize: '14px',
      boxSizing: 'border-box'
    },
    row: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '12px'
    },
    btnPay: {
      width: '100%',
      backgroundColor: '#115151',
      color: 'white',
      padding: '14px',
      borderRadius: '8px',
      border: 'none',
      fontWeight: '600',
      cursor: 'pointer',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      gap: '8px',
      fontSize: '15px',
      marginTop: '8px'
    },
    btnDisabled: {
      opacity: 0.7,
      cursor: 'not-allowed'
    },
    secure: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '6px',
      color: '#6B7280',
      fontSize: '12px',
      marginTop: '16px'
    },
    // Estado de éxito
    successCard: {
      textAlign: 'center',
      padding: '20px 0'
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
    successTitle: {
      fontSize: '22px',
      fontWeight: 'bold',
      color: '#065F46',
      marginBottom: '12px'
    },
    successText: {
      fontSize: '14px',
      color: '#4B5563',
      marginBottom: '20px',
      lineHeight: '1.5'
    },
    statusBadge: {
      backgroundColor: '#FEF3C7',
      color: '#92400E',
      padding: '10px 16px',
      borderRadius: '8px',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '8px',
      fontSize: '14px',
      fontWeight: '500'
    },
    loading: {
      textAlign: 'center',
      padding: '40px',
      color: '#6B7280'
    }
  };

  if (loading) {
    return (
      <div style={s.page}>
        <div style={s.loading}>Cargando...</div>
      </div>
    );
  }

  // Vista de solicitud enviada
  if (submitted) {
    return (
      <div style={s.page}>
        <div style={s.card}>
          <div style={s.successCard}>
            <div style={s.successIcon}>
              <CheckCircle size={36} color="#065F46" />
            </div>
            <h2 style={s.successTitle}>¡Solicitud Enviada!</h2>
            <p style={s.successText}>
              Tu solicitud de activación para <strong>{nombreEmpresa}</strong> ha sido recibida correctamente.
            </p>
            <div style={s.statusBadge}>
              <Clock size={18} />
              En espera de validación
            </div>
            <p style={{ ...s.successText, marginTop: '24px', marginBottom: '0' }}>
              Un administrador revisará tu solicitud y activará tu microempresa.
              Recibirás una notificación cuando esté lista.
            </p>
            <button
              onClick={() => navigate("/login")}
              style={{ ...s.btnPay, marginTop: '24px' }}
            >
              Volver al Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={s.page}>
      <div style={s.card}>
        <div style={s.header}>
          <button onClick={() => navigate(-1)} style={s.backBtn}>
            <ArrowLeft size={20} color="#4B5563" />
          </button>
          <h2 style={s.title}>Finalizar Suscripción</h2>
        </div>

        {/* Resumen del plan */}
        <div style={s.summary}>
          <div style={s.summaryRow}>
            <span>Plan {plan?.nombre}</span>
            <span>${plan?.precio?.toFixed(2)}</span>
          </div>
          <div style={s.summaryRow}>
            <span>Usuarios incluidos</span>
            <span>{plan?.limite_usuarios || 10}</span>
          </div>
          <div style={s.summaryTotal}>
            <span>Total a pagar</span>
            <span>${plan?.precio?.toFixed(2)} / mes</span>
          </div>
        </div>

        <form onSubmit={handlePayment} style={s.form}>
          {/* Datos de la empresa */}
          <div style={s.section}>
            <div style={s.sectionTitle}>
              <Building2 size={16} /> Datos de tu Microempresa
            </div>
            <div style={s.inputGroup}>
              <label style={s.label}>Nombre de la empresa</label>
              <input
                style={s.input}
                type="text"
                placeholder="Mi Tienda"
                value={nombreEmpresa}
                onChange={(e) => setNombreEmpresa(e.target.value)}
                required
              />
            </div>
            <div style={s.inputGroup}>
              <label style={s.label}>NIT / Identificación fiscal</label>
              <input
                style={s.input}
                type="text"
                placeholder="000-000-000-0"
                value={nit}
                onChange={(e) => setNit(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Datos de pago */}
          <div style={s.section}>
            <div style={s.sectionTitle}>
              <CreditCard size={16} /> Método de Pago
            </div>
            <div style={s.inputGroup}>
              <label style={s.label}>Nombre en la tarjeta</label>
              <input style={s.input} type="text" placeholder="Como aparece en la tarjeta" required />
            </div>
            <div style={s.inputGroup}>
              <label style={s.label}>Número de tarjeta</label>
              <input style={s.input} type="text" placeholder="0000 0000 0000 0000" required />
            </div>
            <div style={s.row}>
              <div style={s.inputGroup}>
                <label style={s.label}>Fecha exp.</label>
                <input style={s.input} type="text" placeholder="MM/YY" required />
              </div>
              <div style={s.inputGroup}>
                <label style={s.label}>CVC</label>
                <input style={s.input} type="text" placeholder="123" required />
              </div>
            </div>
          </div>

          <button
            type="submit"
            style={{ ...s.btnPay, ...(submitting ? s.btnDisabled : {}) }}
            disabled={submitting}
          >
            <Lock size={16} />
            {submitting ? 'Procesando...' : 'Enviar Solicitud'}
          </button>
        </form>

        <div style={s.secure}>
          <Lock size={12} /> Pagos encriptados y seguros
        </div>
      </div>
    </div>
  );
};

export default Payment;