import { Link, useLocation } from 'react-router-dom';

interface MobileBottomNavProps {
  onOpenMenu: () => void;
  onOpenInstall: () => void;
}

export default function MobileBottomNav({ onOpenMenu }: MobileBottomNavProps) {
  const location = useLocation();

  const navItems = [
    {
      name: 'Inicio',
      path: '/admin/dashboard',
      icon: 'ri-dashboard-line',
    },
    {
      name: 'Sala',
      path: '/admin/sala',
      icon: 'ri-layout-grid-line',
    },
    {
      name: 'Reservas',
      path: '/admin/reservas',
      icon: 'ri-calendar-line',
    },
    {
      name: 'Albarán IA',
      path: '/admin/albaranes',
      icon: 'ri-camera-lens-line',
    },
  ];

  return (
    <nav
      aria-label="Navegación rápida táctil"
      className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E5E7EB] lg:hidden shadow-[0_-4px_20px_rgba(24,24,27,0.06)] pl-[env(safe-area-inset-left,0px)] pr-[env(safe-area-inset-right,0px)] pb-[max(0.35rem,env(safe-area-inset-bottom,0px))]"
    >
      <div className="flex items-center justify-around min-h-14 px-1.5 max-w-2xl mx-auto">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              aria-current={isActive ? 'page' : undefined}
              className={`flex-1 min-h-[44px] flex flex-col items-center justify-center py-1 rounded-lg transition-colors ${
                isActive ? 'text-[#183B6B]' : 'text-[#71717A] hover:text-[#18181B]'
              }`}
            >
              <i
                aria-hidden="true"
                className={`${item.icon} text-lg leading-none ${isActive ? 'text-[#183B6B]' : ''}`}
              ></i>
              <span
                className={`text-[11px] mt-1 tracking-tight leading-none ${
                  isActive ? 'font-semibold text-[#183B6B]' : 'font-normal'
                }`}
              >
                {item.name}
              </span>
            </Link>
          );
        })}

        <button
          type="button"
          onClick={onOpenMenu}
          className="flex-1 min-h-[44px] flex flex-col items-center justify-center py-1 rounded-lg text-[#71717A] hover:text-[#18181B] transition-colors cursor-pointer"
          aria-label="Abrir menú completo de GastroNova"
        >
          <i aria-hidden="true" className="ri-apps-2-line text-lg leading-none"></i>
          <span className="text-[11px] mt-1 tracking-tight font-normal leading-none">
            Más
          </span>
        </button>
      </div>
    </nav>
  );
}
