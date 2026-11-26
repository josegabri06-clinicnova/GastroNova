import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function FinalCTA() {
  const navigate = useNavigate();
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
    <section id="contacto" className="py-20 sm:py-28 bg-[#FBFBFA] border-t border-[#E5E7EB]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <p className="text-xs font-semibold tracking-wider uppercase text-[#183B6B] mb-2">
            Puesta en marcha
          </p>
          <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight text-[#18181B] leading-tight">
            Comienza a gestionar tu sala sin peajes.
          </h2>
          <p className="text-sm sm:text-base text-[#52525B] mt-3 leading-relaxed max-w-xl mx-auto">
            Déjanos tus datos de contacto y te mostraremos una demostración adaptada a los turnos y mesas de tu local.
          </p>
        </div>

        {submitted ? (
          <div className="bg-white rounded-xl border border-[#E5E7EB] p-8 text-center shadow-xs">
            <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center text-xl mx-auto mb-3">
              <i className="ri-check-line"></i>
            </div>
            <h3 className="text-lg font-semibold text-[#18181B] mb-1">Solicitud recibida</h3>
            <p className="text-sm text-[#52525B] mb-6">
              Nos pondremos en contacto contigo en breve para preparar la demostración.
            </p>
            <button
              onClick={() => navigate('/admin/sala')}
              className="px-5 py-2 rounded-lg bg-[#183B6B] text-white font-medium text-xs cursor-pointer"
            >
              Explorar plano de sala
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-[#E5E7EB] p-6 sm:p-10 shadow-xs">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#18181B] mb-1.5">
                    Nombre del restaurante
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Restaurante Gran Vía"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-[#FBFBFA] border border-[#E5E7EB] rounded-lg px-3.5 py-2.5 text-sm text-[#18181B] placeholder-[#A1A1AA] focus:bg-white focus:outline-none focus:border-[#183B6B] transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#18181B] mb-1.5">
                    Teléfono o WhatsApp
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+34 600 000 000"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full bg-[#FBFBFA] border border-[#E5E7EB] rounded-lg px-3.5 py-2.5 text-sm text-[#18181B] placeholder-[#A1A1AA] focus:bg-white focus:outline-none focus:border-[#183B6B] transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#18181B] mb-1.5">
                  Correo electrónico
                </label>
                <input
                  type="email"
                  required
                  placeholder="gerencia@restaurante.es"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-[#FBFBFA] border border-[#E5E7EB] rounded-lg px-3.5 py-2.5 text-sm text-[#18181B] placeholder-[#A1A1AA] focus:bg-white focus:outline-none focus:border-[#183B6B] transition-all"
                />
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:flex-1 py-2.5 sm:py-3 rounded-lg bg-[#183B6B] hover:bg-[#122D52] text-white font-medium text-sm transition-all shadow-xs cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? 'Enviando...' : 'Solicitar una demo'}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/admin/sala')}
                  className="w-full sm:w-auto px-5 py-2.5 sm:py-3 rounded-lg bg-white hover:bg-[#F4F5F7] text-[#18181B] border border-[#E5E7EB] font-medium text-sm transition-all cursor-pointer"
                >
                  Ver plataforma en vivo
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
