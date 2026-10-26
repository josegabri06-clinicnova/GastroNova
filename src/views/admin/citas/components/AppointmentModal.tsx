import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { estadosCita } from '../../../../mocks/citas';
import { useDoctorSession } from '../../../../context/DoctorSessionContext';
import Patient360Drawer from '../../pacientes/components/Patient360Drawer';

interface AppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (appointment: any) => void;
  onStatusChange?: (appointmentId: string, newStatus: string) => void;
  appointment?: any;
  doctores?: any[];
}

export default function AppointmentModal({
  isOpen,
  onClose,
  onSave,
  onStatusChange,
  appointment,
  doctores = [],
}: AppointmentModalProps) {
  const { isDoctorMode, activeDoctor } = useDoctorSession();
  const [activeTab, setActiveTab] = useState<'details' | 'edit'>('details');
  const [showPatient360, setShowPatient360] = useState(false);

  const defaultDoctores = [
    { id_trabajador: 1, nombre: 'Dr. Jose', displayName: '👨‍⚕️ Dr. Jose', especialidad: 'Odontología General' },
    { id_trabajador: 2, nombre: 'Dr. Manuel', displayName: '👨‍⚕️ Dr. Manuel', especialidad: 'Cirugía e Implantes' },
  ];
  const docList = doctores && doctores.length > 0 ? doctores : defaultDoctores;

  const getTodayStr = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const normalizeStatus = (raw?: string) => {
    if (!raw) return 'Pendiente';
    const s = raw.trim().toLowerCase();
    if (s === 'confirmada' || s === 'confirmed') return 'Confirmada';
    if (s === 'cancelada' || s === 'cancelled') return 'Cancelada';
    if (s === 'completada' || s === 'completed') return 'Completada';
    if (s === 'en consulta' || s === 'en_consulta') return 'En Consulta';
    if (s === 'no show' || s === 'no_show') return 'No Show';
    if (s === 'pendiente' || s === 'pending') return 'Pendiente';
    return raw.charAt(0).toUpperCase() + raw.slice(1);
  };

  // Función para parsear y desinfectar las notas de la cita
  const parseNotes = (raw: string) => {
    if (!raw) {
      return {
        cleanNotes: '',
        tags: [] as string[],
        jsonMeta: null as any,
        slotRecoveryText: null as string | null,
      };
    }

    let clean = raw;
    let jsonMeta: any = null;
    let slotRecoveryText: string | null = null;

    // 1. Extraer JSON de Flow de WhatsApp si existe
    const jsonMatch = raw.match(/\{[\s\S]*?\}/);
    if (jsonMatch) {
      try {
        jsonMeta = JSON.parse(jsonMatch[0]);
        clean = clean.replace(jsonMatch[0], '').trim();
      } catch (e) {
        // No es JSON válido, ignorar
      }
    }

    // 2. Extraer información del Motor Anti-Huecos
    const recoveryRegex = /(?:⚡\s*)?Cita adelantada por Motor Anti-Huecos[^\n|]*/i;
    const matchRecovery = clean.match(recoveryRegex);
    if (matchRecovery) {
      slotRecoveryText = matchRecovery[0].trim();
      clean = clean.replace(matchRecovery[0], '').trim();
    }

    // 3. Extraer tags y tokens de sistema
    const tags: string[] = [];
    if (raw.includes('[48h_sent]')) tags.push('Aviso WhatsApp 48h enviado');
    if (raw.includes('[24h_sent]')) tags.push('Aviso WhatsApp 24h enviado');
    if (raw.includes('[oferta_adelanto_pendiente:')) tags.push('Oferta Anti-Huecos aceptada');

    // 4. Limpiar tokens técnicos, pipes y espacios sobrantes
    clean = clean
      .replace(/\[oferta_adelanto_pendiente:[^\]]+\]/g, '')
      .replace(/\[48h_sent\]/g, '')
      .replace(/\[24h_sent\]/g, '')
      .replace(/\|+/g, '')
      .trim();

    return {
      cleanNotes: clean,
      tags,
      jsonMeta,
      slotRecoveryText,
    };
  };

  const [formData, setFormData] = useState({
    pacienteId: '',
    pacienteNombre: '',
    telefono: '',
    fecha: getTodayStr(),
    hora: '10:00',
    tipo: 'Consulta General',
    estado: 'Confirmada',
    notas: '', // Notas editables limpias
    duracion: 60,
    doctor: 'Dr. Jose',
    id_trabajador: 1,
  });

  // Guardar metadatos originales para no perderlos si se edita
  const [originalMeta, setOriginalMeta] = useState<{
    jsonMatch?: string;
    slotRecoveryText?: string | null;
    tags?: string[];
  }>({});

  const prevIsOpenRef = useRef(false);
  const prevAppointmentIdRef = useRef<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const currentAptId = appointment ? (appointment.id || appointment.id_cita || null) : null;
    const justOpened = isOpen && !prevIsOpenRef.current;
    const aptChanged = isOpen && currentAptId !== prevAppointmentIdRef.current;

    prevIsOpenRef.current = isOpen;
    prevAppointmentIdRef.current = currentAptId;

    // Solo inicializar cuando el modal se acaba de abrir o cuando se cambia de cita seleccionada
    if (!isOpen) return;
    if (!justOpened && !aptChanged) return;

    if (appointment) {
      const parsed = parseNotes(appointment.notas || '');
      const matchedByWorkerId = docList.find(d => Number(d.id_trabajador) === Number(appointment.id_trabajador));
      const doctorResolved =
        appointment.doctor ||
        appointment.doctor_name ||
        matchedByWorkerId?.displayName ||
        matchedByWorkerId?.nombre ||
        (appointment.id_trabajador === 2 ? 'Dr. Manuel' : appointment.id_trabajador === 11 ? 'Dr. Jose Gabriel' : 'Dr. Jose');

      const matchedWorker = docList.find(
        d => d.displayName === doctorResolved || d.nombre === doctorResolved || Number(d.id_trabajador) === Number(appointment.id_trabajador)
      );

      setFormData({
        pacienteId: appointment.pacienteId || '',
        pacienteNombre: appointment.pacienteNombre || '',
        telefono: appointment.telefono || '',
        fecha: appointment.fecha || getTodayStr(),
        hora: appointment.hora || '10:00',
        tipo: appointment.tipo || 'Consulta General',
        estado: normalizeStatus(appointment.estado),
        notas: parsed.cleanNotes, // Sólo el texto limpio en el formulario
        duracion: appointment.duracion || 30,
        doctor: doctorResolved,
        id_trabajador: matchedWorker ? matchedWorker.id_trabajador : (appointment.id_trabajador || 1),
      });

      const jsonMatch = (appointment.notas || '').match(/\{[\s\S]*?\}/);
      setOriginalMeta({
        jsonMatch: jsonMatch ? jsonMatch[0] : undefined,
        slotRecoveryText: parsed.slotRecoveryText,
        tags: parsed.tags,
      });

      setActiveTab('details'); // SIEMPRE abrir en Ficha Ejecutiva cuando se hace clic en una cita
    } else {
      const defaultDoc = (isDoctorMode && activeDoctor)
        ? (docList.find(d => Number(d.id_trabajador) === Number(activeDoctor.id_trabajador)) || activeDoctor)
        : docList[0];

      setFormData({
        pacienteId: '',
        pacienteNombre: '',
        telefono: '',
        fecha: getTodayStr(),
        hora: '10:00',
        tipo: 'Consulta General',
        estado: 'Confirmada',
        notas: '',
        duracion: 60,
        doctor: defaultDoc ? (defaultDoc.displayName || defaultDoc.nombre) : 'Dr. Jose',
        id_trabajador: defaultDoc ? defaultDoc.id_trabajador : 1,
      });
      setOriginalMeta({});
      setActiveTab('edit'); // Directo a creación si es cita nueva
    }
  }, [isOpen, appointment]);

  const handleSubmit = async (e?: React.FormEvent | React.MouseEvent) => {
    if (e && typeof e.preventDefault === 'function') {
      e.preventDefault();
    }
    if (!formData.pacienteNombre.trim()) {
      alert('Por favor introduce el nombre del paciente');
      return;
    }
    const cleanDate = formData.fecha ? formData.fecha.trim() : getTodayStr();
    const cleanTime = formData.hora && formData.hora.trim() ? formData.hora.trim() : '10:00';

    // Recomponer notas preservando metadatos técnicos si existían
    let finalNotas = formData.notas.trim();
    const parts: string[] = [];
    if (originalMeta.jsonMatch) parts.push(originalMeta.jsonMatch);
    if (originalMeta.slotRecoveryText) parts.push(`⚡ ${originalMeta.slotRecoveryText.replace(/^⚡\s*/, '')}`);
    if (finalNotas) parts.push(finalNotas);

    const recomposedNotes = parts.length > 0 ? parts.join(' | ') : finalNotas;

    setIsSubmitting(true);
    try {
      await onSave({
        ...formData,
        fecha: cleanDate,
        hora: cleanTime,
        estado: normalizeStatus(formData.estado),
        tipo: formData.tipo || 'Consulta General',
        notas: recomposedNotes,
        doctor: formData.doctor,
        id_trabajador: formData.id_trabajador,
      });
      onClose();
    } catch (err: any) {
      console.error('Error al guardar cita en modal:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const navigate = useNavigate();
  const [isChangingStatus, setIsChangingStatus] = useState<string | null>(null);
  const [sendingReminder, setSendingReminder] = useState(false);
  const [reminderFeedback, setReminderFeedback] = useState<string | null>(null);


  const handleSend48hReminder = async () => {
    if (!formData.telefono) {
      alert('Esta cita no tiene número de teléfono registrado');
      return;
    }
    setSendingReminder(true);
    setReminderFeedback(null);
    try {
      const res = await fetch('/api/citas/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'send_reminder_48h',
          id: appointment?.id || appointment?.id_cita,
          id_cita: appointment?.id || appointment?.id_cita,
          clinicId: appointment?.id_clinica || 1,
          phone: formData.telefono,
          patientName: formData.pacienteNombre,
          date: formData.fecha,
          hora: formData.hora,
          doctor: formData.doctor,
          motivo: formData.tipo,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setReminderFeedback('✅ Mensaje oficial de confirmación enviado con éxito a WhatsApp.');
      } else {
        setReminderFeedback(`❌ Error al enviar: ${data.error || 'Intente de nuevo'}`);
      }
    } catch (e: any) {
      setReminderFeedback(`❌ Error de conexión: ${e.message}`);
    } finally {
      setSendingReminder(false);
    }
  };

  const handleQuickStatusChange = async (newStatus: string) => {
    const normalized = normalizeStatus(newStatus);
    if (normalized === formData.estado && !isChangingStatus) return;

    setIsChangingStatus(normalized);
    setFormData((prev) => ({ ...prev, estado: normalized }));

    try {
      if (appointment && onStatusChange) {
        await onStatusChange(appointment.id, normalized);
      } else {
        await onSave({
          ...formData,
          estado: normalized,
        });
      }
    } catch (err) {
      console.error('Error al actualizar estado:', err);
    } finally {
      setIsChangingStatus(null);
    }
  };

  const handleManualConfirmAttendance = async () => {
    setIsChangingStatus('Confirmada');
    setReminderFeedback(null);
    try {
      const currentNotes = appointment?.notas || formData.notas || '';
      const updatedNotes = currentNotes.toLowerCase().includes('asistencia confirmada')
        ? currentNotes
        : `${currentNotes} | ✅ Asistencia confirmada en recepción`.trim();

      const updatedPayload = {
        ...formData,
        id: appointment?.id,
        estado: 'Confirmada',
        notas: updatedNotes,
      };

      await onSave(updatedPayload);
      setFormData((prev) => ({ ...prev, estado: 'Confirmada', notas: updatedNotes }));
      setReminderFeedback('✅ Asistencia confirmada manualmente. El riesgo No-Show se ha resuelto.');
    } catch (err: any) {
      console.error('Error al confirmar asistencia manual:', err);
      setReminderFeedback(`❌ Error al confirmar: ${err.message || 'Error de conexión'}`);
    } finally {
      setIsChangingStatus(null);
    }
  };

  if (!isOpen) return null;

  const currentStatusObj = estadosCita.find(
    (e) => e.value.toLowerCase() === formData.estado.toLowerCase()
  ) || {
    value: formData.estado,
    label: formData.estado,
    color: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    dotColor: 'bg-emerald-500',
  };

  const cleanPhoneDigits = (formData.telefono || '').replace(/\D/g, '');
  const isConfirmed = formData.estado === 'Confirmada';
  const isCancelled = formData.estado === 'Cancelada';
  const isCompleted = formData.estado === 'Completada';
  const isPending = formData.estado === 'Pendiente';
  const isNoShow = formData.estado === 'No Show';

  // Parsear notas actuales para la vista Ficha
  const notesParsed = parseNotes(appointment?.notas || formData.notas || '');

  const rawNotas = (appointment?.notas || formData.notas || '').toLowerCase();
  const hasConfirmedAttendance =
    rawNotas.includes('asistencia confirmada') ||
    rawNotas.includes('[confirmed_attendance]');

  let isWithin48h = false;
  try {
    const timePart = formData.hora ? `${formData.hora}:00` : '10:00:00';
    const apptTime = new Date(`${formData.fecha}T${timePart}`).getTime();
    const now = Date.now();
    const in48h = now + 48 * 60 * 60 * 1000;
    isWithin48h = apptTime >= now && apptTime <= in48h;
  } catch {}

  const isNoShowRisk = isWithin48h && !hasConfirmedAttendance && !isCancelled && !isCompleted && !isNoShow;

  // Generar enlaces universales de Calendario
  const appointmentTitle = `${formData.tipo} - ${formData.pacienteNombre}`;
  const appointmentDateFormatted = formData.fecha;
  const startDateTime = `${formData.fecha}T${formData.hora}:00`;
  const googleCalendarLink = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
    `Cita Médica ClinicNova: ${formData.pacienteNombre}`
  )}&dates=${formData.fecha.replace(/-/g, '')}T${formData.hora.replace(/:/g, '')}00Z/${formData.fecha.replace(/-/g, '')}T${formData.hora.replace(/:/g, '')}00Z&details=${encodeURIComponent(
    `Tratamiento: ${formData.tipo}\nPaciente: ${formData.pacienteNombre}\nTeléfono: ${formData.telefono}`
  )}&location=${encodeURIComponent('ClinicNova')}`;

  const icsDownloadLink = appointment?.id ? `/api/citas/ics?id=${appointment.id}` : '#';

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-end md:items-center justify-center z-50 p-0 md:p-4 animate-fade-in">
      <div
        className="bg-white rounded-t-2xl md:rounded-2xl w-full md:max-w-2xl max-h-[92vh] flex flex-col shadow-2xl border border-gray-100 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera Superior Ejecutiva */}
        <div className="p-4 md:p-6 border-b border-gray-100 bg-slate-50/70 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            {appointment ? (
              <div className="relative flex-shrink-0">
                <img
                  src={
                    appointment.pacienteFoto ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.pacienteNombre || 'P')}&background=0EA5E9&color=fff`
                  }
                  alt={formData.pacienteNombre}
                  className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm"
                />
                <span
                  className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-white ${
                    isConfirmed ? 'bg-emerald-500' : isCancelled ? 'bg-rose-500' : 'bg-amber-500'
                  }`}
                ></span>
              </div>
            ) : (
              <div className="w-12 h-12 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-600 flex items-center justify-center text-2xl flex-shrink-0">
                <i className="ri-calendar-event-line"></i>
              </div>
            )}

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-lg md:text-xl font-bold text-gray-900 leading-tight truncate">
                  {appointment ? formData.pacienteNombre || 'Detalle de Cita' : 'Nueva Cita Médica'}
                </h2>
                {appointment && (
                  <span className="text-xs px-2 py-0.5 rounded-md bg-gray-100 text-gray-500 font-mono flex-shrink-0">
                    #{appointment.id}
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-500 mt-0.5 truncate">
                {appointment ? `${formData.tipo} · ${formData.fecha} a las ${formData.hora}h` : 'Registrar nueva consulta en agenda'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            {appointment && (
              <div className="flex bg-gray-200/80 p-1 rounded-xl text-xs font-medium">
                <button
                  type="button"
                  onClick={() => setActiveTab('details')}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                    activeTab === 'details'
                      ? 'bg-white text-gray-900 shadow-sm font-semibold'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <i className="ri-file-user-line text-sm text-sky-600"></i> Ficha Médica
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('edit')}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                    activeTab === 'edit'
                      ? 'bg-white text-gray-900 shadow-sm font-semibold'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <i className="ri-edit-line text-sm"></i> Editar
                </button>
              </div>
            )}

            <button
              onClick={onClose}
              className="w-9 h-9 flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
              title="Cerrar modal"
            >
              <i className="ri-close-line text-xl"></i>
            </button>
          </div>
        </div>

        {/* CONTENIDO PRINCIPAL */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-5">
          {/* ============================================================== */}
          {/* VISTA 1: FICHA EJECUTIVA DE DETALLE (CLÍNICA, MODERNA & LIMPIA) */}
          {/* ============================================================== */}
          {appointment && activeTab === 'details' ? (
            <div className="space-y-5">
              {/* Alerta Destacada si fue adelantada por el Motor Anti-Huecos */}
              {notesParsed.slotRecoveryText && (
                <div className="p-3.5 rounded-xl bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-sky-500/10 border border-indigo-200 flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm">
                    <i className="ri-flashlight-fill text-lg"></i>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-indigo-900">
                        Motor Anti-Huecos Inteligente
                      </span>
                      <span className="text-[10px] bg-indigo-600 text-white px-2 py-0.2 rounded-full font-semibold">
                        Optimización Exitosa
                      </span>
                    </div>
                    <p className="text-xs text-indigo-950 mt-0.5 font-medium leading-relaxed">
                      {notesParsed.slotRecoveryText.replace(/^⚡\s*/, '')}
                    </p>
                  </div>
                </div>
              )}
              {/* ============================================================== */}
              {/* PROTOCOLO ANTI NO-SHOW & CONFIRMACIÓN DE ASISTENCIA */}
              {/* ============================================================== */}
              {isNoShowRisk && (
                <div className="p-4 rounded-xl bg-gradient-to-r from-rose-50 via-amber-50 to-orange-50 border border-rose-300 shadow-sm space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-xl bg-rose-600 text-white flex items-center justify-center flex-shrink-0 shadow-sm mt-0.5">
                        <i className="ri-alarm-warning-fill text-lg"></i>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold uppercase tracking-wider text-rose-950">
                            🚨 Riesgo No-Show Detectado
                          </span>
                          <span className="text-[10px] bg-rose-600 text-white px-2 py-0.5 rounded-full font-bold uppercase tracking-wide">
                            Próximas 48h
                          </span>
                        </div>
                        <p className="text-xs text-rose-900 mt-1 font-medium leading-relaxed">
                          Esta cita es en menos de 48 horas y el paciente <strong>aún no ha pulsado confirmar en WhatsApp</strong>. Para blindar la agenda y no perder el hueco, ejecuta una acción directa:
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Acciones Rápidas Anti No-Show */}
                  <div className="pt-2 border-t border-rose-200/80 space-y-2">
                    <div className="flex flex-col sm:flex-row gap-2">
                      <button
                        type="button"
                        disabled={sendingReminder}
                        onClick={handleSend48hReminder}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-all shadow-sm cursor-pointer disabled:opacity-60"
                      >
                        {sendingReminder ? (
                          <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                        ) : (
                          <i className="ri-whatsapp-fill text-base"></i>
                        )}
                        <span>{sendingReminder ? 'Enviando a WhatsApp...' : '📲 Enviar Confirmación WhatsApp [Botones Sí / No]'}</span>
                      </button>

                      <button
                        type="button"
                        disabled={isChangingStatus !== null}
                        onClick={handleManualConfirmAttendance}
                        className="px-4 py-2.5 rounded-xl bg-white border border-rose-300 text-rose-800 hover:bg-rose-100 font-bold text-xs transition-all cursor-pointer flex items-center justify-center gap-1.5"
                        title="Marcar asistencia como confirmada si el paciente confirmó por teléfono o en recepción"
                      >
                        <i className="ri-checkbox-circle-fill text-emerald-600"></i>
                        <span>Confirmar Manualmente</span>
                      </button>
                    </div>

                    {reminderFeedback && (
                      <div className={`p-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                        reminderFeedback.startsWith('✅')
                          ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                          : 'bg-rose-100 text-rose-900 border border-rose-300'
                      }`}>
                        <i className={reminderFeedback.startsWith('✅') ? 'ri-checkbox-circle-fill text-emerald-600 text-base' : 'ri-error-warning-fill text-rose-600 text-base'}></i>
                        <span>{reminderFeedback}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Si ya confirmó asistencia por WhatsApp */}
              {hasConfirmedAttendance && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center flex-shrink-0 shadow-sm">
                      <i className="ri-shield-check-fill text-base"></i>
                    </div>
                    <div>
                      <span className="text-xs font-bold text-emerald-950 uppercase tracking-wide block">
                        ✅ Asistencia Verificada
                      </span>
                      <span className="text-xs text-emerald-800 font-medium">
                        El paciente ha confirmado su asistencia. La cita está protegida contra no-shows.
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] bg-emerald-200 text-emerald-900 font-bold px-2 py-0.5 rounded-full uppercase">
                    Verificada
                  </span>
                </div>
              )}

              {/* Barra de Estado + Cambio Rápido de 1 Clic */}
              <div className="p-4 rounded-xl border border-gray-100 bg-slate-50/70 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 shadow-sm ${currentStatusObj.color}`}
                    >
                      <span className={`w-2 h-2 rounded-full ${currentStatusObj.dotColor}`}></span>
                      {formData.estado}
                    </span>
                    <span className="text-xs text-gray-500 font-medium">
                      {isConfirmed && 'Asistencia confirmada'}
                      {isPending && 'Pendiente de confirmación'}
                      {isCancelled && 'Cita cancelada'}
                      {isCompleted && 'Consulta finalizada'}
                    </span>
                  </div>

                  <span className="text-[11px] text-gray-400 font-medium hidden sm:inline">
                    Cambio rápido en 1 clic:
                  </span>
                </div>

                {/* Botones de Cambio Rápido de Estado */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 border-t border-gray-200/60">
                  <button
                    type="button"
                    disabled={isChangingStatus !== null}
                    onClick={() => handleQuickStatusChange('Confirmada')}
                    className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      isConfirmed
                        ? 'bg-emerald-600 text-white shadow-sm ring-2 ring-emerald-500/20'
                        : 'bg-white border border-gray-200 text-gray-700 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200'
                    } disabled:opacity-60`}
                  >
                    {isChangingStatus === 'Confirmada' ? (
                      <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin"></span>
                    ) : (
                      <i className="ri-checkbox-circle-line"></i>
                    )}
                    <span>Confirmada</span>
                  </button>

                  <button
                    type="button"
                    disabled={isChangingStatus !== null}
                    onClick={() => handleQuickStatusChange('Completada')}
                    className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      isCompleted
                        ? 'bg-blue-600 text-white shadow-sm ring-2 ring-blue-500/20'
                        : 'bg-white border border-gray-200 text-gray-700 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200'
                    } disabled:opacity-60`}
                  >
                    {isChangingStatus === 'Completada' ? (
                      <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin"></span>
                    ) : (
                      <i className="ri-check-double-line"></i>
                    )}
                    <span>Completada</span>
                  </button>

                  <button
                    type="button"
                    disabled={isChangingStatus !== null}
                    onClick={() => handleQuickStatusChange('Cancelada')}
                    className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      isCancelled
                        ? 'bg-rose-600 text-white shadow-sm ring-2 ring-rose-500/20'
                        : 'bg-white border border-gray-200 text-gray-700 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200'
                    } disabled:opacity-60`}
                  >
                    {isChangingStatus === 'Cancelada' ? (
                      <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin"></span>
                    ) : (
                      <i className="ri-close-circle-line"></i>
                    )}
                    <span>Cancelada</span>
                  </button>

                  <button
                    type="button"
                    disabled={isChangingStatus !== null}
                    onClick={() => handleQuickStatusChange('No Show')}
                    className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      isNoShow
                        ? 'bg-amber-600 text-white shadow-sm ring-2 ring-amber-500/20'
                        : 'bg-white border border-gray-200 text-gray-700 hover:bg-amber-50 hover:text-amber-700 hover:border-amber-200'
                    } disabled:opacity-60`}
                  >
                    {isChangingStatus === 'No Show' ? (
                      <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin"></span>
                    ) : (
                      <i className="ri-user-unfollow-line"></i>
                    )}
                    <span>No Show</span>
                  </button>
                </div>
              </div>

              {/* Botones de Comunicación y Gestión Clínica Rápida */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => setShowPatient360(true)}
                  className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs transition-all shadow-xs cursor-pointer"
                  title="Abrir Ficha 360: Odontograma, Historial Clínico y Facturas"
                >
                  <i className="ri-user-heart-line text-sm"></i>
                  <span>Ficha 360°</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowPatient360(true)}
                  className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-bold text-xs transition-all shadow-2xs cursor-pointer"
                  title="Pasar consulta a facturación y cobro"
                >
                  <i className="ri-money-euro-circle-line text-sm text-amber-600"></i>
                  <span>Pasar a Cobro</span>
                </button>

                {formData.telefono && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        navigate(`/admin/chat?phone=${cleanPhoneDigits}`);
                      }}
                      className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 font-semibold text-xs transition-all shadow-xs cursor-pointer"
                      title="Abrir chat en vivo en la bandeja de entrada de ClinicNova"
                    >
                      <i className="ri-chat-voice-fill text-sm"></i>
                      <span>WhatsApp</span>
                    </button>

                    <a
                      href={`tel:${cleanPhoneDigits}`}
                      className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-xs transition-all cursor-pointer"
                    >
                      <i className="ri-phone-fill text-sm text-gray-500"></i>
                      <span>Llamar</span>
                    </a>
                  </>
                )}
              </div>

              {/* Grid de Información de Consulta */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl border border-gray-100 bg-white shadow-xs space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    <i className="ri-calendar-check-line text-sky-500 text-sm"></i>
                    Fecha y Horario
                  </div>
                  <p className="text-sm font-bold text-gray-900 mt-1">
                    {formData.fecha}
                  </p>
                  <p className="text-xs text-gray-600 font-medium">
                    {formData.hora} h ({formData.duracion} min)
                  </p>
                </div>

                <div className="p-3.5 rounded-xl border border-gray-100 bg-white shadow-xs space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    <i className="ri-stethoscope-line text-sky-500 text-sm"></i>
                    Tratamiento
                  </div>
                  <p className="text-sm font-bold text-gray-900 mt-1 truncate" title={formData.tipo}>
                    {formData.tipo}
                  </p>
                  <p className="text-xs text-gray-600">
                    Gabinete clínico
                  </p>
                </div>

                <div className="p-3.5 rounded-xl border border-gray-100 bg-white shadow-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                      <i className="ri-user-star-line text-sky-500 text-sm"></i>
                      Especialista
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('edit')}
                      className="text-[11px] text-sky-600 hover:text-sky-700 font-semibold hover:underline flex items-center gap-0.5 cursor-pointer"
                      title="Cambiar o reasignar doctor"
                    >
                      <i className="ri-swap-line"></i>
                      Reasignar
                    </button>
                  </div>
                  <p className="text-sm font-bold text-gray-900 mt-1 truncate" title={formData.doctor}>
                    {formData.doctor || 'Dr. Jose'}
                  </p>
                  <p className="text-xs text-emerald-600 font-medium flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    Asignado a esta cita
                  </p>
                </div>
              </div>

              {/* Suite de Integraciones de Calendario para el Paciente / Doctor */}
              <div className="p-4 rounded-xl border border-gray-100 bg-slate-50/70 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-gray-600 uppercase tracking-wider flex items-center gap-1.5">
                    <i className="ri-calendar-line text-sky-600"></i> Suite de Calendarios Universal
                  </span>
                  <span className="text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full font-medium">
                    Apple & Google Sync
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <a
                    href={googleCalendarLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg hover:border-blue-400 hover:text-blue-600 text-gray-700 text-xs font-medium transition-all shadow-2xs"
                  >
                    <i className="ri-google-fill text-blue-500"></i>
                    <span>Añadir a Google Calendar</span>
                  </a>

                  <a
                    href={icsDownloadLink}
                    download={`cita-${formData.pacienteNombre.toLowerCase().replace(/\s+/g, '-')}.ics`}
                    className="flex items-center justify-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg hover:border-gray-900 hover:text-gray-900 text-gray-700 text-xs font-medium transition-all shadow-2xs"
                  >
                    <i className="ri-apple-fill text-gray-900"></i>
                    <span>Descargar para Apple Calendar</span>
                  </a>
                </div>
              </div>

              {/* Registro y Observaciones Limpias */}
              <div className="p-4 rounded-xl border border-gray-100 bg-slate-50/80 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    <i className="ri-file-text-line text-sky-600"></i> Observaciones Clínicas
                  </div>
                  {notesParsed.jsonMeta && (
                    <span className="text-[10px] font-medium bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                      <i className="ri-whatsapp-fill text-emerald-600"></i> WhatsApp Flow Bot
                    </span>
                  )}
                </div>

                {notesParsed.jsonMeta && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs bg-white p-2.5 rounded-lg border border-gray-200/60 shadow-2xs">
                    <div>
                      <span className="text-gray-400 block text-[10px]">Tratamiento:</span>
                      <span className="font-semibold text-gray-800">{notesParsed.jsonMeta.motivo || formData.tipo}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[10px]">Horario solicitado:</span>
                      <span className="font-semibold text-gray-800">{notesParsed.jsonMeta.horario || formData.hora}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[10px]">Doctor ID:</span>
                      <span className="font-semibold text-gray-800">#{notesParsed.jsonMeta.doctor || '1'}</span>
                    </div>
                  </div>
                )}

                {notesParsed.cleanNotes ? (
                  <p className="text-xs text-gray-700 whitespace-pre-wrap leading-relaxed bg-white p-3 rounded-lg border border-gray-200/50">
                    {notesParsed.cleanNotes}
                  </p>
                ) : (
                  <p className="text-xs text-gray-400 italic">
                    Sin notas clínicas adicionales registradas.
                  </p>
                )}

                {notesParsed.tags.length > 0 && (
                  <div className="flex gap-1.5 flex-wrap pt-1">
                    {notesParsed.tags.map((t, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] font-medium bg-sky-50 text-sky-700 border border-sky-200 px-2 py-0.5 rounded-md flex items-center gap-1"
                      >
                        <i className="ri-checkbox-circle-fill text-sky-500"></i> {t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* ============================================================== */
            /* VISTA 2: FORMULARIO DE EDICIÓN O CREACIÓN (LIMPIO Y VALIDADO)  */
            /* ============================================================== */
            <form id="appointment-form" onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                  Nombre del Paciente *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={formData.pacienteNombre}
                    onChange={(e) => setFormData({ ...formData, pacienteNombre: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent text-sm"
                    placeholder="Ej: Jose Pérez González"
                  />
                  <i className="ri-user-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                  Teléfono (WhatsApp Oficial)
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    value={formData.telefono}
                    onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent text-sm font-mono"
                    placeholder="Ej: 34600112233"
                  />
                  <i className="ri-whatsapp-line absolute left-3 top-1/2 -translate-y-1/2 text-emerald-500"></i>
                </div>
                <p className="text-[11px] text-gray-400 mt-1">
                  Incluye código de país (ej. 34 para España) para enviar confirmaciones automáticas.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                    Fecha de la Cita *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.fecha}
                    onChange={(e) => setFormData({ ...formData, fecha: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                    Hora *
                  </label>
                  <input
                    type="time"
                    required
                    value={formData.hora}
                    onChange={(e) => setFormData({ ...formData, hora: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                    Tipo de Consulta / Tratamiento *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.tipo}
                    onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent text-sm"
                    placeholder="Ej: Limpieza Dental, Revisión, Blanqueamiento..."
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                    Estado de la Cita *
                  </label>
                  <select
                    required
                    value={formData.estado}
                    onChange={(e) => setFormData({ ...formData, estado: normalizeStatus(e.target.value) })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent text-sm font-medium"
                  >
                    {estadosCita.map((estado) => (
                      <option key={estado.value} value={estado.value}>
                        {estado.label}
                      </option>
                    ))}
                  </select>

                  {formData.estado === 'Pendiente' && (
                    <div className="mt-2 text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-2 font-medium flex items-start gap-1.5">
                      <i className="ri-whatsapp-fill text-emerald-600 text-sm flex-shrink-0 mt-0.5"></i>
                      <span>
                        Al guardar, el paciente recibirá un WhatsApp automático con botones interactivos <strong>[✅ Confirmar]</strong> y <strong>[❌ No podré ir]</strong>.
                      </span>
                    </div>
                  )}

                  {formData.estado === 'Confirmada' && (
                    <div className="mt-2 text-[11px] text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg p-2 font-medium flex items-start gap-1.5">
                      <i className="ri-checkbox-circle-fill text-emerald-600 text-sm flex-shrink-0 mt-0.5"></i>
                      <span>
                        Se enviará la confirmación oficial con sincronización a Google / Apple Calendar.
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                    Doctor / Especialista *
                  </label>
                  {isDoctorMode && activeDoctor ? (
                    <div className="w-full px-4 py-2.5 bg-purple-50 border border-purple-200 rounded-xl text-sm font-bold text-purple-900 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <i className="ri-stethoscope-line text-purple-600"></i>
                        <span>{activeDoctor.displayName}</span>
                      </div>
                      <span className="text-[10px] bg-purple-200/80 text-purple-800 px-2 py-0.5 rounded-md font-semibold">
                        Tu Agenda
                      </span>
                    </div>
                  ) : (
                    <select
                      value={String(formData.id_trabajador)}
                      onChange={(e) => {
                        const selId = Number(e.target.value);
                        const matched = docList.find(d => Number(d.id_trabajador) === selId);
                        setFormData({
                          ...formData,
                          id_trabajador: selId,
                          doctor: matched ? (matched.displayName || matched.nombre) : (selId === 2 ? 'Dr. Manuel' : 'Dr. Jose'),
                        });
                      }}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent text-sm font-medium bg-white"
                    >
                      {docList.map((doc) => (
                        <option key={doc.id_trabajador} value={String(doc.id_trabajador)}>
                          {doc.displayName || `👨‍⚕️ ${doc.nombre}`} ({doc.especialidad || 'Odontología General'})
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                    Duración Estimada *
                  </label>
                  <select
                    value={formData.duracion}
                    onChange={(e) => setFormData({ ...formData, duracion: parseInt(e.target.value) || 60 })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent text-sm font-medium"
                  >
                    <option value={15}>15 minutos</option>
                    <option value={30}>30 minutos</option>
                    <option value={45}>45 minutos</option>
                    <option value={60}>60 minutos (1 hora - Estándar)</option>
                    <option value={90}>90 minutos (1h 30m)</option>
                    <option value={120}>120 minutos (2 horas)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                  Notas Clínicas y Observaciones
                </label>
                <textarea
                  value={formData.notas}
                  onChange={(e) => setFormData({ ...formData, notas: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent text-sm resize-none"
                  placeholder="Añade observaciones médicas para el doctor o recepción..."
                />
                <p className="text-[11px] text-gray-400 mt-1">
                  Los metadatos automáticos de WhatsApp y el Motor Anti-Huecos se preservan de forma segura en segundo plano.
                </p>
              </div>
            </form>
          )}
        </div>

        {/* Footer Inferior */}
        <div className="p-4 md:p-6 border-t border-gray-100 bg-slate-50 flex flex-col sm:flex-row gap-3 sm:justify-end flex-shrink-0">
          {appointment && activeTab === 'details' ? (
            <>
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto px-5 py-2.5 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-100 transition-colors font-medium text-sm cursor-pointer"
              >
                Cerrar
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('edit')}
                className="w-full sm:w-auto px-5 py-2.5 bg-sky-500 text-white rounded-xl hover:bg-sky-600 transition-colors font-semibold text-sm flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
              >
                <i className="ri-edit-line"></i> Editar Datos
              </button>
            </>
          ) : (
            <>
              {appointment && (
                <button
                  type="button"
                  onClick={() => setActiveTab('details')}
                  className="w-full sm:w-auto px-5 py-2.5 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-100 transition-colors font-medium text-sm cursor-pointer"
                >
                  Volver a Ficha Médica
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto px-5 py-2.5 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-100 transition-colors font-medium text-sm cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleSubmit}
                className="w-full sm:w-auto px-6 py-2.5 bg-sky-500 hover:bg-sky-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl transition-colors font-semibold text-sm shadow-sm cursor-pointer flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                    <span>{appointment ? 'Guardando...' : 'Creando cita...'}</span>
                  </>
                ) : (
                  appointment ? 'Guardar Cambios' : 'Crear Cita'
                )}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Drawer Ficha 360° Lanzado desde la Cita */}
      {showPatient360 && (
        <Patient360Drawer
          patient={{
            id_cliente: Number(formData.pacienteId || appointment?.id_cliente || 1),
            nombre: formData.pacienteNombre || "Paciente",
            telefono: formData.telefono || "",
            id_clinica: appointment?.id_clinica || 1,
          }}
          onClose={() => setShowPatient360(false)}
        />
      )}
    </div>
  );
}