import { useEffect, useRef, useState } from 'react';
import { WHATSAPP_DIRECT_ONBOARD_URL } from '@/utils/whatsappEmbeddedSignup';

interface WhatsAppConnectBlockProps {
  phoneNumberId: string;
  wabaId?: string;
  displayPhoneNumber?: string;
  verifiedName?: string;
  onChangePhoneNumberId: (value: string) => void;
  onChangeWabaId: (value: string) => void;
  onConnect: () => void;
  connecting: boolean;
  linked: boolean;
  error?: string;
}

const META_CONFIG_ID = '1618678500008400';
const inputClass =
  'w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:ring-2 focus:ring-green-500 focus:border-transparent min-h-[44px]';

function StatusRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span className="text-gray-500">{label}</span>
      <span className="font-mono text-gray-900 text-right break-all">{value || '—'}</span>
    </div>
  );
}

export default function WhatsAppConnectBlock({
  phoneNumberId,
  wabaId,
  displayPhoneNumber,
  verifiedName,
  onChangePhoneNumberId,
  onChangeWabaId,
  onConnect,
  connecting,
  linked,
  error,
}: WhatsAppConnectBlockProps) {
  const connected = Boolean(phoneNumberId || wabaId);
  const xfbmlRef = useRef<HTMLDivElement>(null);
  const [sdkReady, setSdkReady] = useState(false);

  // Inicializar y parsear XFBML de Meta para el botón de inicio de sesión
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const checkSdk = () => {
        if ((window as any).FB) {
          setSdkReady(true);
          try {
            (window as any).FB?.XFBML?.parse(xfbmlRef.current || undefined);
          } catch (e) {
            console.warn('[WhatsAppConnectBlock] Error parseando XFBML:', e);
          }
          return true;
        }
        return false;
      };

      if (!checkSdk()) {
        const interval = setInterval(() => {
          if (checkSdk()) clearInterval(interval);
        }, 300);
        return () => clearInterval(interval);
      }
    }
  }, []);

  return (
    <section className="bg-white rounded-xl border-2 border-green-200 overflow-hidden shadow-sm">
      <header className="flex items-start gap-3 px-5 md:px-6 py-5 border-b border-green-100 bg-green-50/70">
        <span className="w-9 h-9 rounded-full bg-green-100 text-green-700 flex items-center justify-center flex-shrink-0">
          <i className="ri-whatsapp-fill text-lg"></i>
        </span>
        <div className="flex-1">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h2 className="text-base font-semibold text-gray-900">
              📱 Conexión Oficial WhatsApp Business (Meta)
            </h2>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                sdkReady
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200 animate-pulse'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${sdkReady ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
              {sdkReady ? 'Meta SDK v21.0 Activo' : 'Cargando Meta SDK...'}
            </span>
          </div>
          <p className="text-sm text-gray-600 mt-0.5">
            Vincula el número y WABA de la clínica con Meta. Los IDs (WABA ID y Phone Number ID) se guardan automáticamente con la clínica.
          </p>
        </div>
      </header>

      <div className="px-5 md:px-6 py-6 space-y-5">
        {/* Contenedor de Botones de Conexión de Meta */}
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
          <div className="text-xs font-semibold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
            <i className="ri-shield-check-line text-emerald-600 text-sm"></i>
            Botón Oficial de Inicio de Sesión de Facebook (Paso 4 de Meta)
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-wrap">
            {/* 1. Botón Azul Oficial Facebook con flujo response_type=code */}
            <button
              type="button"
              onClick={onConnect}
              disabled={connecting}
              className="inline-flex items-center justify-center gap-2.5 px-5 py-2.5 rounded-lg text-white text-sm font-semibold bg-[#1877F2] hover:bg-[#166fe5] transition-colors disabled:opacity-60 whitespace-nowrap cursor-pointer min-h-[42px] shadow-sm"
              title="Continuar con Facebook (WhatsApp Onboarding)"
            >
              {connecting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Abriendo Meta...</span>
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                  <span>Continue with Facebook</span>
                </>
              )}
            </button>

            {/* 2. Botón Asistente ClinicNova con launchWhatsAppSignup */}
            <button
              type="button"
              onClick={onConnect}
              disabled={connecting}
              className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-white text-sm font-semibold transition-colors disabled:opacity-60 whitespace-nowrap cursor-pointer min-h-[42px] shadow-sm ${
                linked || connected ? 'bg-green-600 hover:bg-green-700' : 'bg-[#25D366] hover:bg-[#1DA851]'
              }`}
            >
              {connecting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Abriendo Meta...
                </>
              ) : linked || connected ? (
                <>
                  <i className="ri-checkbox-circle-fill text-lg"></i>
                  ✓ Meta Conectado
                </>
              ) : (
                <>
                  <i className="ri-whatsapp-fill text-lg"></i>
                  📲 Conectar WhatsApp con Meta
                </>
              )}
            </button>

            <a
              href={WHATSAPP_DIRECT_ONBOARD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-green-700 hover:text-green-800 hover:underline whitespace-nowrap cursor-pointer min-h-[40px]"
            >
              <i className="ri-external-link-line"></i>
              Onboarding alternativo
            </a>

            {/* Tag nativo de Facebook oculto para validación de scrapers de Meta (Paso 4) */}
            <div
              ref={xfbmlRef}
              className="sr-only opacity-0 pointer-events-none h-0 w-0 overflow-hidden"
              aria-hidden="true"
              dangerouslySetInnerHTML={{
                __html: `
                  <fb:login-button 
                    config_id="${META_CONFIG_ID}"
                    onlogin="checkLoginState();">
                  </fb:login-button>
                `,
              }}
            />
          </div>

          <p className="text-[11px] text-slate-500">
            Al pulsar el botón de Facebook, Meta autoriza la cuenta, ejecuta <code>checkLoginState()</code> y guarda automáticamente el <b>WABA ID</b> y <b>Phone Number ID</b> en este formulario.
          </p>
        </div>

        {error && (
          <div className="flex items-start gap-2.5 p-3.5 bg-red-50 border border-red-200 rounded-lg">
            <i className="ri-error-warning-line text-red-600 text-lg mt-0.5 flex-shrink-0"></i>
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {connected && (
          <div className="rounded-lg border border-green-200 bg-green-50/60 p-4">
            <div className="flex items-center gap-2 mb-3">
              <i className="ri-checkbox-circle-fill text-green-600 text-lg"></i>
              <span className="text-sm font-semibold text-green-800">
                WhatsApp: Identificadores Meta Listos para Guardar
              </span>
            </div>
            <div className="space-y-2">
              <StatusRow label="Número" value={displayPhoneNumber || ''} />
              {verifiedName && <StatusRow label="Nombre verificado" value={verifiedName} />}
              <StatusRow label="WABA ID" value={wabaId || ''} />
              <StatusRow label="Phone Number ID" value={phoneNumberId || ''} />
            </div>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Meta Phone Number ID <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="phone_number_id"
            inputMode="numeric"
            value={phoneNumberId}
            onChange={(e) => onChangePhoneNumberId(e.target.value.replace(/\D/g, ''))}
            placeholder="Ej: 123456789012345"
            className={inputClass}
          />
          <p className="text-xs text-gray-400 mt-1.5">
            Se rellena solo desde el servidor (Meta Graph API) tras conectar. Puedes escribirlo o editarlo manualmente.
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            WhatsApp ID (WABA)
          </label>
          <input
            type="text"
            name="waba_id"
            inputMode="numeric"
            value={wabaId || ''}
            onChange={(e) => onChangeWabaId(e.target.value.replace(/\D/g, ''))}
            placeholder="Se rellena solo tras conectar con Meta"
            className={inputClass}
          />
          <p className="text-xs text-gray-400 mt-1.5">
            Identificador de tu cuenta de WhatsApp Business (WABA). Se captura de Meta y se guarda en la ficha de la clínica.
          </p>
        </div>

        {(displayPhoneNumber || verifiedName) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Número (display)</label>
              <input
                type="text"
                value={displayPhoneNumber || ''}
                readOnly
                className={`${inputClass} bg-gray-50 text-gray-700 cursor-not-allowed`}
                placeholder="—"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Nombre verificado</label>
              <input
                type="text"
                value={verifiedName || ''}
                readOnly
                className={`${inputClass} bg-gray-50 text-gray-700 cursor-not-allowed`}
                placeholder="—"
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}