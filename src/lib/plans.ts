export type GastroNovaPlanId = "starter" | "pro" | "multilocal";

export interface GastroNovaPlanSpec {
  id: GastroNovaPlanId;
  nombre: string;
  precioMensualEur: number;
  cuotaAlbaranesMes: number;
  maxLocales: string;
  resumen: string;
}

export const GASTRONOVA_PLANS: Record<GastroNovaPlanId, GastroNovaPlanSpec> = {
  starter: {
    id: "starter",
    nombre: "Starter",
    precioMensualEur: 149,
    cuotaAlbaranesMes: 150,
    maxLocales: "1 local",
    resumen:
      "Reservas WhatsApp 24/7, plano de sala, albaranes IA base (150 docs/mes) y cierre de caja.",
  },
  pro: {
    id: "pro",
    nombre: "Pro",
    precioMensualEur: 219,
    cuotaAlbaranesMes: 400,
    maxLocales: "Hasta 3 locales",
    resumen:
      "Recomendado: Fase 1 y 2 completas (400 docs IA/mes, comparador de precios, P&G, escandallos, horarios y gestoría).",
  },
  multilocal: {
    id: "multilocal",
    nombre: "Grupo Multi-local",
    precioMensualEur: 349,
    cuotaAlbaranesMes: 1200,
    maxLocales: "Hasta 10 locales",
    resumen:
      "1.200 docs IA/mes por grupo, control consolidado multi-local, accesos por rol/PIN y exportación fiscal avanzada.",
  },
};

export function resolvePlanByQuota(quota?: number | null, planName?: string | null): GastroNovaPlanSpec {
  if (planName) {
    const norm = planName.toLowerCase().trim() as GastroNovaPlanId;
    if (norm in GASTRONOVA_PLANS) {
      return GASTRONOVA_PLANS[norm];
    }
  }
  const q = Number(quota || 400);
  if (q <= 150) return GASTRONOVA_PLANS.starter;
  if (q >= 1000) return GASTRONOVA_PLANS.multilocal;
  return GASTRONOVA_PLANS.pro;
}
