import React, { useState, useEffect } from 'react';

export type TemplateType =
  | 'booking'
  | 'reminder_24h'
  | 'confirmation'
  | 'cancellation'
  | 'modification'
  | 'slot_recovery'
  | 'review'
  | 'manage';

interface TemplateOption {
  id: TemplateType;
  title: string;
  badge: string;
  category: 'flows' | 'appointments' | 'retention';
  description: string;
  icon: string;
  color: string;
  metaTemplateName: string;
  interactiveFeature: string;
}

export const TEMPLATE_OPTIONS: TemplateOption[] = [
  {
    id: 'booking',
    title: 'Flow Coger Cita',
    badge: 'Flow Nativo Meta',
    category: 'flows',
    description: 'Abre el formulario oficial en WhatsApp para seleccionar doctor, fecha y hora sin salir del chat.',
    icon: 'ri-calendar-event-fill',
    color: 'emerald',
    metaTemplateName: 'coger_cita_dentok2',
    interactiveFeature: 'Botón nativo [Reservar Cita] con Flow ID 907815084924286',
  },
  {
    id: 'reminder_24h',
    title: 'Recordatorio 24h con Botones',
    badge: 'Botones Interactivos',
    category: 'appointments',
    description: 'Recordatorio oficial enviado 24h antes con botones directos para confirmar asistencia o modificar.',
    icon: 'ri-alarm-warning-fill',
    color: 'amber',
    metaTemplateName: 'recordatorio_24h_confirmar',
    interactiveFeature: 'Botones [Confirmar Asistencia] y [Modificar Cita]',
  },
  {
    id: 'confirmation',
    title: 'Confirmación Oficial de Cita',
    badge: 'Plantilla Oficial',
    category: 'appointments',
    description: 'Notificación oficial de cita confirmada con todos los detalles de fecha, hora y tratamiento.',
    icon: 'ri-checkbox-circle-fill',
    color: 'emerald',
    metaTemplateName: 'confirmacion_cita',
    interactiveFeature: 'Confirmación oficial con resumen de reserva',
  },
  {
    id: 'modification',
    title: 'Modificación de Cita (Flow)',
    badge: 'Flow Gestión',
    category: 'appointments',
    description: 'Notifica el cambio de fecha/hora e incluye botón nativo Flow para autogestión directa.',
    icon: 'ri-repeat-line',
    color: 'sky',
    metaTemplateName: 'modificacion_cita_flow',
    interactiveFeature: 'Botón Flow [Gestionar Cita]',
  },
  {
    id: 'cancellation',
    title: 'Cancelación con Reagendado',
    badge: 'Flow Reagendar',
    category: 'appointments',
    description: 'Confirma la anulación de la cita y ofrece botón nativo Flow para reagendar en 1 solo clic.',
    icon: 'ri-close-circle-fill',
    color: 'rose',
    metaTemplateName: 'cancelacion_cita_flow',
    interactiveFeature: 'Botón nativo [Reservar Cita] para recuperar al paciente',
  },
  {
    id: 'slot_recovery',
    title: 'Hueco Libre / Adelanto Cita',
    badge: 'Anti-Huecos IA',
    category: 'retention',
    description: 'Ofrece a pacientes con citas lejanas un hueco que se ha liberado antes por cancelación.',
    icon: 'ri-flashlight-fill',
    color: 'purple',
    metaTemplateName: 'adelanto_cita_prioritaria',
    interactiveFeature: 'Botones [Sí, adelantar cita] y [Mantener mi cita]',
  },
  {
    id: 'review',
    title: 'Solicitud Reseña Google',
    badge: 'Reputación 5★',
    category: 'retention',
    description: 'Solicita valoración tras la visita con enlace directo al perfil de Google Reviews de la clínica.',
    icon: 'ri-star-fill',
    color: 'amber',
    metaTemplateName: 'resena_google_post_visita',
    interactiveFeature: 'Botón URL directo a Google Reviews',
  },
  {
    id: 'manage',
    title: 'Flow Gestionar / Reagendar',
    badge: 'Flow Interactivo',
    category: 'flows',
    description: 'Envía el menú oficial de autogestión para que el paciente consulte o cambie sus citas.',
    icon: 'ri-tools-fill',
    color: 'blue',
    metaTemplateName: 'modificar_cita_dentok_solcitud',
    interactiveFeature: 'Botón nativo [Gestionar Cita]',
  },
];

interface TemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialType?: TemplateType;
  patientPhone: string;
  patientName: string;
  nextAppointment?: {
    id_cita?: number;
    fecha?: string;
    hora?: string;
    motivo?: string;
    doctor?: string;
    estado?: string;
  } | null;
  onSend: (type: TemplateType, customDetails: any) => Promise<boolean>;
  sending: boolean;
}

export default function TemplateModal({
  isOpen,
  onClose,
  initialType = 'reminder_24h',
  patientPhone,
  patientName,
  nextAppointment,
  onSend,
  sending,
}: TemplateModalProps) {
  const [selectedType, setSelectedType] = useState<TemplateType>(initialType);
  const [activeCategory, setActiveCategory] = useState<'all' | 'flows' | 'appointments' | 'retention'>('all');

  // Form state
  const [formName, setFormName] = useState(patientName || '');
  const [formDate, setFormDate] = useState('');
  const [formTime, setFormTime] = useState('10:00');
  const [formDoctor, setFormDoctor] = useState('Dr. Jose');
  const [formService, setFormService] = useState('Consulta General');
  const [formNewDate, setFormNewDate] = useState('');
  const [formNewTime, setFormNewTime] = useState('11:00');

  useEffect(() => {
    if (initialType) {
      setSelectedType(initialType);
    }
  }, [initialType, isOpen]);

  useEffect(() => {
    // Rellenar datos por defecto a partir del paciente y su próxima cita
    setFormName(patientName || 'Paciente');

    if (nextAppointment && nextAppointment.fecha) {
      let f = nextAppointment.fecha;
      let h = nextAppointment.hora || '10:00';
      if (f.includes('T')) {
        const [d, t] = f.split('T');
        f = d;
        h = t.slice(0, 5);
      }
      setFormDate(f);
      setFormTime(h);
      if (nextAppointment.doctor) setFormDoctor(nextAppointment.doctor);
      if (nextAppointment.motivo) setFormService(nextAppointment.motivo);
    } else {
      // Fecha de mañana por defecto
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      setFormDate(tomorrow.toLocaleDateString('es-ES'));
      setFormTime('10:00');
    }

    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 2);
    setFormNewDate(nextWeek.toLocaleDateString('es-ES'));
    setFormNewTime('11:00');
  }, [patientName, nextAppointment, isOpen]);

  if (!isOpen) return null;

  const currentTemplate = TEMPLATE_OPTIONS.find((t) => t.id === selectedType) || TEMPLATE_OPTIONS[0];

  const filteredTemplates = TEMPLATE_OPTIONS.filter((t) => {
    if (activeCategory === 'all') return true;
    return t.category === activeCategory;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await onSend(selectedType, {
      patientName: formName,
      date: formDate,
      time: formTime,
      doctor: formDoctor,
      service: formService,
      newDate: formNewDate,
      newTime: formNewTime,
      origDate: formDate,
      origTime: formTime,
    });
    if (success) {
      onClose();
    }
  };

  // Generador de vista previa de WhatsApp
  const renderPreview = () => {
    switch (selectedType) {
      case 'booking':
        return (
          <div className="space-y-2">
            <p className="text-slate-800">
              👋 ¡Hola! Te compartimos el enlace oficial para reservar tu cita en <b>Clínica ClinicNova</b>.
            </p>
            <p className="text-slate-600 text-xs">
              Horario: L-V 08:00-14:00 / 16:00-21:00
            </p>
            <div className="pt-2 border-t border-slate-200 mt-2">
              <div className="w-full py-1.5 px-3 bg-emerald-50 text-emerald-700 text-center rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 border border-emerald-200">
                <i className="ri-calendar-check-fill"></i> Reservar Cita
              </div>
            </div>
          </div>
        );

      case 'reminder_24h':
        return (
          <div className="space-y-2">
            <p className="text-slate-800">
              Hola <b>{formName || 'Paciente'}</b>, te recordamos tu cita programada para mañana en <b>Clínica ClinicNova</b>:
            </p>
            <div className="bg-slate-50 p-2 rounded-lg border border-slate-100 text-xs space-y-1">
              <div>📅 <b>Fecha:</b> {formDate || 'Mañana'}</div>
              <div>⏰ <b>Hora:</b> {formTime || '10:00'} h</div>
              <div>👨‍⚕️ <b>Especialista:</b> {formDoctor || 'Dr. Jose'}</div>
            </div>
            <p className="text-slate-600 text-xs">
              Por favor, pulsa el botón abajo para confirmar tu asistencia a la consulta. ¡Te esperamos!
            </p>
            <div className="pt-2 border-t border-slate-200 mt-2 space-y-1.5">
              <div className="w-full py-1.5 px-3 bg-emerald-600 text-white text-center rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 shadow-2xs">
                <i className="ri-check-line"></i> Confirmar Asistencia
              </div>
              <div className="w-full py-1.5 px-3 bg-slate-100 text-slate-700 text-center rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 border border-slate-200">
                <i className="ri-edit-line"></i> Modificar Cita
              </div>
            </div>
          </div>
        );

      case 'confirmation':
        return (
          <div className="space-y-2">
            <p className="text-slate-800">
              ¡Hola <b>{formName || 'Paciente'}</b>! 👋 Te confirmamos que tu cita en <b>Clínica ClinicNova</b> ha sido agendada con éxito:
            </p>
            <div className="bg-emerald-50/60 p-2 rounded-lg border border-emerald-100 text-xs space-y-1">
              <div>📅 <b>Fecha:</b> {formDate || 'Día programado'}</div>
              <div>⏰ <b>Hora:</b> {formTime || '10:00'}</div>
              <div>👨‍⚕️ <b>Consulta:</b> {formService || 'Consulta General'}</div>
            </div>
            <p className="text-slate-600 text-xs">
              📍 Te esperamos en nuestra clínica. Si necesitas modificarla o tienes alguna duda, puedes responder directamente a este WhatsApp.
            </p>
          </div>
        );

      case 'modification':
        return (
          <div className="space-y-2">
            <p className="text-slate-800">
              ¡Hola <b>{formName || 'Paciente'}</b>! 🔄 Tu cita en <b>Clínica ClinicNova</b> ha sido modificada con éxito:
            </p>
            <div className="bg-sky-50/70 p-2 rounded-lg border border-sky-100 text-xs space-y-1">
              <div>📅 <b>Nueva Fecha:</b> {formDate || 'Nueva fecha'}</div>
              <div>⏰ <b>Nueva Hora:</b> {formTime || '10:00'}</div>
              <div>👨‍⚕️ <b>Consulta:</b> {formService || 'Tratamiento'}</div>
            </div>
            <p className="text-slate-600 text-xs">
              Tu agenda ha sido actualizada en nuestro sistema. Si necesitas realizar cualquier otro cambio, pulsa el botón abajo 👇
            </p>
            <div className="pt-2 border-t border-slate-200 mt-2">
              <div className="w-full py-1.5 px-3 bg-sky-50 text-sky-700 text-center rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 border border-sky-200">
                <i className="ri-repeat-line"></i> Gestionar Cita
              </div>
            </div>
          </div>
        );

      case 'cancellation':
        return (
          <div className="space-y-2">
            <p className="text-slate-800">
              ¡Hola <b>{formName || 'Paciente'}</b>! ❌ Te confirmamos que tu cita del <b>{formDate || 'día programado'}</b> a las <b>{formTime || '10:00'}</b> en <b>Clínica ClinicNova</b> ha sido cancelada correctamente.
            </p>
            <p className="text-slate-600 text-xs">
              Si deseas reagendarla para otro día, pulsa el botón de abajo para reservar tu nuevo turno en un instante 👇
            </p>
            <div className="pt-2 border-t border-slate-200 mt-2">
              <div className="w-full py-1.5 px-3 bg-emerald-600 text-white text-center rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 shadow-2xs">
                <i className="ri-calendar-event-fill"></i> Reservar Cita
              </div>
            </div>
          </div>
        );

      case 'slot_recovery':
        return (
          <div className="space-y-2">
            <p className="text-slate-800">
              ¡Hola <b>{formName || 'Paciente'}</b>! ⚡ Tenemos un hueco disponible anticipado en <b>Clínica ClinicNova</b> con <b>{formDoctor || 'el especialista'}</b> el <b>{formNewDate || 'Nueva fecha'}</b> a las <b>{formNewTime || '11:00'}</b>.
            </p>
            <p className="text-slate-600 text-xs">
              ¿Deseas adelantar tu cita programada?
            </p>
            <div className="pt-2 border-t border-slate-200 mt-2 space-y-1.5">
              <div className="w-full py-1.5 px-3 bg-purple-600 text-white text-center rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 shadow-2xs">
                <i className="ri-flashlight-line"></i> Sí, adelantar cita
              </div>
              <div className="w-full py-1.5 px-3 bg-slate-100 text-slate-700 text-center rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 border border-slate-200">
                Mantener mi cita actual
              </div>
            </div>
          </div>
        );

      case 'review':
        return (
          <div className="space-y-2">
            <p className="text-slate-800">
              ⭐ ¡Hola <b>{formName || 'Paciente'}</b>! Gracias por visitarnos en <b>Clínica ClinicNova</b>.
            </p>
            <p className="text-slate-600 text-xs">
              ¿Nos dejarías una valoración rápida en Google? Tu opinión ayuda muchísimo a otros pacientes:
            </p>
            <div className="pt-2 border-t border-slate-200 mt-2">
              <div className="w-full py-1.5 px-3 bg-amber-500 text-white text-center rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 shadow-2xs">
                <i className="ri-google-fill"></i> Dejar mi reseña en Google
              </div>
            </div>
          </div>
        );

      case 'manage':
        return (
          <div className="space-y-2">
            <p className="text-slate-800">
              Gestiona aquí tu cita con <b>Clínica ClinicNova</b> de forma inmediata 👇
            </p>
            <div className="pt-2 border-t border-slate-200 mt-2">
              <div className="w-full py-1.5 px-3 bg-sky-50 text-sky-700 text-center rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 border border-sky-200">
                <i className="ri-repeat-line"></i> Gestionar Cita
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="relative w-full max-w-4xl bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header Modal */}
        <div className="px-5 py-4 bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 text-white flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-400 text-xl shadow-xs">
              <i className="ri-whatsapp-line"></i>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  Lanzador de Plantillas & Flows Meta
                </h3>
                <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-400/30">
                  <i className="ri-shield-check-fill text-emerald-400"></i> Homologadas
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Para: <b className="text-white">{patientName}</b> ({patientPhone}) · Bypass ventana 24h
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all cursor-pointer"
          >
            <i className="ri-close-line text-lg"></i>
          </button>
        </div>

        {/* Categories Bar */}
        <div className="px-5 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center gap-2 overflow-x-auto scrollbar-none flex-shrink-0">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mr-1 hidden sm:inline">
            Filtrar:
          </span>
          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeCategory === 'all'
                ? 'bg-slate-900 text-white shadow-2xs'
                : 'bg-white text-slate-600 hover:bg-slate-200/70 border border-slate-200'
            }`}
          >
            Todas ({TEMPLATE_OPTIONS.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveCategory('appointments')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeCategory === 'appointments'
                ? 'bg-amber-600 text-white shadow-2xs'
                : 'bg-white text-slate-600 hover:bg-slate-200/70 border border-slate-200'
            }`}
          >
            <i className="ri-calendar-check-line"></i> Recordatorios & Citas
          </button>
          <button
            type="button"
            onClick={() => setActiveCategory('flows')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeCategory === 'flows'
                ? 'bg-emerald-600 text-white shadow-2xs'
                : 'bg-white text-slate-600 hover:bg-slate-200/70 border border-slate-200'
            }`}
          >
            <i className="ri-apps-2-fill"></i> Flows Interactivos
          </button>
          <button
            type="button"
            onClick={() => setActiveCategory('retention')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeCategory === 'retention'
                ? 'bg-purple-600 text-white shadow-2xs'
                : 'bg-white text-slate-600 hover:bg-slate-200/70 border border-slate-200'
            }`}
          >
            <i className="ri-flashlight-line"></i> Anti-Huecos & Reseñas
          </button>
        </div>

        {/* Body Modal: 2 Columnas (Selector / Form + Vista Previa WhatsApp) */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Columna Izquierda: Grid de Selección + Formulario */}
          <div className="lg:col-span-7 space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                1. Selecciona la Plantilla o Flow Oficial:
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {filteredTemplates.map((t) => {
                  const isSelected = selectedType === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setSelectedType(t.id)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer relative ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-50/50 ring-2 ring-emerald-500/20 shadow-xs'
                          : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <div className="flex items-center gap-2">
                          <div
                            className={`w-7 h-7 rounded-lg flex items-center justify-center text-sm ${
                              isSelected
                                ? 'bg-emerald-600 text-white'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            <i className={t.icon}></i>
                          </div>
                          <span className="text-xs font-bold text-slate-900 leading-tight">
                            {t.title}
                          </span>
                        </div>
                        {isSelected && (
                          <i className="ri-checkbox-circle-fill text-emerald-600 text-base"></i>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 line-clamp-2 mt-1 leading-snug">
                        {t.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Formulario de Variables */}
            <form id="templateForm" onSubmit={handleSubmit} className="space-y-3 pt-3 border-t border-slate-200">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  2. Parámetros de la Plantilla:
                </label>
                {nextAppointment && (
                  <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    ✓ Datos autocompletados de cita activa
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Nombre Paciente */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Nombre del Paciente:
                  </label>
                  <input
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    required
                    className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 focus:outline-none"
                    placeholder="Ej. Juan Pérez"
                  />
                </div>

                {/* Especialista / Doctor */}
                {selectedType !== 'review' && selectedType !== 'booking' && (
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Doctor / Especialista:
                    </label>
                    <input
                      type="text"
                      value={formDoctor}
                      onChange={(e) => setFormDoctor(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 focus:outline-none"
                      placeholder="Ej. Dr. Jose"
                    />
                  </div>
                )}

                {/* Fecha */}
                {selectedType !== 'booking' && selectedType !== 'manage' && selectedType !== 'review' && (
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Fecha de Cita:
                    </label>
                    <input
                      type="text"
                      value={formDate}
                      onChange={(e) => setFormDate(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 focus:outline-none"
                      placeholder="DD/MM/AAAA o Mañana"
                    />
                  </div>
                )}

                {/* Hora */}
                {selectedType !== 'booking' && selectedType !== 'manage' && selectedType !== 'review' && (
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Hora de Cita:
                    </label>
                    <input
                      type="text"
                      value={formTime}
                      onChange={(e) => setFormTime(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 focus:outline-none"
                      placeholder="Ej. 10:00"
                    />
                  </div>
                )}

                {/* Servicio / Consulta */}
                {(selectedType === 'confirmation' || selectedType === 'modification') && (
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Tratamiento o Servicio:
                    </label>
                    <input
                      type="text"
                      value={formService}
                      onChange={(e) => setFormService(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 focus:outline-none"
                      placeholder="Ej. Limpieza Dental, Implante, Revisión"
                    />
                  </div>
                )}

                {/* Adelanto de Cita (Variables extra) */}
                {selectedType === 'slot_recovery' && (
                  <>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        Nueva Fecha Adelantada:
                      </label>
                      <input
                        type="text"
                        value={formNewDate}
                        onChange={(e) => setFormNewDate(e.target.value)}
                        className="w-full text-xs px-3 py-2 bg-purple-50 border border-purple-200 rounded-xl focus:bg-white focus:border-purple-500 focus:outline-none"
                        placeholder="Ej. Mañana"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        Nueva Hora Disponible:
                      </label>
                      <input
                        type="text"
                        value={formNewTime}
                        onChange={(e) => setFormNewTime(e.target.value)}
                        className="w-full text-xs px-3 py-2 bg-purple-50 border border-purple-200 rounded-xl focus:bg-white focus:border-purple-500 focus:outline-none"
                        placeholder="Ej. 11:00"
                      />
                    </div>
                  </>
                )}
              </div>
            </form>
          </div>

          {/* Columna Derecha: Simulación Móvil WhatsApp en Vivo */}
          <div className="lg:col-span-5 flex flex-col">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              3. Vista Previa en WhatsApp del Paciente:
            </label>

            <div className="flex-1 bg-slate-100 rounded-2xl p-3 border border-slate-200 flex flex-col justify-between"
              style={{
                backgroundImage: 'radial-gradient(rgba(0, 0, 0, 0.05) 1px, transparent 0)',
                backgroundSize: '16px 16px',
              }}
            >
              {/* WhatsApp Message Bubble */}
              <div className="max-w-[95%] bg-white rounded-2xl rounded-tl-xs p-3.5 shadow-sm border border-slate-200/80 text-xs text-slate-800 space-y-2 relative">
                <div className="flex items-center justify-between text-[10px] text-emerald-700 font-bold pb-1 border-b border-slate-100">
                  <span className="flex items-center gap-1">
                    <i className="ri-shield-check-fill text-emerald-600"></i> Mensaje Oficial Verificado
                  </span>
                  <span className="text-slate-400 font-mono">Meta WABA</span>
                </div>

                {renderPreview()}

                <div className="flex items-center justify-end gap-1 text-[10px] text-slate-400 pt-1">
                  <span>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  <i className="ri-check-double-line text-emerald-600 text-xs"></i>
                </div>
              </div>

              {/* Ficha Técnica Meta */}
              <div className="mt-3 p-3 bg-white/90 backdrop-blur-xs rounded-xl border border-slate-200 text-[11px] text-slate-600 space-y-1">
                <div className="flex items-center justify-between font-semibold text-slate-900">
                  <span>Plantilla Meta:</span>
                  <code className="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded text-emerald-700 font-bold">
                    {currentTemplate.metaTemplateName}
                  </code>
                </div>
                <div className="text-[10px] text-slate-500">
                  ✨ <b>Interacción:</b> {currentTemplate.interactiveFeature}
                </div>
                <div className="text-[10px] text-emerald-700 font-medium">
                  ✓ Al enviar esta plantilla, el bot volverá a responder automáticamente cuando el paciente pulse un botón.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Acciones */}
        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between flex-shrink-0">
          <button
            type="button"
            onClick={onClose}
            disabled={sending}
            className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-200/70 border border-slate-200 transition-all cursor-pointer"
          >
            Cancelar
          </button>

          <button
            type="submit"
            form="templateForm"
            disabled={sending}
            className="px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white flex items-center gap-2 shadow-md transition-all cursor-pointer"
          >
            {sending ? (
              <>
                <i className="ri-loader-4-line text-sm animate-spin"></i>
                <span>Enviando por WhatsApp...</span>
              </>
            ) : (
              <>
                <i className="ri-send-plane-fill text-sm"></i>
                <span>🚀 Enviar Plantilla Oficial por WhatsApp</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
