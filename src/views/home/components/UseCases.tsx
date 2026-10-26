import { useNavigate } from 'react-router-dom';

const stats = [
  { value: '+42%', label: 'más citas confirmadas', icon: 'ri-calendar-check-line', color: '#10B981' },
  { value: '78%', label: 'menos ausencias sin aviso', icon: 'ri-user-unfollow-line', color: '#F59E0B' },
  { value: '24/7', label: 'atención sin descanso', icon: 'ri-time-line', color: '#2B7FFF' },
  { value: '3 min', label: 'para configurar el bot', icon: 'ri-rocket-line', color: '#EC4899' },
];

const testimonials = [
  {
    quote: 'Antes perdíamos 2 horas al día respondiendo WhatsApps. Ahora el bot lo gestiona todo y nosotros nos centramos en los pacientes.',
    name: 'Dra. Carmen Ruiz',
    role: 'Directora · Clínica Dental Sonrisa',
    avatar: 'CR',
    color: '#10B981',
  },
  {
    quote: 'Las ausencias se redujeron drásticamente desde el primer mes. Los recordatorios automáticos han cambiado por completo nuestra operativa.',
    name: 'Dr. Alejandro Mora',
    role: 'Fundador · Centro Médico Salud+',
    avatar: 'AM',
    color: '#2B7FFF',
  },
  {
    quote: 'Tenemos 5 especialidades y el bot gestiona cada agenda por separado. Nunca pensé que fuera tan fácil de implementar.',
    name: 'Laura Sánchez',
    role: 'Gerente · Clínica Multiespecialidad Nova',
    avatar: 'LS',
    color: '#F59E0B',
  },
];

export default function UseCases() {
  const navigate = useNavigate();

  return (
    <section className="bg-[#0A1628] py-24 md:py-32 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">

        {/* Header */}
        <div className="text-center mb-16">
          <span className="inline-block bg-white/10 text-white/70 text-xs font-bold uppercase tracking-widest px-5 py-2 rounded-full mb-6">
            Resultados reales
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-5 leading-tight">
            Clínicas que ya trabajan<br />
            <span className="text-[#7EC8FF]">de forma más inteligente</span>
          </h2>
          <p className="text-[#9CA3AF] text-lg max-w-2xl mx-auto">
            Datos reales de clínicas dentales, médicas, estéticas y de fisioterapia que llevan usando ClinicNova más de 60 días.
          </p>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-20">
          {stats.map((stat, i) => (
            <div
              key={i}
              className="bg-white/5 border border-white/10 rounded-2xl p-6 text-center hover:bg-white/10 transition-all"
            >
              <div
                className="w-11 h-11 flex items-center justify-center rounded-xl mx-auto mb-4"
                style={{ backgroundColor: `${stat.color}22` }}
              >
                <i className={`${stat.icon} text-xl`} style={{ color: stat.color }}></i>
              </div>
              <div className="text-3xl md:text-4xl font-black text-white mb-1" style={{ color: stat.color }}>
                {stat.value}
              </div>
              <p className="text-[#9CA3AF] text-sm leading-snug">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Testimonials */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {testimonials.map((t, i) => (
            <div
              key={i}
              className="bg-white/5 border border-white/10 rounded-2xl p-7 flex flex-col gap-5 hover:bg-white/8 transition-all"
            >
              {/* Stars */}
              <div className="flex gap-1">
                {[...Array(5)].map((_, s) => (
                  <i key={s} className="ri-star-fill text-[#F59E0B] text-sm"></i>
                ))}
              </div>

              {/* Quote */}
              <p className="text-[#D1D5DB] text-sm leading-relaxed flex-1">
                &ldquo;{t.quote}&rdquo;
              </p>

              {/* Author */}
              <div className="flex items-center gap-3 pt-2 border-t border-white/10">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0"
                  style={{ backgroundColor: t.color }}
                >
                  {t.avatar}
                </div>
                <div>
                  <p className="text-white text-sm font-semibold">{t.name}</p>
                  <p className="text-[#6B7280] text-xs">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="bg-gradient-to-r from-[#1a2d4a] to-[#0f2040] border border-white/10 rounded-2xl p-10 text-center">
          <h3 className="text-2xl md:text-3xl font-bold text-white mb-3">
            ¿Tu clínica podría ser la siguiente?
          </h3>
          <p className="text-[#9CA3AF] text-base mb-8 max-w-xl mx-auto">
            Únete a las más de 50 clínicas que ya automatizan su gestión con ClinicNova.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => {
                const el = document.getElementById('contact');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2 bg-[#2B7FFF] hover:bg-[#1a6fe0] text-white px-8 py-3.5 rounded-full font-semibold text-base transition-all cursor-pointer whitespace-nowrap"
            >
              <i className="ri-calendar-line text-lg"></i>
              Solicitar demo personalizada
            </button>
            <button
              onClick={() => navigate('/prueba-whatsapp')}
              className="inline-flex items-center gap-2 border border-white/20 text-white hover:bg-white/10 px-8 py-3.5 rounded-full font-semibold text-base transition-all cursor-pointer whitespace-nowrap"
            >
              <i className="ri-whatsapp-line text-lg text-[#25D366]"></i>
              Probar el bot ahora
            </button>
          </div>
        </div>

      </div>
    </section>
  );
}
