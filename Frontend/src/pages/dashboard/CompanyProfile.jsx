import { useState, useEffect, useRef } from "react";
import { Building2, Save, Upload, MapPin, Phone, Clock, DollarSign, Percent } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { getMicroempresasRequest, updateMicroempresaRequest, uploadLogoRequest } from "../../api/microempresa.api";

const CompanyProfile = () => {
  const { user } = useAuth();
  const fileInputRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const [empresa, setEmpresa] = useState({
    id_microempresa: null,
    nombre: '',
    nit: '',
    direccion: '',
    telefono: '',
    moneda: 'BOB',
    impuestos: 0,
    horario_atencion: '',
    logo: ''
  });

  // Cargar datos de la microempresa al montar
  useEffect(() => {
    async function loadEmpresa() {
      try {
        const res = await getMicroempresasRequest();
        if (res.data && res.data.length > 0) {
          const emp = res.data[0];
          setEmpresa({
            id_microempresa: emp.id_microempresa,
            nombre: emp.nombre || '',
            nit: emp.nit || '',
            direccion: emp.direccion || '',
            telefono: emp.telefono || '',
            moneda: emp.moneda || 'BOB',
            impuestos: emp.impuestos || 0,
            horario_atencion: emp.horario_atencion || '',
            logo: emp.logo || ''
          });
        }
      } catch (error) {
        console.error("Error al cargar empresa:", error);
        setMessage({ type: 'error', text: 'Error al cargar los datos de la empresa' });
      } finally {
        setLoading(false);
      }
    }
    loadEmpresa();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEmpresa(prev => ({
      ...prev,
      [name]: name === 'impuestos' ? parseFloat(value) || 0 : value
    }));
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validar tamaño (2MB)
    if (file.size > 2 * 1024 * 1024) {
      setMessage({ type: 'error', text: 'La imagen no debe superar los 2MB' });
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    setUploading(true);
    setMessage({ type: '', text: '' });

    try {
      const res = await uploadLogoRequest(empresa.id_microempresa, formData);
      // Actualizar logo en estado con timestamp para evitar cache
      setEmpresa(prev => ({ ...prev, logo: `${res.data.logo}?t=${Date.now()}` }));
      setMessage({ type: 'success', text: 'Logo actualizado correctamente' });
    } catch (error) {
      console.error("Error subiendo logo:", error);
      setMessage({ type: 'error', text: 'Error al subir la imagen' });
    } finally {
      setUploading(false);
      // Limpiar input
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: '', text: '' });

    try {
      await updateMicroempresaRequest(empresa.id_microempresa, {
        nombre: empresa.nombre,
        nit: empresa.nit,
        direccion: empresa.direccion,
        telefono: empresa.telefono,
        moneda: empresa.moneda,
        impuestos: empresa.impuestos,
        horario_atencion: empresa.horario_atencion
      });
      setMessage({ type: 'success', text: '¡Datos actualizados correctamente!' });
    } catch (error) {
      console.error("Error al guardar:", error);
      setMessage({ type: 'error', text: error.response?.data?.detail || 'Error al guardar los cambios' });
    } finally {
      setSaving(false);
    }
  };

  const s = {
    container: { maxWidth: '800px', margin: '0 auto' },
    header: { marginBottom: '30px' },
    title: { fontSize: '28px', color: '#111827', fontWeight: 'bold' },
    card: { backgroundColor: 'white', borderRadius: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', padding: '30px', border: '1px solid #E5E7EB' },
    logoSection: { display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '30px', paddingBottom: '30px', borderBottom: '1px solid #F3F4F6' },
    logoBox: { width: '80px', height: '80px', backgroundColor: '#F3F4F6', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9CA3AF' },
    uploadBtn: { padding: '8px 16px', border: '1px solid #D1D5DB', borderRadius: '8px', backgroundColor: 'white', cursor: 'pointer', fontSize: '14px', fontWeight: '500', display: 'flex', gap: '8px', alignItems: 'center' },
    formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' },
    inputGroup: { display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '15px' },
    label: { fontSize: '13px', fontWeight: '500', color: '#374151' },
    input: { padding: '10px', borderRadius: '8px', border: '1px solid #D1D5DB', fontSize: '14px', width: '100%' },
    inputIcon: { position: 'relative' },
    icon: { position: 'absolute', left: '10px', top: '10px', color: '#9CA3AF' },
    btnSave: { backgroundColor: '#065F46', color: 'white', padding: '12px 24px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: '600', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px', marginTop: '10px' },
    btnDisabled: { opacity: 0.6, cursor: 'not-allowed' },
    message: { padding: '10px 15px', borderRadius: '8px', marginBottom: '20px', fontSize: '14px' },
    success: { backgroundColor: '#D1FAE5', color: '#065F46' },
    error: { backgroundColor: '#FEE2E2', color: '#991B1B' },
    loading: { textAlign: 'center', padding: '50px', color: '#6B7280' }
  };

  if (loading) {
    return <div style={s.loading}>Cargando datos de la empresa...</div>;
  }

  return (
    <div style={s.container}>
      <div style={s.header}>
        <h1 style={s.title}>Perfil de la Microempresa</h1>
      </div>

      <div style={s.card}>
        {message.text && (
          <div style={{ ...s.message, ...(message.type === 'success' ? s.success : s.error) }}>
            {message.text}
          </div>
        )}

        <div style={s.logoSection}>
          <div style={s.logoBox}>
            {empresa.logo ? (
              <img src={empresa.logo} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '12px' }} />
            ) : (
              <Building2 size={32} />
            )}
          </div>
          <div>
            <h3 style={{ marginBottom: '5px', fontSize: '16px' }}>Logotipo</h3>

            <input
              type="file"
              ref={fileInputRef}
              style={{ display: 'none' }}
              accept="image/png, image/jpeg, image/jpg"
              onChange={handleFileChange}
            />

            <button
              style={s.uploadBtn}
              type="button"
              onClick={() => fileInputRef.current.click()}
              disabled={uploading}
            >
              <Upload size={14} /> {uploading ? 'Subiendo...' : 'Subir imagen'}
            </button>
            <p style={{ fontSize: '11px', color: '#9CA3AF', marginTop: '5px' }}>PNG, JPG hasta 2MB</p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={s.formGrid}>
            <div style={s.inputGroup}>
              <label style={s.label}>Nombre de la Empresa</label>
              <input
                style={s.input}
                type="text"
                name="nombre"
                value={empresa.nombre}
                onChange={handleChange}
                required
              />
            </div>
            <div style={s.inputGroup}>
              <label style={s.label}>NIT / Razón Social</label>
              <input
                style={s.input}
                type="text"
                name="nit"
                value={empresa.nit}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div style={s.inputGroup}>
            <label style={s.label}>Dirección</label>
            <div style={s.inputIcon}>
              <MapPin size={16} style={s.icon} />
              <input
                style={{ ...s.input, paddingLeft: '35px' }}
                type="text"
                name="direccion"
                value={empresa.direccion}
                onChange={handleChange}
              />
            </div>
          </div>

          <div style={s.formGrid}>
            <div style={s.inputGroup}>
              <label style={s.label}>Teléfono</label>
              <div style={s.inputIcon}>
                <Phone size={16} style={s.icon} />
                <input
                  style={{ ...s.input, paddingLeft: '35px' }}
                  type="text"
                  name="telefono"
                  value={empresa.telefono}
                  onChange={handleChange}
                />
              </div>
            </div>
            <div style={s.inputGroup}>
              <label style={s.label}>Horario de Atención</label>
              <div style={s.inputIcon}>
                <Clock size={16} style={s.icon} />
                <input
                  style={{ ...s.input, paddingLeft: '35px' }}
                  type="text"
                  name="horario_atencion"
                  value={empresa.horario_atencion}
                  onChange={handleChange}
                  placeholder="Ej: Lun-Sab 8:00-18:00"
                />
              </div>
            </div>
          </div>

          <div style={s.formGrid}>
            <div style={s.inputGroup}>
              <label style={s.label}>Moneda</label>
              <div style={s.inputIcon}>
                <DollarSign size={16} style={s.icon} />
                <select
                  style={{ ...s.input, paddingLeft: '35px' }}
                  name="moneda"
                  value={empresa.moneda}
                  onChange={handleChange}
                >
                  <option value="BOB">BOB - Boliviano</option>
                  <option value="USD">USD - Dólar</option>
                  <option value="EUR">EUR - Euro</option>
                </select>
              </div>
            </div>
            <div style={s.inputGroup}>
              <label style={s.label}>Impuestos (%)</label>
              <div style={s.inputIcon}>
                <Percent size={16} style={s.icon} />
                <input
                  style={{ ...s.input, paddingLeft: '35px' }}
                  type="number"
                  name="impuestos"
                  value={empresa.impuestos}
                  onChange={handleChange}
                  min="0"
                  max="100"
                  step="0.01"
                />
              </div>
            </div>
          </div>

          <div style={{ textAlign: 'right', marginTop: '20px' }}>
            <button
              type="submit"
              style={{ ...s.btnSave, ...(saving ? s.btnDisabled : {}) }}
              disabled={saving}
            >
              <Save size={18} /> {saving ? 'Guardando...' : 'Guardar Cambios'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CompanyProfile;