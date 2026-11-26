import { matchProduct, matchSupplier } from "@/lib/albaranes/reconcile";
import { canonicalUnit, normalizedQty } from "@/lib/albaranes/calculations";
import {
  PRODUCT_CATEGORIES,
  SUPPLIER_CATEGORIES,
  type DocLine,
  type ProductRecord,
  type PurchaseDoc,
  type RestaurantOperationsState,
  type SupplierRecord,
} from "@/lib/gastronova-types";

/** Infer a standard product family from OCR line text when creating catalog items automatically. */
export function inferProductCategory(
  name: string,
  supplierCategory?: string,
): string {
  const s = (name || "").toLowerCase();
  if (/gamba|langostino|pulpo|calamar|sepia|mejillon|mejillón|almeja|bogavante|cigala|berberecho|navaja|ostra/.test(s)) {
    return "Mariscos";
  }
  if (/merluza|salmón|salmon|bacalao|rape|lubina|dorada|atún|atun|rodaballo|lenguado|boqueron|sardina/.test(s)) {
    return "Pescados";
  }
  if (/ternera|solomillo|entrecot|chuleton|chuletón|pollo|cerdo|secreto|iberic|ibéric|jamón|jamon|lomo|hamburguesa|carne|cordero/.test(s)) {
    return "Carnes y Preparados";
  }
  if (/tomate|cebolla|patata|lechuga|pimiento|limón|limon|lima|aguacate|ajo|perejil|cilantro|calabacin|zanahoria|seta|champiñon|fruta|verdura/.test(s)) {
    return "Huerta y Cítricos";
  }
  if (/leche|nata|mantequilla|queso|yogur|huevo|mozzarella|parmesano|burrata/.test(s)) {
    return "Lácteos y Huevos";
  }
  if (/vino|cava|champagne|ginebra|ron|whisky|vodka|tequila|vermut|licor|mezcal|rioja|ribera|albariño|verdejo/.test(s)) {
    return "Bodega y Destilados";
  }
  if (/agua|coca|fanta|sprite|tonica|tónica|cerveza|refresco|zumo|cafe|café|infusion|te |té /.test(s)) {
    return "Bebidas y Mezcladores";
  }
  if (/bolsa|papel|servilleta|envase|tapa|vaso|film|aluminio|caja|mantel|guante/.test(s)) {
    return "Packaging y Desechables";
  }
  if (/detergente|lejia|lejía|lavavajillas|desengrasante|abrillantador|jabon|jabón|bayeta|estropajo/.test(s)) {
    return "Limpieza y No Comestible";
  }
  if (/vercel|stripe|iberdrola|endesa|naturgy|vodafone|movistar|alquiler|renta|suscripcion|suscripción|pro |observability|servicio|portes|transporte|software|gestoria|gestoría/.test(s)) {
    return "Servicios y Cargos";
  }
  if (supplierCategory && (PRODUCT_CATEGORIES as readonly string[]).includes(supplierCategory)) {
    return supplierCategory;
  }
  return "Secos y Despensa";
}

/** Infer a supplier category from commercial name and its document lines. */
export function inferSupplierCategory(
  supplierName: string,
  lineNames: string[],
): string {
  const joined = `${supplierName} ${lineNames.join(" ")}`.toLowerCase();
  if (/makro|cash|costco|alcampo|carrefour|metro/.test(joined)) return "Cash & Carry / Multigama";
  if (/marisc|pescad/.test(joined)) return "Pescados y Mariscos";
  if (/carnic|matadero|ganad/.test(joined)) return "Carnes y Aves";
  if (/frut|huerta|verdur/.test(joined)) return "Huerta y Frescos";
  if (/bodega|vinos|estrella|mahou|heineken|damm|distribuciones de bebidas/.test(joined)) {
    return "Bebidas y Mezcladores";
  }
  if (/vercel|iberdrola|endesa|vodafone|telefónica|movistar|saas|energ/.test(joined)) {
    return "Servicios y Suministros";
  }
  return SUPPLIER_CATEGORIES[7]; // Cash & Carry / Multigama fallback
}

export interface PersistBatchResult {
  savedDocs: PurchaseDoc[];
  createdSuppliersCount: number;
  createdProductsCount: number;
  updatedProductsCount: number;
}

/**
 * Persists one or many documents. When status becomes "Validado" or "Pagado",
 * automatically creates missing suppliers, creates unmatched products in the catalog,
 * appends OCR aliases, updates stock on first validation, and links real database IDs.
 */
export async function persistValidatedDocuments(params: {
  docs: PurchaseDoc[];
  nextStatus: PurchaseDoc["status"];
  ops: Pick<RestaurantOperationsState, "suppliers" | "products" | "documents">;
  staffName: string;
  upsertSupplier: (supplier: SupplierRecord) => Promise<SupplierRecord>;
  upsertProduct: (product: ProductRecord) => Promise<ProductRecord>;
  saveDocument: (doc: PurchaseDoc) => Promise<PurchaseDoc>;
}): Promise<PersistBatchResult> {
  const {
    docs,
    nextStatus,
    ops,
    staffName,
    upsertSupplier,
    upsertProduct,
    saveDocument,
  } = params;

  const syncCatalog = nextStatus === "Validado" || nextStatus === "Pagado";
  const workingSuppliers = [...ops.suppliers];
  const workingProducts = [...ops.products];

  let createdSuppliersCount = 0;
  let createdProductsCount = 0;
  let updatedProductsCount = 0;
  const savedDocs: PurchaseDoc[] = [];

  for (const originalDoc of docs) {
    const existingStoredDoc = ops.documents.find((d) => d.id === originalDoc.id);
    const wasAlreadyValidated =
      existingStoredDoc?.status === "Validado" ||
      existingStoredDoc?.status === "Pagado";

    let resolvedSupplierId = originalDoc.supplier;
    let resolvedSupplierCat: string | undefined = workingSuppliers.find(
      (s) => s.id === resolvedSupplierId,
    )?.category;

    if (syncCatalog) {
      const hasValidSupplier = workingSuppliers.some(
        (s) => s.id === resolvedSupplierId,
      );

      if (!hasValidSupplier) {
        const rawSupName =
          originalDoc.supplierNameRaw?.trim() ||
          (resolvedSupplierId.startsWith("new:")
            ? resolvedSupplierId.slice(4).trim()
            : "");

        if (rawSupName) {
          const existingMatch = matchSupplier(
            rawSupName,
            originalDoc.supplierTaxRaw,
            workingSuppliers,
          );

          if (existingMatch.supplier) {
            resolvedSupplierId = existingMatch.supplier.id;
            resolvedSupplierCat = existingMatch.supplier.category;
          } else {
            const supCategory = inferSupplierCategory(
              rawSupName,
              originalDoc.lines.map((l) => l.rawName || ""),
            );
            const createdSup = await upsertSupplier({
              id: `sup-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
              name: rawSupName,
              legal: rawSupName,
              tax: originalDoc.supplierTaxRaw || "",
              phone: "",
              email: "",
              category: supCategory,
              contact: "",
              terms: "30 días",
              notes: `Alta automática al validar ${originalDoc.type} ${originalDoc.number}.`,
              active: true,
            });
            workingSuppliers.unshift(createdSup);
            resolvedSupplierId = createdSup.id;
            resolvedSupplierCat = createdSup.category;
            createdSuppliersCount++;
          }
        }
      }

      const nextLines: DocLine[] = [];
      for (const line of originalDoc.lines) {
        const cleanRawName = (line.rawName || "").trim();
        let prodId = line.product;
        let matchedProd = workingProducts.find((p) => p.id === prodId) ?? null;

        if (!matchedProd && cleanRawName) {
          const hit = matchProduct(undefined, cleanRawName, workingProducts);
          if (hit.product) {
            matchedProd = hit.product;
            prodId = hit.product.id;
          }
        }

        if (!matchedProd && cleanRawName) {
          const unit = canonicalUnit(line.unit || "ud") || "ud";
          const isService = unit === "srv" || /servicios/i.test(inferProductCategory(cleanRawName, resolvedSupplierCat));
          const initialStock = !isService ? Math.max(0, Number(line.qty) || 0) : 0;

          const createdProd = await upsertProduct({
            id: `prod-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
            sku: undefined,
            name: cleanRawName,
            aliases: [cleanRawName],
            category: inferProductCategory(cleanRawName, resolvedSupplierCat),
            unit,
            location: isService ? "General" : "Almacén",
            min: 0,
            stock: initialStock,
            tax: Number.isFinite(line.tax) ? line.tax : 10,
            updated: originalDoc.date || new Date().toISOString().slice(0, 10),
          });
          workingProducts.unshift(createdProd);
          prodId = createdProd.id;
          createdProductsCount++;
        } else if (matchedProd) {
          const aliases = Array.isArray(matchedProd.aliases)
            ? [...matchedProd.aliases]
            : [];
          const hasAlias =
            !cleanRawName ||
            matchedProd.name.toLowerCase() === cleanRawName.toLowerCase() ||
            aliases.some((a) => a.toLowerCase() === cleanRawName.toLowerCase());

          let nextStock = matchedProd.stock;
          let stockChanged = false;
          if (!wasAlreadyValidated) {
            const deltaQty =
              normalizedQty(
                Number(line.qty) || 0,
                line.unit || matchedProd.unit,
                matchedProd.unit,
                matchedProd,
              ) ?? (Number(line.qty) || 0);
            if (deltaQty > 0 && matchedProd.unit !== "srv") {
              nextStock = Number((matchedProd.stock + deltaQty).toFixed(3));
              stockChanged = true;
            }
          }

          if (!hasAlias || stockChanged) {
            const nextAliases = !hasAlias && cleanRawName ? [...aliases, cleanRawName] : aliases;
            const updatedProd = await upsertProduct({
              ...matchedProd,
              aliases: nextAliases,
              stock: nextStock,
              updated: originalDoc.date || new Date().toISOString().slice(0, 10),
            });
            const idx = workingProducts.findIndex((p) => p.id === matchedProd!.id);
            if (idx >= 0) workingProducts[idx] = updatedProd;
            updatedProductsCount++;
          }
        }

        nextLines.push({
          ...line,
          product: prodId,
        });
      }

      const savedDoc = await saveDocument({
        ...originalDoc,
        number: originalDoc.number.trim() || "S/N",
        supplier: resolvedSupplierId,
        lines: nextLines,
        status: nextStatus,
        history: [
          ...originalDoc.history,
          `${staffName} · ${nextStatus} (catálogo sincronizado)`,
        ],
      });
      savedDocs.push(savedDoc);
    } else {
      const savedDoc = await saveDocument({
        ...originalDoc,
        number: originalDoc.number.trim() || "S/N",
        status: nextStatus,
        history: [...originalDoc.history, `${staffName} · ${nextStatus}`],
      });
      savedDocs.push(savedDoc);
    }
  }

  return {
    savedDocs,
    createdSuppliersCount,
    createdProductsCount,
    updatedProductsCount,
  };
}
