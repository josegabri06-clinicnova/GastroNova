-- ==============================================================================
-- 🍽️ GASTRONOVA - ESQUEMA DE BASE DE DATOS PARA HOSTELERÍA Y RESTAURANTES
-- Versión: 1.0 (Producción Multi-Tenant en Supabase)
-- Compatible con: Next.js + Vercel + WhatsApp Cloud API
-- ==============================================================================

-- 1. EXTENSIONES NECESARIAS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. TABLA PRINCIPAL: RESTAURANTES (Multi-Tenant)
CREATE TABLE IF NOT EXISTS restaurantes (
  id_restaurante SERIAL PRIMARY KEY,
  nombre VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  cif VARCHAR(50),
  direccion TEXT,
  ciudad VARCHAR(100) DEFAULT 'Madrid',
  codigo_postal VARCHAR(20),
  telefono VARCHAR(50),
  email VARCHAR(255),
  web VARCHAR(255),
  
  -- Integración Oficial Meta WhatsApp Cloud API
  whatsapp_waba_id VARCHAR(100),
  whatsapp_phone_number_id VARCHAR(100),
  whatsapp_display_phone_number VARCHAR(50),
  whatsapp_verified_name VARCHAR(255),
  whatsapp_connection_status VARCHAR(50) DEFAULT 'connected',
  whatsapp_access_token TEXT,
  
  -- Configuración de Sala y Capacidad
  aforo_maximo INT DEFAULT 80,
  tiempo_medio_mesa_minutos INT DEFAULT 90, -- Tiempo estimado de servicio por turno
  antelacion_minima_horas INT DEFAULT 1,    -- Mínimo de tiempo antes del servicio para reservar
  antelacion_maxima_dias INT DEFAULT 60,    -- Días vista que el cliente puede reservar
  
  -- Modelo de Turnos: 'fijos' (Turno 1 / Turno 2) o 'continuo' (Intervalos de 15/30 min)
  modo_turnos VARCHAR(50) DEFAULT 'fijos',
  
  -- Reglas Operativas
  admite_ninos BOOLEAN DEFAULT TRUE,
  admite_mascotas BOOLEAN DEFAULT FALSE,
  politica_cancelacion TEXT DEFAULT 'Agradecemos que nos avise con al menos 2 horas de antelación si no podrá asistir.',
  
  timezone VARCHAR(50) DEFAULT 'Europe/Madrid',
  activo BOOLEAN DEFAULT TRUE,
  automation_enabled BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. ZONAS DEL RESTAURANTE (Salón, Terraza, Barra, etc.)
CREATE TABLE IF NOT EXISTS zonas (
  id_zona SERIAL PRIMARY KEY,
  id_restaurante INT NOT NULL REFERENCES restaurantes(id_restaurante) ON DELETE CASCADE,
  nombre VARCHAR(100) NOT NULL, -- Ej: 'Salón Principal', 'Terraza Climatizada', 'Barra Alta', 'Reservado Privado'
  descripcion TEXT,
  activa BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. MESAS FÍSICAS Y CAPACIDADES
CREATE TABLE IF NOT EXISTS mesas (
  id_mesa SERIAL PRIMARY KEY,
  id_restaurante INT NOT NULL REFERENCES restaurantes(id_restaurante) ON DELETE CASCADE,
  id_zona INT REFERENCES zonas(id_zona) ON DELETE SET NULL,
  numero_mesa VARCHAR(50) NOT NULL, -- Ej: 'M-1', 'M-2', 'T-10', 'Barra-3'
  capacidad_minima INT DEFAULT 2,
  capacidad_maxima INT DEFAULT 4,
  es_combinable BOOLEAN DEFAULT FALSE,
  activa BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. TURNOS DE SERVICIO (Almuerzos y Cenas)
CREATE TABLE IF NOT EXISTS turnos_servicio (
  id_turno SERIAL PRIMARY KEY,
  id_restaurante INT NOT NULL REFERENCES restaurantes(id_restaurante) ON DELETE CASCADE,
  tipo VARCHAR(50) NOT NULL, -- 'almuerzo' | 'cena'
  nombre VARCHAR(100) NOT NULL, -- Ej: 'Comida Turno 1', 'Comida Turno 2', 'Cena Turno 1', 'Cena Turno 2'
  hora_inicio TIME NOT NULL, -- Ej: '13:30:00'
  hora_fin TIME NOT NULL,    -- Ej: '15:15:00'
  dias_semana INT[] DEFAULT '{1,2,3,4,5,6,0}', -- 0=Domingo, 1=Lunes, 2=Martes...
  capacidad_maxima_personas INT,
  activo BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. FICHA DE COMENSALES / CLIENTES (Historial y Fidelización)
CREATE TABLE IF NOT EXISTS comensales (
  id_comensal SERIAL PRIMARY KEY,
  id_restaurante INT NOT NULL REFERENCES restaurantes(id_restaurante) ON DELETE CASCADE,
  nombre VARCHAR(255) NOT NULL,
  telefono VARCHAR(50) NOT NULL,
  email VARCHAR(255),
  total_reservas INT DEFAULT 1,
  total_no_shows INT DEFAULT 0,
  etiqueta VARCHAR(50) DEFAULT 'nuevo', -- 'nuevo', 'habitual', 'vip', 'alerta_noshow'
  alergenos_preferencias TEXT, -- Ej: 'Celíaco, prefiere mesa tranquila'
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT uq_comensal_restaurante_telefono UNIQUE (id_restaurante, telefono)
);

-- 7. TABLA CENTRAL: RESERVAS DE MESAS
CREATE TABLE IF NOT EXISTS reservas (
  id_reserva SERIAL PRIMARY KEY,
  id_restaurante INT NOT NULL REFERENCES restaurantes(id_restaurante) ON DELETE CASCADE,
  id_comensal INT REFERENCES comensales(id_comensal) ON DELETE SET NULL,
  id_mesa INT REFERENCES mesas(id_mesa) ON DELETE SET NULL,
  id_turno INT REFERENCES turnos_servicio(id_turno) ON DELETE SET NULL,
  
  -- Datos de Contacto Directo
  cliente_nombre VARCHAR(255) NOT NULL,
  cliente_telefono VARCHAR(50) NOT NULL,
  cliente_email VARCHAR(255),
  
  -- Fechas y Capacidad
  fecha DATE NOT NULL,
  hora TIME NOT NULL,
  numero_personas INT NOT NULL CHECK (numero_personas > 0),
  zona_preferida VARCHAR(100),
  notas_alergenos TEXT,
  
  -- Estado de la Reserva
  estado VARCHAR(50) DEFAULT 'confirmada', 
  -- Estados: 'pendiente', 'confirmada', 'reconfirmada_3h', 'sentada', 'finalizada', 'cancelada', 'no_show'
  
  -- Canal de Entrada
  origen VARCHAR(50) DEFAULT 'whatsapp_bot', 
  -- Orígenes: 'whatsapp_bot', 'portal_web', 'telefono_manual', 'walk_in'
  
  -- Mecanismo Anti No-Show (Reconfirmación 3h antes)
  reconfirmacion_enviada BOOLEAN DEFAULT FALSE,
  reconfirmacion_enviada_at TIMESTAMPTZ,
  reconfirmacion_respuesta VARCHAR(50), -- 'confirmada' | 'cancelada'
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. COMUNICACIONES WHATSAPP (Historial de Conversaciones en Directo)
CREATE TABLE IF NOT EXISTS whatsapp_conversations (
  id VARCHAR(100) PRIMARY KEY, -- Telefono limpio del comensal
  client_id INT NOT NULL REFERENCES restaurantes(id_restaurante) ON DELETE CASCADE,
  phone VARCHAR(50) NOT NULL,
  patient_name VARCHAR(255), -- Comensal
  last_message TEXT,
  last_sender VARCHAR(50), -- 'patient', 'bot', 'human_agent'
  last_message_at TIMESTAMPTZ,
  human_takeover BOOLEAN DEFAULT FALSE,
  human_takeover_until TIMESTAMPTZ,
  unread_count INT DEFAULT 0,
  target_phone_number_id VARCHAR(100),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS whatsapp_messages (
  id VARCHAR(255) PRIMARY KEY,
  conversation_id VARCHAR(100) NOT NULL REFERENCES whatsapp_conversations(id) ON DELETE CASCADE,
  phone VARCHAR(50) NOT NULL,
  sender VARCHAR(50) NOT NULL, -- 'patient', 'bot', 'human_agent'
  text TEXT NOT NULL,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. ÍNDICES DE RENDIMIENTO (Búsquedas instantáneas en sala y bot)
CREATE INDEX IF NOT EXISTS idx_reservas_restaurante_fecha ON reservas(id_restaurante, fecha);
CREATE INDEX IF NOT EXISTS idx_reservas_telefono ON reservas(cliente_telefono);
CREATE INDEX IF NOT EXISTS idx_reservas_estado ON reservas(estado);
CREATE INDEX IF NOT EXISTS idx_comensales_telefono ON comensales(telefono);
CREATE INDEX IF NOT EXISTS idx_wa_conv_restaurante ON whatsapp_conversations(client_id);
CREATE INDEX IF NOT EXISTS idx_wa_msgs_conversation ON whatsapp_messages(conversation_id);

-- 10. DATOS INICIALES DE PRUEBA: RESTAURANTE PILOTO MADRID
INSERT INTO restaurantes (
  id_restaurante, nombre, slug, direccion, ciudad, telefono, aforo_maximo, modo_turnos, activo
) VALUES (
  1, 
  'Restaurante Piloto Madrid', 
  'restaurante-madrid-centro', 
  'Calle Gran Vía, Madrid', 
  'Madrid', 
  '+34600000000', 
  70, 
  'fijos', 
  TRUE
) ON CONFLICT (id_restaurante) DO NOTHING;

-- Zonas del Restaurante
INSERT INTO zonas (id_restaurante, nombre) VALUES 
(1, 'Salón Principal'),
(1, 'Terraza Exterior')
ON CONFLICT DO NOTHING;

-- Turnos Típicos de Madrid (2 turnos de comida + 2 turnos de cena)
INSERT INTO turnos_servicio (id_restaurante, tipo, nombre, hora_inicio, hora_fin) VALUES
(1, 'almuerzo', 'Comidas 1er Turno', '13:30:00', '15:00:00'),
(1, 'almuerzo', 'Comidas 2º Turno',  '15:15:00', '17:00:00'),
(1, 'cena',     'Cenas 1er Turno',   '20:30:00', '22:15:00'),
(1, 'cena',     'Cenas 2º Turno',    '22:30:00', '00:30:00')
ON CONFLICT DO NOTHING;

-- Mesas Iniciales
INSERT INTO mesas (id_restaurante, id_zona, numero_mesa, capacidad_minima, capacidad_maxima) VALUES
(1, 1, 'Mesa 1', 2, 4),
(1, 1, 'Mesa 2', 2, 4),
(1, 1, 'Mesa 3', 4, 6),
(1, 1, 'Mesa 4', 6, 8),
(1, 2, 'Terraza 1', 2, 4),
(1, 2, 'Terraza 2', 2, 4)
ON CONFLICT DO NOTHING;
