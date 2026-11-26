import type {
  RestaurantLocation,
  RestaurantOperationsState,
  StaffMember,
} from "../gastronova-types";

export const DEFAULT_LOCATIONS: RestaurantLocation[] = [
  {
    id_restaurante: 1,
    nombre: "Mi Restaurante",
    slug: "restaurante-principal",
    cif: "",
    direccion: "",
    ciudad: "Madrid",
    telefono: "",
    email: "",
    empresa_nombre: "",
    grupo_id: "grupo-principal",
    plan: "pro",
    cuota_albaranes_mes: 400,
    fondo_caja_defecto: 300,
    email_gestoria: "",
    aforo_maximo: 70,
    timezone: "Europe/Madrid",
    whatsapp_connection_status: "pending",
  },
];

export const DEFAULT_STAFF: StaffMember[] = [];

export function createEmptyOperationsState(): RestaurantOperationsState {
  return {
    suppliers: [],
    products: [],
    documents: [],
    recipes: [],
    adjustments: [],
    moves: [],
    closures: [],
    tips: [],
    tickets: [],
    shifts: [],
    timeclocks: [],
    leaves: [],
    gestoriaDispatches: [],
  };
}
