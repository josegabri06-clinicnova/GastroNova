import fetch from 'node-fetch';

const GRAPH_API_URL = 'https://graph.facebook.com/v21.0';
const ACCESS_TOKEN = process.env.META_WA_ACCESS_TOKEN || 'EAAbMZBnocDPcBQXZAAa1jEiOoQJSTWaLTLzyWoAaERAjarPbviSjYXWCitQvX6CnhHNCEcNUnAWuiZAIU4VY7NjG7m8ZA9HwJzM6s8k29v4BxvfitmKkNdFTcQhMnPEcOUZCZBiNnA6ZACZCFRZBOyNJgK8XEwJa0UWqSxaTb9rosgMVtZC1ZBX4tMpNTZBU2ytZCjwZDZD';
const WABA_ID = '1293044046188395'; // Clinica Prueba ID 93
const BOOKING_FLOW_ID = 907815084924286;
const MODIFY_FLOW_ID = 1479757553782418;

async function postTemplate(tpl) {
  console.log(`\n========================================`);
  console.log(`🚀 Creando plantilla '${tpl.name}' (${tpl.language})...`);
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
    console.log(`Resultado:`, JSON.stringify(data, null, 2));
    return data;
  } catch (err) {
    console.error(`Error de red:`, err);
  }
}

async function main() {
  console.log(`Iniciando creación de plantillas oficiales en WABA ${WABA_ID}...`);

  // 1. confirmacion_cita
  await postTemplate({
    name: 'confirmacion_cita',
    language: 'es',
    category: 'UTILITY',
    components: [
      {
        type: 'BODY',
        text: '¡Hola {{1}}! 👋 Te confirmamos que tu cita en *{{2}}* ha sido agendada con éxito:\n\n📅 Fecha: {{3}}\n⏰ Hora: {{4}}\n🦷 Consulta: {{5}}\n\n📍 Te esperamos en nuestra clínica. Si necesitas modificarla o tienes alguna duda, puedes responder directamente a este mensaje.',
        example: {
          body_text: [['Carlos', 'Clinica Prueba', '20/10/2026', '10:00 h', 'Consulta General']]
        }
      }
    ]
  });

  // 2. cancelacion_cita
  await postTemplate({
    name: 'cancelacion_cita',
    language: 'es',
    category: 'UTILITY',
    components: [
      {
        type: 'BODY',
        text: '¡Hola {{1}}! ❌ Te confirmamos que tu cita del {{2}} a las {{3}} en {{4}} ha sido cancelada correctamente.\n\nSi deseas reagendarla para otro día o consultar nuevos huecos disponibles con nuestros doctores, indícanoslo por este chat.',
        example: {
          body_text: [['Carlos', '20/10/2026', '10:00 h', 'Clinica Prueba']]
        }
      }
    ]
  });

  // 3. modificacion_cita
  await postTemplate({
    name: 'modificacion_cita',
    language: 'es',
    category: 'UTILITY',
    components: [
      {
        type: 'BODY',
        text: '¡Hola {{1}}! 🔄 Tu cita en *{{2}}* ha sido modificada con éxito:\n\n📅 Nueva Fecha: {{3}}\n⏰ Nueva Hora: {{4}}\n🦷 Consulta: {{5}}\n\nTu agenda ha sido actualizada en nuestro sistema. Si necesitas cualquier otro cambio, respóndenos a este mensaje.',
        example: {
          body_text: [['Carlos', 'Clinica Prueba', '22/10/2026', '11:00 h', 'Consulta General']]
        }
      }
    ]
  });

  // 4. recordatorio_cita_24h
  await postTemplate({
    name: 'recordatorio_cita_24h',
    language: 'es',
    category: 'UTILITY',
    components: [
      {
        type: 'BODY',
        text: 'Hola {{1}}, te recordamos tu cita programada para mañana en *{{2}}*:\n\n• 📅 Fecha: {{3}}\n• ⏰ Hora: {{4}}\n• 👨‍⚕️ Especialista: {{5}}\n\n¡Te esperamos puntual para tu consulta!',
        example: {
          body_text: [['Carlos', 'Clinica Prueba', '20/10/2026', '10:00 h', 'Dr. Jose']]
        }
      }
    ]
  });

  // 5. recordatorio_24h_confirmar
  await postTemplate({
    name: 'recordatorio_24h_confirmar',
    language: 'es',
    category: 'UTILITY',
    components: [
      {
        type: 'BODY',
        text: 'Hola {{1}}, te recordamos tu cita programada para mañana en *{{2}}*:\n\n• 📅 Fecha: {{3}}\n• ⏰ Hora: {{4}}\n• 👨‍⚕️ Especialista: {{5}}\n\nPor favor, selecciona una opción abajo para confirmar tu asistencia a la consulta. ¡Te esperamos!',
        example: {
          body_text: [['Carlos', 'Clinica Prueba', '20/10/2026', '10:00 h', 'Dr. Jose']]
        }
      },
      {
        type: 'BUTTONS',
        buttons: [
          {
            type: 'QUICK_REPLY',
            text: 'Confirmar Asistencia'
          },
          {
            type: 'QUICK_REPLY',
            text: 'Modificar Cita'
          }
        ]
      }
    ]
  });

  // 6. confirmacion_cita_48h
  await postTemplate({
    name: 'confirmacion_cita_48h',
    language: 'es',
    category: 'UTILITY',
    components: [
      {
        type: 'BODY',
        text: 'Estimado/a {{1}}, le recordamos que tiene una cita reservada en *{{2}}* para el {{3}} a las {{4}} con {{5}}.\n\nPor favor, seleccione una opción abajo para gestionar su cita.\n⚠️ Si no responde, su cita se mantendrá confirmada automáticamente.',
        example: {
          body_text: [['Carlos', 'Clinica Prueba', '21/10/2026', '10:00 h', 'el especialista']]
        }
      },
      {
        type: 'BUTTONS',
        buttons: [
          {
            type: 'QUICK_REPLY',
            text: 'Confirmar cita'
          },
          {
            type: 'QUICK_REPLY',
            text: 'Modificar cita'
          },
          {
            type: 'QUICK_REPLY',
            text: 'Cancelar cita'
          }
        ]
      }
    ]
  });

  // 7. coger_cita_dentok2 (Booking flow template)
  await postTemplate({
    name: 'coger_cita_dentok2',
    language: 'en',
    category: 'MARKETING',
    components: [
      {
        type: 'BODY',
        text: '¡Hola! 👋 Bienvenido/a a {{1}} 🦷  \n¿Quieres agendar una cita?  \nPulsa el botón de abajo 👇',
        example: {
          body_text: [['Clinica Prueba']]
        }
      },
      {
        type: 'FOOTER',
        text: 'Horario: L-V 09:00-14:30 / 16:00-20:30'
      },
      {
        type: 'BUTTONS',
        buttons: [
          {
            type: 'FLOW',
            text: 'Reservar cita',
            flow_id: BOOKING_FLOW_ID,
            flow_action: 'DATA_EXCHANGE'
          }
        ]
      }
    ]
  });

  // 8. adelanto_cita_prioritaria
  await postTemplate({
    name: 'adelanto_cita_prioritaria',
    language: 'es',
    category: 'UTILITY',
    components: [
      {
        type: 'BODY',
        text: '¡Hola {{1}}! ⚡ Tenemos un hueco disponible anticipado en *{{2}}* con {{3}} el {{4}} a las {{5}}.\n\n¿Te gustaría adelantar tu consulta?',
        example: {
          body_text: [['Carlos', 'Clinica Prueba', 'el especialista', '20/10/2026', '09:00 h']]
        }
      },
      {
        type: 'BUTTONS',
        buttons: [
          {
            type: 'QUICK_REPLY',
            text: 'Sí, adelantar cita'
          },
          {
            type: 'QUICK_REPLY',
            text: 'Mantener mi cita'
          }
        ]
      }
    ]
  });

  console.log(`\n✅ Proceso de envío de plantillas finalizado.`);
}

main();
