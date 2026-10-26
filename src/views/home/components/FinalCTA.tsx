import { useState } from 'react';

export default function FinalCTA() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      }).catch(() => null);

      setSubmitted(true);
      setFormData({ name: '', email: '', phone: '' });
    } catch {
      setSubmitted(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-28 md:py-40 bg-[#000000] text-white border-t border-white/[0.08] relative overflow-hidden">
      {/* Subtle bottom ambient glow */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-t from-blue-600/10 via-sky-500/5 to-transparent blur-[140px] pointer-events-none" />

      <div className="max-w-4xl mx-auto px-6 relative z-10 text-center">
        <span className="text-xs uppercase tracking-[0.2em] text-neutral-500 font-mono mb-4 block">
          Puesta en Marcha
        </span>
        <h2 className="text-4xl sm:text-6xl md:text-7xl font-semibold tracking-[-0.035em] text-white leading-[1.06] mb-6">
          El futuro de tu consulta empieza hoy.
        </h2>
        <p className="text-lg sm:text-xl text-neutral-400 font-normal leading-relaxed max-w-2xl mx-auto mb-16">
          Solicita una demostración en vivo de 15 minutos. Verás el asistente interactuando en tiempo real con una agenda clínica.
        </p>

        {submitted ? (
          <div className="max-w-xl mx-auto p-8 rounded-3xl bg-neutral-950/80 border border-emerald-500/30 backdrop-blur-2xl text-center">
            <span className="text-3xl block mb-2">✓</span>
            <h3 className="text-xl font-medium text-white mb-2">Solicitud recibida con éxito</h3>
            <p className="text-sm text-neutral-400">
              Nos pondremos en contacto contigo en las próximas horas laborables para coordinar la demostración personalizada.
            </p>
          </div>
        ) : (
          <div className="max-w-2xl mx-auto bg-neutral-950/70 border border-white/[0.08] rounded-[32px] p-8 sm:p-12 backdrop-blur-2xl shadow-[0_20px_60px_rgba(0,0,0,0.8)]">
            <form onSubmit={handleSubmit} className="space-y-4 text-left">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-neutral-400 uppercase tracking-wider mb-2">
                    Nombre o Clínica
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Clínica Dental Sonrisa"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-white/[0.03] border border-white/[0.08] focus:border-white/30 rounded-2xl px-4 py-3 text-sm text-white placeholder-neutral-600 focus:outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-neutral-400 uppercase tracking-wider mb-2">
                    Teléfono / WhatsApp
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+34 600 000 000"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full bg-white/[0.03] border border-white/[0.08] focus:border-white/30 rounded-2xl px-4 py-3 text-sm text-white placeholder-neutral-600 focus:outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-neutral-400 uppercase tracking-wider mb-2">
                  Correo Electrónico
                </label>
                <input
                  type="email"
                  required
                  placeholder="contacto@clinicasonrisa.es"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-white/[0.03] border border-white/[0.08] focus:border-white/30 rounded-2xl px-4 py-3 text-sm text-white placeholder-neutral-600 focus:outline-none transition-all"
                />
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 rounded-full bg-white hover:bg-neutral-200 text-black font-medium text-sm transition-all shadow-sm cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? 'Enviando solicitud...' : 'Solicitar demostración gratuita'}
                </button>
              </div>

              <p className="text-[11px] text-center text-neutral-500 pt-2">
                Sin compromiso. Respetamos tu privacidad y cumplimos con el RGPD.
              </p>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
