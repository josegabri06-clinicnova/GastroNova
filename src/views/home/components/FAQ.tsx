import { useState } from 'react';

const faqs = [
  {
    question: '¿Cómo funciona la reserva automática por WhatsApp?',
    answer:
      'GastroNova se conecta con el número oficial de WhatsApp de tu restaurante. Cuando un cliente solicita mesa, el asistente comprende el número de comensales, fecha y turno preferido, comprueba la disponibilidad real en el libro de reservas y registra la mesa de inmediato.',
  },
  {
    question: '¿En qué consiste la confirmación automática a 3 horas?',
    answer:
      'Exactamente 3 horas antes del inicio del turno de comida o cena, el sistema envía un mensaje con dos opciones: [Sí, confirmamos] y [Liberar mesa]. Si el comensal avisa que no podrá asistir, la mesa se libera al momento en el plano para poder asignarla a otro cliente.',
  },
  {
    question: '¿Cobráis comisiones por comensal sentado?',
    answer:
      'No. En GastroNova no hay comisiones por cubierto ni peajes variables. Pagas una suscripción plana mensual fija y mantienes el 100% de la facturación que generen tus reservas.',
  },
  {
    question: '¿Se pueden configurar turnos estrictos en fin de semana?',
    answer:
      'Sí. Puedes definir los turnos de servicio que necesites (por ejemplo, primer turno a las 20:30h y segundo a las 22:30h), así como aforos máximos independientes para el salón y la terraza.',
  },
  {
    question: '¿Funciona bien en tablets en la mesa de recepción?',
    answer:
      'Sí. La plataforma está adaptada para funcionar con fluidez tanto en ordenadores de oficina como en tablets táctiles de sala, permitiendo al equipo sentar comensales y consultar notas de comensal con un solo toque.',
  },
  {
    question: '¿Puede el equipo de sala escribir personalmente al cliente?',
    answer:
      'Por supuesto. Desde la sección de WhatsApp de la plataforma puedes pausar el asistente virtual en cualquier momento para atender peticiones especiales o dudas directas del comensal.',
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <section id="faq" className="py-20 sm:py-28 bg-[#FBFBFA] border-t border-[#E5E7EB]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-semibold tracking-wider uppercase text-[#183B6B] mb-2">
            Preguntas frecuentes
          </p>
          <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight text-[#18181B] leading-tight">
            Dudas habituales sobre el servicio.
          </h2>
          <p className="text-sm sm:text-base text-[#52525B] mt-4 leading-relaxed">
            Respuestas a las preguntas más comunes sobre la implantación y el funcionamiento diario de GastroNova.
          </p>
        </div>

        {/* Minimalist Clean Accordion */}
        <div className="divide-y divide-[#E5E7EB] border-y border-[#E5E7EB] bg-white rounded-xl shadow-xs px-6 sm:px-8">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div key={index} className="py-5 sm:py-6">
                <button
                  onClick={() => toggle(index)}
                  className="w-full flex items-center justify-between text-left group cursor-pointer focus:outline-none"
                  aria-expanded={isOpen}
                >
                  <span
                    className={`text-sm sm:text-base font-medium transition-colors pr-6 ${
                      isOpen ? 'text-[#183B6B]' : 'text-[#18181B] group-hover:text-[#183B6B]'
                    }`}
                  >
                    {faq.question}
                  </span>
                  <span className="text-[#71717A] text-sm flex-shrink-0">
                    <i className={isOpen ? 'ri-subtract-line' : 'ri-add-line'}></i>
                  </span>
                </button>

                {isOpen && (
                  <div className="pt-3 pr-8 text-xs sm:text-sm text-[#52525B] leading-relaxed">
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
