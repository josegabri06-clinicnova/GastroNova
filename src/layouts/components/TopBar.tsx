import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import GastroNovaLogo from '../../components/GastroNovaLogo';
import { useRestaurant } from '../../context/RestaurantContext';
import { playChime, showDesktopNotification, requestDesktopNotificationPermission } from '../../utils/audioAlert';

interface TopBarProps {
  onMenuClick: () => void;
  sidebarOpen?: boolean;
  onOpenInstall?: () => void;
  onOpenPinSwitcher?: () => void;
  onLockKiosk?: () => void;
  userName: string;
  userRol: string;
  userInicial: string;
}

interface SalaNotification {
  id: string;
  type: 'reserva_creada' | 'reconfirmada_3h' | 'cancelada' | 'mesa_ocupada';
  title: string;
  description: string;
  time: string;
  timestamp: number;
  reservaId?: number;
}

export default function TopBar({
  onMenuClick,
  sidebarOpen = true,
  onOpenPinSwitcher,
  onLockKiosk,
  userName = 'Carlos Valdés',
  userRol = 'Propietario',
  userInicial = 'C',
}: TopBarProps) {
  const navigate = useNavigate();
  const { activeLocation } = useRestaurant();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<SalaNotification[]>([]);
  const [readIds, setReadIds] = useState<Set<string>>(new Set());
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const notifRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const fetchSalaNotifications = async () => {
    try {
      const { data } = await supabase
        .from('reservas')
        .select(`
          id_reserva,
          cliente_nombre,
          numero_personas,
          fecha,
          hora,
          estado,
          created_at,
          mesas:id_mesa (numero_mesa)
        `)
        .eq('id_restaurante', activeLocation.id_restaurante)
        .order('created_at', { ascending: false })
        .limit(10);

      if (data) {
        const notifs: SalaNotification[] = data.map((r: any) => {
          const mesaNum = r.mesas?.numero_mesa || 'Sin asignar';
          const isReconfirmed = r.estado === 'reconfirmada_3h';
          const isCancelled = r.estado === 'cancelada';

          let type: SalaNotification['type'] = 'reserva_creada';
          let title = `Reserva WhatsApp: ${r.cliente_nombre}`;
          let description = `${r.numero_personas || 2} personas · Mesa ${mesaNum} · ${r.hora?.slice(0, 5)}h`;

          if (isReconfirmed) {
            type = 'reconfirmada_3h';
            title = `Llegada confirmada: ${r.cliente_nombre}`;
            description = `Mesa ${mesaNum} reconfirmada por el cliente.`;
          } else if (isCancelled) {
            type = 'cancelada';
            title = `Cancelación recibida: ${r.cliente_nombre}`;
            description = `Mesa ${mesaNum} liberada.`;
          }

          return {
            id: String(r.id_reserva),
            type,
            title,
            description,
            time: r.hora?.slice(0, 5) || 'Hoy',
            timestamp: new Date(r.created_at || Date.now()).getTime(),
            reservaId: r.id_reserva,
          };
        });

        setNotifications(notifs);
      }
    } catch (err) {
      console.error('[TopBar] Error al cargar avisos:', err);
    }
  };

  useEffect(() => {
    fetchSalaNotifications();

    const channel = supabase
      .channel(`topbar-reservas-${activeLocation.id_restaurante}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'reservas' },
        (payload: any) => {
          fetchSalaNotifications();
          if (soundEnabled) {
            playChime('creada');
          }
          if (payload.new?.cliente_nombre) {
            showDesktopNotification(
              'GastroNova',
              `Nueva reserva: ${payload.new.cliente_nombre} (${payload.new.numero_personas || 2} personas)`
            );
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [soundEnabled, activeLocation.id_restaurante]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = notifications.filter((n) => !readIds.has(n.id)).length;

  const markAllAsRead = () => {
    const allIds = new Set(notifications.map((n) => n.id));
    setReadIds(allIds);
  };

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (next) {
      playChime('test');
      requestDesktopNotificationPermission().catch(() => {});
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    navigate(`/admin/reservas?q=${encodeURIComponent(searchTerm.trim())}`);
  };

  return (
    <header className="min-h-14 sm:min-h-16 bg-white/95 backdrop-blur-sm border-b border-[#E5E7EB] pt-[env(safe-area-inset-top,0px)] px-3 sm:px-6 flex items-center justify-between gap-2 z-30 select-none">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          type="button"
          onClick={onMenuClick}
          className="p-2 rounded-lg text-[#52525B] hover:text-[#18181B] hover:bg-[#F4F4F5] transition-colors cursor-pointer shrink-0"
          aria-label={sidebarOpen ? 'Contraer menú' : 'Abrir menú'}
        >
          <i aria-hidden="true" className="ri-menu-line text-lg"></i>
        </button>

        <div
          className="lg:hidden cursor-pointer shrink-0"
          onClick={() => navigate('/admin/dashboard')}
        >
          <GastroNovaLogo size="sm" />
        </div>

        <div className="hidden lg:flex items-center gap-2.5 min-w-0">
          <span className="text-sm font-semibold text-[#18181B] truncate max-w-[200px]">
            {activeLocation.nombre}
          </span>
          <span className="text-xs text-[#71717A] shrink-0">·</span>
          <span className="text-xs text-[#52525B] truncate max-w-[160px] hidden xl:inline">
            {activeLocation.direccion || activeLocation.ciudad || 'Madrid'}
          </span>
          <span className="text-xs text-[#71717A] hidden xl:inline shrink-0">·</span>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
            <span className="text-xs text-[#52525B]">Servicio activo</span>
          </div>
        </div>
      </div>

      <div className="hidden md:flex flex-1 max-w-sm mx-6">
        <form onSubmit={handleSearchSubmit} className="w-full relative">
          <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF] text-sm"></i>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar reserva, mesa o teléfono..."
            className="w-full bg-[#FAFAFA] border border-[#E5E7EB] rounded-lg pl-8 pr-3 py-1.5 text-sm text-[#18181B] placeholder-[#9CA3AF] focus:outline-none focus:bg-white focus:border-[#183B6B] transition-colors"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#9CA3AF] hover:text-[#18181B] text-xs"
            >
              <i className="ri-close-line"></i>
            </button>
          )}
        </form>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        <button
          onClick={handleToggleSound}
          title={soundEnabled ? 'Avisos sonoros activados' : 'Avisos sonoros desactivados'}
          className={`hidden sm:inline-flex p-2 rounded-lg text-sm transition-colors cursor-pointer ${
            soundEnabled
              ? 'text-[#52525B] hover:text-[#18181B] hover:bg-[#F4F4F5]'
              : 'text-[#A1A1AA] hover:bg-[#F4F4F5]'
          }`}
          aria-label="Alternar avisos sonoros"
        >
          <i aria-hidden="true" className={soundEnabled ? 'ri-volume-up-line' : 'ri-volume-mute-line'}></i>
        </button>

        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-lg text-[#52525B] hover:text-[#18181B] hover:bg-[#F4F4F5] transition-colors relative cursor-pointer"
            aria-label="Ver avisos de reservas"
          >
            <i aria-hidden="true" className="ri-notification-3-line text-base"></i>
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#183B6B]"></span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-[#E5E7EB] rounded-xl shadow-lg z-50 overflow-hidden text-[#18181B]">
              <div className="p-3.5 border-b border-[#E5E7EB] flex items-center justify-between bg-[#FAFAFA]">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-[#18181B]">Avisos de sala</span>
                  {unreadCount > 0 && (
                    <span className="text-[11px] font-medium text-[#183B6B] bg-[#EEF2F9] px-1.5 py-0.2 rounded">
                      {unreadCount} nuevos
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="text-xs text-[#52525B] hover:text-[#18181B] cursor-pointer"
                  >
                    Marcar como leídos
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-[#E5E7EB]">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-xs text-[#71717A]">
                    No hay avisos recientes en este turno.
                  </div>
                ) : (
                  notifications.map((n) => {
                    const isUnread = !readIds.has(n.id);
                    return (
                      <div
                        key={n.id}
                        onClick={() => {
                          setReadIds((prev) => new Set([...prev, n.id]));
                          navigate('/admin/reservas');
                          setShowNotifications(false);
                        }}
                        className={`p-3 text-xs cursor-pointer hover:bg-[#F9FAFB] transition-colors flex items-start gap-2.5 ${
                          isUnread ? 'bg-[#F8FAFC]' : ''
                        }`}
                      >
                        <div className="w-6 h-6 rounded-md bg-[#EEF2F9] text-[#183B6B] flex items-center justify-center flex-shrink-0 mt-0.5">
                          <i className="ri-time-line text-xs"></i>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-[#18181B] truncate">{n.title}</p>
                          <p className="text-[#52525B] mt-0.5">{n.description}</p>
                          <span className="text-[11px] text-[#9CA3AF] mt-1 block">{n.time}</span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {onOpenPinSwitcher && (
          <button
            type="button"
            onClick={onOpenPinSwitcher}
            title="Cambiar operario rápidamente con PIN de 4 dígitos"
            aria-label={`Operario actual ${userName}. Cambiar PIN`}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#D5E0F2] bg-[#EEF2F9] hover:bg-[#E1E9F6] text-[#183B6B] text-xs font-medium transition-colors cursor-pointer"
          >
            <i aria-hidden="true" className="ri-key-2-line text-sm shrink-0"></i>
            <span className="max-w-[72px] sm:max-w-[110px] truncate">{userName}</span>
            <span className="hidden sm:inline opacity-70 text-[11px]">· PIN</span>
          </button>
        )}

        {onLockKiosk && (
          <button
            type="button"
            onClick={onLockKiosk}
            title="Bloquear tablet hasta introducir PIN de empleado"
            className="p-2 rounded-lg text-[#52525B] hover:text-[#183B6B] hover:bg-[#EEF2F9] transition-colors cursor-pointer"
            aria-label="Bloquear pantalla con PIN"
          >
            <i aria-hidden="true" className="ri-lock-2-line text-base"></i>
          </button>
        )}

        <button
          onClick={() => navigate('/admin/albaranes')}
          className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5E7EB] bg-white hover:bg-[#F4F4F5] text-[#18181B] text-xs font-medium transition-colors cursor-pointer"
        >
          <i className="ri-camera-lens-line text-[#183B6B]"></i>
          <span>Albarán IA</span>
        </button>

        <button
          onClick={() => navigate('/admin/reservas?action=nueva')}
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#183B6B] hover:bg-[#122C52] text-white text-xs font-medium transition-colors cursor-pointer"
        >
          <i className="ri-add-line text-sm"></i>
          <span>Nueva reserva</span>
        </button>

        <div className="relative" ref={userMenuRef}>
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2 p-1 rounded-lg hover:bg-[#F4F4F5] transition-colors cursor-pointer"
            aria-label="Menú de usuario"
          >
            <div className="w-8 h-8 rounded-full bg-[#EEF2F9] text-[#183B6B] border border-[#D5E0F2] flex items-center justify-center text-xs font-semibold">
              {userInicial}
            </div>
            <i className="ri-arrow-down-s-line text-xs text-[#71717A] hidden sm:block"></i>
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-56 bg-white border border-[#E5E7EB] rounded-xl shadow-lg z-50 py-1 text-xs text-[#18181B]">
              <div className="px-3 py-2 border-b border-[#E5E7EB]">
                <p className="font-semibold text-[#18181B]">{userName}</p>
                <p className="text-[#71717A] mt-0.5 capitalize">{userRol}</p>
              </div>
              {onOpenPinSwitcher && (
                <button
                  onClick={() => {
                    setShowUserMenu(false);
                    onOpenPinSwitcher();
                  }}
                  className="w-full px-3 py-2 text-left text-[#183B6B] font-medium hover:bg-[#EEF2F9] transition-colors flex items-center gap-2 cursor-pointer"
                >
                  <i className="ri-key-2-line text-sm"></i>
                  <span>Cambiar operario (PIN)</span>
                </button>
              )}
              {onLockKiosk && (
                <button
                  onClick={() => {
                    setShowUserMenu(false);
                    onLockKiosk();
                  }}
                  className="w-full px-3 py-2 text-left text-[#52525B] hover:text-[#18181B] hover:bg-[#F4F4F5] transition-colors flex items-center gap-2 cursor-pointer"
                >
                  <i className="ri-lock-2-line text-sm"></i>
                  <span>Bloquear terminal (Kiosko)</span>
                </button>
              )}
              <button
                onClick={() => {
                  navigate('/admin/equipo');
                  setShowUserMenu(false);
                }}
                className="w-full px-3 py-2 text-left text-[#52525B] hover:text-[#18181B] hover:bg-[#F4F4F5] transition-colors flex items-center gap-2 cursor-pointer"
              >
                <i className="ri-building-2-line text-sm"></i>
                <span>Equipo y multi-local</span>
              </button>
              <button
                onClick={() => {
                  navigate('/admin/configuracion');
                  setShowUserMenu(false);
                }}
                className="w-full px-3 py-2 text-left text-[#52525B] hover:text-[#18181B] hover:bg-[#F4F4F5] transition-colors flex items-center gap-2 cursor-pointer"
              >
                <i className="ri-settings-3-line text-sm"></i>
                <span>Configuración</span>
              </button>
              <button
                onClick={async () => {
                  setShowUserMenu(false);
                  await supabase.auth.signOut().catch(() => null);
                  navigate('/admin/login');
                }}
                className="w-full px-3 py-2 text-left text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors flex items-center gap-2 border-t border-[#E5E7EB] cursor-pointer"
              >
                <i className="ri-logout-box-r-line text-sm"></i>
                <span>Cerrar sesión completa</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
