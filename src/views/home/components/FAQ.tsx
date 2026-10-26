import { useState } from 'react';

const faqs = [
  {
    question: '¿Cómo funciona la gestión automatizada por WhatsApp?',
    answer:
      'ClinicNova se conecta oficialmente a la API de WhatsApp de Meta y comprende el lenguaje natural de los pacientes. Es capaz de agendar citas, consultar huecos libres, resolver dudas frecuentes de tratamientos, enviar recordatorios y gestionar cancelaciones o reprogramaciones al instante.',
  },
  {
    question: '¿Cuánto tiempo tarda la puesta en marcha?',
    answer:
      'En menos de 72 horas tu clínica queda totalmente configurada y operativa. Nuestro equipo parametriza tus doctores, duraciones de consulta, tratamientos y entrena a la IA con las normas específicas de tu clínica.',
  },
  {
    question: '¿Qué ocurre si un paciente cancela o anula su cita?',
    answer:
      'El sistema actualiza de inmediato el calendario, libera el hueco y activa automáticamente el protocolo de rescate: ofrece la vacante a los pacientes de la lista de espera con mayor prioridad, garantizando que el sillón no quede desocupado.',
  },
  {
    question: '¿Se sincroniza con el calendario de la clínica?',
    answer:
      'Sí, la sincronización es bidireccional y en tiempo real con Google Calendar y sistemas de gestión de clínica. Cualquier cita agendada, movida o anulada por el doctor se refleja instantáneamente en el asistente de WhatsApp y viceversa.',
  },
  {
    question: '¿Cumple con el RGPD y normativas sanitarias?',
    answer:
      'Totalmente. Utilizamos infraestructura oficial certificada de Meta Cloud API con cifrado de extremo a extremo y cumplimos con el estándar RGPD europeo para datos de salud y privacidad de pacientes.',
  },
  {
    question: '¿Existe algún tipo de permanencia obligatoria?',
    answer:
      'No. No hay permanencia ni compromisos forzados. Puedes cancelar tu suscripción en cualquier momento. Además, cuentas con 14 días de garantía de satisfacción desde la puesta en marcha.',
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <section id="faq" className="py-28 md:py-36 bg-[#000000] text-white border-t border-white/[0.08]">
      <div className="max-w-4xl mx-auto px-6">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-20">
          <span className="text-xs uppercase tracking-[0.2em] text-neutral-500 font-mono mb-4 block">
            Preguntas Frecuentes
          </span>
          <h2 className="text-4xl sm:text-6xl font-semibold tracking-[-0.035em] text-white leading-[1.08] mb-6">
            Claridad en cada detalle.
          </h2>
          <p className="text-lg text-neutral-400 font-normal leading-relaxed">
            Todo lo que necesitas saber antes de implementar la automatización en tu consulta.
          </p>
        </div>

        {/* Minimalist Accordion */}
        <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div key={index} className="py-6">
                <button
                  onClick={() => toggle(index)}
                  className="w-full flex items-center justify-between text-left group cursor-pointer focus:outline-none"
                  aria-expanded={isOpen}
                >
                  <span
                    className={`text-lg sm:text-xl font-normal transition-colors pr-6 ${
                      isOpen ? 'text-white' : 'text-neutral-300 group-hover:text-white'
                    }`}
                  >
                    {faq.question}
                  </span>
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs text-neutral-400 border border-white/10 transition-transform duration-200 flex-shrink-0 ${
                      isOpen ? 'rotate-45 text-white border-white/30' : 'group-hover:border-white/20'
                    }`}
                  >
                    +
                  </span>
                </button>

                {isOpen && (
                  <div className="pt-4 pr-12 text-sm sm:text-base text-neutral-400 font-normal leading-relaxed">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
