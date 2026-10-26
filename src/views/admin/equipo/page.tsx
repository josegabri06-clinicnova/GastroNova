import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { useDoctorSession, DoctorProfile } from '@/context/DoctorSessionContext';

interface Doctor extends DoctorProfile {
  id_clinica: number;
  activo: boolean;
  telefono: string;
  email: string;
  id_calendario_google?: string;
}

export default function EquipoPage() {
  const navigate = useNavigate();
  const { user } = useCurrentUser();
  const { impersonateDoctor } = useDoctorSession();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [pinTargetDoctor, setPinTargetDoctor] = useState<Doctor | null>(null);
  const [newPinValue, setNewPinValue] = useState('');
  const [showPins, setShowPins] = useState<Record<number, boolean>>({});
  const [editingDoctor, setEditingDoctor] = useState<Doctor | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    nombre: '',
    especialidad: 'Odontología General',
    email: '',
    telefono: '',
    pin: '',
    id_calendario_google: '',
  });

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchTeam = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/clinicas/equipo?clinicId=${user.id_clinica || 1}`);
      const data = await res.json();
      if (data.success && Array.isArray(data.doctores)) {
        setDoctors(data.doctores);
      }
    } catch (err: any) {
      console.error('Error cargando equipo:', err);
      showToast('Error al cargar la lista de doctores', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeam();
  }, [user.id_clinica]);

  const generateRandomPin = () => {
    const randomPin = Math.floor(1000 + Math.random() * 9000).toString();
    setFormData((prev) => ({ ...prev, pin: randomPin }));
  };

  const handleOpenCreateModal = () => {
    setEditingDoctor(null);
    const initialPin = Math.floor(1000 + Math.random() * 9000).toString();
    setFormData({
      nombre: '',
      especialidad: 'Odontología General',
      email: '',
      telefono: '',
      pin: initialPin,
      id_calendario_google: '',
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (doc: Doctor) => {
    setEditingDoctor(doc);
    setFormData({
      nombre: doc.nombre,
      especialidad: doc.especialidad || 'Odontología General',
      email: doc.email || '',
      telefono: doc.telefono || '',
      pin: doc.pin || '1234',
      id_calendario_google: doc.id_calendario_google || '',
    });
    setIsModalOpen(true);
  };

  const handleTogglePinVisibility = (id: number) => {
    setShowPins((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleOpenChangePinModal = (doc: Doctor) => {
    setPinTargetDoctor(doc);
    setNewPinValue(doc.pin || '');
    setIsPinModalOpen(true);
  };

  const handleSavePin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinTargetDoctor) return;
    const cleanPin = newPinValue.trim();
    if (cleanPin.length !== 4 || !/^\d{4}$/.test(cleanPin)) {
      alert('El PIN debe tener exactamente 4 dígitos numéricos (ej. 1234)');
      return;
    }

    try {
      setSaving(true);
      const res = await fetch('/api/clinicas/equipo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update_pin',
          id_trabajador: pinTargetDoctor.id_trabajador,
          pin: cleanPin,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(`PIN de ${pinTargetDoctor.displayName || pinTargetDoctor.nombre} actualizado a ${cleanPin}`);
        setIsPinModalOpen(false);
        fetchTeam();
      } else {
        throw new Error(data.error);
      }
    } catch (err: any) {
      showToast(err.message || 'Error actualizando PIN', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleTestDoctorView = (doc: Doctor) => {
    impersonateDoctor(doc);
    showToast(`Iniciando vista como ${doc.displayName || doc.nombre}`);
    setTimeout(() => {
      navigate('/admin/citas');
    }, 400);
  };

  const handleToggleActive = async (doc: Doctor) => {
    try {
      const res = await fetch('/api/clinicas/equipo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'toggle_active',
          id_trabajador: doc.id_trabajador,
          clinicId: user.id_clinica || 1,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setDoctors((prev) =>
          prev.map((d) =>
            d.id_trabajador === doc.id_trabajador ? { ...d, activo: !d.activo } : d
          )
        );
        showToast(`Doctor ${doc.nombre} ${!doc.activo ? 'activado' : 'desactivado'}`);
      } else {
        throw new Error(data.error);
      }
    } catch (err: any) {
      showToast(err.message || 'Error al cambiar estado del doctor', 'error');
    }
  };

  const handleDeleteDoctor = async (doc: Doctor) => {
    if (!confirm(`¿Seguro que deseas dar de baja al doctor ${doc.nombre}? Se mantendrán sus citas históricas pero no aparecerá para nuevas reservas.`)) {
      return;
    }

    try {
      const res = await fetch('/api/clinicas/equipo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'delete',
          id_trabajador: doc.id_trabajador,
          clinicId: user.id_clinica || 1,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Doctor ${doc.nombre} dado de baja`);
        fetchTeam();
      } else {
        throw new Error(data.error);
      }
    } catch (err: any) {
      showToast(err.message || 'Error al eliminar doctor', 'error');
    }
  };

  const handleSaveDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nombre.trim()) {
      alert('Por favor introduce el nombre del doctor');
      return;
    }

    const cleanPin = (formData.pin || '').trim();
    if (cleanPin.length !== 4 || !/^\d{4}$/.test(cleanPin)) {
      alert('El PIN de acceso debe tener exactamente 4 dígitos numéricos (ej: 1234)');
      return;
    }

    try {
      setSaving(true);
      const action = editingDoctor ? 'update' : 'create';
      const payload: Record<string, any> = {
        action,
        clinicId: user.id_clinica || 1,
        nombre: formData.nombre.trim(),
        especialidad: formData.especialidad.trim(),
        email: formData.email.trim() || null,
        telefono: formData.telefono.trim() || null,
        pin: cleanPin,
        id_calendario_google: formData.id_calendario_google.trim() || null,
      };

      if (editingDoctor) {
        payload.id_trabajador = editingDoctor.id_trabajador;
      }

      const res = await fetch('/api/clinicas/equipo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || 'Error al guardar');
      }

      showToast(
        editingDoctor
          ? 'Doctor actualizado correctamente'
          : `Doctor creado con éxito. PIN de acceso: ${cleanPin}`
      );

      setIsModalOpen(false);
      fetchTeam();
    } catch (err: any) {
      showToast(err.message || 'Error al guardar datos del doctor', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 animate-fade-in">
      {/* Toast */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 p-4 rounded-xl shadow-xl flex items-center gap-3 border transition-all ${
            toast.type === 'success'
              ? 'bg-emerald-900 text-white border-emerald-700'
              : 'bg-rose-900 text-white border-rose-700'
          }`}
        >
          <i className={toast.type === 'success' ? 'ri-checkbox-circle-fill text-xl' : 'ri-error-warning-fill text-xl'}></i>
          <span className="text-sm font-semibold">{toast.message}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-gray-200">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <i className="ri-team-line text-teal-600"></i>
              Equipo Médico & Subcuentas con PIN
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-teal-100 text-teal-800">
              Control de Director
            </span>
          </div>
          <p className="text-sm text-gray-500 mt-1 max-w-2xl">
            Cada doctor tiene su subcuenta protegida por un <strong>PIN de 4 dígitos</strong> para acceder rápidamente a su agenda desde cabinas o tablets. Como director, puedes ver y gestionar todo.
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenCreateModal}
          className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer whitespace-nowrap"
        >
          <i className="ri-user-add-line text-lg"></i>
          Añadir Especialista
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 bg-white border border-gray-200 rounded-2xl shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total Doctores</p>
            <p className="text-3xl font-extrabold text-gray-900 mt-1">{doctors.length}</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center text-2xl">
            <i className="ri-nurse-line"></i>
          </div>
        </div>

        <div className="p-5 bg-white border border-gray-200 rounded-2xl shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Activos en Agenda</p>
            <p className="text-3xl font-extrabold text-emerald-600 mt-1">
              {doctors.filter((d) => d.activo).length}
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-2xl">
            <i className="ri-check-line"></i>
          </div>
        </div>

        <div className="p-5 bg-white border border-gray-200 rounded-2xl shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Subcuentas con PIN</p>
            <p className="text-3xl font-extrabold text-indigo-600 mt-1">
              {doctors.filter((d) => d.pin).length}
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center text-2xl">
            <i className="ri-key-2-line"></i>
          </div>
        </div>
      </div>

      {/* Doctors Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
          <span className="text-sm text-gray-500">Cargando doctores y PINs...</span>
        </div>
      ) : doctors.length === 0 ? (
        <div className="text-center py-16 bg-white border-2 border-dashed border-gray-200 rounded-2xl p-8">
          <div className="w-16 h-16 flex items-center justify-center bg-teal-50 text-teal-600 rounded-full mx-auto mb-4 text-3xl">
            <i className="ri-user-heart-line"></i>
          </div>
          <h3 className="text-lg font-bold text-gray-900">Aún no hay doctores registrados</h3>
          <p className="text-sm text-gray-500 mt-1 max-w-md mx-auto">
            Añade a los odontólogos y especialistas de tu clínica asignándoles su PIN de 4 dígitos.
          </p>
          <button
            type="button"
            onClick={handleOpenCreateModal}
            className="mt-5 px-5 py-2.5 bg-teal-600 text-white rounded-xl text-sm font-bold hover:bg-teal-700 shadow-sm cursor-pointer"
          >
            Añadir primer doctor
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {doctors.map((doc) => {
            const isPinVisible = Boolean(showPins[doc.id_trabajador]);
            return (
              <div
                key={doc.id_trabajador}
                className={`bg-white border rounded-2xl p-5 shadow-xs transition-all relative flex flex-col justify-between ${
                  doc.activo ? 'border-gray-200 hover:border-teal-400 hover:shadow-md' : 'border-gray-200 opacity-60 bg-gray-50'
                }`}
              >
                <div>
                  {/* Top: Avatar, Name & Actions */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-teal-500 to-sky-600 text-white flex items-center justify-center text-lg font-bold shadow-xs flex-shrink-0">
                        {doc.nombre.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-bold text-gray-900 truncate">
                            {doc.displayName || `Dr. ${doc.nombre}`}
                          </h3>
                        </div>
                        <span className="inline-block text-xs font-semibold text-teal-700 mt-0.5 truncate">
                          {doc.especialidad || 'Odontología General'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenEditModal(doc)}
                        className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg cursor-pointer"
                        title="Editar doctor"
                      >
                        <i className="ri-pencil-line text-lg"></i>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleActive(doc)}
                        className={`p-1.5 rounded-lg cursor-pointer ${
                          doc.activo ? 'text-amber-600 hover:bg-amber-50' : 'text-emerald-600 hover:bg-emerald-50'
                        }`}
                        title={doc.activo ? 'Pausar en agenda' : 'Activar en agenda'}
                      >
                        <i className={doc.activo ? 'ri-pause-circle-line text-lg' : 'ri-play-circle-line text-lg'}></i>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteDoctor(doc)}
                        className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"
                        title="Dar de baja"
                      >
                        <i className="ri-delete-bin-line text-lg"></i>
                      </button>
                    </div>
                  </div>

                  {/* PIN Info Card */}
                  <div className="mt-4 p-3.5 bg-gradient-to-r from-slate-50 to-teal-50/40 rounded-xl border border-teal-100/80 flex items-center justify-between">
                    <div>
                      <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block">
                        PIN de Acceso (4 dígitos)
                      </span>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="font-mono text-base font-extrabold text-teal-950 tracking-widest">
                          {isPinVisible ? (doc.pin || '1234') : '••••'}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleTogglePinVisibility(doc.id_trabajador)}
                          className="text-gray-400 hover:text-gray-700 cursor-pointer text-sm p-0.5"
                          title={isPinVisible ? 'Ocultar PIN' : 'Mostrar PIN'}
                        >
                          <i className={isPinVisible ? 'ri-eye-off-line' : 'ri-eye-line'}></i>
                        </button>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOpenChangePinModal(doc)}
                      className="px-2.5 py-1.5 bg-white text-teal-800 border border-teal-200 hover:bg-teal-50 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1 shadow-2xs"
                    >
                      <i className="ri-key-line"></i>
                      <span>Cambiar PIN</span>
                    </button>
                  </div>

                  {/* Contact Meta */}
                  <div className="mt-3 pt-3 border-t border-gray-100 grid grid-cols-2 gap-2 text-xs text-gray-600">
                    <div>
                      <span className="text-[11px] text-gray-400 block">Teléfono:</span>
                      <span className="font-medium text-gray-800 truncate block">
                        {doc.telefono || '—'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-gray-400 block">Email:</span>
                      <span className="font-medium text-gray-800 truncate block" title={doc.email || '—'}>
                        {doc.email || '—'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Bottom Action: Test Doctor View */}
                <div className="mt-4 pt-3 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => handleTestDoctorView(doc)}
                    className="w-full py-2 px-3 bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200/80 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-2xs"
                  >
                    <i className="ri-eye-line text-sm"></i>
                    <span>Ver agenda como {doc.displayName || doc.nombre}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Crear / Editar Doctor */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 border border-gray-200">
            <div className="flex items-center justify-between pb-3 border-b border-gray-200">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <i className="ri-user-star-line text-teal-600"></i>
                {editingDoctor ? `Editar: ${editingDoctor.nombre}` : 'Nuevo Especialista & PIN'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg cursor-pointer"
              >
                <i className="ri-close-line text-xl"></i>
              </button>
            </div>

            <form onSubmit={handleSaveDoctor} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                  Nombre Completo del Doctor *
                </label>
                <input
                  type="text"
                  placeholder="Ej: Dr. Alejandro Sanz"
                  value={formData.nombre}
                  onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 text-sm"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                    Especialidad *
                  </label>
                  <select
                    value={formData.especialidad}
                    onChange={(e) => setFormData({ ...formData, especialidad: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 text-sm bg-white"
                  >
                    <option value="Odontología General">Odontología General</option>
                    <option value="Ortodoncia e Implantes">Ortodoncia e Implantes</option>
                    <option value="Implantología y Cirugía">Implantología y Cirugía</option>
                    <option value="Endodoncia">Endodoncia</option>
                    <option value="Periodoncia">Periodoncia</option>
                    <option value="Odontopediatría">Odontopediatría</option>
                    <option value="Estética Dental">Estética Dental</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                    PIN de Acceso (4 dígitos) *
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      maxLength={4}
                      placeholder="Ej: 1234"
                      value={formData.pin}
                      onChange={(e) => setFormData({ ...formData, pin: e.target.value.replace(/\D/g, '') })}
                      className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 text-sm font-mono tracking-widest text-center font-bold"
                      required
                    />
                    <button
                      type="button"
                      onClick={generateRandomPin}
                      className="px-2.5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap"
                      title="Generar PIN aleatorio"
                    >
                      <i className="ri-magic-line"></i> Azar
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                    Teléfono (Opcional)
                  </label>
                  <input
                    type="tel"
                    placeholder="+34 600 000 000"
                    value={formData.telefono}
                    onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                    Correo Electrónico (Opcional)
                  </label>
                  <input
                    type="email"
                    placeholder="doctor@clinica.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 text-sm"
                  />
                </div>
              </div>

              <div className="p-3 bg-teal-50 rounded-xl border border-teal-200/80 text-xs text-teal-800 leading-relaxed">
                <i className="ri-information-line text-teal-600 mr-1"></i>
                El doctor podrá iniciar sesión usando su <strong>PIN de 4 dígitos</strong> desde el botón de la barra superior o en modo cabina.
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 text-sm font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-teal-600 text-white rounded-xl hover:bg-teal-700 text-sm font-semibold flex items-center gap-2 cursor-pointer disabled:opacity-60 shadow-sm"
                >
                  {saving && <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>}
                  {editingDoctor ? 'Guardar Cambios' : 'Crear Doctor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Cambiar PIN */}
      {isPinModalOpen && pinTargetDoctor && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4 border border-gray-200 text-center">
            <div className="w-12 h-12 bg-teal-100 text-teal-700 rounded-2xl flex items-center justify-center mx-auto text-2xl shadow-inner">
              <i className="ri-key-line"></i>
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900">
                Cambiar PIN de {pinTargetDoctor.displayName || pinTargetDoctor.nombre}
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                Introduce el nuevo PIN de 4 dígitos para este doctor.
              </p>
            </div>

            <form onSubmit={handleSavePin} className="space-y-4">
              <input
                type="text"
                maxLength={4}
                autoFocus
                value={newPinValue}
                onChange={(e) => setNewPinValue(e.target.value.replace(/\D/g, ''))}
                placeholder="1234"
                className="w-full py-3 border-2 border-teal-500 rounded-xl text-center text-2xl font-mono tracking-widest font-extrabold focus:outline-hidden"
                required
              />

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsPinModalOpen(false)}
                  className="flex-1 py-2.5 border border-gray-300 text-gray-700 rounded-xl text-sm font-semibold hover:bg-gray-50 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving || newPinValue.length !== 4}
                  className="flex-1 py-2.5 bg-teal-600 text-white rounded-xl text-sm font-semibold hover:bg-teal-700 cursor-pointer disabled:opacity-50"
                >
                  {saving ? 'Guardando...' : 'Actualizar PIN'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
