import { useState, useEffect } from 'react';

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
    // Detectar si ya está instalada / modo standalone
    const isRunningStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true ||
      document.referrer.includes('android-app://');

    setIsStandalone(isRunningStandalone);

    // Detectar iOS / iPadOS
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIosDevice = /iphone|ipad|ipod/.test(userAgent) || 
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    setIsIOS(isIosDevice);

    // Escuchar evento de instalación PWA en Chrome/Android/Desktop
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      // Si el usuario no lo ha descartado recientemente, mostrar banner sutil
      const dismissed = localStorage.getItem('clinicnova_pwa_dismissed');
      if (!dismissed && !isRunningStandalone) {
        setIsOpen(true);
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    // Si el usuario abrió expresamente el modal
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
        console.log('ClinicNova PWA instalada con éxito');
      }
      setDeferredPrompt(null);
      setIsOpen(false);
      if (onClose) onClose();
    }
  };

  const handleDismiss = () => {
    setIsOpen(false);
    localStorage.setItem('clinicnova_pwa_dismissed', 'true');
    if (onClose) onClose();
  };

  if (!isOpen || isStandalone) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div
        className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden transform transition-all animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera con Logo Oficial */}
        <div className="p-5 bg-gradient-to-br from-sky-50 via-white to-indigo-50/50 border-b border-gray-100 flex items-start justify-between">
          <div className="flex items-center gap-3.5">
            <img
              src="/icons/clinicnova-icon.svg"
              alt="ClinicNova App"
              className="w-13 h-13 rounded-2xl shadow-md border-2 border-white flex-shrink-0"
            />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-gray-900 leading-tight">
                  Instalar ClinicNova
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-100 text-sky-800">
                  App Oficial
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                Para Móvil, iPad y Tablet
              </p>
            </div>
          </div>
          <button
            onClick={handleDismiss}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
          >
            <i className="ri-close-line text-lg"></i>
          </button>
        </div>

        {/* Contenido / Ventajas */}
        <div className="p-5 space-y-4">
          <div className="space-y-2.5">
            <div className="flex items-center gap-3 text-xs text-gray-700">
              <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-xs flex-shrink-0">
                <i className="ri-check-line"></i>
              </div>
              <span><strong>Mismas funciones completas:</strong> Agenda, pacientes, chat y facturas.</span>
            </div>
            <div className="flex items-center gap-3 text-xs text-gray-700">
              <div className="w-6 h-6 rounded-full bg-sky-100 text-sky-600 flex items-center justify-center text-xs flex-shrink-0">
                <i className="ri-smartphone-line"></i>
              </div>
              <span><strong>Sin barra de navegador:</strong> Pantalla completa como app nativa.</span>
            </div>
            <div className="flex items-center gap-3 text-xs text-gray-700">
              <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs flex-shrink-0">
                <i className="ri-notification-3-line"></i>
              </div>
              <span><strong>Acceso instantáneo:</strong> Con el icono de ClinicNova en tu pantalla.</span>
            </div>
          </div>

          {/* Instrucciones según SO */}
          {isIOS ? (
            <div className="p-3.5 bg-slate-50 rounded-xl border border-gray-200/70 text-xs space-y-2">
              <p className="font-semibold text-gray-800 flex items-center gap-1.5">
                <i className="ri-apple-fill text-gray-900 text-sm"></i>
                Pasos para iPhone o iPad:
              </p>
              <ol className="list-decimal list-inside space-y-1 text-gray-600 leading-relaxed text-[11px]">
                <li>Toca el botón <strong>Compartir</strong> <i className="ri-share-box-line text-sky-600 font-bold mx-0.5"></i> en la barra inferior de Safari.</li>
                <li>Desplaza hacia abajo y selecciona <strong>«Añadir a la pantalla de inicio»</strong> <i className="ri-add-box-line text-sky-600 font-bold mx-0.5"></i>.</li>
                <li>Toca <strong>«Añadir»</strong> arriba a la derecha y listo.</li>
              </ol>
            </div>
          ) : (
            <div className="pt-2">
              <button
                onClick={handleInstallClick}
                disabled={!deferredPrompt}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-600 hover:to-indigo-700 text-white font-semibold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <i className="ri-download-cloud-2-line text-lg"></i>
                <span>{deferredPrompt ? 'Instalar App en este Dispositivo' : 'App lista para instalar desde el menú de tu navegador'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
          <span className="text-[11px] text-gray-400">Seguro y optimizado</span>
          <button
            onClick={handleDismiss}
            className="text-xs text-gray-500 hover:text-gray-800 font-medium cursor-pointer"
          >
            Ahora no
          </button>
        </div>
      </div>
    </div>
  );
}
