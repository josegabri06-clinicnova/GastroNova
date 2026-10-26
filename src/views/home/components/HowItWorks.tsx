
export default function HowItWorks() {
  const steps = [
    {
      number: '01',
      icon: 'ri-search-line',
      title: 'Análisis de tu clínica',
      description: 'Estudiamos tu flujo de trabajo actual, volumen de pacientes y necesidades específicas de tu especialidad. Identificamos oportunidades de mejora.'
    },
    {
      number: '02',
      icon: 'ri-settings-3-line',
      title: 'Configuración por especialidad',
      description: 'Adaptamos el sistema a tu sector: dental, estética, médica, fisioterapia, podología... Entrenamos la IA con tu vocabulario y protocolos específicos.'
    },
    {
      number: '03',
      icon: 'ri-rocket-line',
      title: 'Activación del sistema',
      description: 'Integramos ClinicNova con tus herramientas actuales. Tu equipo recibe formación completa. Lanzamiento en menos de 7 días.'
    },
    {
      number: '04',
      icon: 'ri-line-chart-line',
      title: 'Mejora continua',
      description: 'Monitorizamos resultados y optimizamos respuestas. El sistema aprende y mejora constantemente. Soporte técnico permanente.'
    }
  ];

  return (
    <section className="bg-[#1a2332] py-24 md:py-32 relative overflow-hidden">
      <div className="absolute inset-0 opacity-5" style={{
        backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
        backgroundSize: '40px 40px'
      }}></div>

      <div className="max-w-6xl mx-auto px-6 relative z-10">
        <div className="text-center mb-20">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Cómo funciona ClinicNova
          </h2>
          <p className="text-xl text-[#B8C5D6]">
            Implementación simple en 4 pasos
          </p>
        </div>

        <div className="relative">
          <div className="absolute top-16 left-0 right-0 h-0.5 bg-[#4A9FFF] opacity-80 hidden lg:block"></div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step, index) => (
              <div
                key={index}
                className="bg-white/5 border border-white/10 rounded-2xl p-8 hover:bg-white/10 transition-all duration-300 hover:scale-105 hover:shadow-2xl relative"
              >
                <div className="text-7xl font-bold text-[#4A9FFF] opacity-30 mb-6">
                  {step.number}
                </div>
                <div className="w-14 h-14 bg-[#2B7FFF] rounded-xl flex items-center justify-center mb-6">
                  <i className={`${step.icon} text-white text-3xl`}></i>
                </div>
                <h3 className="text-xl font-bold text-white mb-4">
                  {step.title}
                </h3>
                <p className="text-base text-[#B8C5D6] leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="text-center mt-16">
          <button
            onClick={() => {
              const element = document.getElementById('contact');
              if (element) element.scrollIntoView({ behavior: 'smooth' });
            }}
            className="bg-[#2B7FFF] text-white px-10 py-4 rounded-full font-semibold text-base hover:bg-[#1E6FEF] transition-all shadow-lg hover:shadow-xl whitespace-nowrap cursor-pointer"
          >
            Ver Demo del Sistema
          </button>
        </div>
      </div>
    </section>
  );
}
