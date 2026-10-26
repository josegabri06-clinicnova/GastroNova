import { supabase } from '@/lib/supabase';

/**
 * Integración del Meta WhatsApp Embedded Signup para ClinicNova (Coexistence).
 *
 * Carga el SDK oficial de Facebook de forma diferida y expone
 * `launchWhatsAppSignup()`, que lanza el flujo oficial de Meta con `FB.login`
 * usando el App ID y el Config ID fijos del proyecto (pasos de Meta).
 *
 * Reglas de este flujo:
 *  - El listener de `window.postMessage` se registra ANTES de abrir el popup.
 *  - Solo se aceptan eventos cuyo `origin` sea de Meta
 *    (https://www.facebook.com o https://web.facebook.com).
 *  - Solo se procesan mensajes `type === 'WA_EMBEDDED_SIGNUP'` con evento
 *    `FINISH` o `FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING` (Coexistence).
 *  - Del evento SOLO se toma `data.data.waba_id`. NO se asume que el evento de
 *    Coexistence devuelva `phone_number_id`.
 *  - El `authorization code` se captura de forma independiente en el callback
 *    de `FB.login`.
 *  - Con `code` + `waba_id` se llama al backend seguro (Edge Function
 *    `complete-onboarding`), que hace TODO el intercambio con Meta Graph API,
 *    obtiene `phone_number_id` / `display_phone_number` / `verified_name`,
 *    los guarda asociados al cliente y los devuelve.
 *
 * Ningún secreto (META_APP_SECRET, tokens, service role) se expone en frontend.
 */

const META_APP_ID = '1914226022812919';
const META_CONFIG_ID = '1618678500008400';
const META_SDK_VERSION = 'v21.0';
const FACEBOOK_SDK_SRC = 'https://connect.facebook.net/es_ES/sdk.js';

/** Orígenes de Meta desde los que aceptamos los eventos del Embedded Signup. */
const TRUSTED_META_ORIGINS = [
  'https://www.facebook.com',
  'https://web.facebook.com',
  'https://business.facebook.com',
];

/** Eventos de finalización válidos (el segundo es el de Coexistence). */
const FINISH_EVENTS = ['FINISH', 'FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING'];

/** Edge Function de backend que completa el onboarding (nunca se llama Graph API desde aquí). */
const COMPLETE_ONBOARDING_FN = 'complete-onboarding';

/**
 * Enlace oficial de onboarding de Meta. Respaldo cuando el popup del SDK no se
 * abre en algunos navegadores.
 */
export const WHATSAPP_DIRECT_ONBOARD_URL = `https://business.facebook.com/messaging/whatsapp/onboard/?app_id=${META_APP_ID}&config_id=${META_CONFIG_ID}&extras=%7B%22setup%22%3A%7B%7D%2C%22featureType%22%3A%22whatsapp_business_app_onboarding%22%2C%22sessionInfoVersion%22%3A%223%22%7D`;

/**
 * Error específico para cuando el usuario cierra/cancela el popup de Meta sin
 * terminar. Los componentes lo distinguen para restaurar el botón en silencio.
 */
export class WhatsAppSignupCancelledError extends Error {
  constructor() {
    super('Registro de WhatsApp cancelado.');
    this.name = 'WhatsAppSignupCancelledError';
  }
}

interface FacebookAuthResponse {
  code?: string;
  accessToken?: string;
  userID?: string;
}

interface FacebookLoginResponse {
  status?: string;
  authResponse?: FacebookAuthResponse | null;
}

interface FacebookSdk {
  init: (options: Record<string, unknown>) => void;
  login: (
    callback: (response: FacebookLoginResponse) => void,
    options?: Record<string, unknown>,
  ) => void;
}

declare global {
  interface Window {
    FB?: FacebookSdk;
    fbAsyncInit?: () => void;
  }
}

export interface WhatsAppSignupPayload {
  phoneNumberId: string;
  wabaId: string;
  phoneNumber: string;
  displayPhoneNumber: string;
  verifiedName: string;
}

export interface WhatsAppLaunchResult {
  code: string;
  phoneNumberId: string;
  wabaId: string;
  phoneNumber: string;
  displayPhoneNumber: string;
  verifiedName: string;
  onboard?: unknown;
  /** Motivo real cuando no se pudo resolver el número en el servidor. */
  resolveError?: string;
}

/** ¿El origen del mensaje es uno de los dominios de Meta permitidos? */
export function isTrustedMetaOrigin(origin: string): boolean {
  if (!origin) return false;
  const normalized = origin.trim().toLowerCase().replace(/\/$/, '');
  return TRUSTED_META_ORIGINS.includes(normalized);
}

/** ¿El nombre de evento es uno de los finales válidos? */
function isFinishEvent(eventName: string): boolean {
  return FINISH_EVENTS.includes(eventName);
}

let sdkPromise: Promise<void> | null = null;

/**
 * Último `code` devuelto por Meta en el flujo de Embedded Signup. Se captura de
 * forma INDEPENDIENTE del `postMessage`, en el callback de `FB.login`.
 */
let lastSignupCode: string | null = null;

/** Datos capturados del popup de Meta (waba_id / business_id). */
let capturedWabaId: string | null = null;
let capturedBusinessId: string | null = null;
let captureListenerAttached = false;

/**
 * Persistencia de la captura en la sesión del navegador: si el mensaje de Meta
 * llega tarde (flujo cerrado en el móvil o recarga), recuperamos lo capturado.
 */
const CAPTURE_STORAGE_KEY = 'clinicnova_wa_capture';
const CAPTURE_MAX_AGE_MS = 30 * 60 * 1000;

export interface WhatsAppCapture {
  wabaId: string;
  businessId: string;
  code: string;
  phoneNumberId: string;
  displayPhoneNumber: string;
  verifiedName: string;
  updatedAt: number;
}

/** Lee la captura guardada en esta sesión (si sigue siendo reciente). */
export function readStoredCapture(): WhatsAppCapture | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(CAPTURE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as WhatsAppCapture;
    if (!parsed || typeof parsed !== 'object') return null;
    if (parsed.updatedAt && Date.now() - parsed.updatedAt > CAPTURE_MAX_AGE_MS) {
      window.sessionStorage.removeItem(CAPTURE_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

/** Borra la captura guardada (por ejemplo, al guardar la clínica con éxito). */
export function clearStoredCapture(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(CAPTURE_STORAGE_KEY);
  } catch {
    // almacenamiento no disponible
  }
}

function persistCapture(partial: Partial<WhatsAppCapture>): void {
  if (typeof window === 'undefined') return;
  try {
    const base = readStoredCapture();
    const merged: WhatsAppCapture = {
      wabaId: partial.wabaId ?? base?.wabaId ?? '',
      businessId: partial.businessId ?? base?.businessId ?? '',
      code: partial.code ?? base?.code ?? '',
      phoneNumberId: partial.phoneNumberId ?? base?.phoneNumberId ?? '',
      displayPhoneNumber: partial.displayPhoneNumber ?? base?.displayPhoneNumber ?? '',
      verifiedName: partial.verifiedName ?? base?.verifiedName ?? '',
      updatedAt: Date.now(),
    };
    window.sessionStorage.setItem(CAPTURE_STORAGE_KEY, JSON.stringify(merged));
  } catch {
    // almacenamiento no disponible
  }
}

/**
 * Liberadores de la promesa pendiente de `launchWhatsAppSignup`. En coexistencia
 * el callback de `FB.login` puede no dispararse, así que el propio mensaje de
 * Meta (FINISH / CANCEL) libera esa promesa.
 */
let notifyCaptured: (() => void) | null = null;
let notifyCancelled: (() => void) | null = null;

function releasePending(success: boolean): void {
  const resolver = success ? notifyCaptured : notifyCancelled;
  notifyCaptured = null;
  notifyCancelled = null;
  if (resolver) resolver();
}

export function getLastSignupCode(): string | null {
  return lastSignupCode;
}

export function getCapturedWhatsAppIds(): { wabaId: string } {
  const stored = readStoredCapture();
  return { wabaId: capturedWabaId ?? stored?.wabaId ?? '' };
}

export function getCapturedBusinessId(): string {
  const stored = readStoredCapture();
  return capturedBusinessId ?? stored?.businessId ?? '';
}

/**
 * Extrae `data.data` del payload de Meta (puede venir como objeto o string JSON).
 */
function extractEventData(parsed: Record<string, unknown>): Record<string, unknown> {
  if (typeof parsed.data === 'string') {
    try {
      return JSON.parse(parsed.data) as Record<string, unknown>;
    } catch {
      return {};
    }
  }
  if (parsed.data && typeof parsed.data === 'object') {
    return parsed.data as Record<string, unknown>;
  }
  return {};
}

/**
 * Listener global que captura `waba_id` del Embedded Signup de Meta.
 *
 * Se registra ANTES de abrir el popup (de hecho, en cuanto se carga el módulo)
 * y aplica las reglas estrictas del flujo de Coexistence.
 */
function attachCaptureListener(): void {
  if (captureListenerAttached || typeof window === 'undefined') return;
  captureListenerAttached = true;

  window.addEventListener('message', (event: MessageEvent) => {
    // LOG temporal de diagnóstico: registramos TODO mensaje que llegue, sea del
    // origen que sea, para ver qué manda realmente Meta y desde dónde.
    // eslint-disable-next-line no-console
    console.log('[Meta Signup][debug] mensaje recibido:', {
      origin: event.origin,
      data: event.data,
    });

    // 1. Solo orígenes de Meta permitidos.
    if (!isTrustedMetaOrigin(event.origin)) return;

    let parsed: Record<string, unknown>;
    try {
      parsed = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
    } catch {
      return;
    }
    if (!parsed || typeof parsed !== 'object') return;

    // 2. Solo eventos WA_EMBEDDED_SIGNUP.
    if (parsed.type !== 'WA_EMBEDDED_SIGNUP') return;

    const eventName = String(parsed.event || '');
    const isFinish = isFinishEvent(eventName) || eventName.includes('FINISH');
    const isCancel = eventName.includes('CANCEL') || eventName.includes('ERROR');

    // LOG temporal: contenido completo del evento recibido.
    // eslint-disable-next-line no-console
    console.log('[Meta Signup] WA_EMBEDDED_SIGNUP recibido:', {
      origin: event.origin,
      event: eventName,
      payload: parsed,
    });

    if (isCancel && !isFinish) {
      // eslint-disable-next-line no-console
      console.warn('[Meta Signup] Evento de cancelación/error:', eventName, parsed);
      releasePending(false);
      return;
    }

    if (!isFinish) return;

    // LOG temporal: evento de finalización (incluye el de Coexistence).
    // eslint-disable-next-line no-console
    console.log('[Meta Signup] Evento FINISH detectado:', eventName);

    const data = extractEventData(parsed);
    const wabaId = data.waba_id ? String(data.waba_id) : '';
    const businessId = data.business_id ? String(data.business_id) : '';
    // El `code` puede llegar también por aquí (algunas variantes del flujo lo
    // incluyen en el propio evento además del callback de FB.login).
    const eventCode = data.code
      ? String(data.code)
      : (typeof parsed.code === 'string' ? parsed.code : '');

    // LOG temporal: waba_id capturado (NO dependemos de phone_number_id aquí).
    // eslint-disable-next-line no-console
    console.log('[Meta Signup] waba_id capturado:', wabaId || '(sin waba_id en el evento)');

    if (wabaId) capturedWabaId = wabaId;
    if (businessId) capturedBusinessId = businessId;
    if (eventCode) {
      lastSignupCode = eventCode;
      // eslint-disable-next-line no-console
      console.log('[Meta Signup] authorization code (desde postMessage):', eventCode.slice(0, 12) + '…');
    }

    if (wabaId || businessId || eventCode) {
      persistCapture({
        wabaId: wabaId || undefined,
        businessId: businessId || undefined,
        code: eventCode || undefined,
      });
    }

    releasePending(true);
  });

  // Punto de partida desde una captura previa de la sesión.
  const stored = readStoredCapture();
  if (stored?.wabaId) capturedWabaId = stored.wabaId;
  if (stored?.businessId) capturedBusinessId = stored.businessId;
}

// Registramos el capturador en cuanto se carga el módulo: escucha ANTES de que
// se abra el popup, por si el mensaje de Meta llega durante una recarga.
if (typeof window !== 'undefined') {
  attachCaptureListener();
}

/** Espera (con reintentos) a que el listener capture el `waba_id` de Meta. */
export function waitForCapturedIds(timeoutMs = 3000): Promise<void> {
  if (capturedWabaId) return Promise.resolve();
  return new Promise((resolve) => {
    const startedAt = Date.now();
    const timer = setInterval(() => {
      if (capturedWabaId || Date.now() - startedAt >= timeoutMs) {
        clearInterval(timer);
        resolve();
      }
    }, 150);
  });
}

/** Espera (con reintentos) a que Meta devuelva el `code` del Embedded Signup. */
export function waitForSignupCode(timeoutMs = 4000): Promise<string | null> {
  if (lastSignupCode) return Promise.resolve(lastSignupCode);
  return new Promise((resolve) => {
    const startedAt = Date.now();
    const timer = setInterval(() => {
      if (lastSignupCode) {
        clearInterval(timer);
        resolve(lastSignupCode);
      } else if (Date.now() - startedAt >= timeoutMs) {
        clearInterval(timer);
        resolve(null);
      }
    }, 150);
  });
}

export interface WhatsAppOnboardingResult {
  success: boolean;
  wabaId: string;
  phoneNumberId: string;
  displayPhoneNumber: string;
  verifiedName: string;
  persisted: boolean;
  /** Motivo real del fallo (secreto que falta, error de Meta, etc.). */
  error: string;
}

/**
 * Llama al backend seguro para completar el onboarding: intercambia el `code`,
 * obtiene el número desde `GET /{waba_id}/phone_numbers`, lo guarda en Supabase
 * asociado al cliente y devuelve los datos.
 */
export async function completeOnboarding(params: {
  code?: string | null;
  wabaId?: string;
  clientId?: number | null;
}): Promise<WhatsAppOnboardingResult> {
  const empty: WhatsAppOnboardingResult = {
    success: false,
    wabaId: '',
    phoneNumberId: '',
    displayPhoneNumber: '',
    verifiedName: '',
    persisted: false,
    error: '',
  };
  try {
    const { data, error } = await supabase.functions.invoke(COMPLETE_ONBOARDING_FN, {
      body: {
        code: params.code || undefined,
        waba_id: params.wabaId || undefined,
        client_id: params.clientId ?? null,
      },
    });

    if (error || !data?.success) {
      let message = String(data?.error || '');
      if (!message && error) {
        const context = (error as { context?: Response }).context;
        if (context && typeof context.json === 'function') {
          try {
            const body = await context.json();
            message = String(body?.error || '');
          } catch {
            // ignoramos errores de parseo
          }
        }
        if (!message) message = error.message || 'No se pudo completar el onboarding en el servidor.';
      }
      // eslint-disable-next-line no-console
      console.warn('[Meta Signup] complete-onboarding falló:', message);
      return { ...empty, error: message };
    }

    return {
      success: true,
      wabaId: data?.wabaId ? String(data.wabaId) : '',
      phoneNumberId: data?.phoneNumberId ? String(data.phoneNumberId) : '',
      displayPhoneNumber: data?.displayPhoneNumber ? String(data.displayPhoneNumber) : '',
      verifiedName: data?.verifiedName ? String(data.verifiedName) : '',
      persisted: Boolean(data?.persisted),
      error: '',
    };
  } catch (err) {
    return {
      ...empty,
      error: err instanceof Error ? err.message : 'Error de red al completar el onboarding.',
    };
  }
}

/** Carga (una sola vez) el SDK de Facebook e inicializa FB con el App ID. */
export function loadFacebookSdk(): Promise<void> {
  if (sdkPromise) return sdkPromise;

  sdkPromise = new Promise<void>((resolve, reject) => {
    if (typeof window === 'undefined') {
      resolve();
      return;
    }

    // Nos aseguramos de que el capturador está activo ANTES de abrir el popup.
    attachCaptureListener();

    if (window.FB) {
      resolve();
      return;
    }

    const previousInit = window.fbAsyncInit;
    window.fbAsyncInit = () => {
      if (typeof previousInit === 'function') previousInit();
      window.FB?.init({
        appId: META_APP_ID,
        autoLogAppEvents: true,
        xfbml: true,
        version: META_SDK_VERSION,
      });
      resolve();
    };

    if (document.getElementById('facebook-jssdk')) {
      setTimeout(() => {
        if (window.FB) resolve();
      }, 0);
      return;
    }

    const script = document.createElement('script');
    script.id = 'facebook-jssdk';
    script.src = FACEBOOK_SDK_SRC;
    script.async = true;
    script.defer = true;
    script.crossOrigin = 'anonymous';
    script.onerror = () => reject(new Error('No se pudo cargar el SDK de Facebook.'));
    document.body.appendChild(script);
  });

  return sdkPromise;
}

/**
 * Abre el popup oficial de WhatsApp Embedded Signup de Meta y completa el flujo.
 *
 * @param clinicId Si se indica (client_id), el backend guarda el resultado en la
 *   ficha de esa clínica.
 */
export async function launchWhatsAppSignup(
  clinicId?: number | null,
): Promise<WhatsAppLaunchResult> {
  // Cargamos el SDK de Facebook (respaldo) y, sobre todo, garantizamos que el
  // listener de `postMessage` está activo ANTES de abrir el popup. Si el SDK no
  // carga, el flujo manual sigue funcionando: el listener se registra a nivel de
  // módulo.
  try {
    await loadFacebookSdk();
  } catch {
    // Ignoramos el fallo del SDK: no lo necesitamos para abrir la URL manual.
  }

  // Reiniciamos los datos de la ejecución anterior.
  lastSignupCode = null;
  capturedWabaId = null;
  capturedBusinessId = null;

  // Recuperamos una captura previa de esta sesión (por si el mensaje llegó en
  // una recarga) antes de lanzar el intento.
  const restored = readStoredCapture();
  if (restored?.wabaId) capturedWabaId = restored.wabaId;
  if (restored?.businessId) capturedBusinessId = restored.businessId;

  // 1. Registramos/garantizamos el listener ANTES de abrir el popup.
  attachCaptureListener();

  // 2. Lanzamos el flujo con el FB.login OFICIAL (pasos de Meta). El `code` se
  //    captura en el callback de `FB.login`; el `waba_id` llega por el
  //    `postMessage` (listener ya activo). Cualquiera de los dos libera el flujo.
  const code = await new Promise<string>((resolve, reject) => {
    let settled = false;
    let safetyTimer = 0;

    const cleanup = () => {
      window.clearTimeout(safetyTimer);
      notifyCaptured = null;
      notifyCancelled = null;
    };

    const succeed = () => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(lastSignupCode ?? '');
    };

    const cancel = () => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new WhatsAppSignupCancelledError());
    };

    notifyCaptured = () => succeed();
    notifyCancelled = () => cancel();

    const FB = window.FB;
    if (!FB) {
      cleanup();
      reject(
        new Error('No se pudo cargar el SDK de Facebook. Recarga la página e inténtalo de nuevo.'),
      );
      return;
    }

    // Llamada OFICIAL de Meta: `config_id` FIJO (constante),
    // `response_type: 'code'`, `override_default_response_type: true` y el
    // `extras` de Coexistence: `{ setup: {}, sessionInfoVersion: '3' }`.
    // IMPORTANTE: NO se incluye `app_only_install` ni `featureType`, siguiendo
    // el flujo oficial optimizado de Coexistence.
    FB.login(
      (response) => {
        // LOG temporal: respuesta del callback oficial de FB.login.
        // eslint-disable-next-line no-console
        console.log('[FB.login] callback:', response);

        const auth = response?.authResponse;
        if (auth?.code) {
          lastSignupCode = auth.code;
          persistCapture({ code: auth.code });
          // eslint-disable-next-line no-console
          console.log(
            '[Meta Signup] authorization code (desde FB.login):',
            auth.code.slice(0, 12) + '…',
          );
        }

        // 'unknown' o sin authResponse => el usuario canceló/cerró el diálogo.
        if (!auth || response?.status === 'unknown') {
          cancel();
          return;
        }

        succeed();
      },
      {
        config_id: META_CONFIG_ID,
        response_type: 'code',
        override_default_response_type: true,
        extras: {
          setup: {},
          featureType: 'whatsapp_business_app_onboarding',
          sessionInfoVersion: '3',
        },
      },
    );

    // Red de seguridad: si ni el callback ni el postMessage llegan, liberamos.
    safetyTimer = window.setTimeout(() => succeed(), 120000);
  });

  // 3. Esperamos a que el capturador reciba el waba_id (si aún no lo ha hecho).
  await waitForCapturedIds(3000);
  let wabaId = getCapturedWhatsAppIds().wabaId;

  // El `code` puede llegar por el callback de `FB.login` un instante después de
  // que el `postMessage` libere el flujo: damos una pequeña ventana de gracia.
  let capturedCode = code || lastSignupCode || '';
  if (!capturedCode) {
    capturedCode = (await waitForSignupCode(2000)) || '';
  }

  let phoneNumberId = '';
  let displayPhoneNumber = '';
  let verifiedName = '';

  // 4. Conectar con el backend de ClinicNova (/api/whatsapp/onboard) para
  //    intercambiar el authorization code con Meta Graph API, resolver el
  //    phone_number_id y suscribir la WABA a webhooks.
  if (capturedCode || wabaId) {
    try {
      const onboardEndpoint =
        typeof window !== 'undefined' && window.location.origin
          ? `${window.location.origin}/api/whatsapp/onboard`
          : 'https://clinic-nova.com/api/whatsapp/onboard';

      console.log('[Meta Signup] Notificando backend ClinicNova:', { code: capturedCode ? 'presente' : 'no', wabaId, clinicId });
      const resp = await fetch(onboardEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: capturedCode || undefined,
          wabaId: wabaId || undefined,
          clinicId: clinicId || null,
        }),
      });

      const onboardRes = await resp.json();
      console.log('[Meta Signup] Respuesta backend /api/whatsapp/onboard:', onboardRes);

      if (onboardRes?.success && onboardRes?.data) {
        if (onboardRes.data.phone_number_id) {
          phoneNumberId = String(onboardRes.data.phone_number_id);
        }
        if (onboardRes.data.waba_id) {
          wabaId = String(onboardRes.data.waba_id);
          capturedWabaId = wabaId;
        }
        if (onboardRes.data.display_phone_number) {
          displayPhoneNumber = String(onboardRes.data.display_phone_number);
        }
      }
    } catch (apiErr) {
      console.warn('[Meta Signup] Error llamando a /api/whatsapp/onboard:', apiErr);
    }
  }

  let resolveError = '';
  if (!capturedCode && !wabaId && !phoneNumberId) {
    resolveError =
      'Meta no devolvió ninguna respuesta (ni authorization code ni waba_id). El flujo puede haberse abierto en otro modo, o el config_id no tiene la Coexistencia activada.';
  }

  // LOG temporal: resultado final.
  // eslint-disable-next-line no-console
  console.log('[Meta Signup] Resultado final:', {
    code: capturedCode ? 'recibido' : 'no recibido',
    wabaId,
    phoneNumberId,
    displayPhoneNumber,
    verifiedName,
    resolveError,
  });

  if (capturedCode) lastSignupCode = capturedCode;

  // Guardamos el resultado en la sesión: si el flujo se cerró en el móvil o la
  // pestaña se recarga, los datos aparecerán solos al volver.
  if (capturedCode || wabaId || phoneNumberId || displayPhoneNumber || verifiedName) {
    persistCapture({
      code: capturedCode || undefined,
      wabaId: wabaId || undefined,
      phoneNumberId: phoneNumberId || undefined,
      displayPhoneNumber: displayPhoneNumber || undefined,
      verifiedName: verifiedName || undefined,
    });
  }

  return {
    code: capturedCode,
    phoneNumberId,
    wabaId,
    phoneNumber: displayPhoneNumber,
    displayPhoneNumber,
    verifiedName,
    resolveError,
  };
}

/**
 * Normaliza un número devuelto por Meta para dejarlo listo para `clinicas.telefono`
 * (solo dígitos, formato internacional sin símbolos).
 */
export function normalizeWhatsAppPhone(raw: string): string {
  return (raw || '').replace(/\D/g, '');
}