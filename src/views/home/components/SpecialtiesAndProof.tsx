import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function SpecialtiesAndProof() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(0);

  const features = [
    {
      id: 'turnos',
      title: 'Turnos de comida y cena',
      headline: 'Organiza la ocupación por franjas de servicio',
      description:
        'Configura turnos de almuerzo (13:30h, 15:00h) y cena (20:30h, 22:30h). El sistema calcula los huecos reales en base a la duración estimada del servicio para evitar solapamientos.',
      actionText: 'Ver libro de reservas',
      actionRoute: '/admin/reservas',
    },
    {
      id: 'zonas',
      title: 'Múltiples zonas y terrazas',
      headline: 'Separación por sala principal, terraza y barra',
      description:
        'Gestiona aforos diferenciados según la distribución de tu local. Cada zona cuenta con su propio listado de mesas y capacidad máxima para evitar sobreocupación.',
      actionText: 'Explorar plano de sala',
      actionRoute: '/admin/sala',
    },
    {
      id: 'alergenos',
      title: 'Alérgenos y preferencias',
      headline: 'Notas de cocina y peticiones especiales visibles',
      description:
        'Registra celiaquías, intolerancias alimentarias o solicitudes de tronas y ubicaciones tranquilas. El equipo de sala y los camareros tienen acceso inmediato a la información antes de sentar la mesa.',
      actionText: 'Consultar ficha de comensales',
      actionRoute: '/admin/comensales',
    },
    {
      id: 'atencion',
      title: 'Intervención manual en chat',
      headline: 'Pausa el bot cuando quieras atender en persona',
      description:
        'El asistente responde de forma automática las solicitudes habituales, pero tu equipo puede pausarlo en cualquier momento con un clic para mantener una conversación personal con el cliente.',
      actionText: 'Ver bandeja de WhatsApp',
      actionRoute: '/admin/chat',
    },
  ];

  const current = features[activeTab];

  return (
    <section className="py-20 sm:py-28 bg-[#FBFBFA] border-t border-[#E5E7EB]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-semibold tracking-wider uppercase text-[#183B6B] mb-2">
            Capacidades del sistema
          </p>
          <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight text-[#18181B] leading-tight">
            Diseñado para la operativa diaria de sala.
          </h2>
          <p className="text-sm sm:text-base text-[#52525B] mt-4 leading-relaxed">
            Funcionalidades pensadas para la coordinación entre la recepción, los camareros y la cocina durante el pase.
          </p>
        </div>

        {/* Feature Tabs */}
        <div className="flex flex-wrap gap-2 mb-8 border-b border-[#E5E7EB] pb-3">
          {features.map((item, idx) => {
            const isSelected = activeTab === idx;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(idx)}
                className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#183B6B] text-white'
                    : 'text-[#52525B] hover:text-[#18181B] hover:bg-[#F4F5F7]'
                }`}
              >
                {item.title}
              </button>
            );
          })}
        </div>

        {/* Active Feature Display */}
        <div className="bg-white rounded-xl border border-[#E5E7EB] p-6 sm:p-10 shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <span className="text-xs font-mono font-semibold text-[#183B6B] uppercase tracking-wider">
                {current.title}
              </span>
              <h3 className="text-xl sm:text-2xl font-semibold text-[#18181B] tracking-tight">
                {current.headline}
              </h3>
              <p className="text-sm sm:text-base text-[#52525B] leading-relaxed max-w-2xl">
                {current.description}
              </p>
              <div className="pt-2">
                <button
                  onClick={() => navigate(current.actionRoute)}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#183B6B] hover:underline cursor-pointer"
                >
                  <span>{current.actionText}</span>
                  <i className="ri-arrow-right-line"></i>
                </button>
              </div>
            </div>

            <div className="lg:col-span-4 bg-[#FBFBFA] p-6 rounded-lg border border-[#E5E7EB] space-y-3">
              <span className="text-xs font-semibold text-[#18181B] uppercase tracking-wider block">
                Operativa en tiempo real
              </span>
              <p className="text-xs text-[#71717A] leading-relaxed">
                Toda la información se sincroniza al momento entre los dispositivos de recepción y la sala sin recargar la pantalla.
              </p>
              <div className="pt-2 border-t border-[#E5E7EB] text-xs font-medium text-[#183B6B] flex items-center gap-1.5">
                <i className="ri-checkbox-circle-line text-emerald-600"></i>
                <span>Disponible en escritorio y tablet</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
