/**
 * Script para enviar el primer mensaje oficial (hello_world) desde cualquier Phone Number ID en Meta
 * Uso: node scripts/send_first_message.js [phone_number_id] [destinatario]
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
const defaultPhoneId = process.env.META_WA_PHONE_NUMBER_ID || "922866517583306";

const phoneId = process.argv[2] || "1313633608506816";
const targetRecipient = process.argv[3] || "34618298911";

async function sendFirstMessage() {
  console.log(`\n======================================================`);
  console.log(`🚀 Enviando primer mensaje oficial (hello_world)`);
  console.log(`• Desde Phone Number ID: ${phoneId}`);
  console.log(`• Hacia Destinatario:    ${targetRecipient}`);
  console.log(`======================================================\n`);

  if (!token) {
    console.error("❌ Error: Falta META_WA_ACCESS_TOKEN en .env.local");
    process.exit(1);
  }

  const payload = {
    messaging_product: "whatsapp",
    to: targetRecipient.replace(/\D/g, ""),
    type: "template",
    template: {
      name: "hello_world",
      language: {
        code: "en_US",
      },
    },
  };

  try {
    const response = await fetch(
      `https://graph.facebook.com/v21.0/${phoneId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    const data = await response.json();
    console.log(`Status HTTP: ${response.status}`);
    console.log("Respuesta de Meta:", JSON.stringify(data, null, 2));

    if (response.ok) {
      console.log("\n✅ ¡Primer mensaje enviado con éxito! El número ya está activo en Meta.");
    } else {
      console.log("\n⚠️ Error devuelto por Meta al enviar.");
    }
  } catch (error) {
    console.error("❌ Error de red:", error);
  }
}

sendFirstMessage();
