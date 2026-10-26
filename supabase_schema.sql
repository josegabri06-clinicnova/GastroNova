-- ==============================================================================
-- CLINICNOVA / SAAS MULTI-TENANT WHATSAPP PROVISIONING & COEXISTENCE SCHEMA
-- ==============================================================================

-- 1. Actualización de tabla `clinicas` con columnas de estado y provisioning
ALTER TABLE clinicas ADD COLUMN IF NOT EXISTS whatsapp_waba_id TEXT;
ALTER TABLE clinicas ADD COLUMN IF NOT EXISTS whatsapp_phone_number_id TEXT;
ALTER TABLE clinicas ADD COLUMN IF NOT EXISTS whatsapp_display_phone_number TEXT;
ALTER TABLE clinicas ADD COLUMN IF NOT EXISTS whatsapp_verified_name TEXT;
ALTER TABLE clinicas ADD COLUMN IF NOT EXISTS whatsapp_connection_status TEXT DEFAULT 'disconnected';
ALTER TABLE clinicas ADD COLUMN IF NOT EXISTS whatsapp_provisioning_status TEXT DEFAULT 'not_started';
ALTER TABLE clinicas ADD COLUMN IF NOT EXISTS whatsapp_provisioning_error TEXT;
ALTER TABLE clinicas ADD COLUMN IF NOT EXISTS whatsapp_provisioned_at TIMESTAMPTZ;
ALTER TABLE clinicas ADD COLUMN IF NOT EXISTS automation_enabled BOOLEAN DEFAULT true;
ALTER TABLE clinicas ADD COLUMN IF NOT EXISTS human_takeover_enabled BOOLEAN DEFAULT true;

-- Sincronizar columnas históricas con las nuevas
UPDATE clinicas 
SET 
  whatsapp_waba_id = COALESCE(whatsapp_waba_id, waba_id),
  whatsapp_phone_number_id = COALESCE(whatsapp_phone_number_id, phone_number_id),
  whatsapp_display_phone_number = COALESCE(whatsapp_display_phone_number, telefono)
WHERE whatsapp_waba_id IS NULL OR whatsapp_phone_number_id IS NULL;

-- 2. Tabla de Plantillas de WhatsApp por Cliente / WABA
CREATE TABLE IF NOT EXISTS whatsapp_client_templates (
  id BIGSERIAL PRIMARY KEY,
  client_id BIGINT NOT NULL,
  template_key TEXT NOT NULL,
  meta_template_id TEXT,
  meta_name TEXT NOT NULL,
  language TEXT NOT NULL DEFAULT 'es',
  category TEXT NOT NULL DEFAULT 'UTILITY',
  status TEXT NOT NULL DEFAULT 'PENDING',
  rejection_reason TEXT,
  quality_score TEXT,
  last_synced_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT uq_client_template UNIQUE (client_id, template_key, language)
);

CREATE INDEX IF NOT EXISTS idx_client_templates_status ON whatsapp_client_templates(client_id, status);
CREATE INDEX IF NOT EXISTS idx_client_templates_key ON whatsapp_client_templates(client_id, template_key);

-- 3. Tabla de WhatsApp Flows por Cliente / WABA
CREATE TABLE IF NOT EXISTS whatsapp_client_flows (
  id BIGSERIAL PRIMARY KEY,
  client_id BIGINT NOT NULL,
  flow_key TEXT NOT NULL,
  meta_flow_id TEXT NOT NULL,
  meta_name TEXT NOT NULL,
  version INT NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'DRAFT',
  published BOOLEAN DEFAULT false,
  endpoint_uri TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT uq_client_flow UNIQUE (client_id, flow_key, version)
);

CREATE INDEX IF NOT EXISTS idx_client_flows_client ON whatsapp_client_flows(client_id, flow_key);

-- 4. Tabla de Conversaciones y Control de Takeover Humano (Coexistencia)
CREATE TABLE IF NOT EXISTS whatsapp_conversations (
  id BIGSERIAL PRIMARY KEY,
  client_id BIGINT NOT NULL,
  phone_number_id TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  last_sender TEXT NOT NULL DEFAULT 'patient', -- 'patient' | 'bot' | 'human_agent'
  human_takeover BOOLEAN DEFAULT false,
  human_takeover_until TIMESTAMPTZ,
  automation_enabled BOOLEAN DEFAULT true,
  last_message_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT uq_client_customer UNIQUE (client_id, customer_phone)
);

CREATE INDEX IF NOT EXISTS idx_wa_conv_phone ON whatsapp_conversations(client_id, customer_phone);
CREATE INDEX IF NOT EXISTS idx_wa_conv_takeover ON whatsapp_conversations(human_takeover, human_takeover_until);

-- 5. Índices para Citas y Clientes
CREATE INDEX IF NOT EXISTS idx_citas_v2_fecha ON citas_generadas_v2(fecha);
CREATE INDEX IF NOT EXISTS idx_citas_v2_telefono ON citas_generadas_v2(telefono);
CREATE INDEX IF NOT EXISTS idx_citas_v2_estado ON citas_generadas_v2(estado);
CREATE INDEX IF NOT EXISTS idx_citas_v2_recordatorio ON citas_generadas_v2(recordatorio_enviado, fecha);
CREATE INDEX IF NOT EXISTS idx_clientes_telefono ON clientes(telefono, id_clinica);

-- ==============================================================================
-- 6. EJEMPLO MULTI-TENANT: CLÍNICA 1 (PRINCIPAL) vs NUEVO CLIENTE (PRUEBA)
-- ==============================================================================

-- Clínica 1 (Principal / Dentok original):
-- Conserva sus propios IDs:
-- whatsapp_waba_id = '1176742611247523'
-- whatsapp_phone_number_id = '922866517583306'

-- Nuevo Cliente (Clínica 2 de prueba añadida mediante Coexistence / Embedded Signup):
INSERT INTO clinicas (
  nombre_clinica,
  telefono,
  waba_id,
  phone_number_id,
  whatsapp_waba_id,
  whatsapp_phone_number_id,
  whatsapp_display_phone_number,
  whatsapp_connection_status,
  whatsapp_provisioning_status,
  automation_enabled,
  human_takeover_enabled
) VALUES (
  'Nueva Clínica Dental (Cliente Prueba)',
  '+34 636 96 11 03',
  '1763886691423581',
  '1400293003159034',
  '1763886691423581',
  '1400293003159034',
  '+34 636 96 11 03',
  'connected',
  'ready',
  true,
  true
)
ON CONFLICT (id_clinica) DO UPDATE SET
  whatsapp_waba_id = EXCLUDED.whatsapp_waba_id,
  whatsapp_phone_number_id = EXCLUDED.whatsapp_phone_number_id,
  phone_number_id = EXCLUDED.phone_number_id,
  waba_id = EXCLUDED.waba_id,
  whatsapp_connection_status = 'connected',
  whatsapp_provisioning_status = 'ready';

