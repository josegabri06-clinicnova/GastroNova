import { runVisionJsonPrompt, type UploadedDocPart } from "../albaranes/extractor";
import type { ExtractedCierreZ } from "./tpv-import";

export type { ExtractedCierreZ };

function toNum(v: unknown): number {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string") {
    const cleaned = v.replace(/[€\s]/g, "").replace(/\.(?=\d{3}(?:[,.]|$))/g, "").replace(",", ".");
    const n = parseFloat(cleaned);
    return Number.isFinite(n) ? n : 0;
  }
  return 0;
}

function normalizeIsoDate(raw: unknown): string {
  const s = String(raw || "").trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const m = s.match(/(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/);
  if (m) {
    const d = m[1].padStart(2, "0");
    const mo = m[2].padStart(2, "0");
    const y = m[3].length === 2 ? `20${m[3]}` : m[3];
    return `${y}-${mo}-${d}`;
  }
  return new Date().toISOString().slice(0, 10);
}

/**
 * Extracts a daily TPV Cierre Z ticket from any Spanish/European POS system
 * (Ágora, Glop, Revo, Square, SumUp, Last.app, Tiller, BDP, generic cash register).
 */
export async function extractCierreZDocument(
  parts: UploadedDocPart[],
  restaurantName: string,
): Promise<ExtractedCierreZ> {
  if (!parts.length) {
    throw new Error("No se recibió ningún archivo de cierre Z.");
  }

  const prompt = `Eres el controlador financiero del restaurante "${restaurantName}".
Analiza este ticket o informe de Cierre Z / Resumen de Caja de TPV (puede ser Ágora POS, Glop, Revo, Square, SumUp, Last.app, Tiller, BDP o una caja registradora genérica, incluso en papel térmico largo o arrugado).

REGLAS DE EXTRACCIÓN:
1. Identifica el sistema TPV si aparece ("tpvBrand", por ejemplo "Ágora POS", "Revo", "Glop", "Square" o "TPV Genérico").
2. Extrae el importe TOTAL BRUTO cobrado ("totalGross"), la BASE IMPONIBLE ("totalNet") y el IVA TOTAL ("totalTax").
3. Desglosa los cobros por medio de pago:
   - "cardAmount": Tarjeta / Visas / Datáfono / Contactless.
   - "cashAmount": Efectivo / Metálico (NO sumes el fondo de caja inicial, solo ventas en efectivo).
   - "otherAmount": Apps delivery (Glovo/Uber), vales, transferencias, bizum o pendientes.
   Si solo aparece un total y no desglosa efectivo/tarjeta, pon el total en "cardAmount" y añade una nota explicativa en "notes".
4. Extrae comensales totales ("guests") y número de tickets ("ticketsCount") si constan; si no figuran, estima ticketsCount=1 y guests=0.
5. Si aparecen familias o categorías (Comida, Bebida, Barra, Postres, Bodega, Menús...), extráelas en "families".
6. Deduce el turno ("Comida", "Cena" o "Completo") según las horas del ticket o si es cierre total del día.

Devuelve ÚNICAMENTE un JSON válido (sin markdown ni texto adicional):
{
  "tpvBrand": "string",
  "zNumber": "string",
  "date": "YYYY-MM-DD",
  "time": "HH:MM",
  "shift": "Completo" | "Comida" | "Cena",
  "totalGross": number,
  "totalNet": number,
  "totalTax": number,
  "cardAmount": number,
  "cashAmount": number,
  "otherAmount": number,
  "guests": number,
  "ticketsCount": number,
  "families": [{ "name": "string", "amount": number }],
  "notes": ["string"]
}`;

  const { rawText, provider, usedModel } = await runVisionJsonPrompt(parts, prompt);
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  const parsed = JSON.parse(cleaned) as Record<string, any>;

  const cardAmount = Number(toNum(parsed.cardAmount).toFixed(2));
  const cashAmount = Number(toNum(parsed.cashAmount).toFixed(2));
  const otherAmount = Number(toNum(parsed.otherAmount).toFixed(2));
  let totalGross = Number(toNum(parsed.totalGross).toFixed(2));
  if (totalGross <= 0 && cardAmount + cashAmount + otherAmount > 0) {
    totalGross = Number((cardAmount + cashAmount + otherAmount).toFixed(2));
  }
  const totalNet = Number(toNum(parsed.totalNet).toFixed(2)) || Number((totalGross / 1.1).toFixed(2));
  const totalTax =
    Number(toNum(parsed.totalTax).toFixed(2)) || Number((totalGross - totalNet).toFixed(2));

  const families = Array.isArray(parsed.families)
    ? parsed.families
        .map((f: any) => ({
          name: String(f?.name || "General").trim(),
          amount: Number(toNum(f?.amount).toFixed(2)),
        }))
        .filter((f) => f.amount > 0)
    : [];

  return {
    tpvBrand: String(parsed.tpvBrand || "TPV Genérico").trim(),
    zNumber: String(parsed.zNumber || `Z-${Date.now().toString().slice(-4)}`).trim(),
    date: normalizeIsoDate(parsed.date),
    time: String(parsed.time || "23:55").slice(0, 5),
    shift: String(parsed.shift || "Completo"),
    totalGross,
    totalNet,
    totalTax,
    cardAmount,
    cashAmount,
    otherAmount,
    guests: Math.max(0, Math.round(toNum(parsed.guests))),
    ticketsCount: Math.max(1, Math.round(toNum(parsed.ticketsCount) || 1)),
    families,
    notes: Array.isArray(parsed.notes) ? parsed.notes.map(String) : [],
    modelUsed: usedModel,
    provider,
  };
}
