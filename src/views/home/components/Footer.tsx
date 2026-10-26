import { Link, useNavigate } from 'react-router-dom';
import ClinicNovaLogo from '../../../components/ClinicNovaLogo';

export default function Footer() {
  const navigate = useNavigate();

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="bg-[#000000] text-neutral-400 border-t border-white/[0.08] pt-20 pb-12 text-[13px]">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-16 border-b border-white/[0.06]">
          {/* Brand Column */}
          <div className="md:col-span-5 pr-0 md:pr-10">
            <div className="mb-5">
              <ClinicNovaLogo variant="dark" size="md" />
            </div>
            <p className="text-neutral-500 font-normal leading-relaxed mb-6 max-w-sm">
              Plataforma de automatización inteligente y gestión de citas para clínicas privadas con integración oficial de Meta Cloud API.
            </p>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              <span className="text-[12px] text-neutral-400 font-mono">Sistemas 100% operativos</span>
            </div>
          </div>

          {/* Nav Links */}
          <div className="md:col-span-2">
            <h5 className="text-white text-xs font-mono uppercase tracking-wider mb-4">
              Producto
            </h5>
            <ul className="space-y-2.5">
              <li>
                <button
                  onClick={() => scrollTo('benefits')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Beneficios
                </button>
              </li>
              <li>
                <button
                  onClick={() => scrollTo('pricing')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Tarifas
                </button>
              </li>
              <li>
                <button
                  onClick={() => scrollTo('faq')}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Preguntas
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate('/prueba-whatsapp')}
                  className="text-sky-400 hover:text-sky-300 transition-colors cursor-pointer text-left flex items-center gap-1.5"
                >
                  <i className="ri-whatsapp-line text-emerald-400"></i>
                  <span>Demo WhatsApp</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Specialties */}
          <div className="md:col-span-3">
            <h5 className="text-white text-xs font-mono uppercase tracking-wider mb-4">
              Especialidades
            </h5>
            <ul className="space-y-2.5">
              <li>
                <Link to="/clinicas-dentales" className="hover:text-white transition-colors">
                  Clínicas Dentales
                </Link>
              </li>
              <li>
                <Link to="/clinicas-esteticas" className="hover:text-white transition-colors">
                  Medicina Estética
                </Link>
              </li>
              <li>
                <Link to="/clinicas-medicas" className="hover:text-white transition-colors">
                  Policlínicas Médicas
                </Link>
              </li>
              <li>
                <Link to="/demo" className="hover:text-white transition-colors">
                  Fisioterapia y Salud
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal / Access */}
          <div className="md:col-span-2">
            <h5 className="text-white text-xs font-mono uppercase tracking-wider mb-4">
              Plataforma
            </h5>
            <ul className="space-y-2.5">
              <li>
                <Link to="/admin/login" className="hover:text-white transition-colors">
                  Acceso Clínica
                </Link>
              </li>
              <li>
                <Link to="/privacidad" className="hover:text-white transition-colors">
                  Privacidad y RGPD
                </Link>
              </li>
              <li>
                <Link to="/aviso-legal" className="hover:text-white transition-colors">
                  Aviso Legal
                </Link>
              </li>
              <li>
                <Link to="/cookies" className="hover:text-white transition-colors">
                  Cookies
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-600">
          <p>© {new Date().getFullYear()} ClinicNova. Todos los derechos reservados.</p>
          <p className="font-mono text-[11px]">Diseñado con precisión para clínicas modernas.</p>
        </div>
      </div>
    </footer>
  );
}
