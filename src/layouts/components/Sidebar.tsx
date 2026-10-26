import { Link, useLocation, useNavigate } from 'react-router-dom';
import { isSuperAdminEmail } from '@/utils/superadmin';
import ClinicNovaLogo from '../../components/ClinicNovaLogo';
import { useDoctorSession } from '@/context/DoctorSessionContext';

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
  onOpenInstall?: () => void;
  userName: string;
  userEmail: string;
  userInicial: string;
}

const menuItems = [
  {
    name: 'Dashboard',
    path: '/admin/dashboard',
    icon: 'ri-dashboard-line',
  },
  {
    name: 'Equipo & Doctores',
    path: '/admin/equipo',
    icon: 'ri-team-line',
    badge: 'PIN',
  },
  {
    name: 'Clínicas',
    path: '/admin/clinicas',
    icon: 'ri-hospital-line',
    superAdminOnly: true,
    badge: 'SuperAdmin',
  },
  {
    name: 'Pacientes',
    path: '/admin/pacientes',
    icon: 'ri-user-heart-line',
  },
  {
    name: 'Citas',
    path: '/admin/citas',
    icon: 'ri-calendar-check-line',
  },
  {
    name: 'Chat WhatsApp',
    path: '/admin/chat',
    icon: 'ri-whatsapp-line',
    badge: 'En vivo',
  },
  {
    name: 'Historial Médico',
    path: '/admin/historial-medico',
    icon: 'ri-file-list-3-line',
  },
  {
    name: 'Procesar Factura IA',
    path: '/admin/procesar-factura',
    icon: 'ri-sparkling-line',
  },
  {
    name: 'Facturas',
    path: '/admin/facturas',
    icon: 'ri-file-text-line',
  },
  {
    name: 'Informes Fiscales',
    path: '/admin/informes-fiscales',
    icon: 'ri-bar-chart-box-line',
  },
  {
    name: 'Configuración',
    path: '/admin/configuracion',
    icon: 'ri-settings-3-line',
  },
];

export default function Sidebar({ isOpen, onToggle, onClose, onOpenInstall, userName, userEmail, userInicial }: SidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { isDoctorMode, activeDoctor, exitDoctorMode } = useDoctorSession();

  // Check if user is superadmin
  const isSuperAdmin = isSuperAdminEmail(userEmail);

  const handleMenuItemClick = () => {
    // Cerrar sidebar en móvil al hacer clic en un ítem
    onClose();
  };

  const handleLockDoctorMode = () => {
    exitDoctorMode();
    navigate('/admin/perfiles');
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-xs z-30 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-72 lg:w-64 bg-white border-r border-gray-200 transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${!isOpen && 'lg:w-20'}`}
      >
        <div className="flex flex-col h-full">
          {/* Logo oficial de ClinicNova (Tipografía Espectacular) */}
          <div className="flex items-center justify-between h-16 px-5 border-b border-gray-200">
            <Link to={isDoctorMode ? "/admin/citas" : "/admin/dashboard"} className="flex items-center group py-2">
              {isOpen ? (
                <ClinicNovaLogo size="md" />
              ) : (
                <img
                  src="/favicon.svg"
                  alt="CN"
                  className="w-8 h-8 rounded-xl shadow-xs group-hover:scale-105 transition-transform"
                />
              )}
            </Link>
            {/* Botón cerrar en móvil */}
            <button
              onClick={onClose}
              className="lg:hidden w-8 h-8 flex items-center justify-center text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
            >
              <i className="ri-close-line text-xl"></i>
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto py-4">
            <ul className="space-y-1 px-3">
              {menuItems.map((item) => {
                // Si estamos en Modo Doctor con PIN, aislar estrictamente a tareas clínicas
                if (isDoctorMode) {
                  const doctorAllowedPaths = ['/admin/dashboard', '/admin/citas', '/admin/pacientes', '/admin/historial-medico'];
                  if (!doctorAllowedPaths.includes(item.path)) {
                    return null;
                  }
                }

                // Hide superadmin-only items for non-superadmin users
                if (item.superAdminOnly && !isSuperAdmin) {
                  return null;
                }

                const isActive = location.pathname === item.path;
                let itemName = item.name;
                if (isDoctorMode) {
                  if (item.path === '/admin/dashboard') itemName = 'Mi Día';
                  if (item.path === '/admin/citas') itemName = 'Mi Agenda';
                }

                return (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      onClick={handleMenuItemClick}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all whitespace-nowrap cursor-pointer ${
                        isActive
                          ? 'bg-sky-50 text-sky-600 font-semibold shadow-2xs'
                          : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 font-medium'
                      }`}
                    >
                      <i className={`${item.icon} text-xl ${isActive ? 'text-sky-600' : 'text-gray-500'}`}></i>
                      {isOpen && (
                        <div className="flex items-center justify-between flex-1 min-w-0">
                          <span className="truncate">{itemName}</span>
                          {item.badge && !isDoctorMode && (
                            <span
                              className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md inline-flex items-center gap-1 ${
                                item.badge === 'En vivo'
                                  ? 'bg-emerald-500/10 text-emerald-700 border border-emerald-300'
                                  : 'bg-indigo-500/10 text-indigo-700 border border-indigo-200/50'
                              }`}
                            >
                              {item.badge === 'En vivo' && (
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                              )}
                              {item.badge}
                            </span>
                          )}
                        </div>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>

            {/* Botón de Bloqueo / Cambio de Doctor para ordenador compartido */}
            {isDoctorMode ? (
              <div className="p-3 mx-2 mt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={handleLockDoctorMode}
                  className="w-full py-2.5 px-3 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-colors"
                  title="Bloquear pantalla y cambiar de doctor"
                >
                  <i className="ri-lock-line text-sm"></i>
                  {isOpen ? <span>Bloquear / Cambiar Doctor</span> : null}
                </button>
              </div>
            ) : (
              <div className="p-3 mx-2 mt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => {
                    exitDoctorMode();
                    navigate('/admin/perfiles');
                  }}
                  className="w-full py-2 px-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  title="Bloquear pantalla y volver a la selección de perfiles con PIN"
                >
                  <i className="ri-lock-password-line text-teal-600 text-sm"></i>
                  {isOpen ? <span>Cambiar Perfil (PIN)</span> : null}
                </button>
              </div>
            )}
          </nav>

          {/* User Profile */}
          <div className="border-t border-gray-200 p-3">
            <button
              onClick={() => { navigate('/admin/perfil'); onClose(); }}
              className="w-full flex items-center gap-3 hover:bg-gray-50 rounded-xl p-2 transition-colors cursor-pointer text-left group"
            >
              <div className="w-9 h-9 bg-sky-100 rounded-full flex items-center justify-center flex-shrink-0 group-hover:bg-sky-200 transition-colors">
                <span className="text-sky-600 text-xs font-bold">{userInicial}</span>
              </div>
              {isOpen && (
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-gray-900 truncate">
                    {userName}
                  </p>
                  <p className="text-[11px] text-gray-500 truncate">{userEmail}</p>
                </div>
              )}
              {isOpen && (
                <div className="w-5 h-5 flex items-center justify-center text-gray-400 group-hover:text-gray-600 flex-shrink-0">
                  <i className="ri-arrow-right-s-line text-base"></i>
                </div>
              )}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}