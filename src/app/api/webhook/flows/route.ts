import { NextRequest, NextResponse } from "next/server";
import { DateTime } from "luxon";
import { decryptFlowRequest, encryptFlowResponse } from "@/lib/flow-crypto";
import { getAvailableSlots } from "@/lib/google-calendar";
import {
  getUpcomingAppointments,
  getClinicByPhoneOrId,
  getWorkersForClinic,
  mapDoctorToWorkerId,
} from "@/lib/supabase";

const CLINIC_TIMEZONE = process.env.CLINIC_TIMEZONE || "Europe/Madrid";

/**
 * Health check para comprobación de estado de Meta Flows
 */
export async function GET() {
  return NextResponse.json({
    status: "active",
    message: "ClinicNova WhatsApp Flows Data Endpoint Online",
  });
}

/**
 * Endpoint de Intercambio de Datos para WhatsApp Flows
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // 1. Caso comprobación de salud sin encriptar (Ping)
    if (body.action === "ping") {
      return NextResponse.json({
        version: "3.0",
        data: { status: "active" },
      });
    }

    const privateKey = process.env.FLOW_PRIVATE_KEY || process.env.GOOGLE_PRIVATE_KEY || "";

    // 2. Si viene la petición encriptada oficial de WhatsApp Flows
    if (body.encrypted_flow_data && body.encrypted_aes_key && body.initial_vector) {
      if (!privateKey) {
        console.warn("[Flows Endpoint] Falta FLOW_PRIVATE_KEY para desencriptar el Flow.");
        return new Response("Private Key not configured", { status: 500 });
      }

      const { decryptedData, aesKey, initialVector } = decryptFlowRequest(
        body,
        privateKey
      );

      console.log("[Flows Endpoint] 📥 Acción recibida del Flow:", decryptedData);

      const action = decryptedData.action;
      const screen = decryptedData.screen;
      const data = decryptedData.data || {};
      const rawToken = String(decryptedData.flow_token || data.flow_token || "");

      let responseObj: any = {
        version: "3.0",
        data: { status: "active" },
      };

      function parseFlowDate(rawDate: any): string {
        if (!rawDate) {
          return DateTime.now().setZone(CLINIC_TIMEZONE).plus({ days: 1 }).toISODate()!;
        }
        if (typeof rawDate === "number" || (/^\d+$/.test(String(rawDate)) && String(rawDate).length >= 10)) {
          const num = Number(rawDate);
          const ms = String(num).length === 10 ? num * 1000 : num;
          const dt = DateTime.fromMillis(ms, { zone: CLINIC_TIMEZONE });
          if (dt.isValid) return dt.toISODate()!;
        }
        const dt = DateTime.fromISO(String(rawDate), { zone: CLINIC_TIMEZONE });
        if (dt.isValid) return dt.toISODate()!;

        return DateTime.now().setZone(CLINIC_TIMEZONE).plus({ days: 1 }).toISODate()!;
      }

      // Manejo de Ping dentro del túnel encriptado
      if (action === "ping") {
        responseObj = {
          version: "3.0",
          data: { status: "active" },
        };
      }
      // Manejo de carga inicial o cambio de pantalla (INIT / data_exchange)
      else if (action === "INIT" || action === "data_exchange") {
        // Identificar si la solicitud corresponde al flujo de Gestión/Modificación o al de Agendar Cita
        const hasManagePrefix =
          rawToken.startsWith("manage_") ||
          rawToken.startsWith("modify_") ||
          rawToken.includes("gestionar") ||
          rawToken.includes("anular") ||
          rawToken.includes("cancel");

        const isExplicitManageScreen =
          screen === "BUSCAR_CITA" ||
          screen === "SELECCIONAR_ACCION" ||
          screen === "MODIFICAR_CITA" ||
          screen === "CANCELAR_CITA";

        let isManageFlow = false;
        if (isExplicitManageScreen) {
          isManageFlow = true;
        } else if (hasManagePrefix) {
          isManageFlow = true;
        } else {
          // Si no tiene prefijo explícito de gestión, es SIEMPRE el flujo de Agendar Cita
          isManageFlow = false;
        }

        // Determinar la pantalla de destino en función de la acción del usuario
        let targetScreen = screen;

        if (action === "INIT" || !targetScreen) {
          targetScreen = isManageFlow ? "BUSCAR_CITA" : "AGENDAR_CITA";
        } else if (screen === "BUSCAR_CITA") {
          // El usuario seleccionó una cita en BUSCAR_CITA y pulsó Continuar -> Ir a SELECCIONAR_ACCION
          targetScreen = "SELECCIONAR_ACCION";
        } else if (screen === "SELECCIONAR_ACCION") {
          // El usuario eligió Modificar o Cancelar en SELECCIONAR_ACCION y pulsó Continuar
          const chosenAction = String(data.accion || data.action || "").toLowerCase();
          if (chosenAction === "cancelar" || chosenAction === "anular" || chosenAction.includes("cancel")) {
            targetScreen = "CANCELAR_CITA";
          } else if (chosenAction === "modificar" || chosenAction === "cambiar" || chosenAction.includes("modif")) {
            targetScreen = "MODIFICAR_CITA";
          } else {
            targetScreen = "MODIFICAR_CITA";
          }
        } else if (screen === "MODIFICAR_CITA") {
          targetScreen = "MODIFICAR_CITA";
        } else if (screen === "CANCELAR_CITA") {
          targetScreen = "CANCELAR_CITA";
        } else if (screen === "AGENDAR_CITA") {
          targetScreen = "AGENDAR_CITA";
        }

        console.log(
          `[Flows Endpoint] 🎯 Evento '${action}' desde '${screen}' -> Navegando a '${targetScreen}' (isManage: ${isManageFlow}, rawToken: '${rawToken}')`
        );

        // 1. Extraer identificador de clínica y teléfono del paciente desde el flow_token
        let extractedClinicId: string | number | undefined = data.clinic_id || data.phone_number_id;
        let phone = rawToken;

        if (rawToken.includes("_")) {
          const parts = rawToken.split("_");
          // Si el token tiene formato: manage_1_34618298911 o book_3_34611111111
          if (parts.length >= 3 && /^\d+$/.test(parts[1])) {
            extractedClinicId = Number(parts[1]);
            phone = parts.slice(2).join("_");
          } else {
            phone = parts[parts.length - 1];
          }
        } else if (phone.startsWith("{")) {
          try {
            const parsed = JSON.parse(phone);
            phone = parsed.phone || parsed.from || parsed.to || phone;
            extractedClinicId = parsed.clinic_id || extractedClinicId;
          } catch {}
        }

        const clinic = await getClinicByPhoneOrId(extractedClinicId || rawToken);
        const clinicTz = clinic.timezone || CLINIC_TIMEZONE;

        let formattedAppointments: Array<{ id: string; title: string; description: string }> = [];
        try {
          const upcoming = await getUpcomingAppointments(phone, clinic.id_clinica, 4);
          if (upcoming.length > 0) {
            formattedAppointments = upcoming.map((a) => {
              const startDt = a.start_time
                ? DateTime.fromISO(a.start_time, { zone: clinicTz })
                : null;
              const titleFormatted =
                startDt && startDt.isValid
                  ? startDt.setLocale("es").toFormat("dd LLL yyyy - HH:mm 'h'")
                  : `📅 ${a.appointment_date}`;

              return {
                id: String(a.id || `cita_${a.appointment_date}`),
                title: titleFormatted,
                description: `👨‍⚕️ ${a.doctor_name || "Especialista"} · ${a.reason || "Revisión / Consulta"}`,
              };
            });
          }
        } catch (err) {
          console.error("[Flows Endpoint] Error consultando citas en Supabase:", err);
        }

        if (formattedAppointments.length === 0) {
          formattedAppointments = [
            {
              id: "sin_citas",
              title: "No tienes citas activas",
              description: "Pulsa en Reservar Cita para agendar",
            },
          ];
        }

        // Obtener detalles de la cita seleccionada para mostrar resumen en CANCELAR_CITA / SELECCIONAR_ACCION
        const selectedCitaId =
          data.cita_id ||
          data.cita_seleccionada ||
          data.citas_disponibles ||
          data.citas_activas ||
          formattedAppointments[0]?.id;

        let selectedCitaText = `Cita en ${clinic.nombre_clinica || "Clínica ClinicNova"}`;
        let selectedCitaDoctor = "Dr. Jose";
        let selectedCitaFecha = "";

        if (selectedCitaId && selectedCitaId !== "sin_citas") {
          const found = formattedAppointments.find((a) => a.id === selectedCitaId);
          if (found) {
            selectedCitaText = `${found.title} · ${found.description}`;
            selectedCitaFecha = found.title;
          }
        }

        // 2. Obtener slots disponibles para Google Calendar y Supabase
        const rawDate =
          data.fecha ||
          data.date ||
          data.nueva_fecha ||
          data.min_date ||
          data.selected_date;
        const targetDate = parseFlowDate(rawDate);

        // Extraer doctor seleccionado en el Flow (ej: "1" o "Dr. Jose")
        const rawDoctor =
          data.doctor ||
          data.trabajador ||
          data.id_trabajador ||
          data.especialista ||
          data.doctor_id ||
          data.trabajadores_disponibles ||
          data.doctores_disponibles ||
          "1";
        const selectedWorkerId = mapDoctorToWorkerId(rawDoctor);

        // Extraer tratamiento seleccionado y calcular duración (30 min para revisiones/limpiezas, 60 min para extracciones, cirugías y otro)
        const rawTratamiento = String(data.tratamiento || data.motivo || data.tipo_tratamiento || "").trim().toLowerCase();
        let targetDuration = 60;
        if (
          rawTratamiento === "revision" ||
          rawTratamiento === "limpieza" ||
          rawTratamiento.includes("revision") ||
          rawTratamiento.includes("limpieza") ||
          rawTratamiento.includes("valoracion") ||
          rawTratamiento.includes("30")
        ) {
          targetDuration = 30;
        } else {
          targetDuration = 60;
        }

        let slots: any[] = [];
        try {
          slots = await getAvailableSlots(targetDate, undefined, selectedWorkerId, targetDuration);
        } catch (err) {
          console.error("[Flows Endpoint] Error consultando Google Calendar y citas:", err);
        }

        const morningSlots = slots.filter((s) => {
          const hour = Number(s.timeLabel.split(":")[0]);
          return hour < 15;
        });

        const afternoonSlots = slots.filter((s) => {
          const hour = Number(s.timeLabel.split(":")[0]);
          return hour >= 15;
        });

        const formattedAll = slots.map((s) => ({ id: s.timeLabel, title: s.timeLabel }));
        const formattedMorning = morningSlots.map((s) => ({ id: s.timeLabel, title: s.timeLabel }));
        const formattedAfternoon = afternoonSlots.map((s) => ({ id: s.timeLabel, title: s.timeLabel }));

        const fallbackSlot = [{ id: "sin_huecos", title: "Sin huecos disponibles" }];
        const availableSlotsList = formattedAll.length > 0 ? formattedAll : fallbackSlot;

        // 3. Obtener doctores dinámicos para la clínica
        let dynamicWorkers = await getWorkersForClinic(clinic.id_clinica);
        if (!dynamicWorkers || dynamicWorkers.length === 0) {
          dynamicWorkers = [
            { id: "1", title: "👨‍⚕️ Dr. Jose" },
            { id: "2", title: "👨‍⚕️ Dr. Manuel" },
          ];
        }

        const todayIso = DateTime.now().setZone(clinic.timezone || CLINIC_TIMEZONE).toISODate()!;
        const maxDateIso = DateTime.now().setZone(clinic.timezone || CLINIC_TIMEZONE).plus({ months: 6 }).toISODate()!;

        // 4. Respuesta universal compatible con todas las pantallas (BUSCAR_CITA, SELECCIONAR_ACCION, MODIFICAR_CITA, CANCELAR_CITA)
        responseObj = {
          version: "3.0",
          screen: targetScreen,
          data: {
            ...data,
            // Datos de la clínica
            nombre_clinica: clinic.nombre_clinica,
            clinica: clinic.nombre_clinica,
            // Datos de citas activas (BUSCAR_CITA)
            citas_disponibles: formattedAppointments,
            citas_activas: formattedAppointments,
            citas: formattedAppointments,
            mis_citas: formattedAppointments,
            lista_citas: formattedAppointments,
            hay_citas: formattedAppointments[0]?.id !== "sin_citas",
            // Información de la cita seleccionada (SELECCIONAR_ACCION / CANCELAR_CITA)
            cita_id: selectedCitaId,
            cita_seleccionada: selectedCitaId,
            cita_texto: selectedCitaText,
            cita_info: selectedCitaText,
            cita_resumen: selectedCitaText,
            resumen_cita: selectedCitaText,
            cita_fecha: selectedCitaFecha,
            cita_doctor: selectedCitaDoctor,
            // Horarios para RadioButtonsGroup 'nuevo_horario' y 'horarios_disponibles' (MODIFICAR_CITA y AGENDAR_CITA)
            nuevo_horario: availableSlotsList,
            horarios_disponibles: availableSlotsList,
            horarios_manana: formattedMorning.length > 0 ? formattedMorning : fallbackSlot,
            horarios_tarde: formattedAfternoon.length > 0 ? formattedAfternoon : fallbackSlot,
            horarios: availableSlotsList,
            manana: formattedMorning.length > 0 ? formattedMorning : fallbackSlot,
            tarde: formattedAfternoon.length > 0 ? formattedAfternoon : fallbackSlot,
            trabajadores_disponibles: dynamicWorkers,
            doctores_disponibles: dynamicWorkers,
            // Tratamientos interactivos con duraciones (30 min vs 1 hora)
            tratamientos_disponibles: [
              { id: "revision", title: "🔍 Revisión / Valoración inicial (30 min)" },
              { id: "limpieza", title: "✨ Limpieza dental / Higiene (30 min)" },
              { id: "extraccion", title: "🦷 Extracción muela del juicio / Cirugía (1 hora)" },
              { id: "empaste", title: "🛠️ Empaste / Reconstrucción (1 hora)" },
              { id: "endodoncia", title: "⚡ Endodoncia / Conducto (1 hora)" },
              { id: "implante", title: "🔩 Implante dental / Prótesis (1 hora)" },
              { id: "otro", title: "✏️ Otro tratamiento (especificar)" },
            ],
            fecha: targetDate,
            nueva_fecha: targetDate,
            min_date: todayIso,
            max_date: maxDateIso,
            hay_horarios: slots.length > 0,
            hay_manana: morningSlots.length > 0,
            hay_tarde: afternoonSlots.length > 0,
          },
        };
      }

      // Encriptar la respuesta de vuelta a WhatsApp
      const encryptedResponseBase64 = encryptFlowResponse(
        responseObj,
        aesKey,
        initialVector
      );

      return new Response(encryptedResponseBase64, {
        status: 200,
        headers: { "Content-Type": "text/plain" },
      });
    }

    return NextResponse.json({ status: "ok" });
  } catch (error: any) {
    console.error("[Flows Endpoint] Error procesando petición de Flow:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
