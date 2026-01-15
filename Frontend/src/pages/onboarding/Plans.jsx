import { useState, useEffect } from "react";
import { Check, RefreshCw, LogOut, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getPlanesRequest } from "../../api/planes.api";
import { crearSuscripcionRequest } from "../../api/suscripciones.api";
import { getMicroempresasRequest } from "../../api/microempresa.api";

const Plans = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selecting, setSelecting] = useState(false);
  const [error, setError] = useState("");
  const [microempresaId, setMicroempresaId] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);

      // Cargar planes
      const resPlanes = await getPlanesRequest();
      let planesData = resPlanes.data || [];

      // Si no hay planes en la BD, mostrar planes por defecto
      if (planesData.length === 0) {
        planesData = [
          { id_plan: 1, nombre: "Básico", precio: 29, limite_usuarios: 3, descripcion: "Ideal para empezar" },
          { id_plan: 2, nombre: "Profesional", precio: 59, limite_usuarios: 10, descripcion: "El más popular" },
          { id_plan: 3, nombre: "Empresarial", precio: 99, limite_usuarios: 50, descripcion: "Para grandes equipos" }
        ];
      }

      setPlans(planesData);

      // Cargar microempresa del usuario
      try {
        const resEmpresa = await getMicroempresasRequest();
        if (resEmpresa.data && resEmpresa.data.length > 0) {
          setMicroempresaId(resEmpresa.data[0].id_microempresa);
        }
      } catch (e) {
        console.log("No se pudo cargar microempresa:", e);
      }

    } catch (err) {
      setError(err.response?.data?.detail || "Error al cargar planes");
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = async (planId) => {
    if (!microempresaId) {
      // Si no hay microempresa, ir al pago directamente
      navigate("/onboarding/payment", { state: { planId } });
      return;
    }

    setSelecting(true);
    try {
      await crearSuscripcionRequest({
        id_microempresa: microempresaId,
        id_plan: planId
      });
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.detail || "Error al seleccionar plan");
    } finally {
      setSelecting(false);
    }
  };

  const getFeatures = (plan) => {
    const features = [`${plan.limite_usuarios} Usuarios`];
    if (plan.descripcion) features.push(plan.descripcion);
    if (plan.precio >= 59) features.push("Soporte prioritario");
    if (plan.precio >= 99) features.push("API Access");
    return features;
  };

  const s = {
    container: { maxWidth: '1000px', margin: '40px auto', padding: '0 20px', textAlign: 'center' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' },
    title: { fontSize: '32px', fontWeight: 'bold', color: '#111827', marginBottom: '10px' },
    subtitle: { color: '#6B7280', marginBottom: '40px' },
    grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' },
    card: { backgroundColor: 'white', borderRadius: '16px', padding: '30px', border: '1px solid #E5E7EB', display: 'flex', flexDirection: 'column', position: 'relative', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' },
    recommendedBadge: { position: 'absolute', top: '-12px', left: '50%', transform: 'translateX(-50%)', backgroundColor: '#059669', color: 'white', padding: '4px 12px', borderRadius: '99px', fontSize: '12px', fontWeight: '600' },
    planName: { fontSize: '18px', fontWeight: '600', color: '#374151', marginBottom: '10px' },
    price: { fontSize: '42px', fontWeight: 'bold', color: '#111827', marginBottom: '20px' },
    features: { textAlign: 'left', marginBottom: '30px', flex: 1 },
    featureItem: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px', color: '#4B5563', fontSize: '14px' },
    button: { width: '100%', padding: '12px', borderRadius: '8px', border: 'none', fontWeight: '600', cursor: 'pointer', fontSize: '16px' },
    loading: { textAlign: 'center', padding: '60px', color: '#6B7280' },
    error: { backgroundColor: '#FEE2E2', color: '#991B1B', padding: '12px', borderRadius: '8px', marginBottom: '20px' },
    logoutBtn: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      background: 'transparent',
      border: '1px solid #D1D5DB',
      padding: '8px 16px',
      borderRadius: '8px',
      cursor: 'pointer',
      color: '#6B7280',
      fontSize: '14px',
      fontWeight: '500'
    },
    backBtn: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      background: 'transparent',
      border: 'none',
      cursor: 'pointer',
      color: '#6B7280',
      fontWeight: '500'
    }
  };

  if (loading) {
    return (
      <div style={s.container}>
        <div style={s.loading}>
          <RefreshCw size={32} style={{ marginBottom: '15px' }} />
          <p>Cargando planes...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={s.container}>
      <div style={s.header}>
        <button onClick={() => navigate(-1)} style={s.backBtn}>
          <ArrowLeft size={20} /> Volver
        </button>
        <button onClick={logout} style={s.logoutBtn}>
          <LogOut size={16} /> Cerrar sesión
        </button>
      </div>

      <h1 style={s.title}>Elige el plan perfecto para tu negocio</h1>
      <p style={s.subtitle}>Comienza y escala según tus necesidades</p>

      {error && <div style={s.error}>{error}</div>}

      <div style={s.grid}>
        {plans.map((p, index) => {
          const isRecommended = index === 1 || p.nombre.toLowerCase().includes('profesional');
          return (
            <div key={p.id_plan} style={{ ...s.card, borderColor: isRecommended ? '#059669' : '#E5E7EB' }}>
              {isRecommended && <div style={s.recommendedBadge}>Más Popular</div>}

              <h3 style={s.planName}>{p.nombre}</h3>
              <div style={s.price}>
                ${p.precio}<span style={{ fontSize: '16px', color: '#6B7280', fontWeight: '400' }}>/mes</span>
              </div>

              <div style={s.features}>
                {getFeatures(p).map((f, i) => (
                  <div key={i} style={s.featureItem}>
                    <Check size={16} color="#059669" /> {f}
                  </div>
                ))}
              </div>

              <button
                onClick={() => handleSelect(p.id_plan)}
                disabled={selecting}
                style={{
                  ...s.button,
                  backgroundColor: isRecommended ? '#059669' : '#1F2937',
                  color: 'white',
                  opacity: selecting ? 0.7 : 1
                }}
              >
                {selecting ? 'Procesando...' : `Elegir ${p.nombre}`}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Plans;