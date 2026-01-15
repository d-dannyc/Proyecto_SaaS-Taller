import { useState, useEffect } from "react";
import { Eye, Power, Building2, X, Save } from "lucide-react";
import { getMicroempresasRequest, updateMicroempresaRequest, deleteMicroempresaRequest } from "../../api/microempresa.api";

const Companies = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState({ type: "", text: "" });

  // Modal
  const [showModal, setShowModal] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [formData, setFormData] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadCompanies();
  }, []);

  const loadCompanies = async () => {
    try {
      setLoading(true);
      const res = await getMicroempresasRequest();
      setCompanies(res.data || []);
    } catch (err) {
      setError(err.response?.data?.detail || "Error al cargar microempresas");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    try {
      await deleteMicroempresaRequest(id);
      setMessage({ type: "success", text: `Microempresa ${currentStatus ? 'desactivada' : 'activada'} correctamente` });
      loadCompanies();
    } catch (err) {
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

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateMicroempresaRequest(selectedCompany.id_microempresa, formData);
      setShowModal(false);
      setMessage({ type: "success", text: "Microempresa actualizada correctamente" });
      loadCompanies();
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.detail || "Error al guardar" });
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

  const s = {
    container: { maxWidth: '1200px' },
    header: { marginBottom: '30px' },
    title: { fontSize: '28px', color: '#111827', fontWeight: 'bold', marginBottom: '5px' },
    subtitle: { color: '#6B7280', fontSize: '16px' },
    card: { backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', border: '1px solid #E5E7EB', padding: '20px' },
    table: { width: '100%', borderCollapse: 'collapse', textAlign: 'left' },
    th: { padding: '12px 24px', borderBottom: '1px solid #E5E7EB', color: '#374151', fontSize: '13px', fontWeight: '600' },
    td: { padding: '16px 24px', borderBottom: '1px solid #F3F4F6', color: '#1F2937', fontSize: '14px' },
    badgeActive: { backgroundColor: '#10B981', color: 'white', padding: '4px 12px', borderRadius: '99px', fontSize: '12px', fontWeight: '600' },
    badgeInactive: { backgroundColor: '#EF4444', color: 'white', padding: '4px 12px', borderRadius: '99px', fontSize: '12px', fontWeight: '600' },
    actions: { display: 'flex', gap: '8px' },
    btn: { padding: '6px 12px', borderRadius: '6px', border: '1px solid #D1D5DB', backgroundColor: 'white', cursor: 'pointer', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' },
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
    input: { width: '100%', padding: '10px 12px', border: '1px solid #D1D5DB', borderRadius: '8px', fontSize: '14px' },
    btnSave: { width: '100%', padding: '12px', backgroundColor: '#065F46', color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }
  };

  if (loading) return <div style={s.loading}>Cargando microempresas...</div>;

  return (
    <div style={s.container}>
      <div style={s.header}>
        <h1 style={s.title}>Gestión de Microempresas</h1>
        <p style={s.subtitle}>Administra todas las microempresas del sistema</p>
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
              <th style={s.th}>Moneda</th>
              <th style={s.th}>Estado</th>
              <th style={s.th}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {companies.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ ...s.td, textAlign: 'center', color: '#6B7280' }}>
                  No hay microempresas registradas
                </td>
              </tr>
            ) : (
              companies.map((c) => (
                <tr key={c.id_microempresa}>
                  <td style={s.td}>{c.nombre}</td>
                  <td style={s.td}>{c.nit}</td>
                  <td style={s.td}>{c.moneda}</td>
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
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Editar */}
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
    </div>
  );
};

export default Companies;