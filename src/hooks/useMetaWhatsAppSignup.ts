import { useEffect } from 'react';

/**
 * Listener unificado y "a prueba de fallos" del Meta WhatsApp Embedded Signup.
 *
 * Reglas:
 *  - Acepta mensajes cuyo origen contenga 'facebook.com'.
 *  - Solo procesa mensajes `type === 'WA_EMBEDDED_SIGNUP'`.
 *  - En los eventos de finalización `FINISH` y
 *    `FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING` (Coexistence) captura
 *    directamente `waba_id` y `phone_number_id` del propio evento.
 *  - NO se bloquea por falta de `code`: si hay identificadores, se envía igual.
 *  - Autorrellena los inputs mediante `setWabaId` / `setPhoneNumberId`.
 *  - Notifica al backend de ClinicNova (Vercel) para el aprovisionamiento:
 *    POST https://clinicnovaa.vercel.app/api/whatsapp/onboard con
 *    { waba_id, phone_number_id, clinic_id }.
 */

const getOnboardEndpoint = () => {
  if (typeof window !== 'undefined' && window.location.origin) {
    return `${window.location.origin}/api/whatsapp/onboard`;
  }
  return 'https://clinic-nova.com/api/whatsapp/onboard';
};

/** Eventos de finalización válidos (el segundo es el de Coexistence). */
const FINISH_EVENTS = ['FINISH', 'FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING'];

export interface MetaWhatsAppSignupResult {
  wabaId: string;
  phoneId: string;
  result: unknown;
}

export interface UseMetaWhatsAppSignupParams {
  /** ID de la clínica en Supabase (o null si todavía no existe). */
  clinicId?: number | string | null;
  /** Setter para autorrellenar el Phone Number ID en el formulario. */
  setPhoneNumberId?: (value: string) => void;
  /** Setter para autorrellenar el WABA ID en el formulario. */
  setWabaId?: (value: string) => void;
  /** Callback opcional tras aprovisionar correctamente en el backend. */
  onSuccess?: (data: MetaWhatsAppSignupResult) => void;
}

export function useMetaWhatsAppSignup({
  clinicId,
  setPhoneNumberId,
  setWabaId,
  onSuccess,
}: UseMetaWhatsAppSignupParams) {
  useEffect(() => {
    // 1. Listener de mensajes postMessage de Meta Embedded Signup
    const handleMetaMessage = async (event: MessageEvent) => {
      // Validar origen de Meta.
      if (!event.origin.includes('facebook.com')) return;

      try {
        let payload = event.data;
        if (typeof payload === 'string') {
          try {
            payload = JSON.parse(payload);
          } catch {
            return;
          }
        }

        if (!payload || payload.type !== 'WA_EMBEDDED_SIGNUP') return;

        const eventName = String(payload.event || '');
        // eslint-disable-next-line no-console
        console.log('[Meta Signup Event]', eventName, payload.data);

        if (!FINISH_EVENTS.includes(eventName)) return;

        // `data` puede venir como objeto o como string JSON.
        const sessionData =
          typeof payload.data === 'string' ? JSON.parse(payload.data) : (payload.data || {});

        const rawWaba = sessionData.waba_id ?? sessionData.wabaId;
        const rawPhone = sessionData.phone_number_id ?? sessionData.phoneNumberId;

        const wabaId = rawWaba ? String(rawWaba) : '';
        const phoneId = rawPhone ? String(rawPhone) : '';

        // eslint-disable-next-line no-console
        console.log('✅ IDs de Meta capturados con éxito vía postMessage:', { wabaId, phoneId });

        // Autorrellenar los inputs del formulario.
        if (phoneId && setPhoneNumberId) setPhoneNumberId(phoneId);
        if (wabaId && setWabaId) setWabaId(wabaId);

        // Notificar al backend de ClinicNova.
        if (wabaId || phoneId) {
          try {
            const response = await fetch(getOnboardEndpoint(), {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                phoneNumberId: phoneId,
                wabaId,
                clinicId: clinicId || null,
              }),
            });

            const result = await response.json();
            // eslint-disable-next-line no-console
            console.log('🚀 Backend aprovisionado con éxito:', result);

            if (onSuccess) onSuccess({ wabaId, phoneId, result });
          } catch (apiErr) {
            // eslint-disable-next-line no-console
            console.error('[Meta Signup] Error notificando al backend:', apiErr);
          }
        }
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error('[Meta Signup] Error procesando mensaje:', err);
      }
    };

    // 2. Listener de autenticación directa con Facebook Login Button (statusChangeCallback)
    const handleMetaAuthSuccess = async (event: any) => {
      const detail = event?.detail;
      const accessToken = detail?.authResponse?.accessToken;
      if (!accessToken) return;

      console.log('🔐 [useMetaWhatsAppSignup] meta-auth-success recibido, resolviendo WABA y Phone ID en backend...');
      try {
        const response = await fetch(getOnboardEndpoint(), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            accessToken,
            clinicId: clinicId || null,
          }),
        });

        const json = await response.json();
        console.log('🚀 [useMetaWhatsAppSignup] Respuesta backend para Facebook Login:', json);

        const resolvedPhoneId = json?.data?.phone_number_id ? String(json.data.phone_number_id) : '';
        const resolvedWaba = json?.data?.waba_id ? String(json.data.waba_id) : '';

        if (resolvedPhoneId && setPhoneNumberId) {
          setPhoneNumberId(resolvedPhoneId);
        }
        if (resolvedWaba && setWabaId) {
          setWabaId(resolvedWaba);
        }

        if (resolvedWaba || resolvedPhoneId) {
          if (onSuccess) {
            onSuccess({
              wabaId: resolvedWaba,
              phoneId: resolvedPhoneId,
              result: json,
            });
          }
        }
      } catch (authErr) {
        console.error('[useMetaWhatsAppSignup] Error resolviendo token en backend:', authErr);
      }
    };

    window.addEventListener('message', handleMetaMessage);
    window.addEventListener('meta-auth-success', handleMetaAuthSuccess);

    return () => {
      window.removeEventListener('message', handleMetaMessage);
      window.removeEventListener('meta-auth-success', handleMetaAuthSuccess);
    };
  }, [clinicId, setPhoneNumberId, setWabaId, onSuccess]);
}