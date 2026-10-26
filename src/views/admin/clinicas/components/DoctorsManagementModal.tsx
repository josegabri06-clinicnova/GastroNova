import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

interface Worker {
  id_trabajador: number;
  id_clinica: number;
  nombre: string;
  email: string | null;
  telefono: string | null;
  rol: string | null;
  especialidad: string | null;
  id_calendario_google: string | null;
  activo: boolean;
}

interface Clinica {
  id_clinica: number;
  nombre_clinica: string;
}

interface DoctorsManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  clinica: any;
}

export default function DoctorsManagementModal({
  isOpen,
  onClose,
  clinica,
}: DoctorsManagementModalProps) {
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [loading, setLoading] = useState(false);
  const [savingId, setSavingId] = useState<number | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Nuevo doctor form state
  const [newDoctor, setNewDoctor] = useState({
    nombre: '',
    rol: 'dentista',
    especialidad: '',
    email: '',
    telefono: '',
    id_calendario_google: 'josegabri06@gmail.com',
    activo: true,
  });

  // Edit doctor form state
  const [editForm, setEditForm] = useState<{
    nombre: string;
    rol: string;
    especialidad: string;
    id_calendario_google: string;
  }>({
    nombre: '',
    rol: 'dentista',
    especialidad: '',
    id_calendario_google: '',
  });

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  useEffect(() => {
    if (isOpen && clinica) {
      fetchWorkers();
    }
  }, [isOpen, clinica]);

  const fetchWorkers = async () => {
    if (!clinica) return;
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('trabajadores_v2')
        .select('*')
        .eq('id_clinica', clinica.id_clinica)
        .order('id_trabajador', { ascending: true });

      if (error) throw error;
      setWorkers(data || []);
    } catch (err) {
      console.error('Error fetching workers:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleActive = async (worker: Worker) => {
    try {
      setSavingId(worker.id_trabajador);
      const newStatus = !worker.activo;

      const { error } = await supabase
        .from('trabajadores_v2')
        .update({ activo: newStatus, updated_at: new Date().toISOString() })
        .eq('id_trabajador', worker.id_trabajador);

      if (error) throw error;

      setWorkers((prev) =>
        prev.map((w) =>
          w.id_trabajador === worker.id_trabajador ? { ...w, activo: newStatus } : w
        )
      );
      showToast(`Estado de ${worker.nombre} actualizado a ${newStatus ? 'Activo' : 'Inactivo'}`);
    } catch (err) {
      console.error('Error toggling worker status:', err);
      showToast('Error al actualizar el estado del doctor');
    } finally {
      setSavingId(null);
    }
  };

  const handleStartEdit = (worker: Worker) => {
    setEditingId(worker.id_trabajador);
    setEditForm({
      nombre: worker.nombre,
      rol: worker.rol || 'dentista',
      especialidad: worker.especialidad || '',
      id_calendario_google: worker.id_calendario_google || '',
    });
  };

  const handleSaveEdit = async (workerId: number) => {
    try {
      setSavingId(workerId);
      const { error } = await supabase
        .from('trabajadores_v2')
        .update({
          nombre: editForm.nombre.trim(),
          rol: editForm.rol,
          especialidad: editForm.especialidad.trim() || null,
          id_calendario_google: editForm.id_calendario_google.trim() || null,
          updated_at: new Date().toISOString(),
        })
        .eq('id_trabajador', workerId);

      if (error) throw error;

      setWorkers((prev) =>
        prev.map((w) =>
          w.id_trabajador === workerId
            ? {
                ...w,
                nombre: editForm.nombre.trim(),
                rol: editForm.rol,
                especialidad: editForm.especialidad.trim() || null,
                id_calendario_google: editForm.id_calendario_google.trim() || null,
              }
            : w
        )
      );
      setEditingId(null);
      showToast('Doctor y calendario actualizados con éxito');
    } catch (err) {
      console.error('Error saving doctor edit:', err);
      showToast('Error al guardar los cambios del doctor');
    } finally {
      setSavingId(null);
    }
  };

  const handleAddDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clinica || !newDoctor.nombre.trim()) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('trabajadores_v2')
        .insert({
          id_clinica: clinica.id_clinica,
          nombre: newDoctor.nombre.trim(),
          rol: newDoctor.rol,
          especialidad: newDoctor.especialidad.trim() || null,
          email: newDoctor.email.trim() || null,
          telefono: newDoctor.telefono.trim() || null,
          id_calendario_google: newDoctor.id_calendario_google.trim() || null,
          activo: newDoctor.activo,
          horario_trabajo: {
            lunes: { manana: { inicio: '08:00', fin: '14:00' }, tarde: { inicio: '16:00', fin: '21:00' } },
            martes: { manana: { inicio: '08:00', fin: '14:00' }, tarde: { inicio: '16:00', fin: '21:00' } },
            miercoles: { manana: { inicio: '08:00', fin: '14:00' }, tarde: { inicio: '16:00', fin: '21:00' } },
            jueves: { manana: { inicio: '08:00', fin: '14:00' }, tarde: { inicio: '16:00', fin: '21:00' } },
            viernes: { manana: { inicio: '08:00', fin: '14:00' }, tarde: { inicio: '16:00', fin: '21:00' } },
          },
        })
        .select()
        .single();

      if (error) throw error;

      if (data) {
        setWorkers((prev) => [...prev, data]);
      }
      setNewDoctor({
        nombre: '',
        rol: 'dentista',
        especialidad: '',
        email: '',
        telefono: '',
        id_calendario_google: 'josegabri06@gmail.com',
        activo: true,
      });
      setShowAddForm(false);
      showToast('¡Nuevo doctor añadido correctamente!');
    } catch (err) {
      console.error('Error adding doctor:', err);
      showToast('Error al añadir el doctor');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteDoctor = async (workerId: number, nombre: string) => {
    if (!confirm(`¿Estás seguro de eliminar a ${nombre}? Esta acción no se puede deshacer.`)) return;

    try {
      setSavingId(workerId);
      const { error } = await supabase
        .from('trabajadores_v2')
        .delete()
        .eq('id_trabajador', workerId);

      if (error) throw error;

      setWorkers((prev) => prev.filter((w) => w.id_trabajador !== workerId));
      showToast(`Doctor ${nombre} eliminado`);
    } catch (err) {
      console.error('Error deleting doctor:', err);
      showToast('Error al eliminar doctor');
    } finally {
      setSavingId(null);
    }
  };

  if (!isOpen || !clinica) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-3 sm:p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden border border-gray-100">
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-400/30 flex items-center justify-center text-sky-400 text-xl font-bold">
              👨‍⚕️
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold">Doctores & Google Calendar</h2>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-sky-500/30 text-sky-300">
                  SuperAdmin
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {clinica.nombre_clinica} (ID: {clinica.id_clinica}) · Gestión de especialistas y sincronización
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <i className="ri-close-line text-2xl"></i>
          </button>
        </div>

        {/* Toast Notificación */}
        {toastMessage && (
          <div className="bg-emerald-600 text-white text-xs font-semibold px-4 py-2 text-center transition-all animate-fade-in">
            ✅ {toastMessage}
          </div>
        )}

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Top Info Banner */}
          <div className="p-4 rounded-xl bg-sky-50 border border-sky-100 flex items-start gap-3">
            <i className="ri-information-line text-sky-600 text-lg mt-0.5"></i>
            <div className="text-xs text-sky-900 leading-relaxed">
              <span className="font-semibold">Sincronización de Calendarios:</span> Cada doctor con estado{' '}
              <span className="font-bold text-emerald-700">Activo</span> aparecerá en WhatsApp Flows y en el modal de citas. Las citas agendadas se sincronizan automáticamente con el ID de Google Calendar asignado a cada uno.
            </div>
          </div>

          {/* Action Bar */}
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider">
              Especialistas Registrados ({workers.length})
            </h3>
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <i className={showAddForm ? 'ri-close-line' : 'ri-user-add-line'}></i>
              {showAddForm ? 'Cerrar Formulario' : 'Añadir Doctor'}
            </button>
          </div>

          {/* Formulario Añadir Doctor */}
          {showAddForm && (
            <form onSubmit={handleAddDoctor} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-4 animate-fade-in">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <i className="ri-user-add-fill text-sky-600"></i> Nuevo Especialista
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Nombre Completo *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej: Dr. Manuel López"
                    value={newDoctor.nombre}
                    onChange={(e) => setNewDoctor({ ...newDoctor, nombre: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 font-medium"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Google Calendar ID (Email) *</label>
                  <input
                    type="email"
                    required
                    placeholder="josegabri06@gmail.com"
                    value={newDoctor.id_calendario_google}
                    onChange={(e) => setNewDoctor({ ...newDoctor, id_calendario_google: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 font-medium"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Rol</label>
                  <select
                    value={newDoctor.rol}
                    onChange={(e) => setNewDoctor({ ...newDoctor, rol: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 font-medium"
                  >
                    <option value="dentista">Dentista / Odontólogo</option>
                    <option value="cirujano">Cirujano</option>
                    <option value="ortodoncista">Ortodoncista</option>
                    <option value="higienista">Higienista</option>
                    <option value="medico">Médico General</option>
                    <option value="especialista">Especialista</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Especialidad (Opcional)</label>
                  <input
                    type="text"
                    placeholder="Ej: Implantología / Estética"
                    value={newDoctor.especialidad}
                    onChange={(e) => setNewDoctor({ ...newDoctor, especialidad: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 font-medium"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-3 py-1.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 text-xs font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold shadow-xs disabled:opacity-50 cursor-pointer"
                >
                  Guardar Doctor
                </button>
              </div>
            </form>
          )}

          {/* Lista de Doctores */}
          {loading && workers.length === 0 ? (
            <div className="py-8 text-center text-sm text-gray-500">Cargando doctores de la clínica...</div>
          ) : workers.length === 0 ? (
            <div className="py-8 text-center bg-slate-50 rounded-xl border border-dashed border-gray-300 text-sm text-gray-500">
              No hay doctores registrados para esta clínica. Añade el primero.
            </div>
          ) : (
            <div className="space-y-3">
              {workers.map((worker) => {
                const isEditing = editingId === worker.id_trabajador;
                const isSaving = savingId === worker.id_trabajador;

                return (
                  <div
                    key={worker.id_trabajador}
                    className={`p-4 rounded-xl border transition-all ${
                      worker.activo
                        ? 'bg-white border-gray-200 shadow-2xs hover:border-sky-300'
                        : 'bg-slate-50/70 border-dashed border-gray-300 opacity-70'
                    }`}
                  >
                    {isEditing ? (
                      <div className="space-y-3 animate-fade-in text-xs">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block font-semibold text-gray-700 mb-1">Nombre</label>
                            <input
                              type="text"
                              value={editForm.nombre}
                              onChange={(e) => setEditForm({ ...editForm, nombre: e.target.value })}
                              className="w-full px-3 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500"
                            />
                          </div>
                          <div>
                            <label className="block font-semibold text-gray-700 mb-1">Google Calendar ID (Email)</label>
                            <input
                              type="email"
                              value={editForm.id_calendario_google}
                              onChange={(e) => setEditForm({ ...editForm, id_calendario_google: e.target.value })}
                              className="w-full px-3 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500"
                            />
                          </div>
                          <div>
                            <label className="block font-semibold text-gray-700 mb-1">Rol</label>
                            <input
                              type="text"
                              value={editForm.rol}
                              onChange={(e) => setEditForm({ ...editForm, rol: e.target.value })}
                              className="w-full px-3 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500"
                            />
                          </div>
                          <div>
                            <label className="block font-semibold text-gray-700 mb-1">Especialidad</label>
                            <input
                              type="text"
                              value={editForm.especialidad}
                              onChange={(e) => setEditForm({ ...editForm, especialidad: e.target.value })}
                              className="w-full px-3 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500"
                            />
                          </div>
                        </div>
                        <div className="flex justify-end gap-2 pt-1">
                          <button
                            onClick={() => setEditingId(null)}
                            className="px-3 py-1 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-100 font-semibold cursor-pointer"
                          >
                            Cancelar
                          </button>
                          <button
                            onClick={() => handleSaveEdit(worker.id_trabajador)}
                            disabled={isSaving}
                            className="px-3 py-1 bg-sky-600 hover:bg-sky-700 text-white rounded-lg font-semibold cursor-pointer disabled:opacity-50"
                          >
                            {isSaving ? 'Guardando...' : 'Guardar Cambios'}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 ${
                              worker.activo
                                ? 'bg-sky-100 text-sky-700'
                                : 'bg-gray-200 text-gray-500'
                            }`}
                          >
                            {worker.nombre.includes('Dr.') ? '👨‍⚕️' : '👩‍⚕️'}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="font-bold text-gray-900 text-sm truncate">{worker.nombre}</h4>
                              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                                {worker.rol || 'Especialista'}
                              </span>
                              {worker.especialidad && (
                                <span className="text-[10px] font-medium text-sky-700 bg-sky-50 px-2 py-0.5 rounded-full border border-sky-100 truncate">
                                  {worker.especialidad}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-gray-500 flex items-center gap-1.5 mt-0.5 truncate">
                              <i className="ri-calendar-event-line text-sky-500"></i>
                              <span className="font-mono text-[11px]">
                                {worker.id_calendario_google || 'josegabri06@gmail.com (Default)'}
                              </span>
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 self-end sm:self-center shrink-0">
                          {/* Toggle Activo / Inactivo */}
                          <button
                            type="button"
                            onClick={() => handleToggleActive(worker)}
                            disabled={isSaving}
                            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                              worker.activo
                                ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                                : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                            }`}
                            title="Alternar visibilidad en agenda y WhatsApp"
                          >
                            <span
                              className={`w-2 h-2 rounded-full ${
                                worker.activo ? 'bg-emerald-500' : 'bg-gray-400'
                              }`}
                            ></span>
                            {worker.activo ? 'Activo' : 'Inactivo'}
                          </button>

                          <button
                            onClick={() => handleStartEdit(worker)}
                            className="w-8 h-8 rounded-lg text-blue-600 hover:bg-blue-50 flex items-center justify-center transition-colors cursor-pointer"
                            title="Editar doctor o calendario"
                          >
                            <i className="ri-edit-line text-base"></i>
                          </button>

                          <button
                            onClick={() => handleDeleteDoctor(worker.id_trabajador, worker.nombre)}
                            className="w-8 h-8 rounded-lg text-red-500 hover:bg-red-50 flex items-center justify-center transition-colors cursor-pointer"
                            title="Eliminar doctor"
                          >
                            <i className="ri-delete-bin-line text-base"></i>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-3 border-t border-gray-200 flex items-center justify-between">
          <p className="text-xs text-gray-500">
            Conectado a Supabase · Sincronización en tiempo real
          </p>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
