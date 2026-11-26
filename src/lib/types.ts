// Tipos para Meta WhatsApp Cloud API, WhatsApp Flows (nfm_reply) y Citas

export type BotState =
  | "IDLE"
  | "AWAITING_DATE"
  | "AWAITING_SLOT"
  | "AWAITING_CONFIRMATION"
  | "MANAGING_SELECT_ACTION"
  | "MANAGING_CANCEL_CONFIRMATION"
  | "MANAGING_RESCHEDULE_SLOT";

export interface BotSessionData {
  patientPhone: string;
  patientName?: string;
  state: BotState;
  selectedDate?: string;
  selectedSlotStart?: string;
  selectedSlotEnd?: string;
  selectedTreatment?: string;
  selectedDoctor?: string;
  selectedAppointmentId?: string;
  selectedCalendarEventId?: string;
  lastUpdated: string;
}

export interface AvailableSlot {
  id: string;
  date: string;
  timeLabel: string;
  startIso: string;
  endIso: string;
}

export interface MetaWebhookPayload {
  object: string;
  entry?: Array<{
    id: string;
    changes?: Array<{
      value: {
        messaging_product: string;
        metadata: {
          display_phone_number: string;
          phone_number_id: string;
        };
        contacts?: Array<{
          profile: {
            name: string;
          };
          wa_id: string;
        }>;
        messages?: Array<{
          from: string;
          id: string;
          timestamp: string;
          type: "text" | "interactive" | "button" | string;
          text?: {
            body: string;
          };
          interactive?: {
            type: "button_reply" | "list_reply" | "nfm_reply";
            button_reply?: {
              id: string;
              title: string;
            };
            list_reply?: {
              id: string;
              title: string;
              description?: string;
            };
            nfm_reply?: {
              name: string;
              body?: string;
              response_json: string; // JSON con los datos del formulario Flow
            };
          };
        }>;
      };
      field: string;
    }>;
  }>;
}

export interface FlowBookingData {
  nombre?: string;
  apellidos?: string;
  motivo?: string;
  doctor?: string;
  trabajador?: string;
  horarios_disponibles?: string;
  horario?: string;
  fecha?: string;
  min_date?: string;
  [key: string]: any;
}

export interface FlowModifyData {
  flow_token?: string;
  accion?: "MODIFICAR_CITA" | "CANCELAR_CITA" | string;
  cancelar?: boolean;
  cita_seleccionada?: string;
  nuevo_horario?: string;
  nueva_fecha?: string;
  [key: string]: any;
}

export interface AppointmentRecord {
  id?: string;
  id_clinica?: number;
  patient_phone: string;
  patient_name: string;
  patient_surname?: string;
  reason?: string;
  doctor_name?: string;
  appointment_date: string; // YYYY-MM-DD
  start_time: string; // ISO string
  end_time: string; // ISO string
  google_calendar_event_id?: string;
  status: "CONFIRMED" | "CANCELLED" | "COMPLETED" | "RESCHEDULED";
  reminder_sent?: boolean;
  reminder_sent_at?: string;
  reminder_48h_sent?: boolean;
  reminder_24h_sent?: boolean;
  attendance_confirmed?: boolean;
  review_sent?: boolean;
  recall_6m_sent?: boolean;
  raw_flow_data?: any;
  created_at?: string;
  updated_at?: string;
}

// Multi-Tenant SaaS WhatsApp Types
export type TemplateCategory = "UTILITY" | "MARKETING" | "AUTHENTICATION";
export type TemplateStatus = "PENDING" | "APPROVED" | "REJECTED" | "PAUSED" | "DISABLED";
export type FlowStatus = "DRAFT" | "PUBLISHED" | "DEPRECATED" | "BLOCKED";
export type ProvisioningStatus = "not_started" | "in_progress" | "waiting_templates" | "ready" | "error";

export interface WhatsAppClient {
  id_clinica?: number;
  id_restaurante?: number;
  nombre?: string;
  nombre_clinica?: string;
  telefono: string;
  whatsapp_waba_id?: string;
  whatsapp_phone_number_id?: string;
  whatsapp_display_phone_number?: string;
  whatsapp_verified_name?: string;
  whatsapp_connection_status?: string;
  whatsapp_provisioning_status?: ProvisioningStatus;
  whatsapp_provisioning_error?: string;
  whatsapp_provisioned_at?: string;
  timezone: string;
  automation_enabled?: boolean;
  human_takeover_enabled?: boolean;
  horario_atencion?: any;
  horas_recordatorio?: number;
}

export interface MasterTemplate {
  key: string;
  name: string;
  language: string;
  category: TemplateCategory;
  version: number;
  active: boolean;
  required: boolean;
  components: any[];
  requiresFlowKey?: string;
}

export interface ClientTemplate {
  id?: number;
  client_id: number;
  template_key: string;
  meta_template_id?: string;
  meta_name: string;
  language: string;
  category: TemplateCategory;
  status: TemplateStatus;
  rejection_reason?: string;
  quality_score?: string;
  last_synced_at?: string;
  created_at?: string;
  updated_at?: string;
}

export interface MasterFlow {
  key: string;
  name: string;
  categories: string[];
  version: number;
  active: boolean;
  endpointUri?: string;
}

export interface ClientFlow {
  id?: number;
  client_id: number;
  flow_key: string;
  meta_flow_id: string;
  meta_name: string;
  version: number;
  status: FlowStatus;
  published: boolean;
  endpoint_uri?: string;
  created_at?: string;
  updated_at?: string;
}

export interface ProvisioningResult {
  success: boolean;
  clientId: number;
  status: ProvisioningStatus;
  wabaId?: string;
  phoneNumberId?: string;
  webhookSubscribed: boolean;
  flowsSynced: number;
  templatesSynced: number;
  templatesApproved: number;
  templatesPending: number;
  error?: string;
}

export interface ConversationRecord {
  id?: number;
  client_id: number;
  phone_number_id: string;
  customer_phone: string;
  last_sender: "patient" | "bot" | "human_agent";
  human_takeover: boolean;
  human_takeover_until?: string;
  automation_enabled: boolean;
  last_message_at: string;
  created_at?: string;
  updated_at?: string;
}

// ==============================================================================
// 🍽️ GASTRONOVA - MODELOS DE HOSTELERÍA Y RESTAURACIÓN
// ==============================================================================

export type EstadoReserva =
  | "pendiente"
  | "confirmada"
  | "reconfirmada_3h"
  | "sentada"
  | "finalizada"
  | "cancelada"
  | "no_show";

export type OrigenReserva =
  | "whatsapp_bot"
  | "portal_web"
  | "telefono_manual"
  | "walk_in";

export interface RestauranteConfig {
  id_restaurante: number;
  nombre: string;
  slug: string;
  cif?: string;
  direccion?: string;
  ciudad?: string;
  codigo_postal?: string;
  telefono: string;
  email?: string;
  web?: string;
  whatsapp_waba_id?: string;
  whatsapp_phone_number_id?: string;
  whatsapp_display_phone_number?: string;
  whatsapp_verified_name?: string;
  whatsapp_connection_status?: string;
  whatsapp_access_token?: string;
  aforo_maximo?: number;
  tiempo_medio_mesa_minutos?: number;
  antelacion_minima_horas?: number;
  antelacion_maxima_dias?: number;
  modo_turnos?: "fijos" | "continuo";
  admite_ninos?: boolean;
  admite_mascotas?: boolean;
  politica_cancelacion?: string;
  timezone: string;
  activo?: boolean;
  automation_enabled?: boolean;
  human_takeover_enabled?: boolean;
}

export interface ZonaRestaurante {
  id_zona: number;
  id_restaurante: number;
  nombre: string;
  descripcion?: string;
  activa: boolean;
}

export interface MesaRestaurante {
  id_mesa: number;
  id_restaurante: number;
  id_zona?: number;
  numero_mesa: string;
  capacidad_minima: number;
  capacidad_maxima: number;
  es_combinable: boolean;
  activa: boolean;
}

export interface TurnoServicio {
  id_turno: number;
  id_restaurante: number;
  tipo: "almuerzo" | "cena";
  nombre: string;
  hora_inicio: string; // "13:30:00"
  hora_fin: string;    // "15:15:00"
  dias_semana?: number[];
  capacidad_maxima_personas?: number;
  activo: boolean;
}

export interface ComensalRecord {
  id_comensal?: number;
  id_restaurante: number;
  nombre: string;
  telefono: string;
  email?: string;
  total_reservas?: number;
  total_no_shows?: number;
  etiqueta?: "nuevo" | "habitual" | "vip" | "alerta_noshow";
  alergenos_preferencias?: string;
}

export interface ReservaRecord {
  id_reserva?: number;
  id_restaurante: number;
  id_comensal?: number;
  id_mesa?: number;
  id_turno?: number;
  cliente_nombre: string;
  cliente_telefono: string;
  cliente_email?: string;
  fecha: string; // YYYY-MM-DD
  hora: string;  // HH:mm:ss o HH:mm
  numero_personas: number;
  personas?: number;
  zona_preferida?: string;
  notas_alergenos?: string;
  estado: EstadoReserva;
  origen: OrigenReserva;
  reconfirmacion_enviada?: boolean;
  reconfirmacion_enviada_at?: string;
  reconfirmacion_respuesta?: "confirmada" | "cancelada";
  created_at?: string;
  updated_at?: string;
  // Joins opcionales
  restaurantes?: Partial<RestauranteConfig>;
  mesas?: Partial<MesaRestaurante>;
  turnos_servicio?: Partial<TurnoServicio>;
}

