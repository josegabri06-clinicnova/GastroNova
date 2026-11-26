import { getSupabaseAdmin } from "@/lib/supabase-admin";
import type { AiQuotaStatus } from "@/lib/gastronova-types";

export const DEFAULT_AI_QUOTA = 400;

export function currentAiPeriod(): string {
  return new Date().toISOString().slice(0, 7);
}

export async function getQuotaForRestaurant(restaurantId: number): Promise<AiQuotaStatus> {
  const periodo = currentAiPeriod();
  try {
    const admin = getSupabaseAdmin();
    const { data: rest } = await admin
      .from("restaurantes")
      .select("cuota_albaranes_mes")
      .eq("id_restaurante", restaurantId)
      .maybeSingle();

    const limit = Number(rest?.cuota_albaranes_mes || DEFAULT_AI_QUOTA);

    const { data: usage, error } = await admin
      .from("consumo_ia_mensual")
      .select("documentos_procesados, paginas_procesadas, cuota_limite")
      .eq("id_restaurante", restaurantId)
      .eq("periodo", periodo)
      .maybeSingle();

    if (error) {
      return {
        periodo,
        documentos_procesados: 0,
        paginas_procesadas: 0,
        cuota_limite: limit,
        restantes: limit,
      };
    }

    const used = Number(usage?.documentos_procesados || 0);
    const pages = Number(usage?.paginas_procesadas || 0);
    const effLimit = Number(usage?.cuota_limite || limit);
    return {
      periodo,
      documentos_procesados: used,
      paginas_procesadas: pages,
      cuota_limite: effLimit,
      restantes: Math.max(0, effLimit - used),
    };
  } catch {
    return {
      periodo,
      documentos_procesados: 0,
      paginas_procesadas: 0,
      cuota_limite: DEFAULT_AI_QUOTA,
      restantes: DEFAULT_AI_QUOTA,
    };
  }
}

export async function incrementQuotaForRestaurant(
  restaurantId: number,
  docsCount: number,
  pagesCount: number,
  limitOverride?: number,
): Promise<AiQuotaStatus> {
  const periodo = currentAiPeriod();
  const current = await getQuotaForRestaurant(restaurantId);
  const effectiveLimit = limitOverride || current.cuota_limite;

  try {
    const admin = getSupabaseAdmin();
    const { data: existing, error: selErr } = await admin
      .from("consumo_ia_mensual")
      .select("id_consumo, documentos_procesados, paginas_procesadas, cuota_limite")
      .eq("id_restaurante", restaurantId)
      .eq("periodo", periodo)
      .maybeSingle();

    if (selErr) {
      const nextDocs = current.documentos_procesados + docsCount;
      return {
        periodo,
        documentos_procesados: nextDocs,
        paginas_procesadas: current.paginas_procesadas + pagesCount,
        cuota_limite: effectiveLimit,
        restantes: Math.max(0, effectiveLimit - nextDocs),
      };
    }

    const nextDocs = Number(existing?.documentos_procesados || 0) + docsCount;
    const nextPages = Number(existing?.paginas_procesadas || 0) + pagesCount;
    const rowLimit = Number(existing?.cuota_limite || effectiveLimit);

    if (existing?.id_consumo) {
      await admin
        .from("consumo_ia_mensual")
        .update({
          documentos_procesados: nextDocs,
          paginas_procesadas: nextPages,
          ultimo_uso: new Date().toISOString(),
        })
        .eq("id_consumo", existing.id_consumo);
    } else {
      await admin.from("consumo_ia_mensual").insert({
        id_restaurante: restaurantId,
        periodo,
        documentos_procesados: nextDocs,
        paginas_procesadas: nextPages,
        cuota_limite: rowLimit,
        ultimo_uso: new Date().toISOString(),
      });
    }

    return {
      periodo,
      documentos_procesados: nextDocs,
      paginas_procesadas: nextPages,
      cuota_limite: rowLimit,
      restantes: Math.max(0, rowLimit - nextDocs),
    };
  } catch {
    const nextDocs = current.documentos_procesados + docsCount;
    return {
      periodo,
      documentos_procesados: nextDocs,
      paginas_procesadas: current.paginas_procesadas + pagesCount,
      cuota_limite: effectiveLimit,
      restantes: Math.max(0, effectiveLimit - nextDocs),
    };
  }
}
