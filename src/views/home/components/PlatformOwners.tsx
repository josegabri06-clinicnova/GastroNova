export default function PlatformOwners() {
  const scrollToContact = () => {
    const element = document.getElementById('contact');
    if (element) element.scrollIntoView({ behavior: 'smooth' });
  };

  const features = [
    {
      icon: 'ri-team-line',
      title: 'Gestión completa de pacientes',
      description: 'Ficha clínica digital, historial médico, documentos adjuntos y seguimiento de cada paciente desde un solo lugar.'
    },
    {
      icon: 'ri-calendar-2-line',
      title: 'Agenda inteligente',
      description: 'Visualiza, crea y modifica citas en tiempo real. Vista diaria, semanal o mensual con filtros por profesional.'
    },
    {
      icon: 'ri-file-list-3-line',
      title: 'Facturación integrada',
      description: 'Genera facturas, envíalas al asesor fiscal con un clic y mantén el control de todos los ingresos y estados de cobro.'
    },
    {
      icon: 'ri-heart-pulse-line',
      title: 'Historial médico digital',
      description: 'Registros clínicos estructurados, con seguimiento de tratamientos, diagnósticos y evolución de cada paciente.'
    },
    {
      icon: 'ri-bar-chart-2-line',
      title: 'Informes y analíticas',
      description: 'Métricas clave en un dashboard: citas confirmadas, ingresos, ausencias y tendencias mes a mes para tomar decisiones informadas.'
    },
    {
      icon: 'ri-building-2-line',
      title: 'Multisede',
      description: 'Gestiona varias clínicas desde un mismo panel. Cada sede con sus propios datos, equipo y agenda centralizados.'
    }
  ];

  const stats = [
    { value: '100%', label: 'Paperless' },
    { value: '< 2min', label: 'Para crear una factura' },
    { value: '1 clic', label: 'Para enviar al asesor' }
  ];

  return (
    <section className="bg-[#F7F9FC] py-24 md:py-32 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">

        {/* Header */}
        <div className="text-center mb-16 md:mb-20">
          <span className="inline-block bg-[#1a2332] text-white text-xs font-bold uppercase tracking-widest px-5 py-2 rounded-full mb-4 md:mb-6">
            Para dueños de clínicas
          </span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-[#0A0F1A] mb-4 md:mb-5 leading-tight">
            No solo automatizamos tu clínica.<br className="hidden md:block" />
            <span className="text-[#4A9FFF]">Te damos el control total de ella.</span>
          </h2>
          <p className="text-lg md:text-xl text-[#4A5568] max-w-2xl mx-auto leading-relaxed">
            ClinicNova incluye un panel de gestión profesional para que el dueño de la clínica tenga visibilidad completa de pacientes, agenda, facturación e informes, todo en tiempo real.
          </p>
        </div>

        {/* Main grid: features + mockup */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center mb-20">

          {/* Features grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-white rounded-2xl p-6 hover:-translate-y-1 transition-all duration-300 group"
              >
                <div className="w-11 h-11 flex items-center justify-center bg-[#EBF5FF] rounded-xl mb-4 group-hover:bg-[#2B7FFF] transition-colors duration-300">
                  <i className={`${feature.icon} text-[#2B7FFF] text-xl group-hover:text-white transition-colors duration-300`}></i>
                </div>
                <h3 className="text-base font-bold text-[#0A0F1A] mb-2">{feature.title}</h3>
                <p className="text-sm text-[#4A5568] leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>

          {/* Dashboard mockup */}
          <div className="relative">
            <div className="absolute -inset-4 bg-gradient-to-br from-[#2B7FFF]/10 to-[#10B981]/10 rounded-3xl blur-2xl"></div>
            <div className="relative z-10 bg-[#1a2332] rounded-2xl p-4 overflow-hidden">
              {/* Fake top bar */}
              <div className="flex items-center gap-2 mb-3 px-1">
                <div className="w-3 h-3 rounded-full bg-red-400/70"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-400/70"></div>
                <div className="w-3 h-3 rounded-full bg-green-400/70"></div>
                <span className="ml-3 text-xs text-white/30 font-mono">panel.clinicnova.com</span>
              </div>
              <img
                src="https://readdy.ai/api/search-image?query=modern%20clinic%20management%20software%20dashboard%20interface%20showing%20patient%20list%20appointments%20calendar%20revenue%20charts%20metrics%20cards%20clean%20dark%20sidebar%20navigation%20professional%20healthcare%20SaaS%20application%20UI%20with%20data%20visualizations%20white%20background%20panels&width=400&height=248&seq=platformowners01&orientation=landscape"
                srcSet="https://readdy.ai/api/search-image?query=modern%20clinic%20management%20software%20dashboard%20interface%20showing%20patient%20list%20appointments%20calendar%20revenue%20charts%20metrics%20cards%20clean%20dark%20sidebar%20navigation%20professional%20healthcare%20SaaS%20application%20UI%20with%20data%20visualizations%20white%20background%20panels&width=400&height=248&seq=platformowners01&orientation=landscape 400w, https://readdy.ai/api/search-image?query=modern%20clinic%20management%20software%20dashboard%20interface%20showing%20patient%20list%20appointments%20calendar%20revenue%20charts%20metrics%20cards%20clean%20dark%20sidebar%20navigation%20professional%20healthcare%20SaaS%20application%20UI%20with%20data%20visualizations%20white%20background%20panels&width=900&height=560&seq=platformowners01&orientation=landscape 900w"
                sizes="(max-width: 768px) 90vw, 50vw"
                alt="Panel de gestión ClinicNova para dueños de clínicas"
                className="w-full rounded-xl object-cover object-top"
                loading="lazy"
                decoding="async"
                width="900"
                height="560"
              />
              {/* Floating badges */}
              <div className="hidden md:block absolute top-16 -right-5 bg-white rounded-xl px-4 py-3">
                <p className="text-xs font-bold text-[#10B981] flex items-center gap-1.5 whitespace-nowrap">
                  <i className="ri-arrow-up-line text-sm"></i>
                  +38% ingresos este mes
                </p>
              </div>
              <div className="hidden md:block absolute bottom-16 -left-5 bg-white rounded-xl px-4 py-3">
                <p className="text-xs font-bold text-[#2B7FFF] flex items-center gap-1.5 whitespace-nowrap">
                  <i className="ri-user-heart-line text-sm"></i>
                  124 pacientes activos
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Stats bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-[#E5E7EB] rounded-2xl overflow-hidden mb-12">
          {stats.map((stat, index) => (
            <div key={index} className="bg-white px-8 py-8 text-center">
              <p className="text-4xl font-bold text-[#2B7FFF] mb-2">{stat.value}</p>
              <p className="text-sm text-[#4A5568] font-medium">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="bg-gradient-to-r from-[#1a2332] to-[#2B3A52] rounded-2xl p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-6 md:gap-8">
          <div>
            <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-white mb-2 md:mb-3 text-center md:text-left">
              ¿Quieres ver el panel en acción?
            </h3>
            <p className="text-[#B8C5D6] text-base md:text-lg text-center md:text-left">
              Te hacemos una demo personalizada adaptada a tu tipo de clínica.
            </p>
          </div>
          <button
            onClick={scrollToContact}
            className="bg-[#2B7FFF] text-white px-10 py-4 rounded-full font-semibold text-base hover:bg-[#1E6FEF] transition-all whitespace-nowrap cursor-pointer flex-shrink-0"
          >
            Solicitar Demo del Panel
            <i className="ri-arrow-right-line ml-2"></i>
          </button>
        </div>

      </div>
    </section>
  );
}