import * as XLSX from "xlsx";
import type { SalesTicket } from "@/lib/gastronova-types";

export interface ExtractedCierreZ {
  tpvBrand: string;
  zNumber: string;
  date: string;
  time: string;
  shift: string;
  totalGross: number;
  totalNet: number;
  totalTax: number;
  cardAmount: number;
  cashAmount: number;
  otherAmount: number;
  guests: number;
  ticketsCount: number;
  families: { name: string; amount: number }[];
  notes: string[];
  modelUsed: string;
  provider: string;
}

/** Converts a reviewed Cierre Z into payment-split SalesTickets for Ventas & P&G. */
export function cierreZToTickets(
  z: ExtractedCierreZ,
  employee: string,
): SalesTicket[] {
  const rawBreakdown: { payment: SalesTicket["payment"]; amount: number }[] = [
    { payment: "Tarjeta", amount: z.cardAmount },
    { payment: "Efectivo", amount: z.cashAmount },
    { payment: "Otros", amount: z.otherAmount },
  ];
  const breakdown = rawBreakdown.filter((b) => b.amount > 0);

  if (breakdown.length === 0 && z.totalGross > 0) {
    breakdown.push({ payment: "Tarjeta", amount: z.totalGross });
  }

  const totalGuests = Math.max(1, z.guests || z.ticketsCount || 1);
  return breakdown.map((b, idx) => {
    const share = z.totalGross > 0 ? b.amount / z.totalGross : 1 / breakdown.length;
    const guests = Math.max(1, Math.round(totalGuests * share));
    return {
      id: `Z-${z.zNumber}-${b.payment.slice(0, 3).toUpperCase()}-${idx + 1}`,
      date: z.date,
      time: z.time || "23:55",
      total: Number(b.amount.toFixed(2)),
      payment: b.payment,
      guests,
      employee: `${employee} (${z.tpvBrand})`,
      shift: z.shift === "Comida" || z.shift === "Cena" ? z.shift : "Cena",
      lines:
        z.families.length > 0 && idx === 0
          ? z.families.map((f) => ({
              name: f.name,
              family: z.tpvBrand,
              qty: 1,
              price: Number((f.amount * share).toFixed(2)),
            }))
          : [
              {
                name: `Cierre Z ${z.tpvBrand} (${b.payment})`,
                family: z.tpvBrand,
                qty: 1,
                price: Number(b.amount.toFixed(2)),
              },
            ],
      discount: 0,
      status: "Cerrado",
    };
  });
}

function parseSpanishNumber(raw: unknown): number {
  if (typeof raw === "number" && Number.isFinite(raw)) return raw;
  const s = String(raw || "")
    .replace(/[€$\s]/g, "")
    .replace(/\.(?=\d{3}(?:[,.]|$))/g, "")
    .replace(",", ".");
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : 0;
}

function normalizeDateCell(raw: unknown): string {
  if (typeof raw === "number" && raw > 25000 && raw < 80000) {
    // Excel serial date
    const d = new Date(Math.round((raw - 25569) * 86400 * 1000));
    if (!Number.isNaN(d.getTime())) return d.toISOString().slice(0, 10);
  }
  const s = String(raw || "").trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  const m = s.match(/(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/);
  if (m) {
    const dd = m[1].padStart(2, "0");
    const mm = m[2].padStart(2, "0");
    const yy = m[3].length === 2 ? `20${m[3]}` : m[3];
    return `${yy}-${mm}-${dd}`;
  }
  return new Date().toISOString().slice(0, 10);
}

function pickCol(row: Record<string, unknown>, candidates: string[]): unknown {
  const keys = Object.keys(row);
  for (const cand of candidates) {
    const found = keys.find((k) => k.toLowerCase().includes(cand));
    if (found !== undefined && row[found] !== "" && row[found] != null) {
      return row[found];
    }
  }
  return undefined;
}

/**
 * Universal POS CSV / Excel parser supporting exports from Ágora, Revo, Glop,
 * Square, SumUp, Last.app, or generic restaurant spreadsheets.
 */
export async function parseTpvFileToTickets(
  file: File,
  employeeName: string,
): Promise<SalesTicket[]> {
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: "array" });
  const sheetName = wb.SheetNames[0];
  if (!sheetName) return [];

  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets[sheetName], {
    defval: "",
  });

  const out: SalesTicket[] = [];
  rows.forEach((row, idx) => {
    const rawTotal = pickCol(row, [
      "total",
      "importe",
      "bruto",
      "venta",
      "amount",
      "gross",
      "cobrado",
    ]);
    const cashVal = parseSpanishNumber(
      pickCol(row, ["efectivo", "metálico", "metalico", "cash"]),
    );
    const cardVal = parseSpanishNumber(
      pickCol(row, ["tarjeta", "visa", "datáfono", "datafono", "card"]),
    );
    const totalVal = parseSpanishNumber(rawTotal) || cashVal + cardVal;
    if (totalVal <= 0) return;

    const dateVal = normalizeDateCell(
      pickCol(row, ["fecha", "date", "día", "dia", "emisión"]),
    );
    const timeRaw = String(pickCol(row, ["hora", "time"]) || "21:30").trim();
    const timeMatch = timeRaw.match(/\d{1,2}:\d{2}/);
    const timeVal = timeMatch ? timeMatch[0].padStart(5, "0") : "21:30";

    const idRaw = String(
      pickCol(row, ["ticket", "número", "numero", "factura", "documento", "ref", "id"]) ||
        `IMP-${dateVal.replace(/-/g, "").slice(-4)}-${idx + 1}`,
    ).trim();

    const payRaw = String(
      pickCol(row, ["pago", "forma", "método", "metodo", "payment", "tender"]) || "",
    ).toLowerCase();

    let payment: SalesTicket["payment"] = "Tarjeta";
    if (payRaw.includes("efect") || payRaw.includes("cash") || payRaw.includes("met")) {
      payment = "Efectivo";
    } else if (
      payRaw.includes("otro") ||
      payRaw.includes("glovo") ||
      payRaw.includes("uber") ||
      payRaw.includes("bizum") ||
      payRaw.includes("vale")
    ) {
      payment = "Otros";
    } else if (!payRaw && cashVal > 0 && cardVal === 0) {
      payment = "Efectivo";
    }

    const shiftRaw = String(pickCol(row, ["turno", "servicio", "shift"]) || "").toLowerCase();
    const hourNum = Number(timeVal.split(":")[0] || 21);
    const shift = shiftRaw.includes("comid") || shiftRaw.includes("almu")
      ? "Comida"
      : shiftRaw.includes("cen")
        ? "Cena"
        : hourNum < 17
          ? "Comida"
          : "Cena";

    const guests = Math.max(
      1,
      Math.round(
        parseSpanishNumber(pickCol(row, ["comensal", "pax", "cubierto", "guest"])) || 2,
      ),
    );

    const empRaw = String(
      pickCol(row, ["empleado", "camarero", "operario", "usuario", "staff"]) || employeeName,
    ).trim();

    out.push({
      id: idRaw,
      date: dateVal,
      time: timeVal,
      total: Number(totalVal.toFixed(2)),
      payment,
      guests,
      employee: empRaw || employeeName,
      shift,
      lines: [
        {
          name: `Importación TPV (${file.name.replace(/\.[^.]+$/, "")})`,
          family: "TPV Externo",
          qty: 1,
          price: Number(totalVal.toFixed(2)),
        },
      ],
      discount: Number(
        parseSpanishNumber(pickCol(row, ["descuento", "dto", "discount"])).toFixed(2),
      ),
      status: "Cerrado",
    });
  });

  return out;
}
