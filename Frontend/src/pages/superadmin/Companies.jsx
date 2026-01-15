import { useState, useEffect } from "react";
import { Eye, Power, Building2, X, Save, CreditCard, Calendar, RefreshCw } from "lucide-react";
import { getMicroempresasRequest, updateMicroempresaRequest, deleteMicroempresaRequest, cambiarPlanRequest } from "../../api/microempresa.api";
import { getSuscripcionesRequest } from "../../api/suscripciones.api";
import { getPlanesRequest } from "../../api/planes.api";

const Companies = () => {
  const [companies, setCompanies] = useState([]);
  const [suscripciones, setSuscripciones] = useState([]);
  const [planes, setPlanes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState({ type: "", text: "" });

  // Modal Editar
  const [showModal, setShowModal] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [formData, setFormData] = useState({});
  const [saving, setSaving] = useState(false);

  // Modal Cambiar Plan
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [resEmpresas, resSubs, resPlanes] = await Promise.all([
        getMicroempresasRequest(),
        getSuscripcionesRequest(),
        getPlanesRequest()
      ]);
      setCompanies(resEmpresas.data || []);
      setSuscripciones(resSubs.data || []);
      setPlanes(resPlanes.data || []);
    } catch (err) {
      setError(err.response?.data?.detail || "Error al cargar datos");
    } finally {
      setLoading(false);
    }
  };

  // Obtener suscripción de una empresa
  const getSuscripcion = (idMicroempresa) => {
    return suscripciones.find(s => s.id_microempresa === idMicroempresa && s.estado);
  };

  // Obtener nombre del plan
  const getPlanNombre = (idPlan) => {
    const plan = planes.find(p => p.id_plan === idPlan);
    return plan ? plan.nombre : "Sin plan";
  };

  const handleToggleStatus = async (id, currentStatus) => {
    // Actualización optimista: cambiar UI inmediatamente
    setCompanies(prev => prev.map(c =>
      c.id_microempresa === id ? { ...c, estado: !currentStatus } : c
    ));

    try {
      await deleteMicroempresaRequest(id);
      setMessage({ type: "success", text: `Microempresa ${currentStatus ? 'desactivada' : 'activada'} correctamente` });
    } catch (err) {
      // Si falla, revertir el cambio
      setCompanies(prev => prev.map(c =>
        c.id_microempresa === id ? { ...c, estado: currentStatus } : c
      ));
      setMessage({ type: "error", text: err.response?.data?.detail || "Error al cambiar estado" });
    }
  };

  const openEditModal = (company) => {
    setSelectedCompany(company);
    setFormData({
      nombre: company.nombre,
      nit: company.nit,
      direccion: company.direccion || "",
      telefono: company.telefono || "",
      moneda: company.moneda || "BOB",
      impuestos: company.impuestos || 0
    });
    setShowModal(true);
  };

  const openPlanModal = (company) => {
    setSelectedCompany(company);
    const sub = getSuscripcion(company.id_microempresa);
    setSelectedPlanId(sub?.id_plan || null);
    setShowPlanModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateMicroempresaRequest(selectedCompany.id_microempresa, formData);
      setShowModal(false);
      setMessage({ type: "success", text: "Microempresa actualizada correctamente" });
      loadData();
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.detail || "Error al guardar" });
    } finally {
      setSaving(false);
    }
  };

  const handleChangePlan = async () => {
    if (!selectedPlanId) return;
    setSaving(true);
    try {
      await cambiarPlanRequest(selectedCompany.id_microempresa, selectedPlanId);
      setShowPlanModal(false);
      setMessage({ type: "success", text: "Plan actualizado correctamente" });
      loadData();
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.detail || "Error al cambiar plan" });
    } finally {
      setSaving(false);
    }
  };

  // Limpiar mensaje
  useEffect(() => {
    if (message.text) {
      const timer = setTimeout(() => setMessage({ type: "", text: "" }), 4000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString('es-ES', {
      day: '2-digit', month: 'short', year: 'numeric'
    });
  };

  const s = {
    container: { maxWidth: '1400px' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' },
    title: { fontSize: '28px', color: '#111827', fontWeight: 'bold', marginBottom: '5px' },
    subtitle: { color: '#6B7280', fontSize: '16px' },
    btnRefresh: { padding: '10px 16px', backgroundColor: '#065F46', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '500' },
    card: { backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', border: '1px solid #E5E7EB', padding: '20px', overflowX: 'auto' },
    table: { width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '900px' },
    th: { padding: '12px 16px', borderBottom: '1px solid #E5E7EB', color: '#374151', fontSize: '13px', fontWeight: '600', whiteSpace: 'nowrap' },
    td: { padding: '14px 16px', borderBottom: '1px solid #F3F4F6', color: '#1F2937', fontSize: '14px', transition: 'all 0.3s ease' },
    tableRow: { transition: 'all 0.3s ease' },
    tableRowInactive: { backgroundColor: '#F9FAFB', opacity: 0.8 },
    badgeActive: { backgroundColor: '#10B981', color: 'white', padding: '4px 12px', borderRadius: '99px', fontSize: '12px', fontWeight: '600', transition: 'all 0.3s ease' },
    badgeInactive: { backgroundColor: '#EF4444', color: 'white', padding: '4px 12px', borderRadius: '99px', fontSize: '12px', fontWeight: '600', transition: 'all 0.3s ease' },
    badgePlan: { backgroundColor: '#EFF6FF', color: '#1E40AF', padding: '4px 12px', borderRadius: '99px', fontSize: '12px', fontWeight: '600' },
    actions: { display: 'flex', gap: '8px', flexWrap: 'wrap' },
    btn: { padding: '6px 10px', borderRadius: '6px', border: '1px solid #D1D5DB', backgroundColor: 'white', cursor: 'pointer', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px', whiteSpace: 'nowrap' },
    btnPlan: { backgroundColor: '#EFF6FF', borderColor: '#93C5FD', color: '#1E40AF' },
    message: { padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', fontSize: '14px' },
    success: { backgroundColor: '#D1FAE5', color: '#065F46' },
    error: { backgroundColor: '#FEE2E2', color: '#991B1B' },
    loading: { textAlign: 'center', padding: '40px', color: '#6B7280' },
    // Modal
    modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
    modal: { backgroundColor: 'white', borderRadius: '12px', padding: '24px', width: '100%', maxWidth: '500px' },
    modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' },
    modalTitle: { fontSize: '18px', fontWeight: '600', color: '#111827' },
    closeBtn: { background: 'none', border: 'none', cursor: 'pointer', color: '#6B7280' },
    inputGroup: { marginBottom: '16px' },
    label: { display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '500', color: '#374151' },
    input: { width: '100%', padding: '10px 12px', border: '1px solid #D1D5DB', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box' },
    btnSave: { width: '100%', padding: '12px', backgroundColor: '#065F46', color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' },
    // Plan cards
    planGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px', marginTop: '16px' },
    planCard: { border: '2px solid #E5E7EB', borderRadius: '10px', padding: '16px', textAlign: 'center', cursor: 'pointer', transition: 'all 0.2s' },
    planCardSelected: { borderColor: '#10B981', backgroundColor: '#F0FDF4' },
    planCardName: { fontSize: '16px', fontWeight: '600', color: '#111827', marginBottom: '4px' },
    planCardPrice: { fontSize: '20px', fontWeight: 'bold', color: '#065F46' },
    planCardUsers: { fontSize: '12px', color: '#6B7280', marginTop: '4px' }
  };

  if (loading) return <div style={s.loading}>Cargando microempresas...</div>;

  return (
    <div style={s.container}>
      <div style={s.header}>
        <div>
          <h1 style={s.title}>Gestión de Microempresas</h1>
          <p style={s.subtitle}>Administra todas las microempresas y sus planes</p>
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

      {error && <div style={{ ...s.message, ...s.error }}>{error}</div>}

      <div style={s.card}>
        <table style={s.table}>
          <thead>
            <tr>
              <th style={s.th}>Nombre</th>
              <th style={s.th}>NIT</th>
              <th style={s.th}>Plan</th>
              <th style={s.th}>Fecha Inicio</th>
              <th style={s.th}>Estado</th>
              <th style={s.th}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {companies.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ ...s.td, textAlign: 'center', color: '#6B7280' }}>
                  No hay microempresas registradas
                </td>
              </tr>
            ) : (
              companies.map((c) => {
                const sub = getSuscripcion(c.id_microempresa);
                const rowStyle = c.estado
                  ? s.tableRow
                  : { ...s.tableRow, ...s.tableRowInactive };
                return (
                  <tr key={c.id_microempresa} style={rowStyle}>
                    <td style={s.td}><strong>{c.nombre}</strong></td>
                    <td style={s.td}>{c.nit}</td>
                    <td style={s.td}>
                      {sub ? (
                        <span style={s.badgePlan}>{getPlanNombre(sub.id_plan)}</span>
                      ) : (
                        <span style={{ color: '#9CA3AF', fontSize: '13px' }}>Sin plan</span>
                      )}
                    </td>
                    <td style={s.td}>
                      {sub ? (
                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: '#6B7280' }}>
                          <Calendar size={14} /> {formatDate(sub.fecha_inicio)}
                        </span>
                      ) : '-'}
                    </td>
                    <td style={s.td}>
                      <span style={c.estado ? s.badgeActive : s.badgeInactive}>
                        {c.estado ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td style={s.td}>
                      <div style={s.actions}>
                        <button style={s.btn} onClick={() => openEditModal(c)}>
                          <Eye size={14} /> Ver/Editar
                        </button>
                        <button style={{ ...s.btn, ...s.btnPlan }} onClick={() => openPlanModal(c)}>
                          <CreditCard size={14} /> Plan
                        </button>
                        <button
                          style={{ ...s.btn, borderColor: c.estado ? '#FCA5A5' : '#86EFAC' }}
                          onClick={() => handleToggleStatus(c.id_microempresa, c.estado)}
                        >
                          <Power size={14} color={c.estado ? '#DC2626' : '#16A34A'} />
                          {c.estado ? 'Desactivar' : 'Activar'}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Editar Empresa */}
      {showModal && selectedCompany && (
        <div style={s.modalOverlay}>
          <div style={s.modal}>
            <div style={s.modalHeader}>
              <h3 style={s.modalTitle}>Editar Microempresa</h3>
              <button style={s.closeBtn} onClick={() => setShowModal(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSave}>
              <div style={s.inputGroup}>
                <label style={s.label}>Nombre</label>
                <input style={s.input} value={formData.nombre} onChange={(e) => setFormData({ ...formData, nombre: e.target.value })} required />
              </div>
              <div style={s.inputGroup}>
                <label style={s.label}>NIT</label>
                <input style={s.input} value={formData.nit} onChange={(e) => setFormData({ ...formData, nit: e.target.value })} required />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div style={s.inputGroup}>
                  <label style={s.label}>Moneda</label>
                  <select style={s.input} value={formData.moneda} onChange={(e) => setFormData({ ...formData, moneda: e.target.value })}>
                    <option value="BOB">BOB</option>
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                  </select>
                </div>
                <div style={s.inputGroup}>
                  <label style={s.label}>Impuestos (%)</label>
                  <input style={s.input} type="number" value={formData.impuestos} onChange={(e) => setFormData({ ...formData, impuestos: parseFloat(e.target.value) || 0 })} />
                </div>
              </div>
              <div style={s.inputGroup}>
                <label style={s.label}>Dirección</label>
                <input style={s.input} value={formData.direccion} onChange={(e) => setFormData({ ...formData, direccion: e.target.value })} />
              </div>
              <div style={s.inputGroup}>
                <label style={s.label}>Teléfono</label>
                <input style={s.input} value={formData.telefono} onChange={(e) => setFormData({ ...formData, telefono: e.target.value })} />
              </div>
              <button type="submit" style={s.btnSave} disabled={saving}>
                <Save size={18} /> {saving ? 'Guardando...' : 'Guardar Cambios'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal Cambiar Plan */}
      {showPlanModal && selectedCompany && (
        <div style={s.modalOverlay}>
          <div style={s.modal}>
            <div style={s.modalHeader}>
              <h3 style={s.modalTitle}>Cambiar Plan - {selectedCompany.nombre}</h3>
              <button style={s.closeBtn} onClick={() => setShowPlanModal(false)}><X size={20} /></button>
            </div>
            <p style={{ color: '#6B7280', marginBottom: '8px' }}>Selecciona el nuevo plan para esta empresa:</p>

            <div style={s.planGrid}>
              {planes.map((plan) => (
                <div
                  key={plan.id_plan}
                  style={{ ...s.planCard, ...(selectedPlanId === plan.id_plan ? s.planCardSelected : {}) }}
                  onClick={() => setSelectedPlanId(plan.id_plan)}
                >
                  <div style={s.planCardName}>{plan.nombre}</div>
                  <div style={s.planCardPrice}>${plan.precio}</div>
                  <div style={s.planCardUsers}>{plan.limite_usuarios} usuarios</div>
                </div>
              ))}
            </div>

            <button
              style={{ ...s.btnSave, marginTop: '20px' }}
              onClick={handleChangePlan}
              disabled={saving || !selectedPlanId}
            >
              <CreditCard size={18} /> {saving ? 'Actualizando...' : 'Cambiar Plan'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Companies;