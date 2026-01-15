import { useState, useEffect } from "react";
import { Plus, Edit2, Trash2, X, Save, RefreshCw, AlertTriangle, DollarSign, Users } from "lucide-react";
import { getPlanesRequest, crearPlanRequest, actualizarPlanRequest, eliminarPlanRequest } from "../../api/planes.api";

const PlansManager = () => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState({ type: "", text: "" });

  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [formData, setFormData] = useState({ nombre: "", precio: "", limite_usuarios: "", descripcion: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    try {
      setLoading(true);
      const res = await getPlanesRequest();
      setPlans(res.data || []);
    } catch (err) {
      setError(err.response?.data?.detail || "Error al cargar planes");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = {
        nombre: formData.nombre,
        precio: parseFloat(formData.precio),
        limite_usuarios: parseInt(formData.limite_usuarios),
        descripcion: formData.descripcion || null
      };

      if (editingPlan) {
        await actualizarPlanRequest(editingPlan.id_plan, data);
        setMessage({ type: "success", text: "Plan actualizado correctamente" });
      } else {
        await crearPlanRequest(data);
        setMessage({ type: "success", text: "Plan creado correctamente" });
      }
      setShowModal(false);
      loadPlans();
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.detail || "Error al guardar plan" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await eliminarPlanRequest(editingPlan.id_plan);
      setMessage({ type: "success", text: "Plan eliminado correctamente" });
      setShowDeleteModal(false);
      loadPlans();
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.detail || "Error al eliminar plan" });
    }
  };

  const openCreateModal = () => {
    setEditingPlan(null);
    setFormData({ nombre: "", precio: "", limite_usuarios: "", descripcion: "" });
    setShowModal(true);
  };

  const openEditModal = (plan) => {
    setEditingPlan(plan);
    setFormData({
      nombre: plan.nombre,
      precio: plan.precio.toString(),
      limite_usuarios: plan.limite_usuarios.toString(),
      descripcion: plan.descripcion || ""
    });
    setShowModal(true);
  };

  const openDeleteModal = (plan) => {
    setEditingPlan(plan);
    setShowDeleteModal(true);
  };

  useEffect(() => {
    if (message.text) {
      const timer = setTimeout(() => setMessage({ type: "", text: "" }), 4000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  const s = {
    container: { maxWidth: '1200px' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '30px' },
    title: { fontSize: '28px', color: '#111827', fontWeight: 'bold', marginBottom: '5px' },
    subtitle: { color: '#6B7280', fontSize: '16px' },
    btnCreate: { backgroundColor: '#065F46', color: 'white', padding: '10px 20px', borderRadius: '8px', border: 'none', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: '500', fontSize: '14px' },
    card: { backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', border: '1px solid #E5E7EB', padding: '20px' },
    tableTitle: { fontSize: '16px', fontWeight: '500', color: '#374151', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
    table: { width: '100%', borderCollapse: 'collapse', textAlign: 'left' },
    th: { padding: '12px 16px', borderBottom: '1px solid #E5E7EB', color: '#374151', fontSize: '13px', fontWeight: '600', backgroundColor: '#F9FAFB' },
    td: { padding: '14px 16px', borderBottom: '1px solid #F3F4F6', color: '#1F2937', fontSize: '14px' },
    actions: { display: 'flex', gap: '8px' },
    btnEdit: { padding: '6px 10px', borderRadius: '6px', border: '1px solid #D1D5DB', backgroundColor: 'white', cursor: 'pointer', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px', color: '#374151' },
    btnDelete: { padding: '6px 10px', borderRadius: '6px', border: '1px solid #FCA5A5', backgroundColor: '#FEF2F2', cursor: 'pointer', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px', color: '#DC2626' },
    loading: { textAlign: 'center', padding: '40px', color: '#6B7280' },
    message: { padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', fontSize: '14px' },
    success: { backgroundColor: '#D1FAE5', color: '#065F46' },
    error: { backgroundColor: '#FEE2E2', color: '#991B1B' },
    empty: { textAlign: 'center', padding: '40px', color: '#6B7280' },
    // Modal
    modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
    modal: { backgroundColor: 'white', borderRadius: '12px', padding: '24px', width: '100%', maxWidth: '450px' },
    modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' },
    modalTitle: { fontSize: '18px', fontWeight: '600', color: '#111827' },
    closeBtn: { background: 'none', border: 'none', cursor: 'pointer', color: '#6B7280' },
    inputGroup: { marginBottom: '16px' },
    label: { display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '500', color: '#374151' },
    input: { width: '100%', padding: '10px 12px', border: '1px solid #D1D5DB', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box' },
    row: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' },
    btnSave: { width: '100%', padding: '12px', backgroundColor: '#065F46', color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' },
    btnCancel: { width: '100%', padding: '12px', backgroundColor: 'white', color: '#374151', border: '1px solid #D1D5DB', borderRadius: '8px', fontSize: '14px', fontWeight: '500', cursor: 'pointer' },
    btnDeleteConfirm: { width: '100%', padding: '12px', backgroundColor: '#DC2626', color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }
  };

  if (loading) {
    return (
      <div style={s.container}>
        <div style={s.loading}>
          <RefreshCw size={24} style={{ marginBottom: '10px' }} />
          <div>Cargando planes...</div>
        </div>
      </div>
    );
  }

  return (
    <div style={s.container}>
      <div style={s.header}>
        <div>
          <h1 style={s.title}>Gestión de Planes</h1>
          <p style={s.subtitle}>Administra los planes de suscripción disponibles</p>
        </div>
        <button style={s.btnCreate} onClick={openCreateModal}>
          <Plus size={18} /> Crear Plan
        </button>
      </div>

      {message.text && (
        <div style={{ ...s.message, ...(message.type === 'success' ? s.success : s.error) }}>
          {message.text}
        </div>
      )}

      {error && <div style={{ ...s.message, ...s.error }}>{error}</div>}

      <div style={s.card}>
        <div style={s.tableTitle}>
          <span>Lista de Planes ({plans.length})</span>
          <button onClick={loadPlans} style={{ ...s.btnEdit, padding: '6px 12px' }}>
            <RefreshCw size={14} /> Actualizar
          </button>
        </div>

        {plans.length === 0 ? (
          <div style={s.empty}>No hay planes registrados. Crea el primero.</div>
        ) : (
          <table style={s.table}>
            <thead>
              <tr>
                <th style={s.th}>Nombre</th>
                <th style={s.th}>Precio</th>
                <th style={s.th}>Límite Usuarios</th>
                <th style={s.th}>Descripción</th>
                <th style={s.th}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {plans.map((p) => (
                <tr key={p.id_plan}>
                  <td style={s.td}><strong>{p.nombre}</strong></td>
                  <td style={s.td}>${p.precio?.toFixed(2)}</td>
                  <td style={s.td}>{p.limite_usuarios}</td>
                  <td style={s.td}>{p.descripcion || '-'}</td>
                  <td style={s.td}>
                    <div style={s.actions}>
                      <button style={s.btnEdit} onClick={() => openEditModal(p)}>
                        <Edit2 size={14} /> Editar
                      </button>
                      <button style={s.btnDelete} onClick={() => openDeleteModal(p)}>
                        <Trash2 size={14} /> Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal Crear/Editar Plan */}
      {showModal && (
        <div style={s.modalOverlay}>
          <div style={s.modal}>
            <div style={s.modalHeader}>
              <h3 style={s.modalTitle}>{editingPlan ? 'Editar Plan' : 'Crear Nuevo Plan'}</h3>
              <button style={s.closeBtn} onClick={() => setShowModal(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div style={s.inputGroup}>
                <label style={s.label}>Nombre del plan</label>
                <input style={s.input} type="text" placeholder="Ej: Plan Profesional" value={formData.nombre} onChange={(e) => setFormData({ ...formData, nombre: e.target.value })} required />
              </div>
              <div style={s.row}>
                <div style={s.inputGroup}>
                  <label style={s.label}><DollarSign size={14} style={{ display: 'inline' }} /> Precio mensual</label>
                  <input style={s.input} type="number" step="0.01" placeholder="59.00" value={formData.precio} onChange={(e) => setFormData({ ...formData, precio: e.target.value })} required />
                </div>
                <div style={s.inputGroup}>
                  <label style={s.label}><Users size={14} style={{ display: 'inline' }} /> Límite usuarios</label>
                  <input style={s.input} type="number" placeholder="10" value={formData.limite_usuarios} onChange={(e) => setFormData({ ...formData, limite_usuarios: e.target.value })} required />
                </div>
              </div>
              <div style={s.inputGroup}>
                <label style={s.label}>Descripción (opcional)</label>
                <input style={s.input} type="text" placeholder="Breve descripción del plan" value={formData.descripcion} onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })} />
              </div>
              <button type="submit" style={s.btnSave} disabled={saving}>
                <Save size={18} /> {saving ? 'Guardando...' : (editingPlan ? 'Actualizar Plan' : 'Crear Plan')}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal Confirmar Eliminación */}
      {showDeleteModal && editingPlan && (
        <div style={s.modalOverlay}>
          <div style={s.modal}>
            <div style={s.modalHeader}>
              <h3 style={s.modalTitle}>Confirmar Eliminación</h3>
              <button style={s.closeBtn} onClick={() => setShowDeleteModal(false)}><X size={20} /></button>
            </div>
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <AlertTriangle size={48} color="#DC2626" style={{ marginBottom: '15px' }} />
              <p>¿Eliminar el plan <strong>{editingPlan.nombre}</strong>?</p>
              <p style={{ color: '#6B7280', fontSize: '14px' }}>Esta acción no se puede deshacer.</p>
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button onClick={() => setShowDeleteModal(false)} style={s.btnCancel}>Cancelar</button>
              <button onClick={handleDelete} style={s.btnDeleteConfirm}>
                <Trash2 size={16} /> Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PlansManager;