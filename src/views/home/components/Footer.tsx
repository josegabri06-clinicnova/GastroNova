import { Link, useNavigate } from 'react-router-dom';
import GastroNovaLogo from '../../../components/GastroNovaLogo';

export default function Footer() {
  const navigate = useNavigate();

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="bg-white text-[#71717A] border-t border-[#E5E7EB] pt-16 pb-12 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#E5E7EB]">
          {/* Brand Column */}
          <div className="md:col-span-5 pr-0 md:pr-10">
            <div className="mb-4">
              <GastroNovaLogo variant="light" size="md" />
            </div>
            <p className="text-[#52525B] leading-relaxed mb-4 max-w-sm text-xs sm:text-sm">
              Gestión de reservas de WhatsApp y control de mesas en sala para restaurantes independientes y grupos gastronómicos.
            </p>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span className="text-xs text-[#52525B]">Servicio y plataforma operativos</span>
            </div>
          </div>

          {/* Product Links */}
          <div className="md:col-span-3">
            <h4 className="text-[#18181B] text-xs font-semibold uppercase tracking-wider mb-3">
              Plataforma
            </h4>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => navigate('/admin/dashboard')}
                  className="hover:text-[#18181B] transition-colors cursor-pointer text-left"
                >
                  Resumen del servicio
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate('/admin/sala')}
                  className="hover:text-[#18181B] transition-colors cursor-pointer text-left"
                >
                  Plano de sala
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate('/admin/reservas')}
                  className="hover:text-[#18181B] transition-colors cursor-pointer text-left"
                >
                  Libro de reservas
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate('/admin/comensales')}
                  className="hover:text-[#18181B] transition-colors cursor-pointer text-left"
                >
                  Comensales
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate('/admin/chat')}
                  className="hover:text-[#18181B] transition-colors cursor-pointer text-left"
                >
                  WhatsApp de sala
                </button>
              </li>
            </ul>
          </div>

          {/* Business & Legal */}
          <div className="md:col-span-4">
            <h4 className="text-[#18181B] text-xs font-semibold uppercase tracking-wider mb-3">
              Información
            </h4>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => scrollTo('como-funciona')}
                  className="hover:text-[#18181B] transition-colors cursor-pointer text-left"
                >
                  Cómo funciona
                </button>
              </li>
              <li>
                <button
                  onClick={() => scrollTo('precios')}
                  className="hover:text-[#18181B] transition-colors cursor-pointer text-left"
                >
                  Tarifas sin comisiones
                </button>
              </li>
              <li>
                <button
                  onClick={() => scrollTo('faq')}
                  className="hover:text-[#18181B] transition-colors cursor-pointer text-left"
                >
                  Preguntas frecuentes
                </button>
              </li>
              <li>
                <button
                  onClick={() => scrollTo('contacto')}
                  className="text-[#183B6B] font-medium hover:underline transition-colors cursor-pointer text-left"
                >
                  Solicitar una demo
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Credits */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#71717A]">
          <p>© {new Date().getFullYear()} GastroNova. Todos los derechos reservados.</p>
          <div className="flex items-center gap-5">
            <Link to="/politica-de-privacidad" className="hover:text-[#18181B] transition-colors">
              Privacidad
            </Link>
            <Link to="/terminos-de-uso" className="hover:text-[#18181B] transition-colors">
              Términos de uso
            </Link>
            <Link to="/aviso-legal" className="hover:text-[#18181B] transition-colors">
              Aviso legal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
