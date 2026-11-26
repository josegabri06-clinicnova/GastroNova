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
    id: 'reminder_24h',
    title: 'Reconfirmación Anti-No-Show (3h)',
    badge: 'Botones Interactivos',
    category: 'appointments',
    description: 'Enviada automáticamente 3 horas antes del servicio con botones directos para confirmar asistencia o liberar mesa.',
    icon: 'ri-alarm-warning-fill',
    color: 'amber',
    metaTemplateName: 'reconfirmacion_mesa_3h',
    interactiveFeature: 'Botones [Sí, confirmamos] y [Liberar mesa]',
  },
  {
    id: 'confirmation',
    title: 'Confirmación Reserva de Mesa',
    badge: 'Plantilla Oficial',
    category: 'appointments',
    description: 'Notificación oficial de mesa reservada con número de comensales, fecha, hora y zona asignada.',
    icon: 'ri-checkbox-circle-fill',
    color: 'emerald',
    metaTemplateName: 'reserva_mesa_confirmacion',
    interactiveFeature: 'Resumen completo de reserva oficial',
  },
  {
    id: 'booking',
    title: 'Bienvenida & Carta Gastronómica',
    badge: 'Carta Interactiva',
    category: 'flows',
    description: 'Presenta la carta de temporada del restaurante y permite reservar mesa sin salir de WhatsApp.',
    icon: 'ri-restaurant-2-fill',
    color: 'emerald',
    metaTemplateName: 'bienvenida_carta_reservas',
    interactiveFeature: 'Botones [Reservar Mesa] y [Ver Carta / Menú]',
  },
  {
    id: 'modification',
    title: 'Modificación de Reserva',
    badge: 'Gestión Sala',
    category: 'appointments',
    description: 'Notifica cambios de fecha, turno, hora o número de comensales acordados con sala.',
    icon: 'ri-repeat-line',
    color: 'sky',
    metaTemplateName: 'modificacion_reserva_mesa',
    interactiveFeature: 'Actualización automática en plano de sala',
  },
  {
    id: 'cancellation',
    title: 'Cancelación y Liberación',
    badge: 'Liberar Mesa',
    category: 'appointments',
    description: 'Confirma la anulación de la reserva y libera la mesa física de inmediato en el plano 2.5D.',
    icon: 'ri-close-circle-fill',
    color: 'rose',
    metaTemplateName: 'cancelacion_reserva_mesa',
    interactiveFeature: 'Liberación de mesa en tiempo real',
  },
  {
    id: 'slot_recovery',
    title: 'Mesa Liberada de Última Hora',
    badge: 'Lista de Espera',
    category: 'retention',
    description: 'Ofrece a comensales en lista de espera una mesa que se acaba de liberar por cancelación.',
    icon: 'ri-flashlight-fill',
    color: 'purple',
    metaTemplateName: 'adelanto_mesa_prioritaria',
    interactiveFeature: 'Botones [Aceptar mesa] y [Mantener búsqueda]',
  },
  {
    id: 'review',
    title: 'Solicitud Reseña Google',
    badge: 'Reputación 5★',
    category: 'retention',
    description: 'Solicita valoración tras el servicio con enlace directo a la ficha del restaurante en Google Maps.',
    icon: 'ri-star-fill',
    color: 'amber',
    metaTemplateName: 'resena_google_restaurante',
    interactiveFeature: 'Botón directo a Google Reviews',
  },
  {
    id: 'manage',
    title: 'Mis Reservas Activas',
    badge: 'Autogestión',
    category: 'flows',
    description: 'Envía al comensal sus mesas activas para que pueda consultar o reconfirmar.',
    icon: 'ri-tools-fill',
    color: 'blue',
    metaTemplateName: 'mis_reservas_comensal',
    interactiveFeature: 'Botón nativo [Ver Mis Reservas]',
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
              👋 ¡Hola! Te compartimos el enlace oficial para reservar tu mesa en <b>Restaurante Piloto Madrid</b>.
            </p>
            <p className="text-slate-600 text-xs">
              Horario: Comidas 13:30-16:30 / Cenas 20:30-23:30
            </p>
            <div className="pt-2 border-t border-slate-200 mt-2">
              <div className="w-full py-1.5 px-3 bg-emerald-50 text-emerald-700 text-center rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 border border-emerald-200">
                <i className="ri-restaurant-2-fill"></i> Reservar Mesa
              </div>
            </div>
          </div>
        );

      case 'reminder_24h':
        return (
          <div className="space-y-2">
            <p className="text-slate-800">
              Hola <b>{formName || 'Comensal'}</b>, te recordamos tu reserva de mesa programada para hoy en <b>Restaurante Piloto Madrid</b>:
            </p>
            <div className="bg-slate-50 p-2 rounded-lg border border-slate-100 text-xs space-y-1">
              <div>📅 <b>Fecha:</b> {formDate || 'Hoy'}</div>
              <div>⏰ <b>Hora:</b> {formTime || '21:30'} h</div>
              <div>🍽️ <b>Mesa:</b> {formDoctor || 'Mesa 4 pax (Sala)'}</div>
            </div>
            <p className="text-slate-600 text-xs">
              Protocolo Anti-No-Show: Por favor, confirma tu asistencia para mantener la mesa reservada. ¡Os esperamos!
            </p>
            <div className="pt-2 border-t border-slate-200 mt-2 space-y-1.5">
              <div className="w-full py-1.5 px-3 bg-emerald-600 text-white text-center rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 shadow-2xs">
                <i className="ri-check-line"></i> Confirmar Mesa (3h)
              </div>
              <div className="w-full py-1.5 px-3 bg-slate-100 text-slate-700 text-center rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 border border-slate-200">
                <i className="ri-close-circle-line"></i> Liberar Mesa
              </div>
            </div>
          </div>
        );

      case 'confirmation':
        return (
          <div className="space-y-2">
            <p className="text-slate-800">
              ¡Hola <b>{formName || 'Comensal'}</b>! 👋 Te confirmamos que tu reserva en <b>Restaurante Piloto Madrid</b> ha sido confirmada con éxito:
            </p>
            <div className="bg-emerald-50/60 p-2 rounded-lg border border-emerald-100 text-xs space-y-1">
              <div>📅 <b>Fecha:</b> {formDate || 'Día programado'}</div>
              <div>⏰ <b>Hora:</b> {formTime || '21:30'} h</div>
              <div>🍽️ <b>Zona:</b> {formService || 'Sala Principal'}</div>
            </div>
            <p className="text-slate-600 text-xs">
              📍 Gran Vía, 42. Si tienes algún cambio de comensales o alérgenos, puedes responder directamente a este WhatsApp.
            </p>
          </div>
        );

      case 'modification':
        return (
          <div className="space-y-2">
            <p className="text-slate-800">
              ¡Hola <b>{formName || 'Comensal'}</b>! 🔄 Tu reserva en <b>Restaurante Piloto Madrid</b> ha sido modificada con éxito:
            </p>
            <div className="bg-sky-50/70 p-2 rounded-lg border border-sky-100 text-xs space-y-1">
              <div>📅 <b>Nueva Fecha:</b> {formDate || 'Nueva fecha'}</div>
              <div>⏰ <b>Nueva Hora:</b> {formTime || '21:30'} h</div>
              <div>🍽️ <b>Zona:</b> {formService || 'Sala / Terraza'}</div>
            </div>
            <p className="text-slate-600 text-xs">
              Tu reserva ha sido actualizada en nuestro plano de sala. Si necesitas otro cambio, pulsa abajo 👇
            </p>
            <div className="pt-2 border-t border-slate-200 mt-2">
              <div className="w-full py-1.5 px-3 bg-sky-50 text-sky-700 text-center rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 border border-sky-200">
                <i className="ri-repeat-line"></i> Gestionar Reserva
              </div>
            </div>
          </div>
        );

      case 'cancellation':
        return (
          <div className="space-y-2">
            <p className="text-slate-800">
              ¡Hola <b>{formName || 'Comensal'}</b>! ❌ Te confirmamos que tu reserva del <b>{formDate || 'día programado'}</b> a las <b>{formTime || '21:30'}</b> en <b>Restaurante Piloto Madrid</b> ha sido cancelada correctamente.
            </p>
            <p className="text-slate-600 text-xs">
              La mesa ha sido liberada. Si deseas reservar para otro día, pulsa el botón de abajo 👇
            </p>
            <div className="pt-2 border-t border-slate-200 mt-2">
              <div className="w-full py-1.5 px-3 bg-emerald-600 text-white text-center rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 shadow-2xs">
                <i className="ri-calendar-event-fill"></i> Reservar Nueva Fecha
              </div>
            </div>
          </div>
        );

      case 'slot_recovery':
        return (
          <div className="space-y-2">
            <p className="text-slate-800">
              ¡Hola <b>{formName || 'Comensal'}</b>! ⚡ Se ha liberado una mesa en <b>Restaurante Piloto Madrid</b> para el <b>{formNewDate || 'Hoy'}</b> en el turno de las <b>{formNewTime || '21:30'}</b> h.
            </p>
            <p className="text-slate-600 text-xs">
              ¿Deseas quedarte con esta mesa liberada?
            </p>
            <div className="pt-2 border-t border-slate-200 mt-2 space-y-1.5">
              <div className="w-full py-1.5 px-3 bg-purple-600 text-white text-center rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 shadow-2xs">
                <i className="ri-flashlight-line"></i> Sí, confirmar esta mesa
              </div>
              <div className="w-full py-1.5 px-3 bg-slate-100 text-slate-700 text-center rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 border border-slate-200">
                No, mantener en lista
              </div>
            </div>
          </div>
        );

      case 'review':
        return (
          <div className="space-y-2">
            <p className="text-slate-800">
              ⭐ ¡Hola <b>{formName || 'Comensal'}</b>! Gracias por visitarnos en <b>Restaurante Piloto Madrid</b>.
            </p>
            <p className="text-slate-600 text-xs">
              ¿Cómo fue tu experiencia gastronómica? Tu valoración en Google nos ayuda muchísimo:
            </p>
            <div className="pt-2 border-t border-slate-200 mt-2">
              <div className="w-full py-1.5 px-3 bg-amber-500 text-white text-center rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 shadow-2xs">
                <i className="ri-google-fill"></i> Dejar reseña en Google
              </div>
            </div>
          </div>
        );

      case 'manage':
        return (
          <div className="space-y-2">
            <p className="text-slate-800">
              Gestiona aquí tu reserva en <b>Restaurante Piloto Madrid</b> de forma inmediata 👇
            </p>
            <div className="pt-2 border-t border-slate-200 mt-2">
              <div className="w-full py-1.5 px-3 bg-sky-50 text-sky-700 text-center rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 border border-sky-200">
                <i className="ri-repeat-line"></i> Gestionar Reserva
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="relative w-full max-w-4xl bg-white rounded-xl shadow-2xl border border-[#E5E7EB] overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header Modal */}
        <div className="px-5 py-4 bg-white border-b border-[#E5E7EB] text-[#18181B] flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#EEF2F9] text-[#183B6B] flex items-center justify-center text-lg">
              <i className="ri-mail-send-line"></i>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-semibold text-[#18181B] tracking-tight">
                  Plantillas oficiales de WhatsApp
                </h3>
              </div>
              <p className="text-xs text-[#71717A]">
                Para: <span className="font-semibold text-[#18181B]">{patientName}</span> ({patientPhone})
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg text-[#71717A] hover:text-[#18181B] hover:bg-[#F4F5F7] flex items-center justify-center transition-all cursor-pointer"
          >
            <i className="ri-close-line text-lg"></i>
          </button>
        </div>

        {/* Categories Bar */}
        <div className="px-5 py-2.5 bg-[#FBFBFA] border-b border-[#E5E7EB] flex items-center gap-2 overflow-x-auto scrollbar-none flex-shrink-0">
          <span className="text-xs font-medium text-[#71717A] mr-1 hidden sm:inline">
            Filtrar:
          </span>
          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            className={`px-3 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
              activeCategory === 'all'
                ? 'bg-[#183B6B] text-white'
                : 'bg-white text-[#52525B] hover:bg-[#E5E7EB] border border-[#E5E7EB]'
            }`}
          >
            Todas ({TEMPLATE_OPTIONS.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveCategory('appointments')}
            className={`px-3 py-1 rounded-md text-xs font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
              activeCategory === 'appointments'
                ? 'bg-[#183B6B] text-white'
                : 'bg-white text-[#52525B] hover:bg-[#E5E7EB] border border-[#E5E7EB]'
            }`}
          >
            <i className="ri-calendar-check-line"></i> Confirmación y llegada
          </button>
          <button
            type="button"
            onClick={() => setActiveCategory('flows')}
            className={`px-3 py-1 rounded-md text-xs font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
              activeCategory === 'flows'
                ? 'bg-[#183B6B] text-white'
                : 'bg-white text-[#52525B] hover:bg-[#E5E7EB] border border-[#E5E7EB]'
            }`}
          >
            <i className="ri-apps-2-fill"></i> Reserva interactiva
          </button>
          <button
            type="button"
            onClick={() => setActiveCategory('retention')}
            className={`px-3 py-1 rounded-md text-xs font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
              activeCategory === 'retention'
                ? 'bg-[#183B6B] text-white'
                : 'bg-white text-[#52525B] hover:bg-[#E5E7EB] border border-[#E5E7EB]'
            }`}
          >
            <i className="ri-flashlight-line"></i> Mesas liberadas
          </button>
        </div>

        {/* Body Modal: 2 Columnas (Selector / Form + Vista Previa WhatsApp) */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Columna Izquierda: Grid de Selección + Formulario */}
          <div className="lg:col-span-7 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#18181B] uppercase tracking-wider mb-2">
                1. Selecciona la plantilla:
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {filteredTemplates.map((t) => {
                  const isSelected = selectedType === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setSelectedType(t.id)}
                      className={`p-3 rounded-lg border text-left transition-all cursor-pointer relative ${
                        isSelected
                          ? 'border-[#183B6B] bg-[#EEF2F9]/40 ring-1 ring-[#183B6B]'
                          : 'border-[#E5E7EB] bg-white hover:border-[#D1D5DB] hover:bg-[#FBFBFA]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <div className="flex items-center gap-2">
                          <div
                            className={`w-7 h-7 rounded-md flex items-center justify-center text-xs ${
                              isSelected
                                ? 'bg-[#183B6B] text-white'
                                : 'bg-[#F4F5F7] text-[#52525B]'
                            }`}
                          >
                            <i className={t.icon}></i>
                          </div>
                          <span className="text-xs font-semibold text-[#18181B] leading-tight">
                            {t.title}
                          </span>
                        </div>
                        {isSelected && (
                          <i className="ri-checkbox-circle-fill text-[#183B6B] text-sm"></i>
                        )}
                      </div>
                      <p className="text-xs text-[#71717A] line-clamp-2 mt-1 leading-snug">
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

            <div className="flex-1 bg-[#FBFBFA] rounded-xl p-4 border border-[#E5E7EB] flex flex-col justify-between">
              {/* WhatsApp Message Bubble */}
              <div className="max-w-[95%] bg-white rounded-xl rounded-tl-xs p-4 border border-[#E5E7EB] text-xs text-[#18181B] space-y-2 relative">
                <div className="flex items-center justify-between text-[11px] text-[#183B6B] font-medium pb-1.5 border-b border-[#F4F5F7]">
                  <span className="flex items-center gap-1">
                    <i className="ri-shield-check-line text-emerald-600"></i> Mensaje oficial verificado
                  </span>
                  <span className="text-[#A1A1AA] font-mono text-[10px]">WhatsApp</span>
                </div>

                {renderPreview()}

                <div className="flex items-center justify-end gap-1 text-[10px] text-[#A1A1AA] pt-1">
                  <span>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  <i className="ri-check-double-line text-emerald-600 text-xs"></i>
                </div>
              </div>

              {/* Ficha Técnica */}
              <div className="mt-3 p-3 bg-white rounded-lg border border-[#E5E7EB] text-xs text-[#52525B] space-y-1">
                <div className="flex items-center justify-between font-medium text-[#18181B]">
                  <span>Identificador oficial:</span>
                  <code className="text-[11px] bg-[#F4F5F7] px-1.5 py-0.5 rounded text-[#183B6B] font-mono">
                    {currentTemplate.metaTemplateName}
                  </code>
                </div>
                <div className="text-xs text-[#71717A]">
                  Botones y opciones: {currentTemplate.interactiveFeature}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Acciones */}
        <div className="px-5 py-3.5 bg-white border-t border-[#E5E7EB] flex items-center justify-between flex-shrink-0">
          <button
            type="button"
            onClick={onClose}
            disabled={sending}
            className="px-4 py-2 rounded-lg text-xs font-medium text-[#52525B] hover:bg-[#F4F5F7] border border-[#E5E7EB] transition-all cursor-pointer"
          >
            Cancelar
          </button>

          <button
            type="submit"
            form="templateForm"
            disabled={sending}
            className="px-5 py-2 rounded-lg text-xs font-medium bg-[#183B6B] hover:bg-[#122D52] disabled:opacity-50 text-white flex items-center gap-2 transition-all cursor-pointer"
          >
            {sending ? (
              <>
                <i className="ri-loader-4-line text-sm animate-spin"></i>
                <span>Enviando...</span>
              </>
            ) : (
              <>
                <i className="ri-send-plane-2-line text-xs"></i>
                <span>Enviar plantilla oficial</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
