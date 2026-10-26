import { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import MobileBottomNav from './components/MobileBottomNav';
import PWAInstallPrompt from './components/PWAInstallPrompt';
import { useCurrentUser } from '../hooks/useCurrentUser';
import { useNoIndex } from '../hooks/useNoIndex';
import { DoctorSessionProvider, useDoctorSession } from '../context/DoctorSessionContext';

function DashboardLayoutContent() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showInstallPrompt, setShowInstallPrompt] = useState(false);
  const { user } = useCurrentUser() ?? {};
  const { activeProfile, activeDoctor, isDoctorMode, lockProfile } = useDoctorSession();

  // Detectar tamaño de pantalla y ajustar sidebar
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

  // Sesión persistente: la sesión se mantiene siempre abierta sin auto-bloqueo por inactividad

  const userName = isDoctorMode
    ? (activeDoctor?.displayName || activeDoctor?.nombre || 'Doctor')
    : (activeProfile?.displayName || user?.nombre || 'Director');
  const userEmail = isDoctorMode
    ? (activeDoctor?.especialidad || 'Especialista')
    : (user?.email ?? '');
  const userInicial = isDoctorMode
    ? (activeDoctor?.nombre?.charAt(0) || 'D')
    : (userName.charAt(0) || 'A');
  const userRol = isDoctorMode ? 'Doctor (PIN)' : 'Director General (PIN)';

  const handleSidebarToggle = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleCloseSidebar = () => {
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden text-slate-900">
      {/* Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={handleSidebarToggle}
        onClose={handleCloseSidebar}
        onOpenInstall={() => setShowInstallPrompt(true)}
        userName={userName}
        userEmail={userEmail}
        userInicial={userInicial}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
        {/* TopBar */}
        <TopBar
          onMenuClick={handleSidebarToggle}
          onOpenInstall={() => setShowInstallPrompt(true)}
          userName={userName}
          userRol={userRol}
          userInicial={userInicial}
        />

        {/* Doctor Mode Banner */}
        {isDoctorMode && activeDoctor && (
          <div className="bg-gradient-to-r from-teal-800 via-teal-900 to-sky-950 text-white px-4 py-2.5 flex items-center justify-between text-xs sm:text-sm font-medium shadow-md border-b border-teal-600/40 z-20 animate-fade-in">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse flex-shrink-0"></span>
              <span className="font-extrabold tracking-wide uppercase text-[11px] bg-teal-700/60 px-2 py-0.5 rounded border border-teal-500/40 hidden sm:inline">
                Modo Doctor con PIN
              </span>
              <span className="font-bold text-white truncate">
                {activeDoctor.displayName || activeDoctor.nombre}
              </span>
              <span className="text-teal-200/80 text-xs hidden md:inline truncate">
                · {activeDoctor.especialidad || 'Odontología'} (Viendo solo tu agenda personal)
              </span>
            </div>
            <button
              onClick={() => {
                lockProfile();
                window.location.href = '/admin/perfiles';
              }}
              className="bg-white hover:bg-rose-50 text-rose-700 hover:text-rose-900 border border-rose-200 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1.5 flex-shrink-0"
              title="Bloquear pantalla y volver al selector de perfiles"
            >
              <i className="ri-lock-line"></i>
              <span>Bloquear / Cambiar Perfil</span>
            </button>
          </div>
        )}

        {/* Page Content with bottom padding for mobile navigation bar */}
        <main className="flex-1 overflow-y-auto p-3 sm:p-4 lg:p-6 pb-24 lg:pb-6">
          <Outlet />
        </main>

        {/* Barra de Navegación Inferior Nativa en Móvil */}
        <MobileBottomNav
          onOpenMenu={() => setSidebarOpen(true)}
          onOpenInstall={() => setShowInstallPrompt(true)}
        />
      </div>

      {/* Modal / Banner de Instalación PWA en Móvil & Tablet */}
      <PWAInstallPrompt
        forceShow={showInstallPrompt}
        onClose={() => setShowInstallPrompt(false)}
      />
    </div>
  );
}

export default function DashboardLayout() {
  useNoIndex();
  return <DashboardLayoutContent />;
}