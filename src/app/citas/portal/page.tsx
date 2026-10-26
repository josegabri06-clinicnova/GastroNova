"use client";

import React, { Suspense, useEffect, useState, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { DateTime } from "luxon";

interface Doctor {
  id: number;
  name: string;
  specialty: string;
  role: string;
  hasCustomCalendar?: boolean;
}

interface Treatment {
  id: string;
  title: string;
  fullTitle: string;
  durationMinutes: number;
  description: string;
}

interface Appointment {
  id: number;
  date: string;
  dateFormatted: string;
  time: string;
  doctor: string;
  treatment: string;
  status: string;
  patientName: string;
  googleCalendarEventId?: string;
}

interface ClinicInfo {
  id: number;
  name: string;
  phone: string;
  address: string;
  city: string;
  schedule: string;
  timezone: string;
}

interface TimeSlot {
  time: string; // HH:mm
  timeLabel: string; // "09:00 h"
  timeRange: string; // "09:00 - 09:30"
  available: boolean;
  startIso?: string;
  endIso?: string;
}

function formatDisplayPhone(rawPhone?: string): string {
  if (!rawPhone) return "";
  let clean = rawPhone.replace(/\D/g, "");
  if (clean.startsWith("34") && clean.length === 11) {
    clean = clean.slice(2);
  }
  if (clean.length === 9) {
    return `${clean.slice(0, 3)} ${clean.slice(3, 5)} ${clean.slice(5, 7)} ${clean.slice(7, 9)}`;
  }
  return rawPhone;
}

function formatDisplaySchedule(rawSchedule: any): string {
  if (typeof rawSchedule === "string" && rawSchedule.trim()) {
    return rawSchedule.trim();
  }
  return "L-V 09:00 - 14:30 / 16:00 - 20:30 h";
}

class PortalErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.error("[Portal Error Boundary Catch]:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6 text-center">
          <div className="max-w-md bg-white p-7 rounded-2xl border border-slate-200 shadow-xl space-y-4">
            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-xl mx-auto">
              🦷
            </div>
            <h2 className="text-lg font-bold text-slate-900">Agenda Médica Oficial</h2>
            <p className="text-xs text-slate-500">
              Estamos actualizando los turnos disponibles en directo. Pulsa el botón para acceder a la agenda:
            </p>
            <button
              onClick={() => {
                this.setState({ hasError: false });
                window.location.reload();
              }}
              className="w-full py-3 px-4 rounded-xl bg-slate-900 text-white text-xs font-bold shadow-md hover:bg-slate-800 transition-all"
            >
              Cargar Agenda Oficial
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function PatientPortalPage() {
  return (
    <PortalErrorBoundary>
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
            <div className="flex flex-col items-center gap-3">
              <div className="w-8 h-8 border-2 border-slate-300 border-t-slate-800 rounded-full animate-spin" />
              <p className="text-xs font-medium text-slate-500">Accediendo a la agenda médica...</p>
            </div>
          </div>
        }
      >
        <PatientPortalContent />
      </Suspense>
    </PortalErrorBoundary>
  );
}

function PatientPortalContent() {
  const searchParams = useSearchParams();
  const clinicParam = searchParams.get("clinic") || searchParams.get("c") || searchParams.get("clinicId") || "1";
  const phoneParam = searchParams.get("phone") || searchParams.get("p") || "";
  const nameParam = searchParams.get("name") || searchParams.get("n") || "";
  const defaultTabParam = searchParams.get("tab") || (searchParams.get("manage") ? "citas" : "reservar");

  // State
  const [activeTab, setActiveTab] = useState<"reservar" | "citas">(defaultTabParam === "citas" ? "citas" : "reservar");
  const [clinic, setClinic] = useState<ClinicInfo>({
    id: Number(clinicParam) || 1,
    name: Number(clinicParam) === 93 ? "Clinica Prueba" : "Clínica ClinicNova",
    phone: "",
    address: "",
    city: "",
    schedule: "L-V 09:00-14:30 / 16:00-20:30",
    timezone: "Europe/Madrid",
  });
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [treatments, setTreatments] = useState<Treatment[]>([]);
  const [activeAppointments, setActiveAppointments] = useState<Appointment[]>([]);
  const [loadingInitial, setLoadingInitial] = useState(true);

  // Booking Form State (Single Unified Screen)
  const [patientName, setPatientName] = useState(nameParam);
  const [patientPhone, setPatientPhone] = useState(phoneParam);
  const [selectedTreatment, setSelectedTreatment] = useState<string>("revision");
  const [customTreatmentText, setCustomTreatmentText] = useState<string>("");
  const [showWelcome, setShowWelcome] = useState<boolean>(true);
  const [selectedDoctor, setSelectedDoctor] = useState<string>("any");
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<string>("");
  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState<Appointment | null>(null);
  const [bookingError, setBookingError] = useState("");

  // Manage Modal State (Cancel / Modify)
  const [modifyModalAppt, setModifyModalAppt] = useState<Appointment | null>(null);
  const [modifyDate, setModifyDate] = useState("");
  const [modifySlots, setModifySlots] = useState<TimeSlot[]>([]);
  const [loadingModifySlots, setLoadingModifySlots] = useState(false);
  const [selectedModifySlot, setSelectedModifySlot] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const showToast = (text: string, type: "success" | "error" = "success") => {
    setToastMessage({ type, text });
    setTimeout(() => setToastMessage(null), 4000);
  };

  // 1. Cargar datos iniciales del portal
  const loadPortalData = async () => {
    try {
      setLoadingInitial(true);
      const url = `/api/citas/portal-data?clinic=${clinicParam}&phone=${encodeURIComponent(phoneParam)}`;
      const res = await fetch(url);
      const data = await res.json();

      if (data.success) {
        if (data.clinic) {
          setClinic({
            id: Number(data.clinic.id) || 1,
            name: typeof data.clinic.name === "string" ? data.clinic.name : "Clínica Dental",
            phone: typeof data.clinic.phone === "string" ? data.clinic.phone : "",
            address: typeof data.clinic.address === "string" ? data.clinic.address : "",
            city: typeof data.clinic.city === "string" ? data.clinic.city : "",
            schedule: formatDisplaySchedule(data.clinic.schedule),
            timezone: typeof data.clinic.timezone === "string" ? data.clinic.timezone : "Europe/Madrid",
          });
        }
        if (Array.isArray(data.doctors)) {
          setDoctors(data.doctors);
        }
        if (Array.isArray(data.treatments)) {
          setTreatments(data.treatments);
          if (data.treatments.length > 0 && !selectedTreatment) {
            setSelectedTreatment(data.treatments[0].id);
          }
        }
        if (Array.isArray(data.activeAppointments)) {
          setActiveAppointments(data.activeAppointments);
          if (data.activeAppointments.length > 0 && defaultTabParam === "citas") {
            setActiveTab("citas");
          }
        }
      }
    } catch (err) {
      console.error("[Patient Portal] Error cargando datos:", err);
    } finally {
      setLoadingInitial(false);
    }
  };

  useEffect(() => {
    loadPortalData();
  }, [clinicParam, phoneParam]);

  // Generar los próximos días laborables (incluyendo HOY si la jornada aún no ha finalizado)
  const workingDays = useMemo(() => {
    const list: { iso: string; label: string; dayNum: number; monthName: string; isToday?: boolean }[] = [];
    const nowClinic = DateTime.now().setZone(clinic.timezone || "Europe/Madrid");
    let current = nowClinic;
    let count = 0;

    // Si hoy es lunes a viernes y son antes de las 20:30 (fin de jornada de atención), incluir HOY
    const isTodayWorkday = current.weekday >= 1 && current.weekday <= 5;
    const isTodayStillOpen = current.hour < 20 || (current.hour === 20 && current.minute < 30);

    if (!isTodayWorkday || !isTodayStillOpen) {
      // Si hoy ya cerró la clínica o es fin de semana, comenzar a partir de mañana
      current = current.plus({ days: 1 });
    }

    while (count < 14) {
      // 1-5 son Lunes a Viernes
      if (current.weekday >= 1 && current.weekday <= 5) {
        const isToday = current.hasSame(nowClinic, "day");
        list.push({
          iso: current.toISODate()!,
          label: isToday ? "HOY" : current.setLocale("es").toFormat("ccc").slice(0, 3).toUpperCase(),
          dayNum: current.day,
          monthName: current.setLocale("es").toFormat("LLL"),
          isToday,
        });
        count++;
      }
      current = current.plus({ days: 1 });
    }
    return list;
  }, [clinic.timezone]);

  // Inicializar fecha seleccionada con el primer día laborable disponible (HOY si está abierto)
  useEffect(() => {
    if (workingDays.length > 0) {
      if (!selectedDate || !workingDays.some((d) => d.iso === selectedDate)) {
        setSelectedDate(workingDays[0].iso);
      }
    }
  }, [workingDays, selectedDate]);

  // Tratamiento actual seleccionado
  const currentTreatment = useMemo(() => {
    return treatments.find((t) => t.id === selectedTreatment) || treatments[0];
  }, [treatments, selectedTreatment]);

  // 2. Cargar turnos disponibles en tiempo real desde Google Calendar
  useEffect(() => {
    if (!selectedDate || !clinic.id) return;

    let isMounted = true;
    async function fetchSlots() {
      try {
        setLoadingSlots(true);
        setSelectedSlot("");

        const duration = currentTreatment?.durationMinutes || 30;
        let url = `/api/citas/slots?date=${selectedDate}&clinic=${clinic.id}&duration=${duration}`;
        if (selectedDoctor && selectedDoctor !== "any") {
          url += `&workerId=${selectedDoctor}`;
        }

        const res = await fetch(url);
        const data = await res.json();

        if (isMounted) {
          if (data.success && Array.isArray(data.slots)) {
            const availableOnly = data.slots.filter((s: TimeSlot) => s.available);
            setAvailableSlots(availableOnly);
          } else {
            setAvailableSlots([]);
          }
        }
      } catch (err) {
        if (isMounted) setAvailableSlots([]);
      } finally {
        if (isMounted) setLoadingSlots(false);
      }
    }

    fetchSlots();

    return () => {
      isMounted = false;
    };
  }, [selectedDate, selectedDoctor, selectedTreatment, clinic.id, currentTreatment?.durationMinutes]);

  // 3. Confirmar Reserva Unificada en 1 Solo Paso
  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookingError("");

    if (!selectedSlot) {
      setBookingError("Por favor selecciona un turno horario.");
      return;
    }
    if (!patientName.trim()) {
      setBookingError("Indica tu nombre y apellidos.");
      return;
    }
    if (!patientPhone.trim()) {
      setBookingError("Indica tu número de teléfono de WhatsApp.");
      return;
    }

    try {
      setBookingSubmitting(true);

      const treatObj = treatments.find((t) => t.id === selectedTreatment);
      const docObj = doctors.find((d) => String(d.id) === selectedDoctor);
      const resolvedTreatmentTitle =
        selectedTreatment === "otro" && customTreatmentText.trim()
          ? `Otro: ${customTreatmentText.trim()}`
          : treatObj ? treatObj.fullTitle : "Consulta General";

      const payload = {
        action: "create",
        pacienteNombre: patientName.trim(),
        telefono: patientPhone.trim(),
        fecha: selectedDate,
        hora: selectedSlot,
        tipo: resolvedTreatmentTitle,
        duracion: treatObj ? treatObj.durationMinutes : 30,
        id_trabajador: selectedDoctor !== "any" ? Number(selectedDoctor) : undefined,
        doctor: docObj ? docObj.name : undefined,
        clinicId: clinic.id,
        clinicName: clinic.name,
        estado: "Confirmada",
      };

      const res = await fetch("/api/citas/manage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "No se pudo confirmar la cita. Inténtalo de nuevo.");
      }

      const confirmedAppt: Appointment = {
        id: data.id_cita || data.cita?.id_cita || Date.now(),
        date: selectedDate,
        dateFormatted: DateTime.fromISO(selectedDate, { zone: clinic.timezone }).setLocale("es").toFormat("EEEE, d 'de' MMMM 'de' yyyy"),
        time: selectedSlot,
        doctor: docObj ? docObj.name : "Especialista asignado",
        treatment: resolvedTreatmentTitle,
        status: "Confirmada",
        patientName: patientName.trim(),
      };

      setBookingSuccess(confirmedAppt);
      setActiveAppointments((prev) => [confirmedAppt, ...prev]);
      showToast("Cita registrada y confirmada correctamente.");
    } catch (err: any) {
      setBookingError(err.message || "Error al procesar la reserva.");
    } finally {
      setBookingSubmitting(false);
    }
  };

  // Anular Cita
  const handleCancelAppointment = async (appt: Appointment) => {
    const tz = clinic.timezone || "Europe/Madrid";
    const apptDt = DateTime.fromISO(`${appt.date}T${appt.time}:00`, { zone: tz });
    const nowClinic = DateTime.now().setZone(tz);

    if (apptDt.isValid && apptDt <= nowClinic.plus({ hours: 4 })) {
      alert(`Por política del centro, no es posible anular con menos de 4 horas de antelación desde el portal. Llama directamente a recepción al ${clinic.phone || "la clínica"}.`);
      return;
    }

    if (!confirm(`¿Deseas anular la cita del ${appt.dateFormatted} a las ${appt.time} h?`)) {
      return;
    }

    try {
      setActionLoading(true);
      const res = await fetch("/api/citas/manage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "cancel",
          id_cita: appt.id,
          clinicId: clinic.id,
          telefono: patientPhone.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "No se pudo anular la cita.");
      }

      setActiveAppointments((prev) => prev.filter((a) => a.id !== appt.id));
      showToast("Tu cita ha sido anulada.");
    } catch (err: any) {
      showToast(err.message || "Error al anular cita", "error");
    } finally {
      setActionLoading(false);
    }
  };

  // Modal de modificación
  const handleOpenModifyModal = (appt: Appointment) => {
    setModifyModalAppt(appt);
    setModifyDate(workingDays[0]?.iso || appt.date);
    setSelectedModifySlot("");
  };

  useEffect(() => {
    if (!modifyModalAppt || !modifyDate) return;

    async function fetchModifySlots() {
      try {
        setLoadingModifySlots(true);
        setSelectedModifySlot("");
        const url = `/api/citas/slots?date=${modifyDate}&clinic=${clinic.id}&duration=30`;
        const res = await fetch(url);
        const data = await res.json();
        if (data.success && Array.isArray(data.slots)) {
          setModifySlots(data.slots.filter((s: TimeSlot) => s.available));
        } else {
          setModifySlots([]);
        }
      } catch (e) {
        setModifySlots([]);
      } finally {
        setLoadingModifySlots(false);
      }
    }

    fetchModifySlots();
  }, [modifyModalAppt, modifyDate, clinic.id]);

  const handleExecuteModify = async () => {
    if (!modifyModalAppt || !modifyDate || !selectedModifySlot) {
      alert("Selecciona un nuevo día y turno.");
      return;
    }

    try {
      setActionLoading(true);
      const res = await fetch("/api/citas/manage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update",
          id_cita: modifyModalAppt.id,
          fecha: modifyDate,
          hora: selectedModifySlot,
          clinicId: clinic.id,
          telefono: patientPhone.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "No se pudo reprogramar la cita.");
      }

      showToast("Cita reprogramada correctamente.");
      setModifyModalAppt(null);
      loadPortalData();
    } catch (err: any) {
      showToast(err.message || "Error al reprogramar", "error");
    } finally {
      setActionLoading(false);
    }
  };

  if (loadingInitial) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-slate-800 flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-slate-300 border-t-slate-800 rounded-full animate-spin" />
          <p className="text-xs text-slate-500 font-medium">Cargando agenda médica...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 antialiased selection:bg-slate-200 selection:text-slate-900">
      {/* Toast Notificación */}
      {toastMessage && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-sm animate-in fade-in slide-in-from-top-3 duration-200">
          <div
            className={`px-4 py-3 rounded-xl shadow-lg flex items-center gap-2.5 border text-xs font-medium ${
              toastMessage.type === "success"
                ? "bg-white text-slate-900 border-emerald-300 shadow-emerald-500/10"
                : "bg-white text-slate-900 border-rose-300 shadow-rose-500/10"
            }`}
          >
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
              toastMessage.type === "success" ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
            }`}>
              {toastMessage.type === "success" ? "✓" : "!"}
            </span>
            <p>{toastMessage.text}</p>
          </div>
        </div>
      )}

      {/* PANTALLA SUPERPUESTA DE BIENVENIDA PERSONALIZADA */}
      {showWelcome && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-fadeIn">
          <div className="relative w-full max-w-md bg-white rounded-2xl border border-slate-200/90 shadow-2xl p-6 sm:p-7 overflow-hidden animate-scaleUp">
            {/* Botón rápido de cierre en la esquina */}
            <button
              type="button"
              onClick={() => setShowWelcome(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors text-sm font-bold"
              aria-label="Cerrar bienvenida"
            >
              ✕
            </button>

            {/* Badge de estado oficial */}
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200/70 text-emerald-700 text-[11px] font-semibold tracking-wide mb-4">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Portal Oficial · Agenda 24/7</span>
            </div>

            {/* Icono / Identidad visual */}
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white flex items-center justify-center text-2xl shadow-md mb-4">
              🦷
            </div>

            {/* Título de bienvenida con el nombre dinámico de la clínica */}
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight leading-snug">
              Bienvenido a <span className="text-slate-900 underline decoration-slate-300 decoration-2 underline-offset-4">{clinic.name}</span>
            </h2>

            {/* Saludo personalizado al paciente si tenemos su nombre */}
            {patientName && patientName !== "Paciente" ? (
              <p className="text-sm font-semibold text-slate-700 mt-2">
                ¡Hola, <span className="text-slate-900">{patientName}</span>! 👋
              </p>
            ) : (
              <p className="text-sm font-medium text-slate-600 mt-2">
                ¡Hola! Nos alegra recibirte en nuestro portal de pacientes.
              </p>
            )}

            <p className="text-xs text-slate-500 leading-relaxed mt-2">
              Reserva o gestiona tu cita médica en tiempo real, directa y cómodamente en menos de 1 minuto sin esperas telefónicas.
            </p>

            {/* Tarjeta de información rápida de la clínica */}
            <div className="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <span className="text-slate-400">⏰</span>
                <span className="font-medium text-slate-700">{formatDisplaySchedule(clinic.schedule)}</span>
              </div>
              {clinic.phone && (
                <div className="flex items-center gap-2">
                  <span className="text-slate-400">📞</span>
                  <span className="font-semibold text-slate-800">{formatDisplayPhone(clinic.phone)}</span>
                </div>
              )}
              {typeof clinic.address === "string" && clinic.address.trim() ? (
                <div className="flex items-center gap-2">
                  <span className="text-slate-400">📍</span>
                  <span className="text-slate-600 truncate">{clinic.address}</span>
                </div>
              ) : null}
            </div>

            {/* Botones de acción directos */}
            <div className="mt-6 space-y-2">
              <button
                type="button"
                onClick={() => setShowWelcome(false)}
                className="w-full py-3.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm tracking-wide shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 active:scale-[0.99]"
              >
                <span>Reservar Cita Ahora</span>
                <span className="text-base">→</span>
              </button>

              {activeAppointments.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("citas");
                    setShowWelcome(false);
                  }}
                  className="w-full py-2.5 px-3 rounded-xl bg-white hover:bg-slate-100 text-slate-700 font-semibold text-xs border border-slate-200 transition-colors"
                >
                  Ver mis citas existentes ({activeAppointments.length})
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Header Institucional Claro & Elegante */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-2xs">
        <div className="max-w-2xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <div>
            <h1 className="text-sm font-bold text-slate-900 tracking-tight flex items-center gap-2">
              {clinic.name}
              <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 font-semibold">
                Citas Oficiales
              </span>
            </h1>
            <p className="text-[11px] text-slate-500">Portal de Autoservicio del Paciente</p>
          </div>

          {clinic.phone && (
            <a
              href={`tel:${clinic.phone}`}
              className="px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 border border-slate-200 flex items-center gap-1.5 transition-colors shadow-2xs"
            >
              <span>Tel:</span>
              <span>{formatDisplayPhone(clinic.phone)}</span>
            </a>
          )}
        </div>

        {/* Segmented Control Claro (Pestañas) */}
        <div className="max-w-2xl mx-auto px-4 pb-2.5">
          <div className="flex bg-slate-100 border border-slate-200/80 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setActiveTab("reservar")}
              className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                activeTab === "reservar"
                  ? "bg-white text-slate-900 shadow-xs font-bold"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <span>Reservar Cita</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("citas")}
              className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-all flex items-center justify-center gap-1.5 relative ${
                activeTab === "citas"
                  ? "bg-white text-slate-900 shadow-xs font-bold"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <span>Mis Citas</span>
              {activeAppointments.length > 0 && (
                <span className="w-4 h-4 rounded-full bg-slate-900 text-white text-[10px] font-bold flex items-center justify-center">
                  {activeAppointments.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Contenido Principal */}
      <main className="max-w-2xl mx-auto px-4 py-6 pb-20">
        {/* PESTAÑA 1: RESERVAR CITA (PROCESO UNIFICADO EN 1 SOLA PANTALLA) */}
        {activeTab === "reservar" && (
          <div>
            {bookingSuccess ? (
              /* Pantalla de Confirmación Ejecutiva Clara */
              <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm text-center animate-in fade-in duration-200">
                <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 text-xl font-bold flex items-center justify-center mx-auto mb-3 border border-emerald-200">
                  ✓
                </div>
                <h2 className="text-base font-bold text-slate-900 mb-1">Cita confirmada correctamente</h2>
                <p className="text-xs text-slate-600 mb-5">
                  El turno ha quedado registrado en la agenda de <strong className="text-slate-900 font-semibold">{clinic.name}</strong>.
                </p>

                <div className="bg-slate-50 rounded-xl p-4 text-left border border-slate-200/90 space-y-2 text-xs mb-5">
                  <div className="flex justify-between items-center py-1 border-b border-slate-200">
                    <span className="text-slate-500">Paciente:</span>
                    <span className="font-semibold text-slate-900">{bookingSuccess.patientName}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-200">
                    <span className="text-slate-500">Tratamiento:</span>
                    <span className="font-semibold text-slate-900">{bookingSuccess.treatment}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-200">
                    <span className="text-slate-500">Especialista:</span>
                    <span className="font-semibold text-slate-900">{bookingSuccess.doctor}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-200">
                    <span className="text-slate-500">Fecha:</span>
                    <span className="font-semibold text-slate-900 capitalize">{bookingSuccess.dateFormatted}</span>
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <span className="text-slate-500">Hora:</span>
                    <span className="font-bold text-slate-900">{bookingSuccess.time} h</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setBookingSuccess(null);
                      setActiveTab("citas");
                    }}
                    className="flex-1 py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors shadow-sm"
                  >
                    Ver en Mis Citas
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBookingSuccess(null);
                      setSelectedSlot("");
                    }}
                    className="flex-1 py-2.5 px-4 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs border border-slate-200 transition-colors shadow-2xs"
                  >
                    Nueva Reserva
                  </button>
                </div>
              </div>
            ) : (
              /* Formulario Unificado (Una sola pantalla continua clara y limpia) */
              <form onSubmit={handleBookingSubmit} className="space-y-6">
                {bookingError && (
                  <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                    <span className="font-bold">!</span>
                    <p>{bookingError}</p>
                  </div>
                )}

                {/* Paso 1: Tratamiento */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
                      <span className="w-4 h-4 rounded bg-slate-900 text-white text-[10px] font-bold flex items-center justify-center">
                        1
                      </span>
                      Motivo o Tratamiento
                    </label>
                    <span className="text-[11px] text-slate-500">Duración estimada</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {treatments.map((t) => {
                      const isSelected = selectedTreatment === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setSelectedTreatment(t.id)}
                          className={`p-3 rounded-xl text-left border transition-all flex flex-col justify-between ${
                            isSelected
                              ? "bg-slate-900 border-slate-900 text-white shadow-sm"
                              : "bg-white border-slate-200/90 hover:border-slate-300 hover:bg-slate-50/60 text-slate-800 shadow-2xs"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2 w-full">
                            <span className="text-xs font-semibold leading-snug">{t.fullTitle}</span>
                            <span className={`text-[10px] px-1.5 py-0.5 rounded flex-shrink-0 font-medium ${
                              isSelected
                                ? "bg-slate-800 text-slate-200 border border-slate-700"
                                : "bg-slate-100 text-slate-600 border border-slate-200"
                            }`}>
                              {t.durationMinutes}m
                            </span>
                          </div>
                          <p className={`text-[11px] mt-1 line-clamp-1 ${
                            isSelected ? "text-slate-300" : "text-slate-500"
                          }`}>
                            {t.description}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  {/* Cuadro de texto dinámico para "Otro tratamiento" */}
                  {selectedTreatment === "otro" && (
                    <div className="mt-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200/90 space-y-2 shadow-2xs animate-fadeIn">
                      <label className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                        <span className="text-sm">✏️</span>
                        <span>Especifica tu motivo de consulta o tratamiento:</span>
                      </label>
                      <input
                        type="text"
                        value={customTreatmentText}
                        onChange={(e) => setCustomTreatmentText(e.target.value)}
                        placeholder="Ej: Dolor en encía, revisión de férula, urgencia dental, etc..."
                        className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-slate-300 focus:border-slate-800 focus:ring-1 focus:ring-slate-800 outline-none bg-white text-slate-900 transition-all placeholder:text-slate-400 font-medium"
                        autoFocus
                      />
                      <p className="text-[11px] text-slate-500">
                        Indícanos brevemente qué necesitas para preparar tu consulta médica con antelación.
                      </p>
                    </div>
                  )}
                </div>

                {/* Paso 2: Especialista */}
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
                    <span className="w-4 h-4 rounded bg-slate-900 text-white text-[10px] font-bold flex items-center justify-center">
                      2
                    </span>
                    Especialista
                  </label>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedDoctor("any")}
                      className={`p-3 rounded-xl text-left border transition-all ${
                        selectedDoctor === "any"
                          ? "bg-slate-900 border-slate-900 text-white shadow-sm"
                          : "bg-white border-slate-200/90 hover:border-slate-300 hover:bg-slate-50/60 text-slate-800 shadow-2xs"
                      }`}
                    >
                      <div className="text-xs font-semibold leading-tight">Primer disponible</div>
                      <div className={`text-[10px] mt-0.5 ${selectedDoctor === "any" ? "text-slate-300" : "text-slate-500"}`}>
                        Cualquier doctor
                      </div>
                    </button>

                    {doctors.map((doc) => {
                      const isSelected = selectedDoctor === String(doc.id);
                      return (
                        <button
                          key={doc.id}
                          type="button"
                          onClick={() => setSelectedDoctor(String(doc.id))}
                          className={`p-3 rounded-xl text-left border transition-all ${
                            isSelected
                              ? "bg-slate-900 border-slate-900 text-white shadow-sm"
                              : "bg-white border-slate-200/90 hover:border-slate-300 hover:bg-slate-50/60 text-slate-800 shadow-2xs"
                          }`}
                        >
                          <div className="text-xs font-semibold leading-tight truncate">{doc.name}</div>
                          <div className={`text-[10px] mt-0.5 truncate ${isSelected ? "text-slate-300" : "text-slate-500"}`}>
                            {doc.specialty}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Paso 3: Selector de Fecha */}
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
                    <span className="w-4 h-4 rounded bg-slate-900 text-white text-[10px] font-bold flex items-center justify-center">
                      3
                    </span>
                    Fecha
                  </label>

                  <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                    {workingDays.map((d) => {
                      const isSelected = selectedDate === d.iso;
                      return (
                        <button
                          key={d.iso}
                          type="button"
                          onClick={() => setSelectedDate(d.iso)}
                          className={`flex-shrink-0 w-16 p-2 rounded-xl text-center border transition-all ${
                            isSelected
                              ? "bg-slate-900 text-white border-slate-900 font-bold shadow-sm"
                              : "bg-white text-slate-700 border-slate-200/90 hover:bg-slate-50 hover:border-slate-300 shadow-2xs"
                          }`}
                        >
                          <div
                            className={`text-[10px] uppercase font-semibold ${
                              isSelected
                                ? "text-slate-300"
                                : d.isToday
                                ? "text-emerald-600 font-bold"
                                : "text-slate-400"
                            }`}
                          >
                            {d.label}
                          </div>
                          <div className="text-base font-black my-0.5">{d.dayNum}</div>
                          <div className={`text-[9px] font-medium ${isSelected ? "text-slate-300" : "text-slate-500"}`}>
                            {d.monthName}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Paso 4: Horas en Tiempo Real */}
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
                    <span className="w-4 h-4 rounded bg-slate-900 text-white text-[10px] font-bold flex items-center justify-center">
                      4
                    </span>
                    Horas Disponibles
                  </label>

                  {loadingSlots ? (
                    <div className="p-6 rounded-xl bg-white border border-slate-200/90 shadow-2xs flex flex-col items-center justify-center gap-2">
                      <div className="w-5 h-5 border-2 border-slate-300 border-t-slate-800 rounded-full animate-spin" />
                      <p className="text-xs text-slate-500">Consultando agenda médica en tiempo real...</p>
                    </div>
                  ) : availableSlots.length === 0 ? (
                    <div className="p-5 rounded-xl bg-white border border-slate-200/90 shadow-2xs text-center">
                      <p className="text-xs text-slate-500">
                        No hay turnos libres en este día. Selecciona otra fecha arriba.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                      {availableSlots.map((slot) => {
                        const isSelected = selectedSlot === slot.time;
                        return (
                          <button
                            key={slot.time}
                            type="button"
                            onClick={() => setSelectedSlot(slot.time)}
                            className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-all text-center ${
                              isSelected
                                ? "bg-slate-900 text-white border-slate-900 shadow-sm"
                                : "bg-white text-slate-800 border-slate-200 hover:bg-slate-50 hover:border-slate-300 shadow-2xs"
                            }`}
                          >
                            {slot.timeLabel || `${slot.time} h`}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Paso 5: Datos de Contacto */}
                <div className="space-y-3 pt-3 border-t border-slate-200">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
                    <span className="w-4 h-4 rounded bg-slate-900 text-white text-[10px] font-bold flex items-center justify-center">
                      5
                    </span>
                    Datos del Paciente
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <span className="block text-[11px] font-semibold text-slate-600 mb-1">Nombre y Apellidos *</span>
                      <input
                        type="text"
                        required
                        value={patientName}
                        onChange={(e) => setPatientName(e.target.value)}
                        placeholder="Ej: Jose Gabriel Pérez"
                        className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-slate-800 focus:ring-1 focus:ring-slate-800 transition-colors placeholder:text-slate-400 shadow-2xs"
                      />
                    </div>
                    <div>
                      <span className="block text-[11px] font-semibold text-slate-600 mb-1">Teléfono Móvil (WhatsApp) *</span>
                      <input
                        type="tel"
                        required
                        value={patientPhone}
                        onChange={(e) => setPatientPhone(e.target.value)}
                        placeholder="Ej: 639367930"
                        className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-slate-800 focus:ring-1 focus:ring-slate-800 transition-colors placeholder:text-slate-400 shadow-2xs"
                      />
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Se enviará la confirmación y el recordatorio oficial a este número de WhatsApp.
                  </p>
                </div>

                {/* Botón de Confirmación */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={bookingSubmitting || !selectedSlot}
                    className={`w-full py-3.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-sm ${
                      selectedSlot && !bookingSubmitting
                        ? "bg-slate-900 hover:bg-slate-800 text-white cursor-pointer"
                        : "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed"
                    }`}
                  >
                    {bookingSubmitting ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Confirmando Reserva...</span>
                      </>
                    ) : (
                      <span>Confirmar Reserva</span>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* PESTAÑA 2: MIS CITAS ACTIVAS */}
        {activeTab === "citas" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-1">
              <div>
                <h2 className="text-sm font-bold text-slate-900">Citas Programadas</h2>
                <p className="text-[11px] text-slate-500">Consulta o gestiona tus próximas visitas</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("reservar")}
                className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 text-xs font-semibold transition-colors shadow-2xs"
              >
                + Nueva Cita
              </button>
            </div>

            {activeAppointments.length === 0 ? (
              <div className="p-8 rounded-2xl bg-white border border-slate-200/90 shadow-2xs text-center space-y-3">
                <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-500 text-lg flex items-center justify-center mx-auto">
                  📅
                </div>
                <h3 className="text-xs font-bold text-slate-900">No tienes citas activas</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  No hemos localizado ninguna consulta activa asociada a tu número en {clinic.name}.
                </p>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setActiveTab("reservar")}
                    className="py-2 px-4 rounded-lg bg-slate-900 text-white font-bold text-xs hover:bg-slate-800 transition-colors shadow-sm"
                  >
                    Reservar Cita
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5">
                {activeAppointments.map((appt) => (
                  <div
                    key={appt.id}
                    className="p-4 rounded-xl bg-white border border-slate-200 hover:border-slate-300 shadow-2xs transition-all space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 mb-1">
                          ● {appt.status}
                        </span>
                        <h4 className="text-xs font-bold text-slate-900">{appt.treatment}</h4>
                        <p className="text-[11px] text-slate-500">{appt.doctor}</p>
                      </div>

                      <div className="text-right">
                        <div className="text-sm font-black text-slate-900">{appt.time} h</div>
                        <div className="text-[11px] text-slate-500 capitalize">{appt.dateFormatted}</div>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpenModifyModal(appt)}
                        disabled={actionLoading}
                        className="flex-1 py-1.5 px-3 rounded-lg bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 border border-slate-200 transition-colors shadow-2xs"
                      >
                        Modificar Fecha
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCancelAppointment(appt)}
                        disabled={actionLoading}
                        className="py-1.5 px-3 rounded-lg bg-white hover:bg-rose-50 text-xs font-semibold text-rose-600 border border-rose-200 transition-colors shadow-2xs"
                      >
                        Anular
                      </button>
                      <a
                        href={`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
                          `Cita en ${clinic.name} - ${appt.treatment}`
                        )}&dates=${appt.date.replace(/-/g, "")}T${appt.time.replace(/:/g, "")}00Z/${appt.date.replace(/-/g, "")}T${appt.time.replace(/:/g, "")}00Z&details=${encodeURIComponent(
                          `Cita médica en ${clinic.name} con ${appt.doctor}.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-1.5 px-3 rounded-lg bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-600 border border-slate-200 transition-colors"
                        title="Añadir a Google Calendar"
                      >
                        Calendar
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Modal Reprogramar Fecha */}
      {modifyModalAppt && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-md bg-white border-t sm:border border-slate-200 rounded-t-2xl sm:rounded-2xl p-5 space-y-4 max-h-[85vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <div>
                <h3 className="text-xs font-bold text-slate-900">Reprogramar Consulta</h3>
                <p className="text-[11px] text-slate-500">{modifyModalAppt.treatment} · {modifyModalAppt.doctor}</p>
              </div>
              <button
                type="button"
                onClick={() => setModifyModalAppt(null)}
                className="w-7 h-7 rounded-lg bg-slate-100 text-slate-500 hover:text-slate-800 flex items-center justify-center text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <div>
              <span className="block text-xs font-bold text-slate-800 mb-1.5">Selecciona Nuevo Día</span>
              <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                {workingDays.map((d) => {
                  const isSelected = modifyDate === d.iso;
                  return (
                    <button
                      key={d.iso}
                      type="button"
                      onClick={() => setModifyDate(d.iso)}
                      className={`flex-shrink-0 w-14 p-2 rounded-lg text-center border transition-all ${
                        isSelected
                          ? "bg-slate-900 text-white border-slate-900 font-bold shadow-sm"
                          : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50 shadow-2xs"
                      }`}
                    >
                      <div
                        className={`text-[9px] uppercase font-semibold ${
                          isSelected
                            ? "text-slate-300"
                            : d.isToday
                            ? "text-emerald-600 font-bold"
                            : "text-slate-400"
                        }`}
                      >
                        {d.label}
                      </div>
                      <div className="text-sm font-black my-0.5">{d.dayNum}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block text-xs font-bold text-slate-800 mb-1.5">Selecciona Nueva Hora</span>
              {loadingModifySlots ? (
                <div className="p-4 text-center text-xs text-slate-500">Consultando agenda...</div>
              ) : modifySlots.length === 0 ? (
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-center text-xs text-slate-500">
                  Sin turnos libres en este día. Selecciona otra fecha.
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {modifySlots.map((slot) => {
                    const isSelected = selectedModifySlot === slot.time;
                    return (
                      <button
                        key={slot.time}
                        type="button"
                        onClick={() => setSelectedModifySlot(slot.time)}
                        className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-all text-center ${
                          isSelected
                            ? "bg-slate-900 text-white border-slate-900 shadow-sm"
                            : "bg-white text-slate-800 border-slate-200 hover:bg-slate-50 shadow-2xs"
                        }`}
                      >
                        {slot.timeLabel || `${slot.time} h`}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="pt-2 flex gap-2">
              <button
                type="button"
                onClick={() => setModifyModalAppt(null)}
                className="flex-1 py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleExecuteModify}
                disabled={actionLoading || !selectedModifySlot}
                className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all shadow-sm ${
                  selectedModifySlot && !actionLoading
                    ? "bg-slate-900 hover:bg-slate-800 text-white cursor-pointer"
                    : "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed"
                }`}
              >
                {actionLoading ? "Guardando..." : "Confirmar Cambio"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
