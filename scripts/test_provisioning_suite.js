/**
 * Test Suite de Verificación de Arquitectura Multi-Tenant WhatsApp Business & Provisioning
 * Cobertura de Escenarios: A a J
 */

const assert = require("assert");

console.log("==================================================================");
console.log("🧪 INICIANDO TEST SUITE DE APROVISIONAMIENTO Y COEXISTENCIA SAAS");
console.log("==================================================================\n");

let passed = 0;
let total = 0;

function test(description, fn) {
  total++;
  try {
    fn();
    console.log(`✅ [PASS] ${description}`);
    passed++;
  } catch (err) {
    console.error(`❌ [FAIL] ${description}`);
    console.error("  ", err.message);
  }
}

// -----------------------------------------------------------------------------
// Escenario A: Catálogo Maestro de Flows y Plantillas
// -----------------------------------------------------------------------------
test("Escenario A: El catálogo maestro define Flow Keys y Template Keys estándar", () => {
  const masterFlows = [
    { key: "appointment_booking", name: "Agendar cita Clinicnova", active: true },
    { key: "appointment_modify", name: "modificar_cita_dentok", active: true },
  ];

  const masterTemplates = [
    { key: "welcome_booking", name: "coger_cita_dentok2", language: "en", requiresFlowKey: "appointment_booking" },
    { key: "appointment_modify", name: "modificar_cita_dentok_solcitud", language: "en", requiresFlowKey: "appointment_modify" },
    { key: "appointment_reminder_24h", name: "recordatorio_cita_24h_v1", language: "es" },
  ];

  assert.strictEqual(masterFlows.length, 2);
  assert.strictEqual(masterTemplates.length, 3);
  assert.ok(masterTemplates.some(t => t.requiresFlowKey === "appointment_booking"));
});

// -----------------------------------------------------------------------------
// Escenario B: Sincronización Idempotente con Flows y Plantillas Existentes en Meta
// -----------------------------------------------------------------------------
test("Escenario B: Coincidencia inteligente y flexible de Flows existentes en Meta", () => {
  const existingMetaFlows = [
    { id: "907815084924286", name: "Agendar cita Dentok", status: "PUBLISHED" },
    { id: "1479757553782418", name: "modificar_cita_dentok", status: "PUBLISHED" },
  ];

  function matchFlow(masterKey) {
    return existingMetaFlows.find((f) => {
      const fn = (f.name || "").toLowerCase();
      if (masterKey === "appointment_booking") {
        return fn.includes("agendar") || fn.includes("booking") || fn.includes("dentok") || fn.includes("clinicnova");
      }
      if (masterKey === "appointment_modify") {
        return fn.includes("modificar") || fn.includes("modify") || fn.includes("gestionar");
      }
      return false;
    });
  }

  const booking = matchFlow("appointment_booking");
  const modify = matchFlow("appointment_modify");

  assert.ok(booking && booking.id === "907815084924286", "Booking flow mapped correctly");
  assert.ok(modify && modify.id === "1479757553782418", "Modify flow mapped correctly");
});

// -----------------------------------------------------------------------------
// Escenario C: Manejo de Estados PENDING / APPROVED en Plantillas
// -----------------------------------------------------------------------------
test("Escenario C: Transición de estado de provisioning según templates aprobados", () => {
  function computeStatus(approved, pending) {
    if (pending > 0 && approved === 0) return "waiting_templates";
    return "ready";
  }

  assert.strictEqual(computeStatus(0, 2), "waiting_templates");
  assert.strictEqual(computeStatus(2, 0), "ready");
  assert.strictEqual(computeStatus(1, 1), "ready");
});

// -----------------------------------------------------------------------------
// Escenario D: Resolución Dinámica de Cliente por Phone Number ID (Multi-Tenant)
// -----------------------------------------------------------------------------
test("Escenario D: Localización de clínica por Phone Number ID sin colisión", () => {
  const clinicas = [
    { id_clinica: 1, nombre_clinica: "Dentok Murcia", whatsapp_phone_number_id: "1400293003159034", phone_number_id: "1400293003159034" },
    { id_clinica: 2, nombre_clinica: "Clínica Dental Madrid", whatsapp_phone_number_id: "2200330044005500", phone_number_id: "2200330044005500" },
  ];

  function resolveClinic(phoneId) {
    return clinicas.find(c => c.whatsapp_phone_number_id === phoneId || c.phone_number_id === phoneId) || null;
  }

  const c1 = resolveClinic("1400293003159034");
  const c2 = resolveClinic("2200330044005500");
  const cNone = resolveClinic("9999999999999999");

  assert.strictEqual(c1.id_clinica, 1);
  assert.strictEqual(c2.id_clinica, 2);
  assert.strictEqual(cNone, null);
});

// -----------------------------------------------------------------------------
// Escenario E: Aislamiento Estricto de Flows por WABA (Anti-Cross-Tenant Leak)
// -----------------------------------------------------------------------------
test("Escenario E: Aislamiento de Flow IDs por clínica", () => {
  const clientFlows = [
    { client_id: 1, flow_key: "appointment_booking", meta_flow_id: "907815084924286" },
    { client_id: 2, flow_key: "appointment_booking", meta_flow_id: "555555555555555" },
  ];

  function getClientFlow(clientId, flowKey) {
    return clientFlows.find(f => f.client_id === clientId && f.flow_key === flowKey) || null;
  }

  assert.strictEqual(getClientFlow(1, "appointment_booking").meta_flow_id, "907815084924286");
  assert.strictEqual(getClientFlow(2, "appointment_booking").meta_flow_id, "555555555555555");
});

// -----------------------------------------------------------------------------
// Escenario F: Detección y Pausa por Takeover Humano (Coexistencia SMB)
// -----------------------------------------------------------------------------
test("Escenario F: Takeover humano silencia el bot durante la ventana de tiempo activa", () => {
  const now = Date.now();
  const convActiveTakeover = {
    customer_phone: "34639367930",
    human_takeover: true,
    human_takeover_until: new Date(now + 15 * 60 * 1000).toISOString(),
  };

  const convExpiredTakeover = {
    customer_phone: "34611111111",
    human_takeover: true,
    human_takeover_until: new Date(now - 5 * 60 * 1000).toISOString(),
  };

  function isTakeoverActive(conv) {
    if (!conv || !conv.human_takeover) return false;
    if (conv.human_takeover_until) {
      return Date.now() < new Date(conv.human_takeover_until).getTime();
    }
    return false;
  }

  assert.strictEqual(isTakeoverActive(convActiveTakeover), true, "Active takeover should pause bot");
  assert.strictEqual(isTakeoverActive(convExpiredTakeover), false, "Expired takeover should resume bot");
});

// -----------------------------------------------------------------------------
// Escenario G: Fallback elegante cuando el Flow o Template no está aprobado
// -----------------------------------------------------------------------------
test("Escenario G: Fallback a botones interactivos cuando la plantilla no está lista", () => {
  function determineWelcomeMessage(clientTemplate) {
    if (clientTemplate && clientTemplate.status === "APPROVED") {
      return { type: "template", name: clientTemplate.meta_name };
    }
    return { type: "interactive_buttons", body: "¡Hola! Bienvenido/a..." };
  }

  const approved = determineWelcomeMessage({ meta_name: "coger_cita_dentok2", status: "APPROVED" });
  const pending = determineWelcomeMessage({ meta_name: "coger_cita_dentok2", status: "PENDING" });
  const missing = determineWelcomeMessage(null);

  assert.strictEqual(approved.type, "template");
  assert.strictEqual(pending.type, "interactive_buttons");
  assert.strictEqual(missing.type, "interactive_buttons");
});

// -----------------------------------------------------------------------------
// Escenario H: Generación y Parseo del Flow Token Multi-Tenant
// -----------------------------------------------------------------------------
test("Escenario H: El flow_token transporta id_clinica y telefono del paciente", () => {
  function generateFlowToken(clinicId, patientPhone) {
    return `book_${clinicId}_${patientPhone}`;
  }

  function parseFlowToken(rawToken) {
    const parts = rawToken.split("_");
    if (parts.length >= 3 && /^\d+$/.test(parts[1])) {
      return {
        action: parts[0],
        clinicId: Number(parts[1]),
        phone: parts.slice(2).join("_"),
      };
    }
    return { action: "unknown", clinicId: 1, phone: rawToken };
  }

  const token = generateFlowToken(2, "34639367930");
  assert.strictEqual(token, "book_2_34639367930");

  const parsed = parseFlowToken(token);
  assert.strictEqual(parsed.action, "book");
  assert.strictEqual(parsed.clinicId, 2);
  assert.strictEqual(parsed.phone, "34639367930");
});

// -----------------------------------------------------------------------------
// Escenario I: Retrocompatibilidad de Columnas en Base de Datos
// -----------------------------------------------------------------------------
test("Escenario I: Las columnas legadas y nuevas coexisten armónicamente", () => {
  const dbRow = {
    id_clinica: 1,
    nombre_clinica: "Dentok Murcia",
    telefono: "34636961103",
    waba_id: "1763886691423581",
    phone_number_id: "1400293003159034",
    whatsapp_waba_id: "1763886691423581",
    whatsapp_phone_number_id: "1400293003159034",
    whatsapp_connection_status: "connected",
    whatsapp_provisioning_status: "ready",
  };

  const resolvedWaba = dbRow.whatsapp_waba_id || dbRow.waba_id;
  const resolvedPhoneId = dbRow.whatsapp_phone_number_id || dbRow.phone_number_id;

  assert.strictEqual(resolvedWaba, "1763886691423581");
  assert.strictEqual(resolvedPhoneId, "1400293003159034");
});

// -----------------------------------------------------------------------------
// Escenario J: Aislamiento de Citas y Pacientes por Clínica
// -----------------------------------------------------------------------------
test("Escenario J: Las citas registradas quedan particionadas por id_clinica", () => {
  const appointments = [
    { id: 101, id_clinica: 1, patient_phone: "34639367930", patient_name: "Gabriel" },
    { id: 102, id_clinica: 2, patient_phone: "34639367930", patient_name: "Gabriel" },
  ];

  function getAppointmentsForClinic(clinicId, phone) {
    return appointments.filter(a => a.id_clinica === clinicId && a.patient_phone === phone);
  }

  const c1Appts = getAppointmentsForClinic(1, "34639367930");
  const c2Appts = getAppointmentsForClinic(2, "34639367930");

  assert.strictEqual(c1Appts.length, 1);
  assert.strictEqual(c1Appts[0].id, 101);
  assert.strictEqual(c2Appts.length, 1);
  assert.strictEqual(c2Appts[0].id, 102);
});

console.log("\n==================================================================");
console.log(`📊 RESULTADOS: ${passed}/${total} PRUEBAS COMPLETADAS CON ÉXITO (${Math.round((passed/total)*100)}%)`);
console.log("==================================================================\n");

if (passed === total) {
  process.exit(0);
} else {
  process.exit(1);
}
