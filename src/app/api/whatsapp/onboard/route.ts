import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

/**
 * Endpoint para procesar el callback de Meta WhatsApp Embedded Signup
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const code = body.code;
    const clinicId = body.clinicId || body.clinic_id || body.id_clinica;
    let resolvedPhoneNumberId = body.phoneNumberId || body.phone_number_id || body.phoneNumber || body.phone_id;
    let resolvedWabaId = body.wabaId || body.waba_id;
    const displayPhoneNumber = body.displayPhoneNumber || body.display_phone_number || body.telefono || body.phone;

    const appId = process.env.META_APP_ID || "1914226022812919";
    const appSecret = process.env.META_APP_SECRET || "";
    const systemAccessToken = process.env.META_WA_ACCESS_TOKEN || "";

    let userAccessToken = "";
    let updates_display_phone = "";

    // 1. Si viene accessToken directamente (de Facebook Login statusChangeCallback / authResponse)
    const directAccessToken = body.accessToken || body.access_token || body.authResponse?.accessToken;
    if (directAccessToken) {
      userAccessToken = directAccessToken;
      console.log("[Embedded Signup] Token de usuario directo recibido en body");
    }

    // Si viene el 'code' de autorización de Facebook Login, intercambiarlo por Access Token
    if (code && appSecret && !userAccessToken) {
      try {
        const tokenUrl = `https://graph.facebook.com/v21.0/oauth/access_token?client_id=${appId}&client_secret=${appSecret}&code=${code}`;
        const tokenRes = await fetch(tokenUrl);
        const tokenData = await tokenRes.json();

        if (tokenData.access_token) {
          userAccessToken = tokenData.access_token;
          console.log("[Embedded Signup] Token de usuario obtenido con éxito mediante code");
        } else {
          console.warn("[Embedded Signup] Respuesta intercambio de token:", tokenData);
        }
      } catch (tokenErr) {
        console.error("[Embedded Signup] Error intercambiando code:", tokenErr);
      }
    }

    const tokenToUse = userAccessToken || systemAccessToken;

    // 2. Si no tenemos WABA ID pero tenemos userAccessToken, auto-detectarlo mediante debug_token o Graph API
    if (!resolvedWabaId && userAccessToken) {
      try {
        const debugUrl = `https://graph.facebook.com/v21.0/debug_token?input_token=${userAccessToken}&access_token=${appId}|${appSecret || userAccessToken}`;
        const debugRes = await fetch(debugUrl);
        const debugData = await debugRes.json();
        const granularScopes = debugData?.data?.granular_scopes || [];
        const waScope = granularScopes.find(
          (s: any) =>
            s.scope === "whatsapp_business_management" ||
            s.scope === "whatsapp_business_messaging"
        );
        if (waScope?.target_ids && waScope.target_ids.length > 0) {
          resolvedWabaId = waScope.target_ids[0];
          console.log(`[Embedded Signup] WABA ID detectado vía debug_token: ${resolvedWabaId}`);
        }
      } catch (debugErr) {
        console.warn("[Embedded Signup] Error en debug_token:", debugErr);
      }

      if (!resolvedWabaId) {
        try {
          const meWabaRes = await fetch(
            `https://graph.facebook.com/v21.0/me?fields=whatsapp_business_accounts{id,name,phone_numbers}`,
            { headers: { Authorization: `Bearer ${userAccessToken}` } }
          );
          const meWabaData = await meWabaRes.json();
          const accounts = meWabaData?.whatsapp_business_accounts?.data;
          if (accounts && accounts.length > 0) {
            resolvedWabaId = accounts[0].id;
            console.log(`[Embedded Signup] WABA ID detectado vía /me: ${resolvedWabaId}`);
          }
        } catch (meErr) {
          console.warn("[Embedded Signup] Error consultando /me:", meErr);
        }
      }
    }

    // 3. Si falta Phone Number ID pero tenemos WABA ID, consultar los números de la WABA en Meta
    if (!resolvedPhoneNumberId && resolvedWabaId && tokenToUse) {
      try {
        const phoneListRes = await fetch(
          `https://graph.facebook.com/v21.0/${resolvedWabaId}/phone_numbers`,
          { headers: { Authorization: `Bearer ${tokenToUse}` } }
        );
        const phoneListData = await phoneListRes.json();
        console.log("[Embedded Signup] Lista de teléfonos de la WABA:", phoneListData);

        if (phoneListData?.data && phoneListData.data.length > 0) {
          const firstPhone = phoneListData.data[0];
          resolvedPhoneNumberId = firstPhone.id;
          if (firstPhone.display_phone_number) {
            updates_display_phone = firstPhone.display_phone_number.replace(/\D/g, "");
          }
          console.log(`[Embedded Signup] Phone ID auto-resuelto de WABA: ${resolvedPhoneNumberId} (${updates_display_phone})`);
        }
      } catch (listErr) {
        console.warn("[Embedded Signup] No se pudo listar teléfonos de la WABA:", listErr);
      }
    }

    // 3. Si falta WABA ID pero tenemos Phone Number ID, auto-detectarlo
    if (resolvedPhoneNumberId && !resolvedWabaId && tokenToUse) {
      try {
        const phoneInfoRes = await fetch(
          `https://graph.facebook.com/v21.0/${resolvedPhoneNumberId}?fields=display_phone_number,whatsapp_business_account,name_status,verified_name`,
          { headers: { Authorization: `Bearer ${tokenToUse}` } }
        );
        const phoneInfo = await phoneInfoRes.json();
        console.log("[Embedded Signup] Info de teléfono obtenida de Meta:", phoneInfo);

        if (phoneInfo?.whatsapp_business_account?.id && !resolvedWabaId) {
          resolvedWabaId = phoneInfo.whatsapp_business_account.id;
          console.log("[Embedded Signup] WABA ID auto-detectado:", resolvedWabaId);
        }
        if (phoneInfo?.display_phone_number) {
          const clean = phoneInfo.display_phone_number.replace(/\D/g, "");
          if (clean) updates_display_phone = clean;
        }
      } catch (detectErr) {
        console.warn("[Embedded Signup] No se pudo consultar info de teléfono:", detectErr);
      }
    }

    // 4. Suscribir automáticamente la WABA a nuestra App para recibir Webhooks
    if (resolvedWabaId && tokenToUse) {
      try {
        const subRes = await fetch(`https://graph.facebook.com/v21.0/${resolvedWabaId}/subscribed_apps`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${tokenToUse}`,
            "Content-Type": "application/json",
          },
        });
        const subData = await subRes.json();
        console.log(`[Embedded Signup] Suscripción de webhook para WABA ${resolvedWabaId}:`, subData);
      } catch (subErr) {
        console.error("[Embedded Signup] Error suscribiendo WABA al webhook:", subErr);
      }
    }

    // 5. Determinar o crear la clínica en Supabase
    let targetClinicId = clinicId ? Number(clinicId) : null;
    const finalPhone = updates_display_phone || displayPhoneNumber;

    if (supabase) {
      if (!targetClinicId && (resolvedWabaId || resolvedPhoneNumberId)) {
        // Buscar si ya existe una clínica con este WABA o Phone ID
        const { data: existingClinic } = await supabase
          .from("clinicas")
          .select("id_clinica")
          .or(`whatsapp_waba_id.eq.${resolvedWabaId},waba_id.eq.${resolvedWabaId},whatsapp_phone_number_id.eq.${resolvedPhoneNumberId},phone_number_id.eq.${resolvedPhoneNumberId}`)
          .maybeSingle();

        if (existingClinic?.id_clinica) {
          targetClinicId = existingClinic.id_clinica;
        } else {
          // Crear nueva clínica para este cliente
          const { data: newClinic } = await supabase
            .from("clinicas")
            .insert({
              nombre_clinica: "Nueva Clínica Dental",
              telefono: finalPhone ? String(finalPhone).replace(/\D/g, "") : "",
              whatsapp_display_phone_number: finalPhone ? String(finalPhone).replace(/\D/g, "") : "",
              waba_id: resolvedWabaId ? String(resolvedWabaId) : null,
              whatsapp_waba_id: resolvedWabaId ? String(resolvedWabaId) : null,
              phone_number_id: resolvedPhoneNumberId ? String(resolvedPhoneNumberId) : null,
              whatsapp_phone_number_id: resolvedPhoneNumberId ? String(resolvedPhoneNumberId) : null,
              whatsapp_connection_status: "connected",
              whatsapp_provisioning_status: "ready",
              automation_enabled: true,
              human_takeover_enabled: true,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            })
            .select("id_clinica")
            .single();

          if (newClinic?.id_clinica) {
            targetClinicId = newClinic.id_clinica;
            console.log(`[Embedded Signup] 🏥 Nueva clínica creada en Supabase con ID #${targetClinicId}`);
          }
        }
      }

      // Si tenemos targetClinicId, actualizar sus credenciales
      if (targetClinicId && (resolvedPhoneNumberId || resolvedWabaId || finalPhone)) {
        const updates: Record<string, any> = {
          updated_at: new Date().toISOString(),
          activo: true,
          whatsapp_connection_status: "connected",
        };

        if (resolvedPhoneNumberId) {
          updates.phone_number_id = String(resolvedPhoneNumberId);
          updates.whatsapp_phone_number_id = String(resolvedPhoneNumberId);
        }
        if (resolvedWabaId) {
          updates.waba_id = String(resolvedWabaId);
          updates.whatsapp_waba_id = String(resolvedWabaId);
        }
        if (finalPhone) {
          const cleanPhone = String(finalPhone).replace(/\D/g, "");
          updates.telefono = cleanPhone;
          updates.whatsapp_display_phone_number = cleanPhone;
        }

        await supabase
          .from("clinicas")
          .update(updates)
          .eq("id_clinica", targetClinicId);

        console.log(`[Embedded Signup] ✅ Clínica #${targetClinicId} actualizada con WABA: ${resolvedWabaId}, PhoneID: ${resolvedPhoneNumberId}`);
      }
    }

    targetClinicId = targetClinicId || 1;

    // 5. Disparar Aprovisionamiento Automático (Provisioning)
    let provisioningResult = null;
    try {
      const { provisionWhatsAppClient } = await import("@/lib/whatsapp-service");
      provisioningResult = await provisionWhatsAppClient(targetClinicId);
      console.log(`[Embedded Signup] ⚙️ Resultado Provisioning Clínica #${targetClinicId}:`, provisioningResult);
    } catch (provErr) {
      console.error("[Embedded Signup] Error en provisión automática:", provErr);
    }

    return NextResponse.json(
      {
        success: true,
        message: "WhatsApp Business Account conectada y aprovisionada con éxito",
        data: {
          clinicId: targetClinicId,
          phone_number_id: resolvedPhoneNumberId,
          waba_id: resolvedWabaId,
          display_phone_number: updates_display_phone || displayPhoneNumber || "",
          phone: updates_display_phone || displayPhoneNumber || "",
          provisioning: provisioningResult,
        },
      },
      { headers: corsHeaders }
    );
  } catch (error: any) {
    console.error("[Embedded Signup] Error procesando onboarding:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Error interno del servidor" },
      { status: 500, headers: corsHeaders }
    );
  }
}

