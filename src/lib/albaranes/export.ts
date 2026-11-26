import * as XLSX from "xlsx";
import JSZip from "jszip";
import type {
  ProductRecord,
  PurchaseDoc,
  RestaurantLocation,
  SupplierRecord,
} from "../gastronova-types";
import {
  dateLabel,
  docTotal,
  lineBase,
  lineTotalWithTax,
  money,
  taxBreakdown,
} from "./calculations";
import { getLocalOriginalFile } from "./file-store";

export function cleanForFilename(s: string): string {
  return (s || "documento")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_|_$/g, "");
}

export function generateAccountingWorkbook(
  docs: PurchaseDoc[],
  suppliers: SupplierRecord[],
  products: ProductRecord[],
  restaurant?: Partial<RestaurantLocation> | null,
): XLSX.WorkBook {
  const supplierMap = new Map(suppliers.map((s) => [s.id, s]));
  const productMap = new Map(products.map((p) => [p.id, p]));

  const headersSheet1 = [
    "Fecha",
    "Nº Documento",
    "Tipo",
    "Proveedor",
    "NIF / CIF",
    "Base Imponible (€)",
    "IVA 4% (€)",
    "IVA 10% (€)",
    "IVA 21% (€)",
    "Total IVA (€)",
    "Total Documento (€)",
    "Estado",
    "Notas / Gestoría",
  ];

  const rowsSheet1: (string | number)[][] = [headersSheet1];
  let sumBase = 0;
  let sumIva4 = 0;
  let sumIva10 = 0;
  let sumIva21 = 0;
  let sumIvaTotal = 0;
  let sumTotal = 0;

  for (const doc of docs) {
    const supp = supplierMap.get(doc.supplier);
    const suppName = supp?.name || doc.supplierNameRaw || doc.supplier;
    const suppTax = supp?.tax || "";
    const b = taxBreakdown(doc);

    const iva4 = b.byRate.find((r) => r.rate === 4)?.tax || 0;
    const iva10 = b.byRate.find((r) => r.rate === 10)?.tax || 0;
    const iva21 = b.byRate.find((r) => r.rate === 21)?.tax || 0;

    sumBase += b.baseTotal;
    sumIva4 += iva4;
    sumIva10 += iva10;
    sumIva21 += iva21;
    sumIvaTotal += b.taxTotal;
    sumTotal += b.total;

    rowsSheet1.push([
      doc.date,
      doc.number,
      doc.type,
      suppName,
      suppTax,
      b.baseTotal,
      iva4,
      iva10,
      iva21,
      b.taxTotal,
      b.total,
      doc.status,
      doc.history[doc.history.length - 1] || "",
    ]);
  }

  rowsSheet1.push([
    "TOTALES",
    `${docs.length} documentos`,
    "",
    "",
    "",
    Number(sumBase.toFixed(2)),
    Number(sumIva4.toFixed(2)),
    Number(sumIva10.toFixed(2)),
    Number(sumIva21.toFixed(2)),
    Number(sumIvaTotal.toFixed(2)),
    Number(sumTotal.toFixed(2)),
    "",
    "",
  ]);

  const rowsSheet2: (string | number)[][] = [
    [
      "Fecha",
      "Nº Documento",
      "Proveedor",
      "SKU",
      "Producto",
      "Categoría",
      "Cantidad",
      "Unidad",
      "Precio Unitario (€)",
      "Dto (%)",
      "IVA (%)",
      "Base (€)",
      "Total c/IVA (€)",
      "Nota",
    ],
  ];

  for (const doc of docs) {
    const supp = supplierMap.get(doc.supplier);
    const suppName = supp?.name || doc.supplierNameRaw || doc.supplier;
    for (const line of doc.lines) {
      const prod = productMap.get(line.product);
      rowsSheet2.push([
        doc.date,
        doc.number,
        suppName,
        prod?.sku || "",
        prod?.name || line.rawName || line.product,
        prod?.category || "Materias primas",
        line.qty,
        line.unit,
        line.price,
        line.discount,
        line.tax,
        lineBase(line),
        lineTotalWithTax(line),
        line.note || "",
      ]);
    }
  }

  const rName = (restaurant?.nombre || "GASTRONOVA RESTAURANTE").toUpperCase();
  const rMeta = `${restaurant?.direccion || "Local principal"} · CIF: ${restaurant?.cif || "Pendiente"}`;

  const rowsSheet3: (string | number)[][] = [
    [`${rName} - LIBRO DE COMPRAS E IVA SOPORTADO`],
    [rMeta],
    [""],
    ["TIPO DE IVA", "BASE IMPONIBLE (€)", "CUOTA IVA SOPORTADO (€)", "TOTAL CON IVA (€)"],
    [
      "Superreducido (4%)",
      Number((sumIva4 > 0 ? sumIva4 / 0.04 : 0).toFixed(2)),
      Number(sumIva4.toFixed(2)),
      Number(((sumIva4 > 0 ? sumIva4 / 0.04 : 0) + sumIva4).toFixed(2)),
    ],
    [
      "Reducido Hostelería/Alimentación (10%)",
      Number((sumIva10 > 0 ? sumIva10 / 0.1 : 0).toFixed(2)),
      Number(sumIva10.toFixed(2)),
      Number(((sumIva10 > 0 ? sumIva10 / 0.1 : 0) + sumIva10).toFixed(2)),
    ],
    [
      "General (21%)",
      Number((sumIva21 > 0 ? sumIva21 / 0.21 : 0).toFixed(2)),
      Number(sumIva21.toFixed(2)),
      Number(((sumIva21 > 0 ? sumIva21 / 0.21 : 0) + sumIva21).toFixed(2)),
    ],
    [
      "TOTAL DEDUCIBLE",
      Number(sumBase.toFixed(2)),
      Number(sumIvaTotal.toFixed(2)),
      Number(sumTotal.toFixed(2)),
    ],
  ];

  const wb = XLSX.utils.book_new();
  const ws1 = XLSX.utils.aoa_to_sheet(rowsSheet1);
  const ws2 = XLSX.utils.aoa_to_sheet(rowsSheet2);
  const ws3 = XLSX.utils.aoa_to_sheet(rowsSheet3);

  ws1["!cols"] = [
    { wch: 12 }, { wch: 18 }, { wch: 12 }, { wch: 28 }, { wch: 14 },
    { wch: 18 }, { wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 16 },
    { wch: 18 }, { wch: 18 }, { wch: 35 },
  ];
  ws2["!cols"] = [
    { wch: 12 }, { wch: 18 }, { wch: 24 }, { wch: 12 }, { wch: 30 },
    { wch: 18 }, { wch: 10 }, { wch: 8 }, { wch: 14 }, { wch: 8 },
    { wch: 10 }, { wch: 16 }, { wch: 16 }, { wch: 24 },
  ];
  ws3["!cols"] = [{ wch: 38 }, { wch: 22 }, { wch: 24 }, { wch: 22 }];

  XLSX.utils.book_append_sheet(wb, ws1, "Facturas y Albaranes");
  XLSX.utils.book_append_sheet(wb, ws2, "Detalle de Productos");
  XLSX.utils.book_append_sheet(wb, ws3, "Resumen IVA Modelo 303");

  return wb;
}

export function downloadAccountingExcel(
  docs: PurchaseDoc[],
  suppliers: SupplierRecord[],
  products: ProductRecord[],
  restaurant?: Partial<RestaurantLocation> | null,
  filenamePrefix = "GastroNova_Compras",
) {
  const wb = generateAccountingWorkbook(docs, suppliers, products, restaurant);
  const stamp = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `${cleanForFilename(filenamePrefix)}_${stamp}.xlsx`);
}

export async function createDocumentsZip(
  docs: PurchaseDoc[],
  suppliers: SupplierRecord[],
  products: ProductRecord[],
  restaurant?: Partial<RestaurantLocation> | null,
): Promise<Blob> {
  const zip = new JSZip();
  const supplierMap = new Map(suppliers.map((s) => [s.id, s]));

  const wb = generateAccountingWorkbook(docs, suppliers, products, restaurant);
  const excelArray = XLSX.write(wb, { bookType: "xlsx", type: "array" });
  zip.file("00_Libro_Compras_y_IVA.xlsx", excelArray);

  const docsFolder = zip.folder("Originales_Adjuntos");
  for (const doc of docs) {
    const suppName = cleanForFilename(
      supplierMap.get(doc.supplier)?.name || doc.supplierNameRaw || doc.supplier,
    );
    const baseName = `${doc.date}_${suppName}_${cleanForFilename(doc.type)}_${cleanForFilename(doc.number)}`;

    if (doc.files?.length) {
      for (let i = 0; i < doc.files.length; i++) {
        const blob = await getLocalOriginalFile(doc.files[i]).catch(() => undefined);
        if (blob) {
          const origName = doc.filenames?.[i] || "";
          const ext = origName.split(".").pop() || (doc.mimes?.[i]?.includes("pdf") ? "pdf" : "jpg");
          const suffix = doc.files.length > 1 ? `_p${i + 1}` : "";
          docsFolder?.file(`${baseName}${suffix}.${ext}`, blob);
        }
      }
    } else if (doc.previewUrls?.length) {
      for (let i = 0; i < doc.previewUrls.length; i++) {
        try {
          const res = await fetch(doc.previewUrls[i]);
          if (res.ok) {
            const blob = await res.blob();
            const ext = doc.previewUrls[i].toLowerCase().endsWith(".pdf") ? "pdf" : "jpg";
            const suffix = doc.previewUrls.length > 1 ? `_p${i + 1}` : "";
            docsFolder?.file(`${baseName}${suffix}.${ext}`, blob);
          }
        } catch {}
      }
    }
  }

  return zip.generateAsync({ type: "blob" });
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function printOfficialAccountingReport(
  docs: PurchaseDoc[],
  suppliers: SupplierRecord[],
  restaurant?: Partial<RestaurantLocation> | null,
) {
  const supplierMap = new Map(suppliers.map((s) => [s.id, s]));
  let sumBase = 0;
  let sumIva = 0;
  let sumTotal = 0;

  const rowsHtml = docs
    .map((d) => {
      const supp = supplierMap.get(d.supplier);
      const b = taxBreakdown(d);
      sumBase += b.baseTotal;
      sumIva += b.taxTotal;
      sumTotal += b.total;
      return `<tr>
        <td>${dateLabel(d.date)}</td>
        <td><strong>${d.number}</strong></td>
        <td>${d.type}</td>
        <td>${supp?.name || d.supplierNameRaw || d.supplier}<br/><small>${supp?.tax || ""}</small></td>
        <td style="text-align:right">${money(b.baseTotal)}</td>
        <td style="text-align:right">${money(b.taxTotal)}</td>
        <td style="text-align:right"><strong>${money(b.total)}</strong></td>
        <td>${d.status}</td>
      </tr>`;
    })
    .join("");

  const html = `<!doctype html>
  <html lang="es">
    <head>
      <meta charset="utf-8" />
      <title>Libro de Compras · ${restaurant?.nombre || "GastroNova"}</title>
      <style>
        body { font-family: Inter, -apple-system, sans-serif; color: #18181B; margin: 28px; }
        h1 { font-size: 20px; margin: 0 0 4px; color: #183B6B; }
        p { margin: 0 0 16px; color: #52525B; font-size: 13px; }
        table { width: 100%; border-collapse: collapse; font-size: 12px; }
        th, td { padding: 8px 10px; border-bottom: 1px solid #E5E7EB; text-align: left; }
        th { background: #FBFBFA; font-weight: 600; color: #52525B; }
        tfoot td { font-weight: 700; border-top: 2px solid #183B6B; background: #F8FAFC; }
      </style>
    </head>
    <body>
      <h1>${restaurant?.nombre || "GastroNova"} · Libro Oficial de Compras e IVA Soportado</h1>
      <p>CIF: ${restaurant?.cif || "N/D"} · ${restaurant?.direccion || ""} · Emitido: ${new Date().toLocaleDateString("es-ES")}</p>
      <table>
        <thead>
          <tr>
            <th>Fecha</th><th>Documento</th><th>Tipo</th><th>Proveedor</th>
            <th style="text-align:right">Base Imp.</th><th style="text-align:right">IVA</th>
            <th style="text-align:right">Total</th><th>Estado</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
        <tfoot>
          <tr>
            <td colspan="4">TOTAL (${docs.length} documentos)</td>
            <td style="text-align:right">${money(sumBase)}</td>
            <td style="text-align:right">${money(sumIva)}</td>
            <td style="text-align:right">${money(sumTotal)}</td>
            <td></td>
          </tr>
        </tfoot>
      </table>
    </body>
  </html>`;

  const w = window.open("", "_blank");
  if (!w) return;
  w.document.write(html);
  w.document.close();
  w.focus();
  setTimeout(() => w.print(), 250);
}
