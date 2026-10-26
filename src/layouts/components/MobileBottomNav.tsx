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
      icon: 'ri-dashboard-3-line',
      activeIcon: 'ri-dashboard-3-fill',
    },
    {
      name: 'Citas',
      path: '/admin/citas',
      icon: 'ri-calendar-check-line',
      activeIcon: 'ri-calendar-check-fill',
    },
    {
      name: 'Pacientes',
      path: '/admin/pacientes',
      icon: 'ri-user-heart-line',
      activeIcon: 'ri-user-heart-fill',
    },
    {
      name: 'Facturas',
      path: '/admin/facturas',
      icon: 'ri-file-text-line',
      activeIcon: 'ri-file-text-fill',
    },
  ];

  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-200/90 lg:hidden shadow-[0_-4px_20px_rgba(0,0,0,0.06)] pb-[env(safe-area-inset-bottom)]">
      <div className="flex items-center justify-around h-16 px-2 max-w-lg mx-auto">
        {navItems.map((item) => {
          const isActive = location.pathname.startsWith(item.path);
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex-1 flex flex-col items-center justify-center py-1 transition-all relative ${
                isActive ? 'text-sky-600' : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              <div
                className={`w-10 h-7 flex items-center justify-center rounded-full transition-all ${
                  isActive ? 'bg-sky-50' : 'bg-transparent'
                }`}
              >
                <i className={`${isActive ? item.activeIcon : item.icon} text-xl`}></i>
              </div>
              <span className={`text-[10px] mt-0.5 tracking-tight font-medium ${isActive ? 'font-bold text-sky-600' : 'text-gray-500'}`}>
                {item.name}
              </span>
              {isActive && (
                <span className="w-1 h-1 rounded-full bg-sky-500 absolute bottom-1"></span>
              )}
            </Link>
          );
        })}

        {/* Botón Menú / Más */}
        <button
          type="button"
          onClick={onOpenMenu}
          className="flex-1 flex flex-col items-center justify-center py-1 text-gray-500 hover:text-gray-800 transition-colors cursor-pointer"
        >
          <div className="w-10 h-7 flex items-center justify-center rounded-full bg-gray-50 hover:bg-gray-100 transition-colors">
            <i className="ri-menu-4-line text-xl"></i>
          </div>
          <span className="text-[10px] mt-0.5 tracking-tight font-medium text-gray-500">
            Menú
          </span>
        </button>
      </div>
    </nav>
  );
}
