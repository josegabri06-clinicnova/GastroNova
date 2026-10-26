import { useState, useEffect } from 'react';

interface Doctor {
  id_trabajador: number;
  id_clinica: number;
  nombre: string;
  displayName?: string;
  email: string;
  telefono: string;
  rol: string;
  especialidad: string;
  id_calendario_google?: string;
  activo: boolean;
  palette?: {
    dot: string;
    bg: string;
    text: string;
    border: string;
    badge: string;
  };
}

interface TeamManagementSectionProps {
  clinicId: number;
}

export default function TeamManagementSection({ clinicId }: TeamManagementSectionProps) {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState<Doctor | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [resendingId, setResendingId] = useState<number | null>(null);
  const [inviteModalData, setInviteModalData] = useState<{ doctorName: string; email: string; inviteLink?: string } | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    nombre: '',
    especialidad: 'Odontología General',
    email: '',
    telefono: '',
    crearSubcuenta: true,
    id_calendario_google: '',
  });

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchTeam = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/clinicas/equipo?clinicId=${clinicId || 1}`);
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
  }, [clinicId]);

  const handleOpenCreateModal = () => {
    setEditingDoctor(null);
    setFormData({
      nombre: '',
      especialidad: 'Odontología General',
      email: '',
      telefono: '',
      crearSubcuenta: true,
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
      crearSubcuenta: false,
      id_calendario_google: doc.id_calendario_google || '',
    });
    setIsModalOpen(true);
  };

  const handleResendInvite = async (doc: Doctor) => {
    if (!doc.email) {
      showToast('El doctor no tiene un correo asignado para enviarle la invitación', 'error');
      return;
    }
    try {
      setResendingId(doc.id_trabajador);
      const res = await fetch('/api/clinicas/equipo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'resend_invite',
          clinicId,
          email: doc.email,
          nombre: doc.nombre,
          rol: doc.rol || 'doctor',
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message || `Correo automático enviado a ${doc.email}`);
        if (data.inviteLink) {
          setInviteModalData({
            doctorName: doc.nombre,
            email: doc.email,
            inviteLink: data.inviteLink,
          });
        }
      } else {
        throw new Error(data.error || 'Error al enviar el correo');
      }
    } catch (err: any) {
      showToast(err.message || 'Error al enviar invitación', 'error');
    } finally {
      setResendingId(null);
    }
  };

  const handleToggleActive = async (doc: Doctor) => {
    try {
      const res = await fetch('/api/clinicas/equipo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'toggle_active',
          id_trabajador: doc.id_trabajador,
          clinicId,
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
          clinicId,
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

    if (formData.crearSubcuenta && !formData.email.trim()) {
      alert('Para crear una subcuenta es obligatorio ingresar el correo electrónico del doctor');
      return;
    }

    try {
      setSaving(true);
      const action = editingDoctor ? 'update' : 'create';
      const payload: Record<string, any> = {
        action,
        clinicId,
        nombre: formData.nombre.trim(),
        especialidad: formData.especialidad.trim(),
        email: formData.email.trim() || null,
        telefono: formData.telefono.trim() || null,
        id_calendario_google: formData.id_calendario_google.trim() || null,
      };

      if (editingDoctor) {
        payload.id_trabajador = editingDoctor.id_trabajador;
      } else {
        payload.crearSubcuenta = formData.crearSubcuenta;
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
          : formData.crearSubcuenta
          ? `Doctor creado y correo de invitación enviado a ${formData.email}`
          : 'Doctor añadido con éxito'
      );

      setIsModalOpen(false);
      fetchTeam();

      if (!editingDoctor && formData.crearSubcuenta && data.inviteLink) {
        setInviteModalData({
          doctorName: formData.nombre,
          email: formData.email,
          inviteLink: data.inviteLink,
        });
      }
    } catch (err: any) {
      showToast(err.message || 'Error al guardar datos del doctor', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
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

      {/* Header & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-gray-200">
        <div>
          <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <i className="ri-team-line text-teal-600"></i>
            Equipo Médico & Subcuentas
          </h3>
          <p className="text-xs text-gray-500 mt-1 max-w-xl">
            Gestiona los doctores de tu clínica. Puedes crearles una subcuenta para que inicien sesión y vean únicamente sus citas asignadas y pacientes.
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenCreateModal}
          className="px-4 py-2.5 bg-teal-600 text-white rounded-xl hover:bg-teal-700 font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer whitespace-nowrap"
        >
          <i className="ri-user-add-line text-lg"></i>
          Añadir Especialista
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 bg-teal-50/60 border border-teal-200/80 rounded-xl">
          <p className="text-xs font-semibold text-teal-800 uppercase tracking-wider">Total Especialistas</p>
          <p className="text-2xl font-bold text-teal-900 mt-1">{doctors.length}</p>
        </div>
        <div className="p-4 bg-emerald-50/60 border border-emerald-200/80 rounded-xl">
          <p className="text-xs font-semibold text-emerald-800 uppercase tracking-wider">Activos en Agenda</p>
          <p className="text-2xl font-bold text-emerald-900 mt-1">
            {doctors.filter((d) => d.activo).length}
          </p>
        </div>
        <div className="p-4 bg-indigo-50/60 border border-indigo-200/80 rounded-xl">
          <p className="text-xs font-semibold text-indigo-800 uppercase tracking-wider">Subcuentas con Login</p>
          <p className="text-2xl font-bold text-indigo-900 mt-1">
            {doctors.filter((d) => d.email).length}
          </p>
        </div>
      </div>

      {/* Doctors List */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
          <span className="text-sm text-gray-500">Cargando doctores de la clínica...</span>
        </div>
      ) : doctors.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed border-gray-200 rounded-xl">
          <div className="w-16 h-16 flex items-center justify-center bg-gray-100 rounded-full mx-auto mb-3">
            <i className="ri-user-heart-line text-2xl text-gray-400"></i>
          </div>
          <p className="text-sm font-semibold text-gray-800">No hay doctores dados de alta</p>
          <p className="text-xs text-gray-500 mt-1">Añade a los odontólogos y especialistas de tu clínica para empezar.</p>
          <button
            type="button"
            onClick={handleOpenCreateModal}
            className="mt-4 px-4 py-2 bg-teal-600 text-white rounded-lg text-xs font-semibold hover:bg-teal-700"
          >
            Añadir primer doctor
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {doctors.map((doc) => {
            return (
              <div
                key={doc.id_trabajador}
                className={`bg-white border rounded-xl p-5 transition-all shadow-xs relative ${
                  doc.activo ? 'border-gray-200 hover:border-teal-400' : 'border-gray-200 opacity-60 bg-gray-50'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-500 to-sky-600 text-white flex items-center justify-center text-lg font-bold flex-shrink-0 shadow-xs">
                      {doc.nombre.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-gray-900 truncate">
                          {doc.displayName || `Dr. ${doc.nombre}`}
                        </h4>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                            doc.activo
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-gray-200 text-gray-600'
                          }`}
                        >
                          {doc.activo ? 'Activo' : 'Inactivo'}
                        </span>
                      </div>
                      <p className="text-xs text-teal-700 font-medium mt-0.5 truncate">
                        {doc.especialidad || 'Odontología General'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => handleOpenEditModal(doc)}
                      className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                      title="Editar doctor"
                    >
                      <i className="ri-pencil-line text-base"></i>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleActive(doc)}
                      className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                        doc.activo
                          ? 'text-amber-600 hover:bg-amber-50'
                          : 'text-emerald-600 hover:bg-emerald-50'
                      }`}
                      title={doc.activo ? 'Pausar / Desactivar' : 'Activar en agenda'}
                    >
                      <i className={doc.activo ? 'ri-pause-circle-line text-base' : 'ri-play-circle-line text-base'}></i>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteDoctor(doc)}
                      className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                      title="Dar de baja"
                    >
                      <i className="ri-delete-bin-line text-base"></i>
                    </button>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <span className="text-gray-400 block text-[11px]">Subcuenta / Acceso:</span>
                    <span className="font-medium text-gray-800 truncate block" title={doc.email || 'Sin subcuenta'}>
                      {doc.email ? (
                        <span className="flex items-center gap-1.5 text-gray-700">
                          <i className="ri-mail-line text-teal-600"></i> {doc.email}
                        </span>
                      ) : (
                        <span className="text-gray-400 italic">Sin subcuenta de acceso</span>
                      )}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0 self-start sm:self-auto">
                    {doc.telefono && (
                      <span className="text-gray-500 hidden md:inline text-[11px] mr-1">
                        <i className="ri-phone-line"></i> {doc.telefono}
                      </span>
                    )}

                    {doc.email && (
                      <button
                        type="button"
                        onClick={() => handleResendInvite(doc)}
                        disabled={resendingId === doc.id_trabajador}
                        className="px-2.5 py-1 text-xs font-semibold text-teal-700 bg-teal-50 hover:bg-teal-100 border border-teal-200/80 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                        title="Enviar o reenviar correo con enlace para configurar contraseña"
                      >
                        {resendingId === doc.id_trabajador ? (
                          <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-teal-700"></div>
                        ) : (
                          <i className="ri-mail-send-line text-teal-600"></i>
                        )}
                        <span>Reenviar correo</span>
                      </button>
                    )}
                  </div>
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
                {editingDoctor ? `Editar: ${editingDoctor.nombre}` : 'Nuevo Doctor & Subcuenta'}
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
                  Nombre Completo *
                </label>
                <input
                  type="text"
                  placeholder="Ej: Dra. Carmen Navarro"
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
                    <option value="Ortodoncia">Ortodoncia</option>
                    <option value="Implantología y Cirugía">Implantología y Cirugía</option>
                    <option value="Endodoncia">Endodoncia</option>
                    <option value="Periodoncia">Periodoncia</option>
                    <option value="Odontopediatría">Odontopediatría</option>
                    <option value="Estética Dental">Estética Dental</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                    Teléfono
                  </label>
                  <input
                    type="tel"
                    placeholder="Ej: +34 600 000 000"
                    value={formData.telefono}
                    onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                  Correo Electrónico (Para Login / Subcuenta)
                </label>
                <input
                  type="email"
                  placeholder="doctor@clinicadental.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 text-sm"
                />
              </div>

              {/* Subcuenta Option (Solo en creación) */}
              {!editingDoctor && (
                <div className="p-4 rounded-xl bg-gradient-to-br from-teal-50/70 via-sky-50/40 to-white border border-teal-200/90 space-y-3">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.crearSubcuenta}
                      onChange={(e) => setFormData({ ...formData, crearSubcuenta: e.target.checked })}
                      className="w-4 h-4 text-teal-600 rounded-md focus:ring-teal-500 border-gray-300"
                    />
                    <span className="text-xs font-bold text-teal-950">
                      Crear subcuenta de acceso a la plataforma para este doctor
                    </span>
                  </label>
                  <p className="text-[11px] text-teal-800 leading-relaxed">
                    El doctor tendrá su propio acceso y verá exclusivamente su agenda personal y sus pacientes asignados.
                  </p>

                  {formData.crearSubcuenta && (
                    <div className="pt-2 border-t border-teal-200/60 animate-fade-in space-y-2">
                      <div className="flex items-center gap-2 text-xs font-semibold text-teal-900">
                        <i className="ri-mail-check-line text-teal-600 text-base"></i>
                        <span>Envío de correo automático activado</span>
                      </div>
                      <p className="text-[11px] text-gray-600 bg-white/90 p-2.5 rounded-lg border border-teal-100 leading-relaxed">
                        Al pulsar guardar, se enviará un correo automático a{' '}
                        <strong className="text-teal-900">{formData.email ? formData.email : '(introduce el correo arriba)'}</strong>{' '}
                        con un enlace seguro para que el doctor elija su contraseña y empiece a usar ClinicNova.
                      </p>
                    </div>
                  )}
                </div>
              )}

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
                  {editingDoctor ? 'Guardar Cambios' : 'Crear Doctor & Enviar Correo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Confirmación de Correo y Enlace de Respaldo */}
      {inviteModalData && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-gray-200 text-center">
            <div className="w-14 h-14 bg-teal-100 text-teal-700 rounded-2xl flex items-center justify-center mx-auto text-3xl shadow-inner">
              <i className="ri-mail-send-line"></i>
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">¡Correo automático enviado!</h3>
              <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                Hemos enviado un correo a <strong className="text-gray-900">{inviteModalData.email}</strong> para que el doctor establezca su contraseña de acceso.
              </p>
            </div>

            {inviteModalData.inviteLink && (
              <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-200 text-left space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-gray-700">Enlace directo (opcional para WhatsApp):</span>
                  <span className="text-[10px] text-teal-700 font-medium">Respaldo</span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={inviteModalData.inviteLink}
                    className="text-xs bg-white border border-gray-200 rounded-lg px-2.5 py-1.5 flex-1 text-gray-600 font-mono truncate"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(inviteModalData.inviteLink || '');
                      showToast('Enlace copiado al portapapeles');
                    }}
                    className="px-3 py-1.5 bg-teal-600 text-white rounded-lg text-xs font-semibold hover:bg-teal-700 cursor-pointer flex-shrink-0 flex items-center gap-1 shadow-xs"
                  >
                    <i className="ri-file-copy-line"></i> Copiar
                  </button>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setInviteModalData(null)}
              className="w-full py-2.5 bg-gray-900 text-white rounded-xl text-sm font-semibold hover:bg-gray-800 transition-colors cursor-pointer"
            >
              Listo, cerrar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
