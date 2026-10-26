"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

interface AppointmentData {
  id?: string;
  patientName: string;
  doctorName: string;
  clinicName: string;
  dateStr: string;
  timeStr: string;
  service: string;
  googleUrl: string;
  icsUrl: string;
}

function CalendarContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const paramDoctor = searchParams.get("doctor");
  const paramDate = searchParams.get("date");
  const paramTime = searchParams.get("time");
  const paramClinic = searchParams.get("clinic");

  const [loading, setLoading] = useState(true);
  const [isApple, setIsApple] = useState(false);
  const [data, setData] = useState<AppointmentData>({
    patientName: "Paciente",
    doctorName: paramDoctor || "Dr. Jose Gabriel",
    clinicName: paramClinic || "ClinicNova",
    dateStr: paramDate || "Próxima consulta",
    timeStr: paramTime || "11:30 h",
    service: "Revisión / Consulta Dental",
    googleUrl: "",
    icsUrl: `/api/citas/ics${id ? `?id=${id}` : ""}`,
  });

  useEffect(() => {
    // Detectar si el usuario está en iOS/macOS para priorizar Apple Calendar
    const userAgent = navigator.userAgent || navigator.vendor || (window as any).opera;
    const isIosOrMac = /iPad|iPhone|iPod|Macintosh/i.test(userAgent);
    setIsApple(isIosOrMac);

    async function loadAppointment() {
      try {
        if (id) {
          const res = await fetch(`/api/citas/manage?id=${id}`);
          if (res.ok) {
            const json = await res.json();
            const appt = json.appointment || json.data;
            if (appt) {
              const dtParts = (appt.fecha || "").split("T");
              const dStr = dtParts[0] || paramDate || "Fecha confirmada";
              const tStr = dtParts[1] ? dtParts[1].slice(0, 5) : paramTime || "11:30";

              const gUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
                `Cita Dental en ${appt.clinica || "ClinicNova"} - ${appt.doctor || "Dr. Jose Gabriel"}`
              )}&dates=${dStr.replace(/-/g, "")}T${tStr.replace(/:/g, "")}00Z/${dStr.replace(/-/g, "")}T${tStr.replace(/:/g, "")}00Z&details=${encodeURIComponent(
                `Cita dental confirmada para ${appt.nombre_cliente || "Paciente"}.`
              )}&location=${encodeURIComponent(appt.clinica || "ClinicNova")}`;

              setData({
                id: String(appt.id_cita || id),
                patientName: appt.nombre_cliente || "Paciente",
                doctorName: appt.doctor || paramDoctor || "Dr. Jose Gabriel",
                clinicName: appt.clinica || paramClinic || "ClinicNova",
                dateStr: dStr,
                timeStr: `${tStr} h`,
                service: appt.motivo || "Consulta / Revisión",
                googleUrl: gUrl,
                icsUrl: `/api/citas/ics?id=${id}`,
              });
            }
          }
        }
      } catch (e) {
        console.error("Error cargando cita:", e);
      } finally {
        setLoading(false);
      }
    }

    loadAppointment();
  }, [id, paramDate, paramTime, paramDoctor, paramClinic]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white flex flex-col justify-between p-4 sm:p-8 font-sans selection:bg-emerald-500 selection:text-white">
      {/* Header Minimalista */}
      <header className="max-w-xl mx-auto w-full flex items-center justify-between py-4 border-b border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <span className="text-xl">🦷</span>
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white">{data.clinicName}</h1>
            <p className="text-xs text-emerald-400 font-medium">Cita 100% Confirmada</p>
          </div>
        </div>
        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse mr-1.5"></span>
          Activa
        </span>
      </header>

      {/* Main Content Card */}
      <main className="max-w-xl mx-auto w-full my-auto py-6">
        <div className="bg-slate-900/70 backdrop-blur-xl border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
          {/* Luz de fondo sutil */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10">
            <div className="text-center mb-6">
              <span className="inline-block p-3 bg-emerald-500/10 rounded-2xl text-emerald-400 text-3xl mb-3 border border-emerald-500/20 shadow-inner">
                📅
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Añade tu Cita a tu Móvil
              </h2>
              <p className="text-sm text-slate-400 mt-1 max-w-sm mx-auto">
                Guárdala en 1 clic para recibir recordatorios automáticos y no olvidar tu visita.
              </p>
            </div>

            {/* Detalles de la cita */}
            <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-4 sm:p-5 mb-6 space-y-3">
              <div className="flex items-center justify-between pb-3 border-b border-slate-700/40">
                <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Fecha y Hora</span>
                <span className="text-sm font-bold text-emerald-400">
                  {data.dateStr} · {data.timeStr}
                </span>
              </div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-700/40">
                <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Especialista</span>
                <span className="text-sm font-semibold text-white">{data.doctorName}</span>
              </div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-700/40">
                <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Tratamiento</span>
                <span className="text-sm font-medium text-slate-200">{data.service}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Centro</span>
                <span className="text-sm font-medium text-slate-200">{data.clinicName}</span>
              </div>
            </div>

            {/* Botones de acción directa según plataforma */}
            <div className="space-y-3">
              {isApple ? (
                <>
                  <a
                    href={data.icsUrl}
                    download="cita-clinicnova.ics"
                    className="w-full py-4 px-6 bg-white hover:bg-slate-100 text-slate-950 font-bold rounded-2xl flex items-center justify-center gap-3 shadow-xl transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <svg className="w-5 h-5 fill-current" viewBox="0 0 170 170">
                      <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.35.13-9.16-1.9-14.42-6.08-3.69-3.04-7.69-7.86-12-14.46-6.04-9.22-10.74-19.81-14.1-31.76-3.36-11.96-5.04-23.36-5.04-34.19 0-14.12 3.51-25.96 10.54-35.53 7.02-9.56 16.03-14.47 27.02-14.72 4.13 0 9.07 1.13 14.82 3.39 5.75 2.26 9.53 3.44 11.34 3.53 1.63-.1 5.48-1.29 11.55-3.57 6.07-2.28 11.03-3.32 14.89-3.13 13.91.73 24.58 5.66 32.01 14.81-12.01 7.29-17.84 17.1-17.49 29.43.34 10.14 4.22 18.52 11.64 25.13 7.42 6.61 16.32 10.37 26.69 11.28-2.61 7.74-5.83 15.22-9.67 22.44zM119.22 33.15c0-7.39 2.65-14.37 7.95-20.94 5.3-6.57 11.85-10.87 19.65-12.21.2 1.4.3 2.7.3 3.91 0 7.39-2.77 14.52-8.31 21.39-5.54 6.87-12.13 11.12-19.77 12.75-.14-1.63-.22-3.26-.22-4.9z" />
                    </svg>
                    <span>Añadir a Apple Calendar (iPhone / Mac)</span>
                  </a>

                  {data.googleUrl && (
                    <a
                      href={data.googleUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3.5 px-6 bg-slate-800 hover:bg-slate-700/80 text-slate-200 font-semibold rounded-2xl flex items-center justify-center gap-2 border border-slate-700 transition"
                    >
                      <span>🤖 Añadir a Google Calendar (Android / PC)</span>
                    </a>
                  )}
                </>
              ) : (
                <>
                  {data.googleUrl ? (
                    <a
                      href={data.googleUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-4 px-6 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-2xl flex items-center justify-center gap-3 shadow-xl shadow-emerald-500/20 transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
                    >
                      <span className="text-xl">🤖</span>
                      <span>Añadir a Google Calendar (Android)</span>
                    </a>
                  ) : null}

                  <a
                    href={data.icsUrl}
                    download="cita-clinicnova.ics"
                    className="w-full py-3.5 px-6 bg-slate-800 hover:bg-slate-700/80 text-slate-200 font-semibold rounded-2xl flex items-center justify-center gap-2 border border-slate-700 transition"
                  >
                    <span>🍏 Añadir a Apple Calendar (.ics)</span>
                  </a>
                </>
              )}
            </div>

            {/* Aviso de confirmación */}
            <p className="text-center text-xs text-slate-500 mt-6 flex items-center justify-center gap-1.5">
              <span>🔒</span> Cita confirmada y sincronizada en tiempo real con {data.clinicName}.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-xl mx-auto w-full text-center py-4 border-t border-slate-800/80 text-xs text-slate-500">
        © {new Date().getFullYear()} {data.clinicName} · Powered by ClinicNova SaaS
      </footer>
    </div>
  );
}

export default function CalendarLandingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <CalendarContent />
    </Suspense>
  );
}
