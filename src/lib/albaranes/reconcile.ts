import type {
  DocLine,
  ExtractedDocResult,
  ExtractionEngine,
  ProductRecord,
  SupplierRecord,
} from "../gastronova-types";
import { cents, taxBreakdown } from "./calculations";

export interface RawExtractedLine {
  sku?: string;
  name: string;
  qty: string | number;
  unit?: string;
  price: string | number;
  discount?: string | number;
  tax?: string | number;
  printedLineTotal?: string | number | null;
  note?: string;
  docIndex?: number;
  docNumber?: string;
  supplierName?: string;
  pageIndex?: number;
}

export interface RawExtractedDocument {
  number?: string;
  type?: "Albarán" | "Factura" | string;
  date?: string;
  supplierName?: string;
  supplierTax?: string;
  lines: RawExtractedLine[];
  printedBase?: string | number | null;
  printedTotal?: string | number | null;
  ignoredNotes?: string[];
  extraWarnings?: string[];
  subDocs?: RawExtractedDocument[];
}

export function foldText(s: string): string {
  return (s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9\s./-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function normalizeTaxId(s: string | undefined): string {
  return (s ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function parseEsNumber(
  raw: unknown,
): { value: number; ordered?: number } | null {
  if (typeof raw === "number") {
    return Number.isFinite(raw) ? { value: raw } : null;
  }
  if (typeof raw !== "string") return null;
  const cleaned = raw.trim().replace(/[€%\s]/g, "");
  if (!cleaned) return null;

  // Handle "entregado/pedido" fraction strings like "2,724/5" or "6,45/6,65"
  const slashMatch = cleaned.match(
    /^([+-]?\d+(?:[.,]\d+)?)\/([+-]?\d+(?:[.,]\d+)?)$/,
  );
  if (slashMatch) {
    const a = parseEsNumber(slashMatch[1]);
    const b = parseEsNumber(slashMatch[2]);
    if (a !== null) {
      return { value: a.value, ordered: b?.value };
    }
  }

  const match = cleaned.match(/[+-]?\d[\d.,]*/);
  if (!match) return null;
  let numStr = match[0];

  const hasComma = numStr.includes(",");
  const hasDot = numStr.includes(".");
  if (hasComma && hasDot) {
    if (numStr.lastIndexOf(",") > numStr.lastIndexOf(".")) {
      numStr = numStr.replaceAll(".", "").replace(",", ".");
    } else {
      numStr = numStr.replaceAll(",", "");
    }
  } else if (hasComma) {
    numStr = numStr.replace(",", ".");
  }
  const n = Number(numStr);
  return Number.isFinite(n) ? { value: n } : null;
}

export function parseEsDate(raw: string | undefined, fallback: string): string {
  if (!raw) return fallback;
  const s = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const m = s.match(/(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/);
  if (!m) return fallback;
  const day = m[1].padStart(2, "0");
  const month = m[2].padStart(2, "0");
  const year = m[3].length === 2 ? "20" + m[3] : m[3];
  const iso = `${year}-${month}-${day}`;
  const d = new Date(iso + "T12:00:00Z");
  return Number.isNaN(d.getTime()) ? fallback : iso;
}

function tokenSet(s: string): Set<string> {
  return new Set(
    foldText(s)
      .split(/[\s/+-]+/)
      .filter((t) => t.length >= 2),
  );
}

function similarity(a: string, b: string): number {
  const sa = tokenSet(a);
  const sb = tokenSet(b);
  if (!sa.size || !sb.size) return 0;
  let hit = 0;
  for (const t of sa) {
    if (sb.has(t)) hit++;
  }
  return (2 * hit) / (sa.size + sb.size);
}

export function matchSupplier(
  rawName: string | undefined,
  rawTax: string | undefined,
  suppliers: SupplierRecord[],
): { supplier: SupplierRecord | null; matchedBy: "tax" | "name" | "none" } {
  const tax = normalizeTaxId(rawTax);
  if (tax) {
    const byTax = suppliers.find((s) => normalizeTaxId(s.tax) === tax);
    if (byTax) return { supplier: byTax, matchedBy: "tax" };
  }
  const q = foldText(rawName ?? "");
  if (q) {
    const exactSub = suppliers.find((s) => {
      const n = foldText(s.name);
      const l = foldText(s.legal);
      return (
        (n.length >= 3 && (q.includes(n) || n.includes(q))) ||
        (l.length >= 3 && (q.includes(l) || l.includes(q)))
      );
    });
    if (exactSub) return { supplier: exactSub, matchedBy: "name" };

    let best: { s: SupplierRecord; score: number } | null = null;
    for (const s of suppliers) {
      const score = Math.max(
        similarity(q, s.name),
        similarity(q, s.legal),
      );
      if (score >= 0.4 && (!best || score > best.score)) {
        best = { s, score };
      }
    }
    if (best) return { supplier: best.s, matchedBy: "name" };
  }
  return { supplier: null, matchedBy: "none" };
}

export function matchProduct(
  rawSku: string | undefined,
  rawName: string,
  products: ProductRecord[],
): { product: ProductRecord | null; score: number } {
  const q = foldText(rawName);
  const inlineCode = q.match(/^([A-Z0-9-]{1,14})\s+/)?.[1];
  const skuCandidate = foldText(rawSku ?? inlineCode ?? "").replace(
    /^COD\.?\s*/,
    "",
  );

  if (skuCandidate) {
    const bySku = products.find(
      (p) =>
        p.sku &&
        foldText(p.sku) === skuCandidate &&
        (skuCandidate.length >= 3 ||
          similarity(q, p.name) >= 0.3 ||
          (p.aliases ?? []).some((al) => q.includes(foldText(al)))),
    );
    if (bySku) return { product: bySku, score: 1 };
  }

  let bestAlias: { p: ProductRecord; score: number } | null = null;
  for (const p of products) {
    for (const alias of p.aliases ?? []) {
      const fa = foldText(alias);
      if (!fa) continue;
      let score = 0;
      const sim = Math.max(similarity(q, fa), similarity(q, p.name));
      if (q === fa || q === foldText(p.name)) {
        score = 0.99;
      } else if (fa.length >= 4 && q.includes(fa)) {
        score = 0.65 + 0.33 * sim;
      } else if (q.length >= 5 && fa.includes(q)) {
        score = 0.65 + 0.33 * sim;
      }
      if (score > (bestAlias?.score ?? 0)) {
        bestAlias = { p, score };
      }
    }
  }
  if (bestAlias) {
    return { product: bestAlias.p, score: bestAlias.score };
  }

  let best: { p: ProductRecord; score: number } | null = null;
  for (const p of products) {
    const score = similarity(q, p.name);
    if (score > (best?.score ?? 0)) {
      best = { p, score };
    }
  }
  if (best && best.score >= 0.42) {
    return { product: best.p, score: best.score };
  }
  return { product: null, score: best?.score ?? 0 };
}

const NON_PRODUCT_NOISE =
  /^\s*(\d+[.,]\d+\s*HORAS|RECOGIDOS?\b|ENTREGA\b|PEDIDO\b|FORMA DE PAGO)/i;

export function reconcileExtraction(
  raw: RawExtractedDocument,
  catalog: { suppliers: SupplierRecord[]; products: ProductRecord[] },
  engine: ExtractionEngine,
  fallbackDate: string,
  model?: string,
): ExtractedDocResult {
  const warnings: string[] = [...(raw.extraWarnings ?? [])];
  const ignoredNotes: string[] = [...(raw.ignoredNotes ?? [])];

  const { supplier, matchedBy } = matchSupplier(
    raw.supplierName,
    raw.supplierTax,
    catalog.suppliers,
  );
  if (!supplier && (raw.supplierName || raw.supplierTax)) {
    warnings.push(
      `Proveedor «${raw.supplierName || raw.supplierTax}» no registrado aún en tu directorio. Se asigna provisionalmente para revisión.`,
    );
  } else if (matchedBy === "name" && raw.supplierTax) {
    warnings.push(
      `Proveedor emparejado por nombre (${supplier?.name}); CIF detectado: ${raw.supplierTax}.`,
    );
  }

  const lines: DocLine[] = [];
  let unmatchedProducts = 0;

  for (const row of raw.lines) {
    const cleanName = (row.name ?? "").trim();
    if (!cleanName || NON_PRODUCT_NOISE.test(cleanName)) {
      if (cleanName) ignoredNotes.push(cleanName);
      continue;
    }

    const parsedQty = parseEsNumber(row.qty);
    const parsedPrice = parseEsNumber(row.price);
    const parsedDto = parseEsNumber(row.discount);
    const parsedTax = parseEsNumber(row.tax);
    const parsedLineTotal =
      row.printedLineTotal != null ? parseEsNumber(row.printedLineTotal) : null;

    if (!parsedQty || parsedQty.value <= 0 || !parsedPrice) {
      ignoredNotes.push(`${cleanName} (fila sin cantidad o precio válido)`);
      continue;
    }

    const qty = parsedQty.value;
    let price = parsedPrice.value;
    let discount = parsedDto?.value ?? 0;
    const printedLineTotal = parsedLineTotal?.value;
    const notes: string[] = [];
    if (row.note) notes.push(row.note);
    if (parsedQty.ordered && parsedQty.ordered !== qty) {
      notes.push(`Entregado ${qty} de ${parsedQty.ordered}`);
    }

    const { product, score } = matchProduct(
      row.sku,
      cleanName,
      catalog.products,
    );
    if (!product) {
      unmatchedProducts++;
      warnings.push(
        `Línea «${cleanName}» sin coincidencia exacta en catálogo (revisar asignación de producto).`,
      );
    }

    const tax =
      parsedTax && [0, 4, 5, 10, 21].includes(Math.round(parsedTax.value))
        ? Math.round(parsedTax.value)
        : (product?.tax ?? 10);

    if (product && parsedTax && Math.round(parsedTax.value) !== product.tax) {
      warnings.push(
        `IVA ${Math.round(parsedTax.value)} % aplicado según documento en «${product.name}» (ficha: ${product.tax} %).`,
      );
    }

    if (price <= 0.005 && (printedLineTotal ?? 0) === 0) {
      notes.push("Bonificación / obsequio a coste 0 €");
      warnings.push(
        `Línea promocional detectada («${cleanName}», coste 0,00 €).`,
      );
    } else if (printedLineTotal !== undefined && printedLineTotal >= 0) {
      const calc = cents(qty * price * (1 - discount / 100));
      if (Math.abs(calc - printedLineTotal) >= 0.009) {
        if (discount > 0 && qty * price > 0) {
          const exactDto =
            Math.round((1 - printedLineTotal / (qty * price)) * 10000) / 100;
          const fixedCalc = cents(qty * price * (1 - exactDto / 100));
          if (
            exactDto >= 0 &&
            exactDto <= 100 &&
            Math.abs(exactDto - discount) <= 0.25 &&
            Math.abs(fixedCalc - printedLineTotal) < 0.005
          ) {
            warnings.push(
              `Descuento truncado en papel en «${product?.name ?? cleanName}» (${discount} % → ${exactDto.toFixed(2)} %) ajustado al neto impreso (${printedLineTotal.toFixed(2)} €).`,
            );
            discount = exactDto;
          }
        } else if (discount === 0 && qty > 0) {
          const exactPrice =
            Math.round((printedLineTotal / qty) * 10000) / 10000;
          const fixedCalc = cents(qty * exactPrice);
          const relDiff = price > 0 ? Math.abs(exactPrice - price) / price : 1;
          if (relDiff <= 0.05 && Math.abs(fixedCalc - printedLineTotal) < 0.005) {
            warnings.push(
              `Tarifa «${product?.name ?? cleanName}» (${price.toFixed(2)} €) ajustada al neto impreso (${printedLineTotal.toFixed(2)} € → ${exactPrice.toFixed(4)} €/${row.unit ?? product?.unit ?? "ud"}).`,
            );
            const tariffBefore = price;
            price = exactPrice;
            notes.push(`Tarifa ${tariffBefore.toFixed(2)} ajustada a neto impreso`);
          } else {
            warnings.push(
              `Descuadre en «${cleanName}»: ${qty} × ${price} = ${calc.toFixed(2)} € vs ${printedLineTotal.toFixed(2)} € en papel.`,
            );
          }
        }
      }
    }

    const inferredUnit = (row.unit?.trim() || product?.unit || "ud")
      .replace(/^1\s+/i, "")
      .toLowerCase();

    lines.push({
      product: product?.id ?? catalog.products[0]?.id ?? "unmatched",
      rawName: cleanName,
      qty,
      unit:
        product &&
        product.packUnit &&
        /(caja|barril|manojo|bolsa|tarro|cubo|botella)/.test(inferredUnit) &&
        inferredUnit !== product.unit
          ? product.packUnit
          : product && (score >= 0.9 || inferredUnit === product.unit)
            ? product.packUnit && inferredUnit === product.packUnit.toLowerCase()
              ? product.packUnit
              : inferredUnit === "kilo" || inferredUnit === "kg"
                ? "kg"
                : inferredUnit
            : inferredUnit,
      price,
      discount,
      tax,
      printedLineTotal,
      note: notes.length ? notes.join(" · ") : undefined,
      docIndex: row.docIndex,
      docNumber: row.docNumber,
      supplierName: row.supplierName,
      pageIndex: row.pageIndex,
    });
  }

  const parsedBase =
    raw.printedBase != null ? parseEsNumber(raw.printedBase)?.value : undefined;
  const parsedTotal =
    raw.printedTotal != null ? parseEsNumber(raw.printedTotal)?.value : undefined;

  const breakdown = taxBreakdown({ lines });
  const delta =
    parsedTotal !== undefined ? cents(breakdown.total - parsedTotal) : 0;
  const mathBalanced =
    parsedTotal !== undefined ? Math.abs(delta) <= 0.02 : lines.length > 0;

  if (parsedTotal !== undefined && !mathBalanced) {
    warnings.push(
      `Diferencia matemática de ${delta.toFixed(2)} € entre el cálculo desglosado (${breakdown.total.toFixed(2)} €) y el total impreso (${parsedTotal.toFixed(2)} €).`,
    );
  }

  let confidence = 99;
  if (!supplier) confidence -= 18;
  if (unmatchedProducts > 0) confidence -= Math.min(25, unmatchedProducts * 8);
  if (!mathBalanced) confidence -= 22;
  if (parsedTotal === undefined) confidence -= 8;
  if (!lines.length) confidence = 15;
  confidence = Math.max(10, Math.min(100, confidence));

  const docType: "Albarán" | "Factura" = /factura/i.test(raw.type ?? "")
    ? "Factura"
    : "Albarán";

  const subDocuments =
    raw.subDocs && raw.subDocs.length > 1
      ? raw.subDocs.map((sub) =>
          reconcileExtraction(sub, catalog, engine, fallbackDate, model),
        )
      : undefined;

  return {
    number: (raw.number ?? "").trim() || "S/N-" + Date.now().toString().slice(-4),
    supplier: supplier?.id ?? catalog.suppliers[0]?.id ?? "s0",
    date: parseEsDate(raw.date, fallbackDate),
    type: docType,
    lines,
    printedBase: parsedBase,
    printedTotal: parsedTotal,
    extractionMeta: {
      engine,
      model,
      confidence,
      mathBalanced,
      delta,
      warnings: [...new Set(warnings)],
      ignoredNotes: ignoredNotes.length ? [...new Set(ignoredNotes)] : undefined,
    },
    subDocuments,
    ...(supplier
      ? {}
      : raw.supplierName
        ? {
            matchedNewSupplier: {
              name: raw.supplierName,
              tax: raw.supplierTax,
            },
          }
        : {}),
  };
}
