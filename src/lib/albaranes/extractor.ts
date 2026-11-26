import zlib from "node:zlib";
import type {
  ExtractedDocResult,
  ProductRecord,
  SupplierRecord,
} from "../gastronova-types";
import {
  reconcileExtraction,
  type RawExtractedDocument,
} from "./reconcile";

export interface UploadedDocPart {
  name: string;
  mime: string;
  bytes: Buffer;
}

export interface RestaurantExtractorContext {
  restaurantName: string;
  restaurantTax?: string;
  suppliers: SupplierRecord[];
  products: ProductRecord[];
}

export class VisionKeyMissingError extends Error {
  readonly code = "VISION_KEY_MISSING";
  constructor(message: string) {
    super(message);
    this.name = "VisionKeyMissingError";
  }
}

export function getVisionStatus() {
  const geminiKey = process.env.GEMINI_API_KEY?.trim() || "";
  const anthropicKey = process.env.ANTHROPIC_API_KEY?.trim() || "";
  const forced = process.env.ALBARAN_VISION_PROVIDER?.trim().toLowerCase();
  const geminiModel = process.env.GEMINI_MODEL?.trim() || "gemini-3.8-flash";

  if (forced === "anthropic" && anthropicKey) {
    return {
      configured: true,
      provider: "anthropic" as const,
      model: "claude-sonnet-4-20250514",
    };
  }
  if (forced === "gemini" && geminiKey) {
    return {
      configured: true,
      provider: "gemini" as const,
      model: geminiModel,
    };
  }
  if (geminiKey) {
    return {
      configured: true,
      provider: "gemini" as const,
      model: geminiModel,
    };
  }
  if (anthropicKey) {
    return {
      configured: true,
      provider: "anthropic" as const,
      model: "claude-sonnet-4-20250514",
    };
  }
  return {
    configured: false,
    provider: "offline-fallback" as const,
    model: null,
  };
}

function buildVisionPrompt(ctx: RestaurantExtractorContext): string {
  const suppliersList = ctx.suppliers.length
    ? ctx.suppliers.map((s) => `- ${s.name} (CIF: ${s.tax || "N/D"})`).join("\n")
    : "- (Catálogo de proveedores aún vacío: extrae el nombre comercial y CIF del documento)";
  const productsList = ctx.products.length
    ? ctx.products
        .slice(0, 60)
        .map((p) => `- [${p.sku ?? p.id}] ${p.name} (${p.unit}, IVA ${p.tax}%)`)
        .join("\n")
    : "- (Catálogo de materias primas aún vacío: extrae nombre exacto, unidad e IVA)";

  const nifNote = ctx.restaurantTax
    ? ` (NIF cliente: ${ctx.restaurantTax}, NO confundir el CIF del cliente con el CIF del proveedor)`
    : "";

  return `Eres el motor OCR y contable del restaurante "${ctx.restaurantName}"${nifNote}.
Extrae TODOS los datos fiscales y líneas de producto del albarán o factura adjunto (puede venir en múltiples páginas, rotado 90° en papel matricial o ser un PDF escaneado).

REGLAS CRÍTICAS DE EXTRACCIÓN:
1. DEDUPLICACIÓN: Algunos PDFs escaneados muestran el mismo albarán DOS VECES en una misma página ("RECIBÍ CONFORME" arriba y "COPIA PARA EL CLIENTE" abajo). Extrae las líneas UNA SOLA VEZ.
2. CANTIDADES FRACCIONADAS: Si una cantidad dice "2,724/5" o "6,45/6,65", el primer número es la cantidad ENTREGADA (2.724 o 6.45) y el segundo es el pedido; usa siempre el ENTREGADO como "qty".
3. PAPEL ROTADO / MATRICIAL: No confundas la columna Lote (ej. "10022027") con la columna Precio (ej. "6,770").
4. DESCUENTOS Y PROMOS: Lee el porcentaje de descuento aunque no lleve símbolo "%" (ej. "24,9" o "48,0"). Si hay una línea con precio 0,001 o sin importe como bonificación/obsequio, inclúyela con printedLineTotal: 0 y nota "Bonificación".
5. RUIDO VS CARGOS REALES: Omite de "lines" las filas informativas sin importe real como horarios ("9.30 HORAS"), cabeceras vacías o anotaciones manuscritas de envases vacíos recogidos, poniéndolas en "ignoredNotes". PERO SÍ incluye cargos facturados reales (ej. "ALBARAN 1,00 €" o portes) con su IVA.
98: 6. MULTI-IVA, SUJETO PASIVO Y TOTALES: Captura el tipo de IVA exacto de CADA línea (0%, 4%, 10% o 21%). Si la factura es de un proveedor extranjero, exenta o con inversión del sujeto pasivo ("Reverse charge", "0% VAT/IVA"), pon "tax": 0. Captura siempre "printedBase" (Subtotal / Base Imponible) y "printedTotal" (Total final / Amount due / Total pagado) del pie del documento.
99: 7. MÚLTIPLES IMÁGENES O DOCUMENTOS: Si las imágenes corresponden a páginas del mismo albarán o a varios albaranes distintos, extrae todas las líneas sin omitir ninguna. Puedes devolver un único documento unificado o un array de documentos [ { number, type, date, supplierName, lines: [...] }, ... ], incluyendo siempre el array "lines" en cada uno.
100: 8. FACTURAS DE SERVICIOS, SUMINISTROS O SOFTWARE (NO ALIMENTACIÓN): Si el documento es de luz, agua, alquiler, telecomunicaciones, gestoría o SaaS (por ejemplo Vercel, Stripe, Iberdrola), extrae cada concepto facturado con "qty": 1, "unit": "srv" y "price": importe unitario (o el neto de esa línea). Respeta descuentos o créditos globales como valor negativo si aplican, o refleja el importe real de cada concepto cobrado aunque la moneda impresa sea USD ($) o EUR (€). Asegúrate de devolver "date" SIEMPRE en formato YYYY-MM-DD incluso si el original dice "Nov 24, 2026".

Proveedores conocidos del restaurante:
${suppliersList}

Muestra de materias primas frecuentes en catálogo:
${productsList}

Devuelve ÚNICAMENTE un JSON válido con esta estructura exacta (sin markdown ni texto extra):
{
  "number": "string",
  "type": "Albarán" | "Factura",
  "date": "YYYY-MM-DD",
  "supplierName": "string",
  "supplierTax": "string",
  "printedBase": number | null,
  "printedTotal": number | null,
  "ignoredNotes": ["string"],
  "lines": [
    {
      "sku": "string",
      "name": "string",
      "qty": number | string,
      "unit": "string",
      "price": number,
      "discount": number,
      "tax": number,
      "printedLineTotal": number | null,
      "note": "string"
    }
  ]
}`;
}

function normalizeRawDocument(doc: any): RawExtractedDocument {
  if (!doc || typeof doc !== "object") {
    throw new Error("Respuesta JSON de visión inválida: no es un objeto.");
  }

  const inner =
    doc.document || doc.factura || doc.albaran || doc.invoice || doc.data || doc;

  let rawLines =
    inner.lines ||
    inner.lineas ||
    inner.items ||
    inner.productos ||
    inner.rows ||
    inner.detalles ||
    inner.concepts;

  if (!Array.isArray(rawLines)) {
    if (Array.isArray(doc.lines)) rawLines = doc.lines;
    else if (Array.isArray(doc.lineas)) rawLines = doc.lineas;
    else if (Array.isArray(doc.items)) rawLines = doc.items;
  }
  if (!Array.isArray(rawLines)) rawLines = [];

  const lines = rawLines.map((l: any) => ({
    sku: String(l.sku || l.codigo || l.code || "").trim(),
    name: String(
      l.name || l.concepto || l.descripcion || l.description || "Producto",
    ).trim(),
    qty:
      typeof l.qty === "number"
        ? l.qty
        : typeof l.cantidad === "number"
          ? l.cantidad
          : parseFloat(String(l.qty || l.cantidad || "1").replace(",", ".")) || 1,
    unit: String(l.unit || l.unidad || "ud").trim(),
    price:
      typeof l.price === "number"
        ? l.price
        : typeof l.precio === "number"
          ? l.precio
          : parseFloat(String(l.price || l.precio || "0").replace(",", ".")) || 0,
    discount:
      typeof l.discount === "number"
        ? l.discount
        : typeof l.descuento === "number"
          ? l.descuento
          : parseFloat(String(l.discount || l.descuento || "0").replace(",", ".")) || 0,
    tax:
      typeof l.tax === "number"
        ? l.tax
        : typeof l.iva === "number"
          ? l.iva
          : parseFloat(String(l.tax || l.iva || "10").replace(",", ".")) || 10,
    printedLineTotal:
      typeof l.printedLineTotal === "number"
        ? l.printedLineTotal
        : typeof l.total === "number"
          ? l.total
          : null,
    note: String(l.note || l.nota || l.lote || "").trim(),
  }));

  return {
    number:
      String(
        inner.number || inner.numero || inner.numFactura || doc.number || "",
      ).trim() || "S/N",
    type: String(inner.type || doc.type || "")
      .toLowerCase()
      .includes("factura")
      ? "Factura"
      : "Albarán",
    date:
      String(inner.date || inner.fecha || doc.date || "").trim() ||
      new Date().toISOString().slice(0, 10),
    supplierName:
      String(
        inner.supplierName || inner.proveedor || doc.supplierName || "",
      ).trim() || "Proveedor desconocido",
    supplierTax: String(
      inner.supplierTax || inner.cif || inner.nif || doc.supplierTax || "",
    ).trim(),
    printedBase:
      typeof inner.printedBase === "number"
        ? inner.printedBase
        : typeof doc.printedBase === "number"
          ? doc.printedBase
          : null,
    printedTotal:
      typeof inner.printedTotal === "number"
        ? inner.printedTotal
        : typeof doc.printedTotal === "number"
          ? doc.printedTotal
          : null,
    ignoredNotes: Array.isArray(inner.ignoredNotes)
      ? inner.ignoredNotes
      : Array.isArray(doc.ignoredNotes)
        ? doc.ignoredNotes
        : [],
    lines,
  };
}

function parseJsonResponse(text: string): RawExtractedDocument {
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  const parsed = JSON.parse(cleaned);

  if (Array.isArray(parsed)) {
    if (parsed.length === 0) {
      throw new Error("El modelo de visión devolvió una lista vacía.");
    }
    if (parsed.length === 1 && parsed[0]) {
      return normalizeRawDocument(parsed[0]);
    }

    const normalizedDocs: RawExtractedDocument[] = [];
    const allLines: RawExtractedDocument["lines"] = [];
    const allNotes: string[] = [];
    let sumBase = 0;
    let sumTotal = 0;
    let hasBase = false;
    let hasTotal = false;

    parsed.forEach((doc: any, idx: number) => {
      const norm = normalizeRawDocument(doc);
      const taggedLines = (norm.lines || []).map((l) => ({
        ...l,
        docIndex: idx,
        docNumber: norm.number,
        supplierName: norm.supplierName,
        pageIndex: idx + 1,
      }));
      norm.lines = taggedLines;
      normalizedDocs.push(norm);
      allLines.push(...taggedLines);
      if (Array.isArray(norm.ignoredNotes)) allNotes.push(...norm.ignoredNotes);
      if (typeof norm.printedBase === "number" && !isNaN(norm.printedBase)) {
        sumBase += norm.printedBase;
        hasBase = true;
      }
      if (typeof norm.printedTotal === "number" && !isNaN(norm.printedTotal)) {
        sumTotal += norm.printedTotal;
        hasTotal = true;
      }
    });

    const primary = normalizedDocs[0] || normalizeRawDocument({});
    const docNumbers = [
      ...new Set(
        normalizedDocs.map((d) => String(d?.number || "").trim()).filter(Boolean),
      ),
    ];
    const suppliers = [
      ...new Set(
        normalizedDocs
          .map((d) => String(d?.supplierName || "").trim())
          .filter(Boolean),
      ),
    ];

    return {
      number: docNumbers.join(" + ") || primary.number || "LOTE-MULTI",
      type: normalizedDocs.some((d) =>
        String(d?.type || "").toLowerCase().includes("factura"),
      )
        ? "Factura"
        : "Albarán",
      date: primary.date || new Date().toISOString().slice(0, 10),
      supplierName:
        suppliers.length === 1
          ? suppliers[0]
          : primary.supplierName || "Varios proveedores",
      supplierTax: primary.supplierTax || "",
      printedBase: hasBase ? Number(sumBase.toFixed(2)) : (primary.printedBase ?? null),
      printedTotal: hasTotal
        ? Number(sumTotal.toFixed(2))
        : (primary.printedTotal ?? null),
      ignoredNotes: allNotes,
      lines: allLines,
      extraWarnings: [
        `Se detectaron y consolidaron ${normalizedDocs.length} documentos en esta extracción (${docNumbers.join(", ")}).`,
      ],
      subDocs: normalizedDocs,
    };
  }

  if (parsed && typeof parsed === "object") {
    const list =
      (parsed as any).documents ||
      (parsed as any).albaranes ||
      (parsed as any).facturas;
    if (Array.isArray(list) && list.length > 0) {
      return parseJsonResponse(JSON.stringify(list));
    }
  }

  return normalizeRawDocument(parsed);
}

async function callGeminiVisionText(
  parts: UploadedDocPart[],
  prompt: string,
  apiKey: string,
  model: string,
): Promise<{ rawText: string; usedModel: string }> {
  const candidates = [...new Set([model, "gemini-3.8-flash", "gemini-flash-latest"])];
  const contentsParts = [
    ...parts.map((p) => ({
      inlineData: {
        mimeType: p.mime,
        data: p.bytes.toString("base64"),
      },
    })),
    { text: prompt },
  ];

  let lastErr = "";
  for (const candidateModel of candidates) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${candidateModel}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: contentsParts }],
        generationConfig: {
          temperature: 0,
          responseMimeType: "application/json",
        },
      }),
    });

    if (!res.ok) {
      lastErr = await res.text();
      if (res.status === 404) continue;
      throw new Error(`Gemini Vision error (${res.status}): ${lastErr.slice(0, 300)}`);
    }

    const data = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
    if (!rawText) {
      throw new Error("Gemini Vision devolvió una respuesta vacía.");
    }
    return { rawText, usedModel: candidateModel };
  }

  throw new Error(`Gemini Vision error (404): ${lastErr.slice(0, 300)}`);
}

async function callAnthropicVisionText(
  parts: UploadedDocPart[],
  prompt: string,
  apiKey: string,
): Promise<string> {
  const model = "claude-sonnet-4-20250514";
  const hasPdf = parts.some((p) => p.mime === "application/pdf");

  const content = [
    ...parts.map((p) =>
      p.mime === "application/pdf"
        ? {
            type: "document",
            source: {
              type: "base64",
              media_type: "application/pdf",
              data: p.bytes.toString("base64"),
            },
          }
        : {
            type: "image",
            source: {
              type: "base64",
              media_type: p.mime,
              data: p.bytes.toString("base64"),
            },
          },
    ),
    { type: "text", text: prompt },
  ];

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "x-api-key": apiKey,
    "anthropic-version": "2023-06-01",
  };
  if (hasPdf) headers["anthropic-beta"] = "pdfs-2024-09-25";

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers,
    body: JSON.stringify({
      model,
      max_tokens: 4096,
      temperature: 0,
      messages: [{ role: "user", content }],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Anthropic Vision error (${res.status}): ${errText.slice(0, 300)}`);
  }

  const data = (await res.json()) as {
    content?: { type: string; text?: string }[];
  };
  const rawText = data.content?.find((c) => c.type === "text")?.text ?? "";
  if (!rawText) {
    throw new Error("Anthropic Vision devolvió una respuesta vacía.");
  }
  return rawText;
}

/** Shared multimodal JSON extractor used by albaranes and TPV Cierre Z readers. */
export async function runVisionJsonPrompt(
  parts: UploadedDocPart[],
  prompt: string,
): Promise<{
  rawText: string;
  provider: "gemini-vision" | "anthropic-vision";
  usedModel: string;
}> {
  const status = getVisionStatus();
  if (!status.configured) {
    throw new VisionKeyMissingError(
      "No hay clave de Visión IA (GEMINI_API_KEY) configurada en .env.local.",
    );
  }

  if (status.provider === "gemini") {
    const { rawText, usedModel } = await callGeminiVisionText(
      parts,
      prompt,
      process.env.GEMINI_API_KEY!.trim(),
      status.model!,
    );
    return { rawText, provider: "gemini-vision", usedModel };
  }

  const rawText = await callAnthropicVisionText(
    parts,
    prompt,
    process.env.ANTHROPIC_API_KEY!.trim(),
  );
  return {
    rawText,
    provider: "anthropic-vision",
    usedModel: status.model ?? "claude-sonnet-4-20250514",
  };
}

function hexToUnicode(hex: string): string {
  const clean = hex.replace(/[^0-9a-fA-F]/g, "");
  let out = "";
  for (let i = 0; i + 3 < clean.length; i += 4) {
    out += String.fromCharCode(parseInt(clean.slice(i, i + 4), 16));
  }
  return out || (clean.length === 2 ? String.fromCharCode(parseInt(clean, 16)) : "");
}

function parseToUnicodeCmap(cmapText: string): {
  map: Map<number, string>;
  twoByte: boolean;
} {
  const map = new Map<number, string>();
  let twoByte = false;
  for (const blk of cmapText.matchAll(/beginbfchar([\s\S]*?)endbfchar/g)) {
    for (const pair of blk[1].matchAll(/<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>/g)) {
      if (pair[1].length >= 4) twoByte = true;
      map.set(parseInt(pair[1], 16), hexToUnicode(pair[2]));
    }
  }
  for (const blk of cmapText.matchAll(/beginbfrange([\s\S]*?)endbfrange/g)) {
    for (const line of blk[1].split(/\r?\n/)) {
      const m = line.match(
        /<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>/,
      );
      if (m) {
        if (m[1].length >= 4) twoByte = true;
        const start = parseInt(m[1], 16);
        const end = parseInt(m[2], 16);
        let dst = parseInt(m[3].slice(0, 4), 16);
        for (let c = start; c <= end && c - start < 512; c++, dst++) {
          map.set(c, String.fromCharCode(dst));
        }
        continue;
      }
      const arrM = line.match(
        /<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>\s*\[([^\]]+)\]/,
      );
      if (arrM) {
        if (arrM[1].length >= 4) twoByte = true;
        const start = parseInt(arrM[1], 16);
        const vals = [...arrM[3].matchAll(/<([0-9a-fA-F]+)>/g)];
        vals.forEach((v, i) => map.set(start + i, hexToUnicode(v[1])));
      }
    }
  }
  return { map, twoByte };
}

function decodePdfLiteral(raw: string): Buffer {
  const bytes: number[] = [];
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (ch === "\\" && i + 1 < raw.length) {
      const next = raw[++i];
      if (next === "n") bytes.push(10);
      else if (next === "r") bytes.push(13);
      else if (next === "t") bytes.push(9);
      else if (next === "b") bytes.push(8);
      else if (next === "f") bytes.push(12);
      else if (/[0-7]/.test(next)) {
        let oct = next;
        if (i + 1 < raw.length && /[0-7]/.test(raw[i + 1])) oct += raw[++i];
        if (i + 1 < raw.length && /[0-7]/.test(raw[i + 1])) oct += raw[++i];
        bytes.push(parseInt(oct, 8) & 0xff);
      } else {
        bytes.push(next.charCodeAt(0) & 0xff);
      }
    } else {
      bytes.push(ch.charCodeAt(0) & 0xff);
    }
  }
  return Buffer.from(bytes);
}

export function extractDigitalPdfText(bytes: Buffer): string {
  const latin1 = bytes.toString("latin1");
  const cmaps = new Map<number, { map: Map<number, string>; twoByte: boolean }>();
  const fontToCmap = new Map<number, number>();
  const fontNameToCmap = new Map<
    string,
    { map: Map<number, string>; twoByte: boolean }
  >();
  const decodedStreams: string[] = [];

  const objRegex = /(\d+)\s+\d+\s+obj\b([\s\S]*?)endobj/g;
  let objMatch: RegExpExecArray | null;
  while ((objMatch = objRegex.exec(latin1)) !== null) {
    const objId = Number(objMatch[1]);
    const body = objMatch[2];
    const toUni = body.match(/\/ToUnicode\s+(\d+)\s+\d+\s+R/);
    if (toUni) fontToCmap.set(objId, Number(toUni[1]));

    const sm = body.match(
      /stream(?:\r\n|\n|\r)([\s\S]*?)(?:\r\n|\n|\r)?endstream/,
    );
    if (sm) {
      let decoded = sm[1];
      try {
        decoded = zlib
          .inflateSync(Buffer.from(sm[1], "latin1"))
          .toString("latin1");
      } catch {}
      if (decoded.includes("beginbfchar") || decoded.includes("beginbfrange")) {
        cmaps.set(objId, parseToUnicodeCmap(decoded));
      } else if (/\)\s*Tj|\]\s*TJ/.test(decoded)) {
        decodedStreams.push(decoded);
      }
    }
  }

  for (const fm of latin1.matchAll(/\/([A-Za-z0-9_+.-]+)\s+(\d+)\s+\d+\s+R/g)) {
    const cmapObjId = fontToCmap.get(Number(fm[2]));
    if (cmapObjId && cmaps.has(cmapObjId)) {
      fontNameToCmap.set(fm[1], cmaps.get(cmapObjId)!);
    }
  }

  if (!decodedStreams.length) {
    for (const m of latin1.matchAll(
      /stream(?:\r\n|\n|\r)([\s\S]*?)(?:\r\n|\n|\r)?endstream/g,
    )) {
      let decoded = m[1];
      try {
        decoded = zlib
          .inflateSync(Buffer.from(m[1], "latin1"))
          .toString("latin1");
      } catch {}
      if (/\)\s*Tj|\]\s*TJ/.test(decoded)) decodedStreams.push(decoded);
    }
  }

  const chunks: string[] = [];
  for (const decoded of decodedStreams) {
    let activeCmap: { map: Map<number, string>; twoByte: boolean } | undefined;
    const tokenRegex =
      /\/([A-Za-z0-9_+.-]+)\s+[\d.]+\s+Tf|\(([^()\\]*(?:\\.[^()\\]*)*)\)\s*Tj|\[([^\]]+)\]\s*TJ/g;
    let tok: RegExpExecArray | null;
    while ((tok = tokenRegex.exec(decoded)) !== null) {
      if (tok[1]) {
        activeCmap = fontNameToCmap.get(tok[1]);
        continue;
      }
      const literals =
        tok[2] !== undefined
          ? [tok[2]]
          : [...tok[3].matchAll(/\(([^()\\]*(?:\\.[^()\\]*)*)\)/g)].map(
              (m) => m[1],
            );
      let line = "";
      for (const lit of literals) {
        const buf = decodePdfLiteral(lit);
        if (activeCmap && activeCmap.map.size > 0) {
          if (activeCmap.twoByte && buf.length >= 2) {
            for (let i = 0; i + 1 < buf.length; i += 2) {
              const code = (buf[i] << 8) | buf[i + 1];
              line += activeCmap.map.get(code) ?? "";
            }
          } else {
            for (const b of buf) {
              line += activeCmap.map.get(b) ?? String.fromCharCode(b);
            }
          }
        } else {
          line += buf.toString("latin1");
        }
      }
      const cleaned = line.trim();
      if (cleaned) chunks.push(cleaned);
    }
  }
  return chunks.join("\n").trim();
}

function parseDigitalPdfGeneric(
  text: string,
  ctx: RestaurantExtractorContext,
): RawExtractedDocument | null {
  if (!text || text.length < 20) return null;

  const clientCifs = new Set(
    ctx.restaurantTax ? [ctx.restaurantTax.toUpperCase()] : [],
  );
  let supplierTax: string | undefined;
  for (const m of text.matchAll(
    /\b([ABCDEFGHJKLMNPQRSUVW]\d{7}[0-9A-J]|\d{8}[A-Z])\b/gi,
  )) {
    const candidate = m[1].toUpperCase();
    if (!clientCifs.has(candidate)) {
      supplierTax = candidate;
      break;
    }
  }

  const dateMatch =
    text.match(/(?:Fecha|FECHA)[^\d]*(\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4})/i) ??
    text.match(/\b(\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4})\b/);
  const numMatch = text.match(
    /(?:N[º°]\s*(?:Albar[aá]n|Factura)|FACTURA|ALBAR[AÁ]N)[:\s#]*([A-Z0-9\/-]{3,20})/i,
  );
  const baseMatch = text.match(
    /(?:Subtotal|Base\s*Imponible|BASE)[:\s]*€?\s*([\d.,]+)\s*€?/i,
  );
  const totMatch = text.match(
    /(?:Total\s*(?:Factura|Albar[aá]n)?|IMPORTE)\s*[:\s]*€?\s*([\d.,]+)\s*€?/i,
  );

  const lines: RawExtractedDocument["lines"] = [];
  for (const rawLine of text.split(/\r?\n/)) {
    const m = rawLine.match(
      /^(.{4,70}?)\s+(\d+(?:[.,]\d+)?)\s+(?:€?\s*(\d+(?:[.,]\d+)?))\s+(?:€?\s*(\d+(?:[.,]\d+)?))?$/,
    );
    if (m && !/Subtotal|Total|Base|I\.V\.A\.|Fecha/i.test(m[1])) {
      lines.push({
        name: m[1].trim(),
        qty: m[2],
        price: m[3],
        printedLineTotal: m[4] ?? null,
      });
    }
  }

  if (!lines.length) return null;

  const matchedSup = supplierTax
    ? ctx.suppliers.find((s) => s.tax.toUpperCase() === supplierTax)
    : undefined;

  return {
    number: numMatch?.[1],
    type: /Factura/i.test(text) ? "Factura" : "Albarán",
    date: dateMatch?.[1],
    supplierName: matchedSup?.name ?? text.split("\n")[0]?.trim(),
    supplierTax,
    printedBase: baseMatch?.[1] ?? null,
    printedTotal: totMatch?.[1] ?? null,
    lines,
  };
}

export async function extractPurchaseDocument(
  parts: UploadedDocPart[],
  ctx: RestaurantExtractorContext,
  fallbackDate = new Date().toISOString().slice(0, 10),
): Promise<ExtractedDocResult> {
  if (!parts.length) {
    throw new Error("No se ha recibido ningún archivo.");
  }

  const status = getVisionStatus();
  const prompt = buildVisionPrompt(ctx);

  if (status.configured) {
    const { rawText, provider, usedModel } = await runVisionJsonPrompt(parts, prompt);
    const raw = parseJsonResponse(rawText);
    return reconcileExtraction(
      raw,
      { suppliers: ctx.suppliers, products: ctx.products },
      provider,
      fallbackDate,
      usedModel,
    );
  }

  for (const part of parts) {
    if (part.mime === "application/pdf") {
      const pdfText = extractDigitalPdfText(part.bytes);
      const parsedPdf = parseDigitalPdfGeneric(pdfText, ctx);
      if (parsedPdf) {
        parsedPdf.extraWarnings = [
          ...(parsedPdf.extraWarnings ?? []),
          "PDF digital leído mediante extracción nativa de texto (configura GEMINI_API_KEY para visión multimodal completa).",
        ];
        return reconcileExtraction(
          parsedPdf,
          { suppliers: ctx.suppliers, products: ctx.products },
          "pdf-text",
          fallbackDate,
        );
      }
      throw new VisionKeyMissingError(
        `El PDF «${part.name}» está escaneado (sin capa de texto) y falta GEMINI_API_KEY en .env.local.`,
      );
    }
  }

  throw new VisionKeyMissingError(
    "No hay clave de Visión IA (GEMINI_API_KEY) configurada en .env.local.",
  );
}
