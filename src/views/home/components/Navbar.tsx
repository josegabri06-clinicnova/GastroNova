import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import GastroNovaLogo from '../../../components/GastroNovaLogo';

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

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 ${
        isScrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-[#E5E7EB] shadow-xs'
          : 'bg-[#FBFBFA]/90 backdrop-blur-sm border-b border-[#E5E7EB]/60'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
        {/* Brand */}
        <div
          className="flex items-center gap-3 cursor-pointer select-none"
          onClick={() => {
            navigate('/');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <GastroNovaLogo variant="light" size="md" />
        </div>

        {/* Desktop Nav Links */}
        <div className="hidden md:flex items-center space-x-8 text-sm font-medium text-[#52525B]">
          <button
            onClick={() => handleNavigation('producto')}
            className="hover:text-[#18181B] transition-colors cursor-pointer"
          >
            Producto
          </button>
          <button
            onClick={() => handleNavigation('como-funciona')}
            className="hover:text-[#18181B] transition-colors cursor-pointer"
          >
            Cómo funciona
          </button>
          <button
            onClick={() => handleNavigation('precios')}
            className="hover:text-[#18181B] transition-colors cursor-pointer"
          >
            Precios
          </button>
        </div>

        {/* Right Action Group */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/admin/dashboard')}
            className="text-xs sm:text-sm font-medium text-[#52525B] hover:text-[#18181B] px-3 py-2 transition-colors cursor-pointer"
          >
            Acceder
          </button>

          <button
            onClick={() => handleNavigation('contacto')}
            className="inline-flex items-center gap-2 px-4 py-2 sm:px-5 sm:py-2.5 rounded-lg bg-[#183B6B] hover:bg-[#122D52] text-white font-medium text-xs sm:text-sm transition-all cursor-pointer shadow-xs"
          >
            <span>Solicitar una demo</span>
          </button>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden p-2 rounded-lg text-[#52525B] hover:text-[#18181B] hover:bg-[#F4F5F7] cursor-pointer"
            aria-label="Abrir Menú"
          >
            <i className={`text-xl ${menuOpen ? 'ri-close-line' : 'ri-menu-line'}`}></i>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="md:hidden bg-white border-b border-[#E5E7EB] px-6 py-4 space-y-3">
          <button
            onClick={() => handleNavigation('producto')}
            className="w-full text-left py-2 text-sm font-medium text-[#18181B] flex items-center justify-between"
          >
            <span>Producto</span>
            <i className="ri-arrow-right-s-line text-[#A1A1AA]"></i>
          </button>
          <button
            onClick={() => handleNavigation('como-funciona')}
            className="w-full text-left py-2 text-sm font-medium text-[#18181B] flex items-center justify-between"
          >
            <span>Cómo funciona</span>
            <i className="ri-arrow-right-s-line text-[#A1A1AA]"></i>
          </button>
          <button
            onClick={() => handleNavigation('precios')}
            className="w-full text-left py-2 text-sm font-medium text-[#18181B] flex items-center justify-between"
          >
            <span>Precios</span>
            <i className="ri-arrow-right-s-line text-[#A1A1AA]"></i>
          </button>
          <div className="pt-2 border-t border-[#E5E7EB] flex items-center gap-2">
            <button
              onClick={() => { setMenuOpen(false); navigate('/admin/dashboard'); }}
              className="flex-1 py-2 rounded-lg text-sm font-medium text-center border border-[#E5E7EB] text-[#18181B]"
            >
              Acceder
            </button>
            <button
              onClick={() => handleNavigation('contacto')}
              className="flex-1 py-2 rounded-lg text-sm font-medium text-center bg-[#183B6B] text-white"
            >
              Solicitar demo
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
