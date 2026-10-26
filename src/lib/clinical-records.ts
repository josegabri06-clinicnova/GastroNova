/**
 * Servicio Central de Historial Clínico, Odontograma, Mapa Corporal y Facturación de Pacientes
 * Proporciona persistencia híbrida (Dental + Estética / Fisio / Médica) en Supabase
 */

import { supabase } from "./supabase";

export interface PatientMedicalAlerts {
  alergias: string[];
  enfermedades: string[];
  medicacion: string[];
  fumador: boolean;
  embarazo: boolean;
  grupo_sanguineo?: string;
  observaciones_urgentes?: string;
}

export interface ClinicalNote {
  id: string;
  fecha: string;
  doctor_nombre: string;
  especialidad?: string;
  motivo_consulta: string;
  diagnostico: string;
  tratamiento_realizado: string;
  prescripcion?: string;
  proxima_cita?: string;
}

export type ToothCondition =
  | "sano"
  | "caries"
  | "obturacion"
  | "endodoncia"
  | "corona"
  | "implante"
  | "ausente"
  | "extraccion"
  | "protesis";

export interface ToothData {
  pieza: number;
  caras: {
    O?: ToothCondition; // Oclusal
    V?: ToothCondition; // Vestibular
    L?: ToothCondition; // Lingual / Palatina
    M?: ToothCondition; // Mesial
    D?: ToothCondition; // Distal
  };
  estado_general: ToothCondition;
  notas?: string;
  tratamiento_previsto?: string;
  precio_estimado?: number;
}

export interface BodyZoneTreatment {
  id: string;
  zona_id: string;
  zona_nombre: string;
  categoria: "estetica" | "fisioterapia" | "medicina";
  tratamiento: string;
  sesiones_totales: number;
  sesiones_completadas: number;
  intensidad_dolor?: number; // 0 a 10 (EVA)
  notas?: string;
  fecha_inicio: string;
  fecha_ultima?: string;
  activo: boolean;
}

export interface PatientDocumentInvoice {
  id: string;
  id_factura?: number;
  id_cliente: number;
  tipo: "factura" | "presupuesto" | "consentimiento" | "receta" | "radiografia" | "otro";
  titulo: string;
  numero_factura?: string;
  importe?: number;
  estado_pago?: "pagada" | "pendiente" | "borrador";
  metodo_pago?: "efectivo" | "tarjeta" | "transferencia" | "financiacion" | "otro";
  url: string;
  fecha: string;
  archivo_nombre: string;
  notas?: string;
}

export interface PatientClinicalRecord {
  id_cliente: number;
  alertas: PatientMedicalAlerts;
  evolutivos: ClinicalNote[];
  odontograma: Record<number, ToothData>;
  zonas_corporales: BodyZoneTreatment[];
  updated_at: string;
}

const DEFAULT_ALERTS: PatientMedicalAlerts = {
  alergias: [],
  enfermedades: [],
  medicacion: [],
  fumador: false,
  embarazo: false,
  grupo_sanguineo: "",
  observaciones_urgentes: "",
};

/**
 * Obtiene el expediente clínico completo del paciente (alertas, notas, odontograma, mapa corporal)
 */
export async function getPatientClinicalRecord(
  patientId: number | string
): Promise<PatientClinicalRecord> {
  const defaultRecord: PatientClinicalRecord = {
    id_cliente: Number(patientId),
    alertas: { ...DEFAULT_ALERTS },
    evolutivos: [],
    odontograma: {},
    zonas_corporales: [],
    updated_at: new Date().toISOString(),
  };

  if (!supabase || !patientId) return defaultRecord;

  try {
    const key = `paciente_expediente_${patientId}`;
    const { data, error } = await supabase
      .from("configuracion_app")
      .select("valor")
      .eq("clave", key)
      .maybeSingle();

    if (!error && data?.valor) {
      try {
        const parsed = JSON.parse(data.valor);
        return {
          id_cliente: Number(patientId),
          alertas: parsed.alertas || { ...DEFAULT_ALERTS },
          evolutivos: Array.isArray(parsed.evolutivos) ? parsed.evolutivos : [],
          odontograma: parsed.odontograma || {},
          zonas_corporales: Array.isArray(parsed.zonas_corporales)
            ? parsed.zonas_corporales
            : [],
          updated_at: parsed.updated_at || new Date().toISOString(),
        };
      } catch (pErr) {
        console.warn("[ClinicalRecords] Error parseando expediente clínico:", pErr);
      }
    }
  } catch (err) {
    console.error("[ClinicalRecords] Error cargando expediente:", err);
  }

  return defaultRecord;
}

/**
 * Guarda o actualiza el expediente clínico completo en Supabase
 */
export async function savePatientClinicalRecord(
  record: PatientClinicalRecord
): Promise<boolean> {
  if (!supabase || !record.id_cliente) return false;

  try {
    const key = `paciente_expediente_${record.id_cliente}`;
    const payload = {
      ...record,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase.from("configuracion_app").upsert(
      {
        clave: key,
        valor: JSON.stringify(payload),
      },
      { onConflict: "clave" }
    );

    if (error) {
      console.error("[ClinicalRecords] Error guardando expediente clínico:", error);
      return false;
    }
    return true;
  } catch (err) {
    console.error("[ClinicalRecords] Excepción guardando expediente:", err);
    return false;
  }
}

/**
 * Añade una nota de evolución clínica cronológica firmada
 */
export async function addClinicalNote(
  patientId: number | string,
  note: Omit<ClinicalNote, "id" | "fecha">
): Promise<ClinicalNote | null> {
  const current = await getPatientClinicalRecord(patientId);
  const newNote: ClinicalNote = {
    ...note,
    id: `note_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    fecha: new Date().toISOString(),
  };

  current.evolutivos.unshift(newNote); // Más reciente primero
  const ok = await savePatientClinicalRecord(current);
  return ok ? newNote : null;
}

/**
 * Actualiza las alertas médicas críticas del paciente
 */
export async function updatePatientAlerts(
  patientId: number | string,
  alertas: Partial<PatientMedicalAlerts>
): Promise<boolean> {
  const current = await getPatientClinicalRecord(patientId);
  current.alertas = {
    ...current.alertas,
    ...alertas,
  };
  return await savePatientClinicalRecord(current);
}

/**
 * Actualiza una pieza del odontograma dental
 */
export async function updateToothData(
  patientId: number | string,
  tooth: ToothData
): Promise<boolean> {
  const current = await getPatientClinicalRecord(patientId);
  current.odontograma[tooth.pieza] = tooth;
  return await savePatientClinicalRecord(current);
}

/**
 * Actualiza o añade una zona de tratamiento corporal (Estética / Fisio)
 */
export async function upsertBodyZoneTreatment(
  patientId: number | string,
  zone: BodyZoneTreatment
): Promise<boolean> {
  const current = await getPatientClinicalRecord(patientId);
  const existingIdx = current.zonas_corporales.findIndex((z) => z.id === zone.id);
  if (existingIdx >= 0) {
    current.zonas_corporales[existingIdx] = zone;
  } else {
    current.zonas_corporales.unshift(zone);
  }
  return await savePatientClinicalRecord(current);
}

/**
 * Obtiene todas las facturas y documentos asociados a un paciente
 * Combina la tabla 'facturas' y los documentos adicionales en 'configuracion_app'
 */
export async function getPatientDocumentsAndInvoices(
  patientId: number | string,
  patientName?: string,
  patientPhone?: string
): Promise<PatientDocumentInvoice[]> {
  const documents: PatientDocumentInvoice[] = [];
  if (!supabase || !patientId) return documents;

  try {
    // 1. Consultar facturas oficiales en tabla 'facturas'
    let facturasQuery = supabase
      .from("facturas")
      .select("*")
      .order("created_at", { ascending: false });

    if (patientName) {
      facturasQuery = facturasQuery.ilike("cliente_nombre", `%${patientName.trim()}%`);
    }

    const { data: facturasData, error: fError } = await facturasQuery;

    if (!fError && facturasData) {
      facturasData.forEach((f) => {
        documents.push({
          id: `factura_${f.id_factura}`,
          id_factura: f.id_factura,
          id_cliente: Number(patientId),
          tipo: "factura",
          titulo: f.concepto || `Factura ${f.numero_factura || `#${f.id_factura}`}`,
          numero_factura: f.numero_factura || `F-${f.id_factura}`,
          importe: f.total ? Number(f.total) : undefined,
          estado_pago: (f.estado?.toLowerCase() as any) || "pendiente",
          metodo_pago: (f.metodo_pago?.toLowerCase() as any) || "tarjeta",
          url: f.pdf_url || "",
          fecha: f.fecha_emision || f.created_at || new Date().toISOString(),
          archivo_nombre: f.pdf_url ? f.pdf_url.split("/").pop() || "factura.pdf" : "factura.pdf",
          notas: f.notas || undefined,
        });
      });
    }

    // 2. Consultar documentos adicionales del paciente en 'configuracion_app'
    const docsKey = `paciente_docs_${patientId}`;
    const { data: docsData } = await supabase
      .from("configuracion_app")
      .select("valor")
      .eq("clave", docsKey)
      .maybeSingle();

    if (docsData?.valor) {
      try {
        const extraDocs: PatientDocumentInvoice[] = JSON.parse(docsData.valor);
        if (Array.isArray(extraDocs)) {
          extraDocs.forEach((d) => {
            // Evitar duplicar facturas ya listadas
            if (!documents.some((existing) => existing.id === d.id || existing.url === d.url)) {
              documents.push(d);
            }
          });
        }
      } catch (e) {
        console.warn("[ClinicalRecords] Error parseando documentos adicionales:", e);
      }
    }
  } catch (err) {
    console.error("[ClinicalRecords] Error obteniendo facturas del paciente:", err);
  }

  // Ordenar por fecha descendente
  return documents.sort(
    (a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime()
  );
}

/**
 * Sube un archivo a Supabase Storage y registra la factura o documento en el expediente del paciente
 */
export async function uploadAndRegisterPatientDocument({
  file,
  patientId,
  patientName,
  patientNif,
  tipo = "factura",
  titulo,
  numeroFactura,
  importe,
  estadoPago = "pagada",
  metodoPago = "tarjeta",
  notas,
  clinicId = 1,
}: {
  file: File;
  patientId: number | string;
  patientName: string;
  patientNif?: string;
  tipo?: PatientDocumentInvoice["tipo"];
  titulo: string;
  numeroFactura?: string;
  importe?: number;
  estadoPago?: "pagada" | "pendiente" | "borrador";
  metodoPago?: "efectivo" | "tarjeta" | "transferencia" | "financiacion" | "otro";
  notas?: string;
  clinicId?: number;
}): Promise<{ success: boolean; document?: PatientDocumentInvoice; error?: string }> {
  if (!supabase) return { success: false, error: "Sin conexión a Supabase" };

  try {
    // 1. Subida a Supabase Storage (bucket 'facturas')
    const fileExt = file.name.split(".").pop() || "pdf";
    const cleanFileName = `paciente_${patientId}_${Date.now()}.${fileExt}`;
    const filePath = `pacientes/${patientId}/${cleanFileName}`;

    const { error: uploadError } = await supabase.storage
      .from("facturas")
      .upload(filePath, file, {
        contentType: file.type || "application/pdf",
        upsert: true,
      });

    if (uploadError) {
      console.error("[ClinicalRecords] Error subiendo archivo a Storage:", uploadError);
      return { success: false, error: uploadError.message };
    }

    const { data: pubData } = supabase.storage.from("facturas").getPublicUrl(filePath);
    const publicUrl = pubData.publicUrl;

    const numFac =
      numeroFactura ||
      `F-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    // 2. Si es de tipo factura, registrarla también en la tabla 'facturas' oficial
    let createdFacturaId: number | undefined;

    if (tipo === "factura") {
      const totalAmount = importe !== undefined ? Number(importe) : 0;
      const baseImponible = Number((totalAmount / 1.21).toFixed(2));
      const iva = Number((totalAmount - baseImponible).toFixed(2));

      const { data: fData, error: fError } = await supabase
        .from("facturas")
        .insert({
          id_clinica: clinicId,
          numero_factura: numFac,
          fecha_emision: new Date().toISOString().split("T")[0],
          cliente_nombre: patientName,
          cliente_nif: patientNif || null,
          concepto: titulo,
          base_imponible: baseImponible,
          tipo_iva: 21,
          importe_iva: iva,
          total: totalAmount,
          estado: estadoPago === "pagada" ? "pagada" : "pendiente",
          metodo_pago: metodoPago,
          notas: notas || null,
          pdf_url: publicUrl,
          datos_extraidos: {
            id_cliente: Number(patientId),
            archivo_original: file.name,
            subido_desde: "Ficha 360 Paciente",
          },
        })
        .select("id_factura")
        .maybeSingle();

      if (!fError && fData) {
        createdFacturaId = fData.id_factura;
      }
    }

    // 3. Registrar el documento en la lista persistente del paciente
    const newDoc: PatientDocumentInvoice = {
      id: `doc_${Date.now()}`,
      id_factura: createdFacturaId,
      id_cliente: Number(patientId),
      tipo,
      titulo,
      numero_factura: numFac,
      importe: importe !== undefined ? Number(importe) : undefined,
      estado_pago: estadoPago,
      metodo_pago: metodoPago,
      url: publicUrl,
      fecha: new Date().toISOString(),
      archivo_nombre: file.name,
      notas,
    };

    const docsKey = `paciente_docs_${patientId}`;
    const { data: existingData } = await supabase
      .from("configuracion_app")
      .select("valor")
      .eq("clave", docsKey)
      .maybeSingle();

    let docsList: PatientDocumentInvoice[] = [];
    if (existingData?.valor) {
      try {
        docsList = JSON.parse(existingData.valor);
      } catch {}
    }

    docsList.unshift(newDoc);

    await supabase.from("configuracion_app").upsert(
      {
        clave: docsKey,
        valor: JSON.stringify(docsList),
      },
      { onConflict: "clave" }
    );

    return { success: true, document: newDoc };
  } catch (err: any) {
    console.error("[ClinicalRecords] Error subiendo documento:", err);
    return { success: false, error: err.message || "Error al subir documento" };
  }
}
