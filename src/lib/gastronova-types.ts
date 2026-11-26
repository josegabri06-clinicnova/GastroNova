export const SUPPLIER_CATEGORIES = [
  "Pescados y Mariscos",
  "Carnes y Aves",
  "Huerta y Frescos",
  "Lácteos y Refrigerados",
  "Secos y Despensa",
  "Bodega y Destilados",
  "Bebidas y Mezcladores",
  "Cash & Carry / Multigama",
  "Packaging y Desechables",
  "Limpieza y Mantenimiento",
  "Servicios y Suministros",
] as const;

export const PRODUCT_CATEGORIES = [
  "Mariscos",
  "Pescados",
  "Carnes y Preparados",
  "Huerta y Cítricos",
  "Lácteos y Huevos",
  "Secos y Despensa",
  "Bodega y Destilados",
  "Bebidas y Mezcladores",
  "Packaging y Desechables",
  "Servicios y Cargos",
  "Limpieza y No Comestible",
] as const;

export type StaffRole =
  | "propietario"
  | "administrador"
  | "sala"
  | "cocina"
  | "compras"
  | "empleado"
  | "gestoria";

export interface RestaurantLocation {
  id_restaurante: number;
  nombre: string;
  slug: string;
  cif?: string;
  direccion?: string;
  ciudad?: string;
  telefono?: string;
  email?: string;
  empresa_nombre?: string;
  grupo_id?: string;
  plan?: string;
  cuota_albaranes_mes?: number;
  fondo_caja_defecto?: number;
  email_gestoria?: string;
  aforo_maximo?: number;
  timezone?: string;
  whatsapp_connection_status?: string;
}

export interface StaffMember {
  id_usuario: number;
  id_restaurante: number;
  nombre: string;
  email?: string;
  telefono?: string;
  rol: StaffRole;
  departamento: string;
  pin_acceso: string;
  vacaciones_anuales?: number;
  activo: boolean;
}

export interface AiQuotaStatus {
  periodo: string;
  documentos_procesados: number;
  paginas_procesadas: number;
  cuota_limite: number;
  restantes: number;
}

export interface SupplierRecord {
  id: string;
  name: string;
  legal: string;
  tax: string;
  phone: string;
  email: string;
  category: string;
  contact: string;
  terms: string;
  notes: string;
  active: boolean;
}

export interface ProductRecord {
  id: string;
  name: string;
  sku?: string;
  aliases?: string[];
  category: string;
  unit: string;
  packUnit?: string;
  packQty?: number;
  location: string;
  min: number;
  stock: number;
  tax: number;
  updated: string;
}

export interface DocLine {
  product: string;
  rawName?: string;
  qty: number;
  unit: string;
  price: number;
  discount: number;
  tax: number;
  printedLineTotal?: number;
  note?: string;
  docIndex?: number;
  docNumber?: string;
  supplierName?: string;
  pageIndex?: number;
}

export type ExtractionEngine =
  | "gemini-vision"
  | "anthropic-vision"
  | "pdf-text"
  | "sample-matcher"
  | "manual";

export interface ExtractionMeta {
  engine: ExtractionEngine;
  model?: string;
  confidence: number;
  mathBalanced: boolean;
  delta: number;
  warnings: string[];
  ignoredNotes?: string[];
  priceAlerts?: PriceAlertItem[];
}

export interface PriceAlertItem {
  productId: string;
  productName: string;
  supplierId: string;
  previousPrice: number;
  newPrice: number;
  diffPct: number;
}

export interface PurchaseDoc {
  id: string;
  number: string;
  supplier: string;
  supplierNameRaw?: string;
  supplierTaxRaw?: string;
  date: string;
  dueDate?: string;
  type: "Albarán" | "Factura" | "Abono";
  status: "Pendiente de revisión" | "Validado" | "Incidencia" | "Pagado";
  lines: DocLine[];
  history: string[];
  files?: string[];
  mimes?: string[];
  filenames?: string[];
  previewUrls?: string[];
  printedBase?: number;
  printedTotal?: number;
  extractionMeta?: ExtractionMeta;
  batchGroupId?: string;
  subDocuments?: ExtractedDocResult[];
}

export interface ExtractedDocResult {
  number: string;
  supplier: string;
  date: string;
  type: "Albarán" | "Factura";
  lines: DocLine[];
  printedBase?: number;
  printedTotal?: number;
  extractionMeta: ExtractionMeta;
  sourceFileIndexes?: number[];
  matchedNewSupplier?: {
    name: string;
    tax?: string;
  };
  subDocuments?: ExtractedDocResult[];
}

export interface TicketLine {
  name: string;
  family: string;
  qty: number;
  price: number;
}

export interface SalesTicket {
  id: string;
  date: string;
  time: string;
  total: number;
  payment: "Tarjeta" | "Efectivo" | "Otros";
  guests: number;
  employee: string;
  shift: string;
  lines: TicketLine[];
  discount: number;
  status: string;
}

export interface CashMovement {
  id: string;
  date: string;
  shift: string;
  type: string;
  amount: number;
  note: string;
  user?: string;
}

export interface CashClosure {
  id: string;
  date: string;
  shift: string;
  person: string;
  opening: number;
  cash: number;
  card: number;
  other: number;
  tipCash: number;
  tipCard: number;
  expected: number;
  counted: number;
  note: string;
  status: "Borrador" | "Validado";
  history: string[];
  balances: Record<string, number>;
}

export interface TipDistribution {
  id: string;
  date: string;
  criterion: string;
  total: number;
  shares: { name: string; hours: number; amount: number }[];
  status: string;
}

export interface RecipeRecord {
  id: string;
  name: string;
  category: string;
  price: number;
  labor: number;
  ingredients: { product: string; qty: number; loss: number }[];
}

export interface InventoryAdjustment {
  id: string;
  product: string;
  date: string;
  before: number;
  after: number;
  reason: string;
  user?: string;
}

export interface StaffShift {
  id: string;
  employeeId: number;
  date: string;
  start: string;
  end: string;
  published: boolean;
}

export interface StaffTimeclock {
  id: string;
  employeeId: number;
  date: string;
  clockIn: string;
  clockOut: string;
  regularHours: number;
  extraHours: number;
  source: "terminal" | "tpv" | "manual";
  status: "Validado" | "Pendiente";
}

export interface StaffLeave {
  id: string;
  employeeId: number;
  type: "Vacaciones" | "Asuntos propios" | "Baja médica";
  startDate: string;
  endDate: string;
  status: "Pendiente" | "Aprobada" | "Rechazada";
  note?: string;
}

export interface GestoriaDispatch {
  id: string;
  date: string;
  recipient: string;
  subject: string;
  docCount: number;
  totalBase: number;
  totalTax: number;
  totalGross: number;
  documentNumbers: string[];
  sender: string;
  status: "Enviado";
  note?: string;
}

export interface RestaurantOperationsState {
  suppliers: SupplierRecord[];
  products: ProductRecord[];
  documents: PurchaseDoc[];
  recipes: RecipeRecord[];
  adjustments: InventoryAdjustment[];
  moves: CashMovement[];
  closures: CashClosure[];
  tips: TipDistribution[];
  tickets: SalesTicket[];
  shifts: StaffShift[];
  timeclocks: StaffTimeclock[];
  leaves: StaffLeave[];
  gestoriaDispatches: GestoriaDispatch[];
}
