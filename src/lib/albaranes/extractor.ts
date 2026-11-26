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
  const geminiModel = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";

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

function buildVisionPrompt(
  ctx: RestaurantExtractorContext,
  options?: { singleDocMode?: boolean; fileName?: string },
): string {
  const suppliersList = ctx.suppliers.length
    ? ctx.suppliers.map((s) => `- ${s.name} (CIF: ${s.tax || "N/D"})`).join("\n")
    : "- (Catálogo de proveedores aún vacío: extrae el nombre comercial y CIF del emisor del documento)";
  const productsList = ctx.products.length
    ? ctx.products
        .slice(0, 80)
        .map((p) => `- [${p.sku ?? p.id}] ${p.name} (${p.unit}, IVA ${p.tax}%)`)
        .join("\n")
    : "- (Catálogo de materias primas aún vacío: extrae nombre exacto, unidad e IVA)";

  const nifNote = ctx.restaurantTax
    ? ` (NIF cliente: ${ctx.restaurantTax}, NO confundir el CIF del cliente con el CIF del proveedor emisor)`
    : "";

  const scopeInstruction = options?.singleDocMode
    ? `ALCANCE DE ESTE ARCHIVO (${options.fileName || "documento"}): Estás leyendo UN archivo concreto. NO omitas ninguna línea ni resumas tablas. Si este archivo contiene varias páginas del mismo documento, únelo en un único objeto. SOLO devuelve un array de varios objetos si dentro del mismo PDF hay albaranes o facturas claramente distintos con diferente número o proveedor.`
    : `ALCANCE MULTIPÁGINA: Todas las imágenes adjuntas forman parte de un único documento continuo (varias páginas). Extrae TODAS las líneas de TODAS las páginas en orden sin omitir ni una sola fila, y unifícalas en un único objeto con la Base Imponible y Total impresos en el pie final.`;

  return `Eres el motor OCR y contable de precisión milimétrica del restaurante "${ctx.restaurantName}"${nifNote}.
Extrae TODOS los datos fiscales y TODAS las líneas de producto del albarán o factura adjunto (puede estar inclinado, rotado 90°, ser foto de móvil o PDF escaneado).

${scopeInstruction}

REGLAS CRÍTICAS DE EXTRACCIÓN AL MILÍMETRO:
1. PROHIBIDO OMITIR LÍNEAS: Lee cada fila desde la primera hasta la última, incluidas páginas de continuación, cargos pequeños ("ALBARAN 1,00 €", portes, envases, punto verde) y descuentos globales.
2. DEDUPLICACIÓN: Si una misma página muestra copia doble idéntica arriba y abajo ("RECIBÍ CONFORME" + "COPIA PARA EL CLIENTE"), extrae las líneas UNA SOLA VEZ.
3. COLUMNAS DE CANTIDAD, PESO, BULTOS Y PRECIO (MAKRO / MAYORISTAS ESPAÑOLES):
   - En facturas de hostelería suele haber columnas de Bultos/Uds, Contenido, Peso Neto (kg), Precio Tarifa, Dto %, Importe Neto e IVA.
   - Comprueba SIEMPRE la igualdad matemática de CADA línea antes de escribir el JSON:
     qty * price * (1 - discount / 100) ≈ printedLineTotal (Importe Neto / Base línea antes de IVA).
   - Si el importe impreso resulta de multiplicar el Peso Neto (ej. 5,400 kg) × Precio/kg, usa "qty": 5.4 y "unit": "kg". Si resulta de multiplicar Bultos/Unidades (ej. 10 uds) × Precio/ud (8,77 €), usa "qty": 10 y "unit": "ud".
   - Usa hasta 3 decimales en "qty" (ej. 2.724) y hasta 4 decimales en "price" si la tarifa lo requiere.
4. CANTIDADES FRACCIONADAS: Si una cantidad impresa dice "2,724/5" o "6,45/6,65", usa SIEMPRE el número entregado (el primero: 2.724 o 6.45) en "qty".
5. PAPEL ROTADO / MATRICIAL: No confundas la columna Lote / Caducidad (ej. "10022027") con la columna Precio o Cantidad.
6. DESCUENTOS Y PROMOS: Lee el porcentaje de descuento aunque no lleve "%". Si una fila tiene coste 0 (bonificación/obsequio), inclúyela con "price": 0, "printedLineTotal": 0 y nota "Bonificación".
7. VERIFICACIÓN DE CUADRE OBLIGATORIA: Suma mentalmente la base de todas tus líneas extraídas + el IVA por tramos (4%, 10%, 21%, 0%, 5%) y asegúrate de que coincida con "printedBase" y "printedTotal" del pie del documento. Si falta algún céntimo o euro, relee las líneas por si omitiste alguna fila o confundiste "Importe" con "Precio".
8. PROVEEDOR REAL EMISOR: Lee el logotipo, razón social y CIF/NIF de QUIEN EMITE la factura o albarán ("supplierName", "supplierTax"). Nunca pongas al restaurante cliente como proveedor.
9. SERVICIOS / SUMINISTROS: Si es luz, agua, alquiler o SaaS (Vercel, Iberdrola, etc.), extrae cada concepto con "qty": 1, "unit": "srv", "price": importe neto y su IVA real (0% si es inversión sujeto pasivo / extranjero). Fecha SIEMPRE en YYYY-MM-DD.

Proveedores conocidos del restaurante:
${suppliersList}

Muestra de materias primas frecuentes en catálogo:
${productsList}

Devuelve ÚNICAMENTE JSON válido (un objeto, o array de objetos si un PDF trae múltiples documentos independientes), sin markdown ni texto extra:
{
  "number": "string",
  "type": "Albarán" | "Factura" | "Abono",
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
      "qty": number,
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

function parseJsonResponseList(text: string): RawExtractedDocument[] {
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
    return parsed.map((doc) => normalizeRawDocument(doc));
  }

  if (parsed && typeof parsed === "object") {
    const list =
      (parsed as any).documents ||
      (parsed as any).albaranes ||
      (parsed as any).facturas;
    if (Array.isArray(list) && list.length > 0) {
      return list.map((doc: any) => normalizeRawDocument(doc));
    }
  }

  return [normalizeRawDocument(parsed)];
}

function mergeRawDocuments(docs: RawExtractedDocument[]): RawExtractedDocument {
  if (docs.length === 1) return docs[0];
  const primary = docs[0];
  const docNumbers = [
    ...new Set(docs.map((d) => String(d.number || "").trim()).filter(Boolean)),
  ];
  const suppliers = [
    ...new Set(
      docs.map((d) => String(d.supplierName || "").trim()).filter(Boolean),
    ),
  ];
  const allLines = docs.flatMap((d) => d.lines || []);
  const allNotes = docs.flatMap((d) => d.ignoredNotes || []);
  let sumBase = 0;
  let sumTotal = 0;
  let hasBase = false;
  let hasTotal = false;

  for (const d of docs) {
    if (typeof d.printedBase === "number" && !isNaN(d.printedBase)) {
      sumBase += d.printedBase;
      hasBase = true;
    }
    if (typeof d.printedTotal === "number" && !isNaN(d.printedTotal)) {
      sumTotal += d.printedTotal;
      hasTotal = true;
    }
  }

  return {
    ...primary,
    number: docNumbers.join(" + ") || primary.number,
    supplierName: suppliers.length === 1 ? suppliers[0] : primary.supplierName,
    printedBase: hasBase ? Number(sumBase.toFixed(2)) : primary.printedBase,
    printedTotal: hasTotal ? Number(sumTotal.toFixed(2)) : primary.printedTotal,
    ignoredNotes: allNotes,
    lines: allLines,
  };
}

async function callGeminiVisionText(
  parts: UploadedDocPart[],
  prompt: string,
  apiKey: string,
  model: string,
): Promise<{ rawText: string; usedModel: string }> {
  const candidates = [
    ...new Set([model, "gemini-2.5-flash", "gemini-flash-latest"]),
  ];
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
          maxOutputTokens: 8192,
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

async function extractSingleFileGroup(
  fileParts: UploadedDocPart[],
  sourceFileIndexes: number[],
  ctx: RestaurantExtractorContext,
  fallbackDate: string,
  singleDocMode: boolean,
): Promise<ExtractedDocResult[]> {
  const status = getVisionStatus();
  const prompt = buildVisionPrompt(ctx, {
    singleDocMode,
    fileName: fileParts.map((p) => p.name).join(", "),
  });

  if (status.configured) {
    const { rawText, provider, usedModel } = await runVisionJsonPrompt(
      fileParts,
      prompt,
    );
    const parsedDocs = parseJsonResponseList(rawText);
    const docsToReconcile = singleDocMode
      ? parsedDocs
      : [mergeRawDocuments(parsedDocs)];

    return docsToReconcile.map((raw) => {
      const reconciled = reconcileExtraction(
        raw,
        { suppliers: ctx.suppliers, products: ctx.products },
        provider,
        fallbackDate,
        usedModel,
      );
      return {
        ...reconciled,
        sourceFileIndexes,
      };
    });
  }

  for (const part of fileParts) {
    if (part.mime === "application/pdf") {
      const pdfText = extractDigitalPdfText(part.bytes);
      const parsedPdf = parseDigitalPdfGeneric(pdfText, ctx);
      if (parsedPdf) {
        parsedPdf.extraWarnings = [
          ...(parsedPdf.extraWarnings ?? []),
          "PDF digital leído mediante extracción nativa de texto (configura GEMINI_API_KEY para visión multimodal completa).",
        ];
        const reconciled = reconcileExtraction(
          parsedPdf,
          { suppliers: ctx.suppliers, products: ctx.products },
          "pdf-text",
          fallbackDate,
        );
        return [{ ...reconciled, sourceFileIndexes }];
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

/**
 * Extracts one or more purchase documents.
 * In "separate" mode (default), every uploaded file gets its own dedicated Vision call
 * and maps strictly 1:1 to its own supplier, number, lines, totals, and source file.
 * In "combined" mode, all uploaded files are treated as pages of a single document.
 */
export async function extractPurchaseDocuments(
  parts: UploadedDocPart[],
  ctx: RestaurantExtractorContext,
  options?: {
    mode?: "separate" | "combined";
    fallbackDate?: string;
  },
): Promise<ExtractedDocResult[]> {
  if (!parts.length) {
    throw new Error("No se ha recibido ningún archivo.");
  }

  const mode = options?.mode ?? "separate";
  const fallbackDate = options?.fallbackDate ?? new Date().toISOString().slice(0, 10);

  if (mode === "combined" || parts.length === 1) {
    return extractSingleFileGroup(
      parts,
      parts.map((_, idx) => idx),
      ctx,
      fallbackDate,
      parts.length === 1,
    );
  }

  const perFileResults = await Promise.all(
    parts.map((part, fileIdx) =>
      extractSingleFileGroup([part], [fileIdx], ctx, fallbackDate, true),
    ),
  );

  return perFileResults.flat();
}

export async function extractPurchaseDocument(
  parts: UploadedDocPart[],
  ctx: RestaurantExtractorContext,
  fallbackDate = new Date().toISOString().slice(0, 10),
): Promise<ExtractedDocResult> {
  const docs = await extractPurchaseDocuments(parts, ctx, {
    mode: "combined",
    fallbackDate,
  });
  return docs[0];
}
