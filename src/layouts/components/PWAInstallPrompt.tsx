import { useState, useEffect } from 'react';
import GastroNovaLogo from '@/components/GastroNovaLogo';

interface PWAInstallPromptProps {
  forceShow?: boolean;
  onClose?: () => void;
}

export default function PWAInstallPrompt({ forceShow = false, onClose }: PWAInstallPromptProps) {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const isRunningStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true ||
      document.referrer.includes('android-app://');

    setIsStandalone(isRunningStandalone);

    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIosDevice =
      /iphone|ipad|ipod/.test(userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    setIsIOS(isIosDevice);

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      const dismissed = localStorage.getItem('gastronova_pwa_dismissed');
      if (!dismissed && !isRunningStandalone) {
        setIsOpen(true);
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    if (forceShow && !isRunningStandalone) {
      setIsOpen(true);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, [forceShow]);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const choiceResult = await deferredPrompt.userChoice;
      if (choiceResult.outcome === 'accepted') {
        console.log('GastroNova PWA instalada');
      }
      setDeferredPrompt(null);
      setIsOpen(false);
      if (onClose) onClose();
    }
  };

  const handleDismiss = () => {
    setIsOpen(false);
    localStorage.setItem('gastronova_pwa_dismissed', 'true');
    if (onClose) onClose();
  };

  if (!isOpen || isStandalone) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 sm:p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-[#E5E7EB] text-[#18181B] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera */}
        <div className="p-5 border-b border-[#E5E7EB] flex items-start justify-between bg-[#FAFAFA]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#EEF2F9] text-[#183B6B] border border-[#D5E0F2] flex items-center justify-center flex-shrink-0">
              <GastroNovaLogo layout="symbol-only" size="md" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#18181B] leading-tight">
                Instalar GastroNova en este dispositivo
              </h3>
              <p className="text-xs text-[#71717A] mt-0.5">
                Acceso directo para tablet o iPad de sala
              </p>
            </div>
          </div>
          <button
            onClick={handleDismiss}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-[#71717A] hover:text-[#18181B] hover:bg-[#F4F4F5] transition-colors cursor-pointer"
            aria-label="Cerrar"
          >
            <i className="ri-close-line text-lg"></i>
          </button>
        </div>

        {/* Contenido */}
        <div className="p-5 space-y-3.5">
          <ul className="space-y-2 text-xs text-[#52525B]">
            <li className="flex items-center gap-2">
              <i className="ri-check-line text-emerald-600 text-sm"></i>
              <span>Plano de sala, reservas y WhatsApp a pantalla completa.</span>
            </li>
            <li className="flex items-center gap-2">
              <i className="ri-check-line text-emerald-600 text-sm"></i>
              <span>Sin barra de navegación para mayor comodidad en el servicio.</span>
            </li>
          </ul>

          {/* Instrucciones iOS vs Android/Desktop */}
          {isIOS ? (
            <div className="p-3 bg-[#F9FAFB] rounded-lg border border-[#E5E7EB] text-xs text-[#52525B] space-y-1">
              <p className="font-medium text-[#18181B]">En Safari:</p>
              <p>Toca el botón <strong>Compartir</strong> y selecciona <strong>«Añadir a la pantalla de inicio»</strong>.</p>
            </div>
          ) : (
            <div className="pt-1">
              <button
                onClick={handleInstallClick}
                disabled={!deferredPrompt}
                className="w-full py-2.5 px-4 rounded-lg bg-[#183B6B] hover:bg-[#122C52] text-white text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <i className="ri-download-line text-sm"></i>
                <span>{deferredPrompt ? 'Instalar aplicación' : 'Disponible desde el menú del navegador'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Pie */}
        <div className="px-5 py-3 bg-[#FAFAFA] border-t border-[#E5E7EB] flex items-center justify-end">
          <button
            onClick={handleDismiss}
            className="text-xs text-[#71717A] hover:text-[#18181B] cursor-pointer"
          >
            Ahora no
          </button>
        </div>
      </div>
    </div>
  );
}
