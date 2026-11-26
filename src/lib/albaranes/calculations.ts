import type {
  CashMovement,
  DocLine,
  PriceAlertItem,
  ProductRecord,
  PurchaseDoc,
  RecipeRecord,
  RestaurantOperationsState,
} from "../gastronova-types";

export const money = (n: number): string =>
  (Number.isFinite(n) ? n : 0).toLocaleString("es-ES", {
    style: "currency",
    currency: "EUR",
  });

export const dateLabel = (s: string): string =>
  s ? s.split("-").reverse().join("/") : "-";

export const cents = (n: number): number =>
  Number.isFinite(n) ? Math.round((n + Math.sign(n) * 1e-9) * 100) / 100 : 0;

export const lineBase = (l: DocLine): number => {
  const q = Number.isFinite(l.qty) ? l.qty : 0;
  const p = Number.isFinite(l.price) ? l.price : 0;
  const d = Number.isFinite(l.discount) ? l.discount : 0;
  return cents(q * p * (1 - d / 100));
};

export const lineTotalWithTax = (l: DocLine): number => {
  const base = lineBase(l);
  const taxRate = Number.isFinite(l.tax) ? l.tax : 0;
  return cents(base * (1 + taxRate / 100));
};

export interface TaxBracketBreakdown {
  rate: number;
  base: number;
  tax: number;
  total: number;
}

export function taxBreakdown(d: Pick<PurchaseDoc, "lines">): {
  baseTotal: number;
  taxTotal: number;
  total: number;
  byRate: TaxBracketBreakdown[];
} {
  const buckets = new Map<number, number>();
  for (const l of d.lines) {
    const rate = Number.isFinite(l.tax) ? l.tax : 0;
    const base = lineBase(l);
    buckets.set(rate, cents((buckets.get(rate) ?? 0) + base));
  }
  const byRate = [...buckets.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([rate, base]) => {
      const tax = cents((base * rate) / 100);
      return { rate, base, tax, total: cents(base + tax) };
    });
  const baseTotal = cents(byRate.reduce((s, r) => s + r.base, 0));
  const taxTotal = cents(byRate.reduce((s, r) => s + r.tax, 0));
  return {
    baseTotal,
    taxTotal,
    total: cents(baseTotal + taxTotal),
    byRate,
  };
}

export const docTotal = (d: Pick<PurchaseDoc, "lines">): number =>
  taxBreakdown(d).total;

const UNIT_SCALE: Record<string, [string, number]> = {
  kg: ["mass", 1],
  g: ["mass", 0.001],
  l: ["volume", 1],
  ml: ["volume", 0.001],
};

const UNIT_ALIASES: Record<string, string> = {
  unidad: "ud",
  unidades: "ud",
  uds: "ud",
  piezas: "ud",
  pieza: "ud",
  paq: "paquete",
  paqs: "paquete",
  botellas: "botella",
  cajas: "caja",
  barriles: "barril",
  manojos: "manojo",
  cubos: "cubo",
  bolsas: "bolsa",
  tarros: "tarro",
  botes: "bote",
  estuches: "estuche",
  kilo: "kg",
  kilos: "kg",
  litro: "l",
  litros: "l",
};

export function canonicalUnit(u: string): string {
  const low = (u || "").trim().toLowerCase();
  return UNIT_ALIASES[low] ?? low;
}

export function normalizedQty(
  qty: number,
  from: string,
  to: string,
  product?: Pick<ProductRecord, "unit" | "packUnit" | "packQty">,
): number | undefined {
  const f = canonicalUnit(from);
  const t = canonicalUnit(to);
  if (f === t) return qty;
  const a = UNIT_SCALE[f];
  const b = UNIT_SCALE[t];
  if (a && b && a[0] === b[0]) return (qty * a[1]) / b[1];
  if (product?.packUnit && product.packQty && product.packQty > 0) {
    const pUnit = canonicalUnit(product.packUnit);
    const cUnit = canonicalUnit(product.unit);
    if (f === pUnit && t === cUnit) return qty * product.packQty;
    if (f === cUnit && t === pUnit) return qty / product.packQty;
  }
  return undefined;
}

export function productPriceHistory(
  state: Pick<RestaurantOperationsState, "products" | "documents">,
  productId: string,
): { supplier: string; date: string; price: number }[] {
  const product = state.products.find((p) => p.id === productId);
  if (!product) return [];
  const results: { supplier: string; date: string; price: number }[] = [];

  for (const d of state.documents.filter((x) => x.status === "Validado" || x.status === "Pagado")) {
    const lines = d.lines.filter((l) => l.product === productId);
    if (!lines.length) continue;
    let totalQty = 0;
    let totalBase = 0;
    for (const l of lines) {
      const q = normalizedQty(l.qty, l.unit, product.unit, product);
      if (q && q > 0) {
        totalQty += q;
        totalBase += lineBase(l);
      }
    }
    if (totalQty > 0 && totalBase > 0) {
      results.push({
        supplier: d.supplier,
        date: d.date,
        price: cents(totalBase / totalQty),
      });
    }
  }
  return results.sort((a, b) => b.date.localeCompare(a.date));
}

export function detectPriceAlerts(
  lines: DocLine[],
  supplierId: string,
  state: Pick<RestaurantOperationsState, "products" | "documents">,
  thresholdPct = 5,
): PriceAlertItem[] {
  const alerts: PriceAlertItem[] = [];
  for (const line of lines) {
    const product = state.products.find((p) => p.id === line.product);
    if (!product) continue;
    const normQty = normalizedQty(line.qty, line.unit, product.unit, product);
    if (!normQty || normQty <= 0) continue;
    const newPrice = cents(lineBase(line) / normQty);
    if (newPrice <= 0) continue;

    const history = productPriceHistory(state, product.id);
    const prev = history[0];
    if (!prev || prev.price <= 0) continue;

    const diffPct = ((newPrice - prev.price) / prev.price) * 100;
    if (Math.abs(diffPct) >= thresholdPct) {
      alerts.push({
        productId: product.id,
        productName: product.name,
        supplierId,
        previousPrice: prev.price,
        newPrice,
        diffPct: Number(diffPct.toFixed(1)),
      });
    }
  }
  return alerts;
}

export function recipeCost(
  state: Pick<RestaurantOperationsState, "products" | "documents">,
  recipe: RecipeRecord,
): number {
  return recipe.ingredients.reduce((acc, ing) => {
    const lastPrice = productPriceHistory(state, ing.product)[0]?.price ?? 0;
    const denom = 1 - ing.loss / 100;
    return acc + (denom > 0 ? (lastPrice * ing.qty) / denom : 0);
  }, recipe.labor);
}

export function signedMovement(m: CashMovement): number {
  return (["Entrada", "Ajuste positivo"].includes(m.type) ? 1 : -1) * m.amount;
}
