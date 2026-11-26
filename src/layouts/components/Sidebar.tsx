import { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import GastroNovaLogo from '../../components/GastroNovaLogo';
import { useRestaurant } from '../../context/RestaurantContext';

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
  onOpenInstall?: () => void;
  onOpenPinSwitcher?: () => void;
  userName: string;
  userEmail: string;
  userInicial: string;
}

interface MenuItem {
  name: string;
  path: string;
  icon: string;
  section: string;
}

interface MenuGroup {
  label: string;
  items: MenuItem[];
}

const menuGroups: MenuGroup[] = [
  {
    label: 'Sala y Reservas',
    items: [
      { name: 'Resumen', path: '/admin/dashboard', icon: 'ri-dashboard-line', section: 'dashboard' },
      { name: 'Plano de sala', path: '/admin/sala', icon: 'ri-layout-grid-line', section: 'sala' },
      { name: 'Reservas', path: '/admin/reservas', icon: 'ri-calendar-line', section: 'reservas' },
      { name: 'Clientes', path: '/admin/comensales', icon: 'ri-user-line', section: 'comensales' },
      { name: 'WhatsApp', path: '/admin/chat', icon: 'ri-whatsapp-line', section: 'chat' },
    ],
  },
  {
    label: 'Compras IA y Finanzas',
    items: [
      { name: 'Albaranes y facturas', path: '/admin/albaranes', icon: 'ri-file-list-3-line', section: 'albaranes' },
      { name: 'Proveedores y precios', path: '/admin/proveedores', icon: 'ri-truck-line', section: 'proveedores' },
      { name: 'Materias y escandallos', path: '/admin/productos', icon: 'ri-restaurant-2-line', section: 'productos' },
      { name: 'Control de caja', path: '/admin/caja', icon: 'ri-safe-2-line', section: 'caja' },
      { name: 'Ventas TPV', path: '/admin/ventas', icon: 'ri-bar-chart-2-line', section: 'ventas' },
      { name: 'Cuenta P&G', path: '/admin/pg', icon: 'ri-funds-line', section: 'pg' },
      { name: 'Informes fiscales', path: '/admin/informes-fiscales', icon: 'ri-government-line', section: 'informes-fiscales' },
    ],
  },
  {
    label: 'Equipo y Sistema',
    items: [
      { name: 'Horarios y fichajes', path: '/admin/horarios', icon: 'ri-time-line', section: 'horarios' },
      { name: 'Equipo y multi-local', path: '/admin/equipo', icon: 'ri-team-line', section: 'equipo' },
      { name: 'Configuración', path: '/admin/configuracion', icon: 'ri-settings-3-line', section: 'configuracion' },
    ],
  },
];

export default function Sidebar({
  isOpen,
  onClose,
  onOpenPinSwitcher,
  userName,
  userInicial,
}: SidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { locations, activeLocation, switchLocation, activeStaff, canAccess } = useRestaurant();

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && window.innerWidth < 1024) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/35 backdrop-blur-xs z-40 lg:hidden transition-opacity"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Menú principal"
        className={`fixed lg:static inset-y-0 left-0 z-50 lg:z-40 h-[100svh] lg:h-auto w-[min(18rem,82dvw)] bg-white border-r border-[#E5E7EB] text-[#18181B] transform transition-all duration-200 ease-out flex flex-col pt-[env(safe-area-inset-top,0px)] pb-[env(safe-area-inset-bottom,0px)] ${
          isOpen ? 'translate-x-0 lg:w-64' : '-translate-x-full lg:translate-x-0 lg:w-16'
        }`}
      >
        {/* Cabecera / Marca */}
        <div className="flex items-center justify-between h-16 px-5 border-b border-[#E5E7EB]">
          <Link to="/admin/dashboard" className="flex items-center py-2">
            {isOpen ? (
              <GastroNovaLogo size="md" />
            ) : (
              <GastroNovaLogo layout="symbol-only" size="md" />
            )}
          </Link>
          <button
            onClick={onClose}
            className="lg:hidden w-8 h-8 flex items-center justify-center text-[#71717A] hover:text-[#18181B] hover:bg-[#F4F4F5] rounded-lg transition-colors cursor-pointer"
            aria-label="Cerrar menú"
          >
            <i className="ri-close-line text-lg"></i>
          </button>
        </div>

        {/* Selector Multi-Local y Estado */}
        {isOpen && (
          <div className="px-4 py-3 border-b border-[#E5E7EB] bg-[#FAFAFA] space-y-1.5">
            {locations.length > 1 ? (
              <select
                value={activeLocation.id_restaurante}
                onChange={(e) => switchLocation(Number(e.target.value))}
                aria-label="Seleccionar restaurante"
                className="w-full text-xs font-semibold text-[#18181B] bg-white border border-[#E5E7EB] rounded-lg px-2.5 py-1.5 cursor-pointer"
              >
                {locations.map((loc) => (
                  <option key={loc.id_restaurante} value={loc.id_restaurante}>
                    {loc.nombre}
                  </option>
                ))}
              </select>
            ) : (
              <p className="text-sm font-semibold text-[#18181B] truncate leading-tight">
                {activeLocation.nombre}
              </p>
            )}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                <span className="text-xs text-[#71717A]">WhatsApp conectado</span>
              </div>
              <button
                type="button"
                onClick={() => navigate('/admin/equipo')}
                className="text-[11px] font-medium text-[#183B6B] hover:underline cursor-pointer"
              >
                + Local
              </button>
            </div>
          </div>
        )}

        {/* Navegación Principal */}
        <nav className="flex-1 overflow-y-auto py-3 px-3 space-y-4">
          {menuGroups.map((group) => {
            const visibleItems = group.items.filter((item) => canAccess(item.section));
            if (!visibleItems.length) return null;
            return (
              <div key={group.label}>
                {isOpen && (
                  <p className="px-3 mb-1 text-[10px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
                    {group.label}
                  </p>
                )}
                <ul className="space-y-0.5">
                  {visibleItems.map((item) => {
                    const isActive = location.pathname === item.path;
                    return (
                      <li key={item.path}>
                        <Link
                          to={item.path}
                          onClick={onClose}
                          className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-[#EEF2F9] text-[#183B6B] font-semibold'
                              : 'text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#18181B] font-normal'
                          }`}
                        >
                          <i
                            className={`${item.icon} text-base ${
                              isActive ? 'text-[#183B6B]' : 'text-[#71717A]'
                            }`}
                          ></i>
                          {isOpen && <span className="truncate">{item.name}</span>}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>

        {/* Perfil Activo / Selector PIN */}
        <div className="border-t border-[#E5E7EB] p-3">
          <button
            type="button"
            onClick={() => {
              if (onOpenPinSwitcher) onOpenPinSwitcher();
              else navigate('/admin/dashboard');
              onClose();
            }}
            className="w-full flex items-center gap-3 hover:bg-[#F4F4F5] rounded-lg p-2 transition-colors cursor-pointer text-left"
          >
            <div className="w-8 h-8 bg-[#EEF2F9] text-[#183B6B] border border-[#D5E0F2] rounded-full flex items-center justify-center flex-shrink-0 text-xs font-semibold">
              {userInicial}
            </div>
            {isOpen && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[#18181B] truncate leading-tight">
                  {userName}
                </p>
                <p className="text-xs text-[#71717A] truncate capitalize">
                  {activeStaff.rol} · Cambiar PIN
                </p>
              </div>
            )}
          </button>
        </div>
      </aside>
    </>
  );
}
