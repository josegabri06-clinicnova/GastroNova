import { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import MobileBottomNav from './components/MobileBottomNav';
import PWAInstallPrompt from './components/PWAInstallPrompt';
import { useNoIndex } from '../hooks/useNoIndex';
import { useRestaurant } from '../context/RestaurantContext';

function DashboardLayoutContent() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showInstallPrompt, setShowInstallPrompt] = useState(false);
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [kioskLocked, setKioskLocked] = useState(false);
  const [selectedStaffId, setSelectedStaffId] = useState<number | null>(null);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const location = useLocation();

  const { activeStaff, staff, verifyAndSwitchPin } = useRestaurant();

  const userName = activeStaff.nombre;
  const userEmail = activeStaff.email || 'equipo@gastronova.es';
  const userInicial = activeStaff.nombre.charAt(0).toUpperCase();
  const userRol = activeStaff.rol;

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setSidebarOpen(true);
      } else {
        setSidebarOpen(false);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleSidebarToggle = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleCloseSidebar = () => {
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  };

  const handlePinDigit = async (digit: string) => {
    if (!selectedStaffId || pinInput.length >= 4) return;
    const next = pinInput + digit;
    setPinInput(next);
    setPinError('');
    if (next.length === 4) {
      const res = await verifyAndSwitchPin(selectedStaffId, next);
      if (res.ok) {
        setPinModalOpen(false);
        setKioskLocked(false);
        setSelectedStaffId(null);
        setPinInput('');
      } else {
        setPinError(res.error || 'PIN incorrecto');
        setPinInput('');
      }
    }
  };

  const openPinSelector = (lock = false) => {
    setSelectedStaffId(activeStaff?.id_usuario || staff[0]?.id_usuario || null);
    setPinInput('');
    setPinError('');
    setKioskLocked(lock);
    setPinModalOpen(true);
  };

  const isFullScreenRoute =
    location.pathname.startsWith('/admin/sala') ||
    location.pathname.startsWith('/admin/chat');

  return (
    <div className="flex h-[100dvh] bg-[#FBFBFA] overflow-hidden text-[#18181B] font-sans selection:bg-[#183B6B] selection:text-white">
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={handleSidebarToggle}
        onClose={handleCloseSidebar}
        onOpenInstall={() => setShowInstallPrompt(true)}
        onOpenPinSwitcher={() => openPinSelector(false)}
        userName={userName}
        userEmail={userEmail}
        userInicial={userInicial}
      />

      <div className="flex-1 flex flex-col overflow-hidden relative min-w-0 bg-[#FBFBFA]">
        <TopBar
          onMenuClick={handleSidebarToggle}
          sidebarOpen={sidebarOpen}
          onOpenInstall={() => setShowInstallPrompt(true)}
          onOpenPinSwitcher={() => openPinSelector(false)}
          onLockKiosk={() => openPinSelector(true)}
          userName={userName}
          userRol={userRol}
          userInicial={userInicial}
        />

        {isFullScreenRoute ? (
          <main className="flex-1 overflow-hidden relative bg-[#FBFBFA] pb-[calc(3.75rem+env(safe-area-inset-bottom,0px))] lg:pb-0">
            <Outlet />
          </main>
        ) : (
          <main className="flex-1 overflow-y-auto bg-[#FBFBFA] px-3 sm:px-6 lg:px-8 py-4 sm:py-6 pb-[calc(5rem+env(safe-area-inset-bottom,0px))] lg:pb-8">
            <div className="w-full max-w-7xl mx-auto">
              <Outlet />
            </div>
          </main>
        )}

        <MobileBottomNav
          onOpenMenu={() => setSidebarOpen(true)}
          onOpenInstall={() => setShowInstallPrompt(true)}
        />
      </div>

      <PWAInstallPrompt
        forceShow={showInstallPrompt}
        onClose={() => setShowInstallPrompt(false)}
      />

      {/* Modal Cambio Rápido de Perfil con PIN Táctil / Bloqueo Kiosko */}
      {pinModalOpen && (
        <div
          className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${
            kioskLocked ? 'bg-[#183B6B]/95 backdrop-blur-md' : 'bg-black/45'
          }`}
        >
          <div className="bg-white border border-[#E5E7EB] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-[#18181B]">
                  {kioskLocked ? 'Terminal bloqueado (Modo Kiosko)' : 'Acceso rápido por PIN de equipo'}
                </h2>
                <p className="text-xs text-[#71717A]">
                  Selecciona empleado e introduce su PIN de 4 dígitos.
                </p>
              </div>
              {!kioskLocked && (
                <button
                  type="button"
                  onClick={() => setPinModalOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-[#F4F4F5] cursor-pointer"
                >
                  <i className="ri-close-line"></i>
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto">
              {staff.map((m) => (
                <button
                  key={m.id_usuario}
                  type="button"
                  onClick={() => {
                    setSelectedStaffId(m.id_usuario);
                    setPinInput('');
                    setPinError('');
                  }}
                  className={`p-2.5 rounded-xl border text-left text-xs transition-colors cursor-pointer ${
                    selectedStaffId === m.id_usuario
                      ? 'border-[#183B6B] bg-[#EEF2F9] text-[#183B6B]'
                      : 'border-[#E5E7EB] hover:bg-[#FAFAFA]'
                  }`}
                >
                  <p className="font-semibold truncate">{m.nombre}</p>
                  <p className="text-[11px] opacity-80 capitalize">{m.rol}</p>
                </button>
              ))}
            </div>

            <div className="flex justify-center gap-3 py-1">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className={`w-3.5 h-3.5 rounded-full ${
                    pinInput.length > i
                      ? 'bg-[#183B6B]'
                      : 'border-2 border-[#D1D5DB] bg-[#FAFAFA]'
                  }`}
                />
              ))}
            </div>

            {pinError && (
              <p className="text-xs text-center text-[#B91C1C] font-medium">{pinError}</p>
            )}

            <div className="grid grid-cols-3 gap-2 max-w-[240px] mx-auto">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => handlePinDigit(d)}
                  className="h-11 rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] hover:bg-[#F4F4F5] font-semibold text-base cursor-pointer"
                >
                  {d}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPinInput('')}
                className="h-11 rounded-xl border border-[#E5E7EB] text-xs text-[#71717A] cursor-pointer"
              >
                Limpiar
              </button>
              <button
                type="button"
                onClick={() => handlePinDigit('0')}
                className="h-11 rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] hover:bg-[#F4F4F5] font-semibold text-base cursor-pointer"
              >
                0
              </button>
              <button
                type="button"
                onClick={() => setPinInput((p) => p.slice(0, -1))}
                className="h-11 rounded-xl border border-[#E5E7EB] text-xs text-[#71717A] cursor-pointer"
              >
                ←
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function DashboardLayout() {
  useNoIndex();
  return <DashboardLayoutContent />;
}
