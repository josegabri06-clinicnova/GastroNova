/**
 * Script para enviar mensaje de activación desde +34636961103 (Phone ID: 1313633608506816)
 * hacia el número de destino +34639367930
 */

const fs = require("fs");
const path = require("path");

function loadEnv() {
  const envPath = path.resolve(__dirname, "../.env.local");
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, "utf8");
    envContent.split("\n").forEach((line) => {
      const match = line.match(/^([^=]+)=(.*)$/);
      if (match) {
        let val = match[2].trim();
        if (val.startsWith("\"") && val.endsWith("\"")) val = val.slice(1, -1);
        process.env[match[1].trim()] = val;
      }
    });
  }
}

loadEnv();

const token = process.env.META_WA_ACCESS_TOKEN;
const senderPhoneId = process.env.META_WA_PHONE_NUMBER_ID || "1400293003159034"; // +34 636 96 11 03
const targetRecipient = "34639367930";   // +34 639 36 79 30

async function attemptActivation() {
  console.log("\n==================================================================");
  console.log("🚀 INICIANDO SCRIPT DE ACTIVACIÓN META WHATSAPP CLOUD API");
  console.log(`• Emisor (Phone ID): ${senderPhoneId} (+34 636 96 11 03)`);
  console.log(`• Destinatario:      ${targetRecipient} (+34 639 36 79 30)`);
  console.log("==================================================================\n");

  if (!token) {
    console.error("❌ Falta META_WA_ACCESS_TOKEN en .env.local");
    return;
  }

  // INTENTO 1: Plantilla oficial 'hello_world' (Idioma: en_US)
  console.log("1️⃣ Intentando envío de Plantilla oficial 'hello_world' (en_US)...");
  try {
    const res1 = await fetch(`https://graph.facebook.com/v21.0/${senderPhoneId}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: targetRecipient,
        type: "template",
        template: {
          name: "hello_world",
          language: { code: "en_US" },
        },
      }),
    });
    const data1 = await res1.json();
    console.log(`HTTP ${res1.status}:`, JSON.stringify(data1, null, 2));
    if (res1.ok) {
      console.log("✅ ¡Plantilla hello_world enviada con éxito!");
      return;
    }
  } catch (e) {
    console.error("Error en Intento 1:", e.message);
  }

  // INTENTO 2: Mensaje de texto simple de activación
  console.log("\n2️⃣ Intentando envío de Mensaje de Texto directo...");
  try {
    const res2 = await fetch(`https://graph.facebook.com/v21.0/${senderPhoneId}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: targetRecipient,
        type: "text",
        text: { preview_url: false, body: "👋 Hola, activación de WhatsApp Cloud API Clinicnova." },
      }),
    });
    const data2 = await res2.json();
    console.log(`HTTP ${res2.status}:`, JSON.stringify(data2, null, 2));
    if (res2.ok) {
      console.log("✅ ¡Mensaje de texto enviado con éxito!");
      return;
    }
  } catch (e) {
    console.error("Error en Intento 2:", e.message);
  }

  // INTENTO 3: Mensaje interactivo con botones
  console.log("\n3️⃣ Intentando envío de Mensaje Interactivo con Botones...");
  try {
    const res3 = await fetch(`https://graph.facebook.com/v21.0/${senderPhoneId}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: targetRecipient,
        type: "interactive",
        interactive: {
          type: "button",
          body: { text: "👋 ¡Bienvenido/a a Clinicnova! Selecciona una opción:" },
          action: {
            buttons: [
              { type: "reply", reply: { id: "btn_reservar", title: "📅 Reservar Cita" } },
              { type: "reply", reply: { id: "btn_gestionar", title: "🔄 Gestionar Cita" } },
              { type: "reply", reply: { id: "btn_info", title: "📍 Info y Horarios" } },
            ],
          },
        },
      }),
    });
    const data3 = await res3.json();
    console.log(`HTTP ${res3.status}:`, JSON.stringify(data3, null, 2));
    if (res3.ok) {
      console.log("✅ ¡Mensaje interactivo enviado con éxito!");
      return;
    }
  } catch (e) {
    console.error("Error en Intento 3:", e.message);
  }
}

attemptActivation();
