import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useMetaWhatsAppSignup } from '@/hooks/useMetaWhatsAppSignup';
import { launchWhatsAppSignup, WHATSAPP_DIRECT_ONBOARD_URL } from '@/utils/whatsappEmbeddedSignup';

interface HorarioDia {
  manana?: { inicio: string; fin: string };
  tarde?: { inicio: string; fin: string };
  inicio?: string;
  fin?: string;
}

interface HorarioAtencion {
  lunes?: HorarioDia;
  martes?: HorarioDia;
  miercoles?: HorarioDia;
  jueves?: HorarioDia;
  viernes?: HorarioDia;
  sabado?: HorarioDia;
  domingo?: HorarioDia;
}

interface Clinica {
  id_clinica: number;
  nombre_clinica: string;
  direccion: string | null;
  ciudad: string | null;
  pais: string | null;
  telefono: string;
  email: string | null;
  descripcion: string | null;
  phone_number_id: string | null;
  waba_id: string | null;
  whatsapp_display_phone_number: string | null;
  whatsapp_verified_name: string | null;
  whatsapp_connection_status: string | null;
  activo: boolean | null;
  horario_atencion?: any;
  duracion_cita_minutos?: number | null;
  created_at?: string | null;
}

interface EditClinicModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  clinica: any;
  onOpenDoctors?: (clinica: any) => void;
}

export default function EditClinicModal({
  isOpen,
  onClose,
  onSuccess,
  clinica,
  onOpenDoctors,
}: EditClinicModalProps) {
  const [activeTab, setActiveTab] = useState<'general' | 'horarios'>('general');
  const [formData, setFormData] = useState({
    nombre_clinica: '',
    direccion: '',
    ciudad: '',
    pais: '',
    telefono: '',
    email: '',
    descripcion: '',
    phone_number_id: '',
    waba_id: '',
    display_phone_number: '',
    verified_name: '',
    activo: true,
    duracion_cita_minutos: 60,
    mStart: '08:00',
    mEnd: '14:00',
    aStart: '16:00',
    aEnd: '21:00',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [relinking, setRelinking] = useState(false);
  const [whatsappLinked, setWhatsappLinked] = useState(false);

  useMetaWhatsAppSignup({
    clinicId: clinica?.id_clinica ?? null,
    setPhoneNumberId: (value) => setFormData((prev) => ({ ...prev, phone_number_id: value })),
    setWabaId: (value) => setFormData((prev) => ({ ...prev, waba_id: value })),
    onSuccess: () => {
      setWhatsappLinked(true);
      setRelinking(false);
      setError('');
    },
  });

  useEffect(() => {
    if (clinica) {
      // Extraer horarios mañana y tarde si existen
      let mStart = '08:00';
      let mEnd = '14:00';
      let aStart = '16:00';
      let aEnd = '21:00';

      const ha = clinica.horario_atencion;
      if (ha && typeof ha === 'object') {
        const lunes = ha.lunes || ha.martes || {};
        if (lunes.manana?.inicio) mStart = lunes.manana.inicio;
        if (lunes.manana?.fin) mEnd = lunes.manana.fin;
        if (lunes.tarde?.inicio) aStart = lunes.tarde.inicio;
        if (lunes.tarde?.fin) aEnd = lunes.tarde.fin;
      }

      setFormData({
        nombre_clinica: clinica.nombre_clinica || '',
        direccion: clinica.direccion || '',
        ciudad: clinica.ciudad || '',
        pais: clinica.pais || '',
        telefono: clinica.telefono || '',
        email: clinica.email || '',
        descripcion: clinica.descripcion || '',
        phone_number_id: clinica.phone_number_id || '',
        waba_id: clinica.waba_id || '',
        display_phone_number: clinica.whatsapp_display_phone_number || '',
        verified_name: clinica.whatsapp_verified_name || '',
        activo: clinica.activo ?? true,
        duracion_cita_minutos: clinica.duracion_cita_minutos || 60,
        mStart,
        mEnd,
        aStart,
        aEnd,
      });

      setWhatsappLinked(Boolean(clinica.whatsapp_connection_status === 'connected' || clinica.phone_number_id));
    }
  }, [clinica]);

  const handleWhatsAppRelink = async () => {
    if (!clinica) return;
    setError('');
    setRelinking(true);
    try {
      const result = await launchWhatsAppSignup(clinica.id_clinica);
      if (!result.wabaId && !result.code) {
        setWhatsappLinked(false);
        setError(
          'Meta cerró el flujo sin devolver datos (ni authorization code ni WABA). Revisa que el config_id tenga la Coexistencia activada.'
        );
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'WhatsAppSignupCancelledError') return;
      setError(err instanceof Error ? err.message : 'No se pudo vincular WhatsApp.');
    } finally {
      setRelinking(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!clinica) return;

    if (!formData.nombre_clinica.trim()) {
      setError('El nombre de la clínica es obligatorio');
      return;
    }
    if (!formData.telefono.trim()) {
      setError('El teléfono es obligatorio');
      return;
    }

    // Reconstruir horario semanal
    const horarioAtencion = {
      lunes: { manana: { inicio: formData.mStart, fin: formData.mEnd }, tarde: { inicio: formData.aStart, fin: formData.aEnd } },
      martes: { manana: { inicio: formData.mStart, fin: formData.mEnd }, tarde: { inicio: formData.aStart, fin: formData.aEnd } },
      miercoles: { manana: { inicio: formData.mStart, fin: formData.mEnd }, tarde: { inicio: formData.aStart, fin: formData.aEnd } },
      jueves: { manana: { inicio: formData.mStart, fin: formData.mEnd }, tarde: { inicio: formData.aStart, fin: formData.aEnd } },
      viernes: { manana: { inicio: formData.mStart, fin: formData.mEnd }, tarde: { inicio: formData.aStart, fin: formData.aEnd } },
    };

    try {
      setLoading(true);

      const { error: updateError } = await supabase
        .from('clinicas')
        .update({
          nombre_clinica: formData.nombre_clinica.trim(),
          direccion: formData.direccion.trim() || null,
          ciudad: formData.ciudad.trim() || null,
          pais: formData.pais.trim() || null,
          telefono: formData.telefono.trim(),
          email: formData.email.trim() || null,
          descripcion: formData.descripcion.trim() || null,
          phone_number_id: formData.phone_number_id.trim() || null,
          waba_id: formData.waba_id.trim() || null,
          whatsapp_waba_id: formData.waba_id.trim() || null,
          whatsapp_phone_number_id: formData.phone_number_id.trim() || null,
          whatsapp_display_phone_number: formData.display_phone_number.trim() || null,
          whatsapp_verified_name: formData.verified_name.trim() || null,
          whatsapp_connection_status: formData.phone_number_id.trim() ? 'connected' : null,
          activo: formData.activo,
          horario_atencion: horarioAtencion,
          duracion_cita_minutos: Number(formData.duracion_cita_minutos) || 60,
          updated_at: new Date().toISOString(),
        })
        .eq('id_clinica', clinica.id_clinica);

      if (updateError) throw updateError;

      onSuccess();
      onClose();
    } catch (err) {
      console.error('Error al actualizar clínica:', err);
      setError('Error al actualizar la clínica. Por favor, intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      setError('');
      onClose();
    }
  };

  if (!isOpen || !clinica) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-3 sm:p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden border border-gray-100">
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-sky-500/20 border border-sky-400/30 rounded-xl flex items-center justify-center text-sky-400 text-xl font-bold">
              🏥
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold">Editar Configuración de Clínica</h2>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-sky-500/30 text-sky-300">
                  SuperAdmin
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {clinica.nombre_clinica} (ID: {clinica.id_clinica})
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            disabled={loading}
            className="w-9 h-9 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <i className="ri-close-line text-2xl"></i>
          </button>
        </div>

        {/* Tab Selector */}
        <div className="flex border-b border-gray-200 bg-gray-50/70 px-6 gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('general')}
            className={`py-3 px-4 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
              activeTab === 'general'
                ? 'border-sky-600 text-sky-600 bg-white'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            <i className="ri-building-line mr-1.5"></i> General & WhatsApp
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('horarios')}
            className={`py-3 px-4 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
              activeTab === 'horarios'
                ? 'border-sky-600 text-sky-600 bg-white'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            <i className="ri-time-line mr-1.5"></i> Horarios & Duraciones
          </button>
          {onOpenDoctors && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenDoctors(clinica);
              }}
              className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-indigo-600 hover:text-indigo-800 ml-auto flex items-center gap-1.5 cursor-pointer"
            >
              <i className="ri-user-star-line"></i> Gestionar Doctores →
            </button>
          )}
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
              <i className="ri-error-warning-line text-red-600 text-lg mt-0.5 shrink-0"></i>
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {activeTab === 'general' ? (
            <div className="space-y-4">
              {/* Nombre de la clínica */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  Nombre de la Clínica *
                </label>
                <input
                  type="text"
                  name="nombre_clinica"
                  value={formData.nombre_clinica}
                  onChange={handleChange}
                  placeholder="Ej: Clínica ClinicNova"
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-sky-500 text-sm font-medium"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                    Teléfono WhatsApp Oficial *
                  </label>
                  <input
                    type="text"
                    name="telefono"
                    value={formData.telefono}
                    onChange={handleChange}
                    placeholder="34618298911"
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-sky-500 text-sm font-medium font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                    Email de Contacto
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="info@clinicnova.com"
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-sky-500 text-sm font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                    Dirección
                  </label>
                  <input
                    type="text"
                    name="direccion"
                    value={formData.direccion}
                    onChange={handleChange}
                    placeholder="Gta. de España, 1"
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-sky-500 text-sm font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                    Ciudad
                  </label>
                  <input
                    type="text"
                    name="ciudad"
                    value={formData.ciudad}
                    onChange={handleChange}
                    placeholder="Murcia"
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-sky-500 text-sm font-medium"
                  />
                </div>
              </div>

              {/* Meta WhatsApp Integration Block */}
              <div className="p-4 rounded-xl border border-sky-100 bg-sky-50/50 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <i className="ri-whatsapp-fill text-emerald-600 text-xl"></i>
                    <span className="text-xs font-bold uppercase tracking-wider text-gray-900">
                      Integración Meta WhatsApp Cloud API
                    </span>
                  </div>
                  {whatsappLinked ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800">
                      Conectado
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-100 text-amber-800">
                      Sin vincular
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block font-semibold text-gray-600 mb-1">Phone Number ID</label>
                    <input
                      type="text"
                      name="phone_number_id"
                      value={formData.phone_number_id}
                      onChange={handleChange}
                      placeholder="922866517583306"
                      className="w-full px-3 py-1.5 border border-gray-300 rounded-lg font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-600 mb-1">WABA ID</label>
                    <input
                      type="text"
                      name="waba_id"
                      value={formData.waba_id}
                      onChange={handleChange}
                      placeholder="1849179925692031"
                      className="w-full px-3 py-1.5 border border-gray-300 rounded-lg font-mono text-xs"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={handleWhatsAppRelink}
                    disabled={relinking}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                  >
                    <i className="ri-whatsapp-line"></i>
                    {relinking ? 'Abriendo Meta...' : 'Vincular vía Meta Popup'}
                  </button>
                  <a
                    href={WHATSAPP_DIRECT_ONBOARD_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] text-gray-500 hover:underline"
                  >
                    Onboarding directo ↗
                  </a>
                </div>
              </div>

              {/* Estado Activo */}
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-gray-200">
                <input
                  type="checkbox"
                  id="activo_clinic"
                  checked={formData.activo}
                  onChange={(e) => setFormData({ ...formData, activo: e.target.checked })}
                  className="w-4 h-4 text-sky-600 rounded-sm focus:ring-sky-500"
                />
                <label htmlFor="activo_clinic" className="text-xs font-semibold text-gray-800 cursor-pointer">
                  Clínica Activa en ClinicNova (Permite reservas y acceso al dashboard)
                </label>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Bloque de Políticas de Citas */}
              <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-100 space-y-3">
                <div className="flex items-center gap-2 text-indigo-900 font-bold text-sm">
                  <i className="ri-hourglass-2-line text-lg text-indigo-600"></i>
                  Duración y Tipos de Consulta
                </div>
                <p className="text-xs text-indigo-800 leading-relaxed">
                  Configura la duración estándar por defecto y los tipos de cita soportados por el motor de ClinicNova:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                      Duración Estándar de Cita
                    </label>
                    <select
                      name="duracion_cita_minutos"
                      value={formData.duracion_cita_minutos}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-semibold focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value={15}>15 minutos</option>
                      <option value={30}>30 minutos (Revisiones cortas)</option>
                      <option value={45}>45 minutos</option>
                      <option value={60}>60 minutos (1 hora - Tratamientos)</option>
                      <option value={90}>90 minutos (1h 30m)</option>
                    </select>
                  </div>

                  <div className="p-3 rounded-lg bg-white border border-indigo-200 space-y-1">
                    <div className="text-xs font-bold text-gray-800">Citas Dinámicas Soportadas:</div>
                    <div className="text-[11px] text-gray-600 flex items-center justify-between">
                      <span>• Revisiones & Controles:</span>
                      <span className="font-bold text-indigo-700">30 min</span>
                    </div>
                    <div className="text-[11px] text-gray-600 flex items-center justify-between">
                      <span>• Tratamientos & Primera Visita:</span>
                      <span className="font-bold text-indigo-700">60 min</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bloque de Horarios Semanales */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-gray-900 font-bold text-sm">
                    <i className="ri-calendar-todo-line text-sky-600 text-lg"></i>
                    Horario de Atención Semanal (Lunes a Viernes)
                  </div>
                  <span className="text-[11px] font-medium text-gray-500">
                    Sábados y Domingos: Cerrado
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Tramo Mañana */}
                  <div className="p-3.5 bg-white rounded-xl border border-gray-200 space-y-2">
                    <div className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
                      Turno Mañana
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] font-semibold text-gray-500 mb-1">Hora Inicio</label>
                        <input
                          type="time"
                          name="mStart"
                          value={formData.mStart}
                          onChange={handleChange}
                          className="w-full px-2.5 py-1.5 border border-gray-300 rounded-lg text-xs font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-gray-500 mb-1">Hora Fin</label>
                        <input
                          type="time"
                          name="mEnd"
                          value={formData.mEnd}
                          onChange={handleChange}
                          className="w-full px-2.5 py-1.5 border border-gray-300 rounded-lg text-xs font-bold"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Tramo Tarde */}
                  <div className="p-3.5 bg-white rounded-xl border border-gray-200 space-y-2">
                    <div className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span>
                      Turno Tarde
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] font-semibold text-gray-500 mb-1">Hora Inicio</label>
                        <input
                          type="time"
                          name="aStart"
                          value={formData.aStart}
                          onChange={handleChange}
                          className="w-full px-2.5 py-1.5 border border-gray-300 rounded-lg text-xs font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-gray-500 mb-1">Hora Fin</label>
                        <input
                          type="time"
                          name="aEnd"
                          value={formData.aEnd}
                          onChange={handleChange}
                          className="w-full px-2.5 py-1.5 border border-gray-300 rounded-lg text-xs font-bold"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="text-[11px] text-gray-500 flex items-center gap-1.5">
                  <i className="ri-checkbox-circle-line text-emerald-600"></i>
                  El motor generará los huecos automáticamente cruzando estos tramos con las citas ocupadas de Google Calendar.
                </div>
              </div>
            </div>
          )}

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={handleClose}
              disabled={loading}
              className="px-4 py-2 border border-gray-300 rounded-xl text-xs font-bold text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-bold transition-colors disabled:opacity-50 flex items-center gap-2 cursor-pointer shadow-xs"
            >
              {loading ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Guardando en Supabase...
                </>
              ) : (
                <>
                  <i className="ri-save-line"></i> Guardar Cambios
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}