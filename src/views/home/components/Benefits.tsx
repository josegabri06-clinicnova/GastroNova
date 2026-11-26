import { useNavigate } from 'react-router-dom';

export default function Benefits() {
  const navigate = useNavigate();

  return (
    <div className="bg-[#FBFBFA] divide-y divide-[#E5E7EB]">
      {/* 1. Recorrido continuo de una reserva */}
      <section id="como-funciona" className="py-20 sm:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-14">
          <p className="text-xs font-semibold tracking-wider uppercase text-[#183B6B] mb-2">
            Cómo funciona
          </p>
          <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight text-[#18181B] leading-tight">
            El recorrido de una reserva, <br />
            <span className="font-serif italic font-normal text-[#183B6B]">de principio a fin.</span>
          </h2>
          <p className="text-sm sm:text-base text-[#52525B] mt-4 leading-relaxed">
            Desde el primer mensaje del cliente hasta que se sienta en la mesa, todo ocurre en un circuito continuo sin llamadas perdidas ni hojas de papel.
          </p>
        </div>

        {/* Continuous Connected Flow */}
        <div className="space-y-12 sm:space-y-16">
          {/* Paso 1: Entrada por WhatsApp */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-3">
              <span className="text-xs font-mono font-semibold text-[#183B6B] uppercase tracking-wider">
                01 · Primer contacto
              </span>
              <h3 className="text-xl sm:text-2xl font-semibold text-[#18181B] tracking-tight">
                La reserva entra por WhatsApp
              </h3>
              <p className="text-sm text-[#52525B] leading-relaxed">
                El comensal escribe a tu número oficial para solicitar mesa en cualquier momento, incluso cuando el restaurante está cerrado o el equipo está en pleno servicio.
              </p>
              <p className="text-xs text-[#71717A]">
                El sistema valida turnos, aforos disponibles y registra los comensales y datos de contacto de forma inmediata.
              </p>
            </div>

            <div className="lg:col-span-7 bg-white p-5 sm:p-6 rounded-xl border border-[#E5E7EB] shadow-xs">
              <div className="max-w-md mx-auto space-y-3 text-xs">
                {/* Chat snippet */}
                <div className="flex justify-end">
                  <div className="bg-[#183B6B] text-white px-3.5 py-2 rounded-xl rounded-tr-xs max-w-[85%]">
                    Buenas tardes, ¿tendríais mesa para 4 personas esta noche a las 21:00h?
                  </div>
                </div>
                <div className="flex justify-start">
                  <div className="bg-[#F4F5F7] text-[#18181B] border border-[#E5E7EB] px-3.5 py-2.5 rounded-xl rounded-tl-xs max-w-[85%] space-y-1.5">
                    <p>¡Hola! Sí, tenemos disponibilidad en Sala Principal para el turno de las 21:00h.</p>
                    <p className="font-semibold text-[#183B6B]">¿A qué nombre confirmamos la mesa?</p>
                  </div>
                </div>
                <div className="flex justify-end">
                  <div className="bg-[#183B6B] text-white px-3.5 py-2 rounded-xl rounded-tr-xs max-w-[85%]">
                    A nombre de Alejandro Gómez, gracias.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Separador de flujo */}
          <div className="hidden lg:flex items-center justify-center">
            <div className="w-px h-8 bg-[#E5E7EB]"></div>
          </div>

          {/* Paso 2: Reconfirmación a 3 horas */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 lg:order-2 space-y-3">
              <span className="text-xs font-mono font-semibold text-[#183B6B] uppercase tracking-wider">
                02 · Reconfirmación previa
              </span>
              <h3 className="text-xl sm:text-2xl font-semibold text-[#18181B] tracking-tight">
                Confirmación automática a 3 horas
              </h3>
              <p className="text-sm text-[#52525B] leading-relaxed">
                Tres horas antes del turno, el comensal recibe un mensaje con opciones directas para reconfirmar su asistencia o liberar la mesa si le ha surgido un imprevisto.
              </p>
              <p className="text-xs text-[#71717A]">
                Si el cliente no puede acudir, la mesa se libera al momento en el plano, permitiendo asignarla a otra reserva o cliente sin esperas.
              </p>
            </div>

            <div className="lg:col-span-7 lg:order-1 bg-white p-5 sm:p-6 rounded-xl border border-[#E5E7EB] shadow-xs">
              <div className="max-w-md mx-auto space-y-3 text-xs">
                <div className="bg-[#FBFBFA] border border-[#E5E7EB] p-4 rounded-xl space-y-3">
                  <div className="flex items-center justify-between text-[11px] text-[#71717A]">
                    <span className="font-medium text-[#18181B]">Aviso de confirmación</span>
                    <span>18:00h (3h antes)</span>
                  </div>
                  <p className="text-[#18181B] leading-relaxed">
                    Hola <b>Alejandro</b>, te recordamos tu mesa de hoy a las <b>21:00h</b> para <b>4 personas</b>. ¿Nos confirmas vuestra asistencia?
                  </p>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div className="py-2 px-3 text-center rounded-lg bg-[#183B6B] text-white font-medium text-xs">
                      ✓ Sí, confirmamos
                    </div>
                    <div className="py-2 px-3 text-center rounded-lg bg-white border border-[#E5E7EB] text-[#52525B] font-medium text-xs">
                      Liberar mesa
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Separador de flujo */}
          <div className="hidden lg:flex items-center justify-center">
            <div className="w-px h-8 bg-[#E5E7EB]"></div>
          </div>

          {/* Paso 3: Asignación y Servicio en Sala */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-3">
              <span className="text-xs font-mono font-semibold text-[#183B6B] uppercase tracking-wider">
                03 · Servicio en sala
              </span>
              <h3 className="text-xl sm:text-2xl font-semibold text-[#18181B] tracking-tight">
                Asignación de mesa y recepción
              </h3>
              <p className="text-sm text-[#52525B] leading-relaxed">
                El equipo de recepción visualiza las llegadas confirmadas en el libro y en el plano. Al llegar el cliente, basta con un toque para marcarlo como sentado.
              </p>
              <p className="text-xs text-[#71717A]">
                Las notas de alérgenos, mesas preferidas y comentarios del cliente quedan visibles al instante para los camareros.
              </p>
            </div>

            <div className="lg:col-span-7 bg-white p-5 sm:p-6 rounded-xl border border-[#E5E7EB] shadow-xs">
              <div className="max-w-md mx-auto border border-[#E5E7EB] rounded-xl p-4 bg-[#FBFBFA] space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                    <span className="text-sm font-semibold text-[#18181B]">Alejandro Gómez</span>
                  </div>
                  <span className="text-xs font-mono bg-[#EEF2F9] text-[#183B6B] px-2 py-0.5 rounded font-medium">
                    Mesa 1
                  </span>
                </div>
                <div className="text-xs text-[#52525B] space-y-1">
                  <p>Turno: Cena 21:00h · 4 comensales · Sala Principal</p>
                  <p className="text-[#183B6B] font-medium">Estado: Confirmada por WhatsApp</p>
                </div>
                <div className="pt-2 border-t border-[#E5E7EB] flex items-center justify-between">
                  <span className="text-[11px] text-[#71717A]">Llegada registrada a las 21:04h</span>
                  <button
                    onClick={() => navigate('/admin/sala')}
                    className="px-3 py-1.5 rounded-lg bg-[#183B6B] text-white text-xs font-medium cursor-pointer"
                  >
                    Sentar en mesa
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Comparativa económica y de control */}
      <section className="py-20 sm:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-semibold tracking-wider uppercase text-[#183B6B] mb-2">
            Comparativa
          </p>
          <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight text-[#18181B] leading-tight">
            Tu restaurante, tus clientes.
          </h2>
          <p className="text-sm sm:text-base text-[#52525B] mt-4 leading-relaxed">
            Diferencias claras entre depender de portales intermediarios y disponer de un sistema de reservas directo propio.
          </p>
        </div>

        {/* Comparison Table */}
        <div className="bg-white rounded-xl border border-[#E5E7EB] overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#E5E7EB]">
            {/* Portales intermediarios */}
            <div className="p-6 sm:p-8 space-y-4">
              <span className="text-xs font-semibold text-[#71717A] uppercase tracking-wider block">
                Portales tradicionales con comisión
              </span>
              <p className="text-2xl font-semibold text-[#18181B]">
                2,00 € a 4,50 € <span className="text-xs text-[#71717A] font-normal">/ comensal</span>
              </p>
              <ul className="space-y-3 text-xs sm:text-sm text-[#52525B] pt-2">
                <li className="flex items-start gap-2">
                  <span className="text-[#A1A1AA] mt-0.5">•</span>
                  <span>El cliente reserva a través de su plataforma y pertenece a su base de datos.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#A1A1AA] mt-0.5">•</span>
                  <span>La aplicación puede sugerir restaurantes competidores en la misma zona.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#A1A1AA] mt-0.5">•</span>
                  <span>Coste variable que aumenta conforme se incrementa la ocupación de la sala.</span>
                </li>
              </ul>
            </div>

            {/* GastroNova */}
            <div className="p-6 sm:p-8 space-y-4 bg-[#FBFBFA]/40">
              <span className="text-xs font-semibold text-[#183B6B] uppercase tracking-wider block">
                GastroNova
              </span>
              <p className="text-2xl font-semibold text-[#18181B]">
                0,00 € <span className="text-xs text-[#71717A] font-normal">de comisión por comensal</span>
              </p>
              <ul className="space-y-3 text-xs sm:text-sm text-[#52525B] pt-2">
                <li className="flex items-start gap-2">
                  <span className="text-[#183B6B] mt-0.5 font-bold">✓</span>
                  <span>El cliente se comunica directamente con el número oficial de tu restaurante.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#183B6B] mt-0.5 font-bold">✓</span>
                  <span>Sin publicidad de terceros ni recomendaciones externas.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#183B6B] mt-0.5 font-bold">✓</span>
                  <span>Tarifa fija de suscripción mensual sin sorpresas en el cierre de mes.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
