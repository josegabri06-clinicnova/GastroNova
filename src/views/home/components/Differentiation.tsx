export default function Differentiation() {
  const differentiators = [
    {
      icon: 'ri-puzzle-line',
      title: 'Personalización total',
      description: 'No vendemos software estándar. Cada implementación se adapta a tu especialidad, protocolos y forma de comunicarte. Tu ClinicNova es única.'
    },
    {
      icon: 'ri-stethoscope-line',
      title: 'Especialización médica',
      description: 'Entendemos el lenguaje clínico, los procesos de atención sanitaria y las necesidades específicas del sector. No es un chatbot adaptado, es tecnología diseñada para clínicas.'
    },
    {
      icon: 'ri-brain-line',
      title: 'Sistema que aprende',
      description: 'La IA mejora constantemente con cada interacción. Analizamos resultados, optimizamos respuestas y actualizamos el sistema sin que tengas que hacer nada.'
    },
    {
      icon: 'ri-customer-service-2-line',
      title: 'Equipo dedicado',
      description: 'No eres un número de ticket. Tienes un equipo técnico que conoce tu clínica, responde rápido y te ayuda a sacar el máximo rendimiento del sistema.'
    }
  ];

  const comparisons = [
    { feature: 'Personalización', others: 'Plantillas genéricas', clinicnova: '100% a medida' },
    { feature: 'Especialización', others: 'Multiindustria', clinicnova: 'Solo clínicas' },
    { feature: 'Soporte', others: 'Tickets automáticos', clinicnova: 'Equipo dedicado' },
    { feature: 'Evolución', others: 'Actualizaciones manuales', clinicnova: 'Mejora continua automática' },
    { feature: 'Integración', others: 'APIs limitadas', clinicnova: 'Integración total' }
  ];

  return (
    <section className="bg-[#1a2332] py-24 md:py-32 relative overflow-hidden">
      <div className="absolute inset-0 opacity-5" style={{
        backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
        backgroundSize: '30px 30px'
      }}></div>

      <div className="max-w-6xl mx-auto px-6 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            ClinicNova no es un bot genérico
          </h2>
          <p className="text-xl text-[#B8C5D6]">
            Es una solución pensada exclusivamente para clínicas
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          {differentiators.map((item, index) => (
            <div
              key={index}
              className="bg-white/8 border border-white/10 rounded-2xl p-6 md:p-10 hover:bg-white/12 hover:border-[#2B7FFF] transition-all duration-300 hover:-translate-y-1"
            >
              <div className="w-14 h-14 bg-[#4A9FFF]/20 rounded-xl flex items-center justify-center mb-6">
                <i className={`${item.icon} text-[#4A9FFF] text-3xl`}></i>
              </div>
              <h3 className="text-xl font-bold text-white mb-4">
                {item.title}
              </h3>
              <p className="text-base text-[#B8C5D6] leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-16">
          <h3 className="text-2xl md:text-3xl font-bold text-white text-center mb-10">
            ClinicNova vs. Otras soluciones
          </h3>

          {/* Desktop table */}
          <div className="hidden md:block bg-white/5 rounded-2xl p-6 md:p-10 overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-4 px-4 text-base font-semibold text-white">Característica</th>
                  <th className="text-left py-4 px-4 text-base font-semibold text-white">Otras soluciones</th>
                  <th className="text-left py-4 px-4 text-base font-semibold text-white">ClinicNova</th>
                </tr>
              </thead>
              <tbody>
                {comparisons.map((row, index) => (
                  <tr key={index} className="border-b border-white/5">
                    <td className="py-5 px-4 text-base text-[#B8C5D6] font-medium">{row.feature}</td>
                    <td className="py-5 px-4 text-base text-[#6B7280]">{row.others}</td>
                    <td className="py-5 px-4">
                      <span className="inline-flex items-center gap-2 text-base text-[#10B981] font-medium">
                        <i className="ri-checkbox-circle-fill text-xl"></i>
                        {row.clinicnova}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden flex flex-col gap-4">
            {comparisons.map((row, index) => (
              <div
                key={index}
                className="bg-white/5 border border-white/10 rounded-2xl p-5"
              >
                <p className="text-sm font-semibold text-white mb-3">{row.feature}</p>
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#6B7280] uppercase tracking-wider">Otras</span>
                    <span className="text-sm text-[#9CA3AF]">{row.others}</span>
                  </div>
                  <div className="h-px bg-white/10"></div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#10B981] uppercase tracking-wider font-semibold">ClinicNova</span>
                    <span className="text-sm text-[#10B981] font-medium flex items-center gap-1.5">
                      <i className="ri-checkbox-circle-fill text-base"></i>
                      {row.clinicnova}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
