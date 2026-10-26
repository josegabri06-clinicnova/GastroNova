'use client';

import React, { useState, useEffect, useRef } from 'react';
import { launchWhatsAppSignup, WhatsAppLaunchResult } from '@/utils/whatsappEmbeddedSignup';

interface MetaConnectButtonProps {
  clinicId?: number | null;
  onSuccess?: (result: any) => void;
  onError?: (error: Error) => void;
  className?: string;
  variant?: 'primary' | 'secondary' | 'badge' | 'full';
  showDetails?: boolean;
}

const META_APP_ID = process.env.NEXT_PUBLIC_META_APP_ID || '1914226022812919';
const META_CONFIG_ID = '1618678500008400';

export default function MetaConnectButton({
  clinicId,
  onSuccess,
  onError,
  className = '',
  variant = 'primary',
  showDetails = false,
}: MetaConnectButtonProps) {
  const [loading, setLoading] = useState(false);
  const [connected, setConnected] = useState(false);
  const [sdkReady, setSdkReady] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const xfbmlContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // 1. Verificar si el SDK oficial de Facebook ya está listo en window
    if (typeof window !== 'undefined') {
      const initCheck = () => {
        if ((window as any).FB) {
          setSdkReady(true);
          try {
            (window as any).FB?.XFBML?.parse();
          } catch {
            // Ignorar error de renderizado inicial
          }
          return true;
        }
        return false;
      };

      if (!initCheck()) {
        const interval = setInterval(() => {
          if (initCheck()) {
            clearInterval(interval);
          }
        }, 300);
        return () => clearInterval(interval);
      }
    }
  }, []);

  useEffect(() => {
    // 2. Escuchar evento de autenticación disparado por checkLoginState() / statusChangeCallback()
    if (typeof window !== 'undefined') {
      const handleMetaAuthSuccess = async (event: any) => {
        const detail = event?.detail;
        console.log('[MetaConnectButton] Evento meta-auth-success recibido:', detail);
        setConnected(true);
        if (onSuccess) {
          onSuccess(detail);
        }
      };

      window.addEventListener('meta-auth-success', handleMetaAuthSuccess);
      return () => {
        window.removeEventListener('meta-auth-success', handleMetaAuthSuccess);
      };
    }
  }, [onSuccess]);

  // Renderizar o re-parsear XFBML cuando cambie el estado del SDK
  useEffect(() => {
    if (sdkReady && typeof window !== 'undefined' && (window as any).FB?.XFBML) {
      try {
        (window as any).FB.XFBML.parse(xfbmlContainerRef.current || undefined);
      } catch (err) {
        console.warn('[MetaConnectButton] Error parseando XFBML:', err);
      }
    }
  }, [sdkReady]);

  const handleConnect = async () => {
    setLoading(true);
    setErrorMessage(null);

    try {
      // 1. Si FB está disponible, registrar evento en AppEvents
      if (typeof window !== 'undefined' && (window as any).FB?.AppEvents) {
        try {
          (window as any).FB.AppEvents.logEvent('InitiatedMetaWhatsAppOnboarding');
        } catch {
          // Ignorar error de tracking
        }
      }

      // 2. Lanzar el flujo oficial de Meta WhatsApp Embedded Signup con FB.login
      const result = await launchWhatsAppSignup(clinicId);

      setConnected(true);
      if (onSuccess) {
        onSuccess(result);
      }
    } catch (err: any) {
      if (err?.name === 'WhatsAppSignupCancelledError') {
        // El usuario canceló o cerró el popup de Meta
        setLoading(false);
        return;
      }
      const msg = err?.message || 'Error al conectar con Meta';
      setErrorMessage(msg);
      if (onError) {
        onError(err);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`inline-flex flex-col gap-2 ${className}`}>
      {/* Botones de Conexión de Meta */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Botón Principal ClinicNova con branding Meta */}
        <button
          type="button"
          onClick={handleConnect}
          disabled={loading}
          className={`inline-flex items-center justify-center gap-2.5 px-5 py-2.5 rounded-xl font-bold text-sm text-white transition-all cursor-pointer shadow-md disabled:opacity-60 ${
            connected
              ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20'
              : 'bg-[#0866FF] hover:bg-[#0756d6] shadow-[#0866FF]/25 hover:shadow-lg'
          }`}
          title="Conectar número oficial con Meta WhatsApp Cloud API mediante Facebook SDK"
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Abriendo Meta Login...</span>
            </>
          ) : connected ? (
            <>
              <i className="ri-checkbox-circle-fill text-lg"></i>
              <span>✓ Conectado a Meta Cloud API</span>
            </>
          ) : (
            <>
              {/* Logo Oficial de Meta */}
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M12 2C6.477 2 2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.879V14.89h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.989C18.343 21.129 22 16.99 22 12c0-5.523-4.477-10-10-10z" />
              </svg>
              <span>Conectar con Meta</span>
              <span className="w-1.5 h-1.5 rounded-full bg-white/40"></span>
              <i className="ri-whatsapp-fill text-base text-emerald-300"></i>
            </>
          )}
        </button>

        {/* Botón Nativo de Meta en el DOM para validación del Paso 4 (oculto para prevenir response_type=token) */}
        <div
          ref={xfbmlContainerRef}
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

        {/* Indicador de Estado del SDK */}
        <span
          className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
            sdkReady
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : 'bg-amber-50 text-amber-700 border-amber-200 animate-pulse'
          }`}
          title={sdkReady ? 'Facebook JavaScript SDK cargado y activo' : 'Cargando Facebook JavaScript SDK...'}
        >
          <span
            className={`w-2 h-2 rounded-full ${
              sdkReady ? 'bg-emerald-500' : 'bg-amber-500'
            }`}
          ></span>
          <span>{sdkReady ? 'Meta SDK v21.0 Activo' : 'Cargando SDK...'}</span>
        </span>
      </div>

      {/* Detalles técnicos (Paso 4 de Meta for Developers) */}
      {showDetails && (
        <div className="text-[11px] text-slate-500 space-y-1 pt-1.5 border-t border-emerald-100">
          <div className="flex flex-wrap items-center gap-2">
            <span>
              <b>App ID:</b> <code className="bg-slate-100 px-1 py-0.5 rounded text-slate-700">{META_APP_ID}</code>
            </span>
            <span>·</span>
            <span>
              <b>Config ID:</b> <code className="bg-slate-100 px-1 py-0.5 rounded text-emerald-700 font-bold">{META_CONFIG_ID}</code>
            </span>
            <span>·</span>
            <span>
              <b>Callback:</b> <code className="bg-slate-100 px-1 py-0.5 rounded text-blue-700 font-mono">checkLoginState()</code>
            </span>
          </div>
          <p className="text-slate-400">
            Inicializado con <code>window.fbAsyncInit</code>, <code>FB.getLoginStatus()</code> y <code>statusChangeCallback()</code>.
          </p>
        </div>
      )}

      {/* Mensaje de Error si ocurre */}
      {errorMessage && (
        <div className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-lg p-2 flex items-center gap-1.5 mt-1">
          <i className="ri-error-warning-fill text-sm"></i>
          <span>{errorMessage}</span>
        </div>
      )}
    </div>
  );
}
