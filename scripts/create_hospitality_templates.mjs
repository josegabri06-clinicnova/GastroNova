/**
 * Script de aprovisionamiento de Plantillas Oficiales de Hostelería en Meta Graph API v22.0
 * GastroNova - SaaS Multi-Tenant para Restaurantes
 */

const GRAPH_API_URL = 'https://graph.facebook.com/v22.0';
const ACCESS_TOKEN = process.env.META_WA_ACCESS_TOKEN || '';

if (!ACCESS_TOKEN) {
  console.error('Falta META_WA_ACCESS_TOKEN en el entorno.');
  process.exit(1);
}

// El WABA_ID puede ser pasado como argumento: node scripts/create_hospitality_templates.mjs <TU_WABA_ID>
const WABA_ID = process.argv[2] || process.env.META_WABA_ID;

async function postTemplate(tpl) {
  console.log(`\n==================================================`);
  console.log(`🍽️ Creando plantilla oficial: '${tpl.name}' (${tpl.category} / ${tpl.language})...`);
  try {
    const res = await fetch(`${GRAPH_API_URL}/${WABA_ID}/message_templates`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ACCESS_TOKEN}`,
      },
      body: JSON.stringify(tpl),
    });
    const data = await res.json();
    console.log(`Resultado de Meta:`, JSON.stringify(data, null, 2));
    return data;
  } catch (err) {
    console.error(`Error de red con Meta Graph API:`, err);
  }
}

async function main() {
  if (!WABA_ID) {
    console.error(`\n❌ ERROR: Falta el WABA_ID (WhatsApp Business Account ID).`);
    console.log(`Uso: node scripts/create_hospitality_templates.mjs <TU_WABA_ID>`);
    console.log(`O define la variable META_WABA_ID en .env.local\n`);
    process.exit(1);
  }

  console.log(`🚀 Iniciando aprovisionamiento en Meta Graph API v22.0 para WABA: ${WABA_ID}`);

  // 1. reserva_mesa_confirmacion (UTILITY)
  await postTemplate({
    name: 'reserva_mesa_confirmacion',
    language: 'es',
    category: 'UTILITY',
    components: [
      {
        type: 'BODY',
        text: '¡Hola {{1}}! 🍽️ Te confirmamos que tu mesa en *{{2}}* está reservada con éxito:\n\n📅 Fecha: {{3}}\n⏰ Hora: {{4}}\n👥 Personas: {{5}}\n📍 Zona: {{6}}\n\nSi necesitas modificar o cancelar tu reserva, responde directamente a este WhatsApp. ¡Te esperamos!',
        example: {
          body_text: [['Carlos', 'Restaurante Piloto Madrid', '28/10/2026', '14:00 h', '4 comensales', 'Salón Principal']],
        },
      },
    ],
  });

  // 2. reconfirmacion_mesa_3h (UTILITY con botones de Quick Reply)
  await postTemplate({
    name: 'reconfirmacion_mesa_3h',
    language: 'es',
    category: 'UTILITY',
    components: [
      {
        type: 'BODY',
        text: '¡Hola {{1}}! 🍽️ En 3 horas te esperamos en *{{2}}* para tu reserva de *{{3}} personas* a las *{{4}}*.\n\nPor favor, selecciona una opción abajo para reconfirmar tu mesa:',
        example: {
          body_text: [['Carlos', 'Restaurante Piloto Madrid', '4', '14:00 h']],
        },
      },
      {
        type: 'BUTTONS',
        buttons: [
          {
            type: 'QUICK_REPLY',
            text: 'Sí, confirmamos mesa',
          },
          {
            type: 'QUICK_REPLY',
            text: 'Liberar mesa',
          },
        ],
      },
    ],
  });

  // 3. modificacion_reserva_mesa (UTILITY)
  await postTemplate({
    name: 'modificacion_reserva_mesa',
    language: 'es',
    category: 'UTILITY',
    components: [
      {
        type: 'BODY',
        text: '¡Hola {{1}}! 🔄 Tu reserva en *{{2}}* ha sido modificada con éxito:\n\n📅 Nueva Fecha: {{3}}\n⏰ Nueva Hora: {{4}}\n👥 Personas: {{5}}\n\nTu mesa ha sido actualizada en nuestro sistema. ¡Muchas gracias!',
        example: {
          body_text: [['Carlos', 'Restaurante Piloto Madrid', '28/10/2026', '21:30 h', '2 comensales']],
        },
      },
    ],
  });

  // 4. cancelacion_reserva_mesa (UTILITY)
  await postTemplate({
    name: 'cancelacion_reserva_mesa',
    language: 'es',
    category: 'UTILITY',
    components: [
      {
        type: 'BODY',
        text: '¡Hola {{1}}! ❌ Te confirmamos que tu reserva del {{2}} a las {{3}} en *{{4}}* ha sido cancelada.\n\nAgradecemos que nos hayas avisado para liberar la mesa. ¡Esperamos recibirte pronto!',
        example: {
          body_text: [['Carlos', '28/10/2026', '14:00 h', 'Restaurante Piloto Madrid']],
        },
      },
    ],
  });

  // 5. bienvenida_carta_reservas (MARKETING)
  await postTemplate({
    name: 'bienvenida_carta_reservas',
    language: 'es',
    category: 'MARKETING',
    components: [
      {
        type: 'BODY',
        text: '¡Hola! 👋 Te damos la bienvenida a *{{1}}* 🍽️🍷\n\n¿Quieres reservar mesa o ver nuestra carta? Pulsa una opción abajo 👇\n\nHorario de cocina: {{2}}',
        example: {
          body_text: [['Restaurante Piloto Madrid', 'M-D 13:30-16:30 / 20:30-23:30']],
        },
      },
      {
        type: 'BUTTONS',
        buttons: [
          {
            type: 'QUICK_REPLY',
            text: 'Reservar mesa',
          },
          {
            type: 'QUICK_REPLY',
            text: 'Ver Carta',
          },
          {
            type: 'QUICK_REPLY',
            text: 'Mis Reservas',
          },
        ],
      },
    ],
  });

  console.log(`\n✅ Envío de plantillas oficiales completado.`);
}

main();
