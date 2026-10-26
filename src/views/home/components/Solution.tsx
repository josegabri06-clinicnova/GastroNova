export default function Solution() {
  const features = [
    {
      icon: 'ri-whatsapp-line',
      title: 'Automatizacion de WhatsApp con IA',
      description: 'Responde automaticamente consultas, agenda citas y confirma asistencias. Conversaciones naturales indistinguibles de un humano.'
    },
    {
      icon: 'ri-calendar-check-line',
      title: 'Gestion inteligente de citas',
      description: 'Sincronizacion en tiempo real con tu agenda. Propone horarios disponibles, gestiona cambios y optimiza tu calendario automaticamente.'
    },
    {
      icon: 'ri-notification-3-line',
      title: 'Confirmaciones y recordatorios automaticos',
      description: 'Envia recordatorios personalizados 48h y 24h antes. Reduce ausencias hasta un 80% sin intervencion manual.'
    },
    {
      icon: 'ri-24-hours-line',
      title: 'Atencion 24/7 sin interrupciones',
      description: 'Tus pacientes reciben respuesta inmediata a cualquier hora. Nunca mas pierdes una oportunidad por horario de atencion.'
    },
    {
      icon: 'ri-links-line',
      title: 'Integracion total con tu sistema',
      description: 'Conecta con Google Calendar, tu software de gestion clinica y herramientas existentes. Sin cambiar tu forma de trabajar.'
    }
  ];

  return (
    <section id="solution" className="bg-gradient-to-b from-white to-[#F7F9FC] py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <p className="text-sm font-bold text-[#2B7FFF] uppercase tracking-wider mb-4">
              LA SOLUCION INTELIGENTE
            </p>
            <h2 className="text-4xl md:text-5xl font-bold mb-3">
              <span className="text-[#0A0F1A] block">ClinicNova automatiza</span>
              <span className="text-[#4A9FFF] block">tu clinica con IA</span>
            </h2>
            <p className="text-xl text-[#4A5568] leading-relaxed mb-12">
              Un sistema completo que funciona para cualquier especialidad: dental, estetica, medica, fisioterapia, podologia... Tu mejor recepcionista, sin descansos, sin errores y disponible 24/7.
            </p>

            <div className="space-y-8">
              {features.map((feature, index) => (
                <div key={index} className="flex gap-5">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-[#EBF5FF] rounded-full flex items-center justify-center">
                      <i className={`${feature.icon} text-[#2B7FFF] text-2xl`}></i>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-[#0A0F1A] mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-base text-[#4A5568] leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="relative z-10">
              <img
                src="https://static.readdy.ai/image/0b264fabe3cbe6b589542eff2ec9fe25/d37c6543581ef58cb6e356397b58b4bb.png"
                alt="ClinicNova Dashboard"
                className="rounded-2xl shadow-2xl w-full object-cover"
                loading="lazy"
                decoding="async"
                width="600"
                height="400"
              />
              <div className="absolute -top-6 -right-6 bg-white rounded-xl shadow-xl p-4 animate-pulse">
                <p className="text-sm font-semibold text-[#10B981] flex items-center gap-2">
                  <i className="ri-checkbox-circle-fill text-xl"></i>
                  95% confirmacion
                </p>
              </div>
              <div className="absolute -bottom-6 -left-6 bg-white rounded-xl shadow-xl p-4 animate-pulse">
                <p className="text-sm font-semibold text-[#2B7FFF] flex items-center gap-2">
                  <i className="ri-phone-fill text-xl"></i>
                  0 llamadas perdidas
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}