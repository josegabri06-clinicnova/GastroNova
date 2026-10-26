import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import ClinicNovaLogo from '../../../components/ClinicNovaLogo';

interface NavbarProps {
  isScrolled: boolean;
}

export default function Navbar({ isScrolled }: NavbarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  const handleNavigation = (sectionId: string) => {
    setMenuOpen(false);
    if (location.pathname === '/' || location.pathname === '') {
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      navigate('/');
      setTimeout(() => {
        const element = document.getElementById(sectionId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 150);
    }
  };

  const handleLogoClick = () => {
    setMenuOpen(false);
    navigate('/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled
            ? 'bg-black/85 backdrop-blur-xl border-b border-white/[0.1] shadow-2xl'
            : 'bg-black/60 backdrop-blur-md border-b border-white/[0.06]'
        }`}
      >
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center cursor-pointer" onClick={handleLogoClick}>
            <ClinicNovaLogo variant="dark" size="md" />
          </div>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center space-x-9 text-[13px] font-normal text-neutral-400">
            <button
              onClick={() => handleNavigation('benefits')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Beneficios
            </button>
            <button
              onClick={() => handleNavigation('pricing')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Tarifas
            </button>
            <button
              onClick={() => handleNavigation('faq')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Preguntas
            </button>
            <button
              onClick={() => navigate('/prueba-whatsapp')}
              className="text-sky-400 hover:text-sky-300 transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <i className="ri-whatsapp-line text-sm text-emerald-400"></i>
              Probar en WhatsApp
            </button>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/admin/login')}
              className="hidden sm:inline-flex items-center text-[13px] text-neutral-400 hover:text-white px-3.5 py-1.5 rounded-full hover:bg-white/[0.06] transition-all cursor-pointer"
            >
              Acceso clínica
            </button>

            <button
              onClick={() => handleNavigation('contact')}
              className="bg-white hover:bg-neutral-200 text-black px-4 py-1.5 rounded-full font-medium text-[13px] transition-all shadow-sm cursor-pointer"
            >
              Solicitar demo
            </button>

            {/* Mobile hamburger */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden p-2 rounded-lg text-slate-300 hover:bg-white/10 cursor-pointer"
              aria-label="Menú"
            >
              <i className={`text-2xl ${menuOpen ? 'ri-close-line' : 'ri-menu-line'}`}></i>
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 md:hidden bg-black/60 backdrop-blur-sm flex justify-end">
          <div className="w-4/5 max-w-sm bg-[#0A101D] text-white h-full p-6 flex flex-col justify-between shadow-2xl border-l border-white/10">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
                <ClinicNovaLogo variant="dark" size="md" />
                <button
                  onClick={() => setMenuOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:bg-white/10 cursor-pointer"
                >
                  <i className="ri-close-line text-2xl"></i>
                </button>
              </div>

              <div className="flex flex-col gap-4 text-base font-medium text-slate-300">
                <button
                  onClick={() => handleNavigation('benefits')}
                  className="text-left py-2 hover:text-[#38BDF8]"
                >
                  Beneficios
                </button>
                <button
                  onClick={() => handleNavigation('pricing')}
                  className="text-left py-2 hover:text-[#38BDF8]"
                >
                  Tarifas
                </button>
                <button
                  onClick={() => handleNavigation('faq')}
                  className="text-left py-2 hover:text-[#38BDF8]"
                >
                  Preguntas Frecuentes
                </button>
                <button
                  onClick={() => { setMenuOpen(false); navigate('/prueba-whatsapp'); }}
                  className="text-left py-2 text-[#25D366] font-bold flex items-center gap-2"
                >
                  <i className="ri-whatsapp-line text-xl"></i>
                  Probar en WhatsApp
                </button>
              </div>
            </div>

            <div className="pt-6 border-t border-white/10 flex flex-col gap-3">
              <button
                onClick={() => { setMenuOpen(false); navigate('/admin/login'); }}
                className="w-full border border-white/20 text-white py-3 rounded-full font-semibold text-sm hover:bg-white/10 cursor-pointer"
              >
                Acceso Clínica (Admin)
              </button>
              <button
                onClick={() => handleNavigation('contact')}
                className="w-full bg-[#2563EB] text-white py-3 rounded-full font-semibold text-sm hover:bg-blue-600 cursor-pointer shadow-md"
              >
                Solicitar Demo
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
