import { useNavigate } from 'react-router-dom';

export default function Hero() {
  const navigate = useNavigate();

  const handleScrollToContact = () => {
    const el = document.getElementById('contacto');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="producto" className="pt-28 sm:pt-36 pb-20 sm:pb-28 border-b border-[#E5E7EB] bg-[#FBFBFA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Text Section */}
        <div className="max-w-3xl mb-12 sm:mb-16">
          <p className="text-xs font-semibold tracking-wider uppercase text-[#183B6B] mb-3">
            Gestión de reservas y sala
          </p>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-[#18181B] leading-[1.1] mb-6">
            Las reservas y la sala, <br className="hidden sm:inline" />
            <span className="font-serif italic font-normal text-[#183B6B]">bajo control.</span>
          </h1>

          <p className="text-base sm:text-lg text-[#52525B] leading-relaxed max-w-2xl mb-8">
            Gestiona las reservas de WhatsApp, confirma las llegadas y organiza las mesas desde un mismo lugar. Sin comisiones por cubierto ni llamadas repetitivas en pleno servicio.
          </p>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleScrollToContact}
              className="px-5 py-3 rounded-lg bg-[#183B6B] hover:bg-[#122D52] text-white font-medium text-sm transition-all cursor-pointer shadow-xs"
            >
              Solicitar una demo
            </button>

            <button
              onClick={() => navigate('/admin/sala')}
              className="px-5 py-3 rounded-lg bg-white border border-[#E5E7EB] hover:bg-[#F4F5F7] text-[#18181B] font-medium text-sm transition-all cursor-pointer flex items-center gap-2"
            >
              <i className="ri-layout-grid-line text-[#183B6B]"></i>
              <span>Ver plano de sala</span>
            </button>

            <button
              onClick={() => navigate('/admin/reservas')}
              className="px-4 py-3 rounded-lg text-[#52525B] hover:text-[#18181B] font-medium text-sm transition-all cursor-pointer"
            >
              Ver libro de reservas →
            </button>
          </div>
        </div>

        {/* Wide Product Preview */}
        <div className="bg-white rounded-xl border border-[#E5E7EB] shadow-xs overflow-hidden">
          {/* Header Bar */}
          <div className="px-5 py-3.5 border-b border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3 bg-[#FBFBFA]">
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span className="text-xs font-semibold text-[#18181B]">
                Servicio de Cena · Turno 21:00h
              </span>
              <span className="text-xs text-[#71717A] hidden sm:inline">
                · Sala Principal (84% ocupación)
              </span>
            </div>

            <span className="text-[11px] text-[#71717A] font-medium px-2.5 py-1 rounded bg-white border border-[#E5E7EB]">
              Demostración con datos de ejemplo
            </span>
          </div>

          {/* Product Canvas */}
          <div className="p-4 sm:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white">
            {/* Left: Arrivals & Service List */}
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-[#18181B] uppercase tracking-wider">
                  Próximas llegadas (4 mesas)
                </h3>
                <span className="text-xs text-[#71717A]">Pase de las 21:00h</span>
              </div>

              <div className="divide-y divide-[#F4F5F7] border border-[#E5E7EB] rounded-lg overflow-hidden bg-white">
                {/* Item 1 */}
                <div className="p-3.5 flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[#18181B]">Alejandro Gómez</span>
                      <span className="text-[11px] font-mono text-[#71717A] bg-[#F4F5F7] px-1.5 py-0.2 rounded">Mesa 1</span>
                    </div>
                    <p className="text-xs text-[#52525B] mt-0.5">4 comensales · 21:00h · Menú cerrado</p>
                  </div>
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                    Confirmada (3h)
                  </span>
                </div>

                {/* Item 2 */}
                <div className="p-3.5 flex items-start justify-between gap-3 bg-[#FBFBFA]/50">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[#18181B]">Marta Sánchez</span>
                      <span className="text-[11px] font-mono text-[#71717A] bg-[#F4F5F7] px-1.5 py-0.2 rounded">Mesa 2</span>
                    </div>
                    <p className="text-xs text-[#52525B] mt-0.5">2 comensales · 21:15h · Comanda en marcha</p>
                  </div>
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                    En sala
                  </span>
                </div>

                {/* Item 3 */}
                <div className="p-3.5 flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[#18181B]">Grupo Garrido</span>
                      <span className="text-[11px] font-mono text-[#71717A] bg-[#F4F5F7] px-1.5 py-0.2 rounded">Mesa 3</span>
                    </div>
                    <p className="text-xs text-[#52525B] mt-0.5">6 comensales · 21:30h · 1 celíaco</p>
                  </div>
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                    Confirmada (3h)
                  </span>
                </div>

                {/* Item 4 */}
                <div className="p-3.5 flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[#18181B]">Beatriz Morales</span>
                      <span className="text-[11px] font-mono text-[#71717A] bg-[#F4F5F7] px-1.5 py-0.2 rounded">Mesa 4</span>
                    </div>
                    <p className="text-xs text-[#52525B] mt-0.5">4 comensales · 21:30h · WhatsApp directo</p>
                  </div>
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[#F4F5F7] text-[#52525B] border border-[#E5E7EB]">
                    Pendiente llegada
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Floor Map Overview */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-[#18181B] uppercase tracking-wider">
                  Disposición de mesas en sala
                </h3>
                <div className="flex items-center gap-2 text-xs text-[#71717A]">
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Ocupada
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-amber-500"></span> Confirmada
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-[#E5E7EB]"></span> Libre
                  </span>
                </div>
              </div>

              {/* Schematic Tables Grid */}
              <div className="p-5 border border-[#E5E7EB] rounded-lg bg-[#FBFBFA] min-h-[260px] flex flex-col justify-between">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {/* Table 1 */}
                  <div className="p-3 bg-white rounded-lg border border-[#E5E7EB] hover:border-[#183B6B] transition-colors">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-semibold text-[#18181B]">Mesa 1</span>
                      <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                    </div>
                    <p className="text-xs text-[#52525B]">4 pax · A. Gómez</p>
                    <p className="text-[11px] text-[#71717A] mt-1">21:00h</p>
                  </div>

                  {/* Table 2 */}
                  <div className="p-3 bg-white rounded-lg border border-[#E5E7EB] hover:border-[#183B6B] transition-colors">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-semibold text-[#18181B]">Mesa 2</span>
                      <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                    </div>
                    <p className="text-xs text-[#52525B]">2 pax · M. Sánchez</p>
                    <p className="text-[11px] text-[#71717A] mt-1">Sentados</p>
                  </div>

                  {/* Table 3 */}
                  <div className="p-3 bg-white rounded-lg border border-[#E5E7EB] hover:border-[#183B6B] transition-colors">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-semibold text-[#18181B]">Mesa 3</span>
                      <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                    </div>
                    <p className="text-xs text-[#52525B]">6 pax · G. Garrido</p>
                    <p className="text-[11px] text-[#71717A] mt-1">21:30h</p>
                  </div>

                  {/* Table 4 */}
                  <div className="p-3 bg-white rounded-lg border border-[#E5E7EB] hover:border-[#183B6B] transition-colors">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-semibold text-[#18181B]">Mesa 4</span>
                      <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                    </div>
                    <p className="text-xs text-[#52525B]">4 pax · B. Morales</p>
                    <p className="text-[11px] text-[#71717A] mt-1">21:30h</p>
                  </div>

                  {/* Table 5 (Free) */}
                  <div className="p-3 bg-white rounded-lg border border-dashed border-[#E5E7EB]">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium text-[#71717A]">Mesa 5</span>
                      <span className="w-2 h-2 rounded-full bg-[#E5E7EB]"></span>
                    </div>
                    <p className="text-xs text-[#71717A]">2 pax · Disponible</p>
                    <p className="text-[11px] text-emerald-700 mt-1">Libre en 2º turno</p>
                  </div>

                  {/* Table 6 (Terraza) */}
                  <div className="p-3 bg-white rounded-lg border border-[#E5E7EB] hover:border-[#183B6B] transition-colors">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-semibold text-[#18181B]">Terraza 1</span>
                      <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                    </div>
                    <p className="text-xs text-[#52525B]">4 pax · C. Ruiz</p>
                    <p className="text-[11px] text-[#71717A] mt-1">21:45h</p>
                  </div>
                </div>

                <div className="pt-3 mt-4 border-t border-[#E5E7EB] flex items-center justify-between text-xs text-[#71717A]">
                  <span>Visualización en modo cenital y perspectiva</span>
                  <button
                    onClick={() => navigate('/admin/sala')}
                    className="text-[#183B6B] font-medium hover:underline flex items-center gap-1"
                  >
                    <span>Abrir plano interactivo</span>
                    <i className="ri-arrow-right-line text-xs"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3 Real Value Columns */}
        <div className="mt-12 sm:mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 pt-8 border-t border-[#E5E7EB]">
          <div>
            <h4 className="text-sm font-semibold text-[#18181B] mb-1">
              Sin peajes por cubierto
            </h4>
            <p className="text-xs sm:text-sm text-[#52525B] leading-relaxed">
              Tarifa plana de software. A diferencia de las plataformas que cobran de 2 a 4 euros por cada comensal sentado, mantienes todo tu margen.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-[#18181B] mb-1">
              Reconfirmación directa por WhatsApp
            </h4>
            <p className="text-xs sm:text-sm text-[#52525B] leading-relaxed">
              Aviso automático 3 horas antes del turno con botones directos. Si el cliente no puede asistir, la mesa se libera al momento.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-[#18181B] mb-1">
              Organización de sala en vivo
            </h4>
            <p className="text-xs sm:text-sm text-[#52525B] leading-relaxed">
              Sienta a los comensales, reasigna mesas y consulta notas de cocina y alérgenos directamente desde la tablet o el ordenador.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}