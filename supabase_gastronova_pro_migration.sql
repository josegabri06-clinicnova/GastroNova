-- ==============================================================================
-- GASTRONOVA PRO - MIGRACIÓN MULTI-LOCAL, ROLES/PIN, COMPRAS IA Y FASE 2
-- Compatible con supabase_gastronova_schema.sql (100% idempotente)
-- ==============================================================================

-- 1. Ampliación de restaurantes para Multi-Local, Plan SaaS y Cuota IA
ALTER TABLE restaurantes
  ADD COLUMN IF NOT EXISTS empresa_nombre VARCHAR(255),
  ADD COLUMN IF NOT EXISTS grupo_id VARCHAR(100) DEFAULT 'grupo-principal',
  ADD COLUMN IF NOT EXISTS plan VARCHAR(50) DEFAULT 'pro',
  ADD COLUMN IF NOT EXISTS cuota_albaranes_mes INT DEFAULT 400,
  ADD COLUMN IF NOT EXISTS fondo_caja_defecto NUMERIC(10,2) DEFAULT 300.00,
  ADD COLUMN IF NOT EXISTS email_gestoria VARCHAR(255);

-- 2. Usuarios del Restaurante, Roles y Acceso Táctil por PIN
CREATE TABLE IF NOT EXISTS usuarios_restaurante (
  id_usuario SERIAL PRIMARY KEY,
  user_id UUID,
  id_restaurante INT NOT NULL REFERENCES restaurantes(id_restaurante) ON DELETE CASCADE,
  nombre VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  telefono VARCHAR(50),
  rol VARCHAR(50) NOT NULL DEFAULT 'sala',
  -- Roles: 'propietario', 'administrador', 'sala', 'cocina', 'compras', 'empleado', 'gestoria'
  departamento VARCHAR(100) DEFAULT 'Sala',
  pin_acceso VARCHAR(4) NOT NULL DEFAULT '1111',
  vacaciones_anuales INT DEFAULT 30,
  activo BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Control de Cuota Mensual de IA por Restaurante (SaaS)
CREATE TABLE IF NOT EXISTS consumo_ia_mensual (
  id_consumo SERIAL PRIMARY KEY,
  id_restaurante INT NOT NULL REFERENCES restaurantes(id_restaurante) ON DELETE CASCADE,
  periodo VARCHAR(7) NOT NULL, -- YYYY-MM
  documentos_procesados INT NOT NULL DEFAULT 0,
  paginas_procesadas INT NOT NULL DEFAULT 0,
  cuota_limite INT NOT NULL DEFAULT 400,
  ultimo_uso TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT uq_consumo_restaurante_periodo UNIQUE (id_restaurante, periodo)
);

-- 4. Proveedores y Materias Primas (Núcleo de Compras)
CREATE TABLE IF NOT EXISTS proveedores (
  id_proveedor SERIAL PRIMARY KEY,
  id_restaurante INT NOT NULL REFERENCES restaurantes(id_restaurante) ON DELETE CASCADE,
  nombre VARCHAR(255) NOT NULL,
  razon_social VARCHAR(255),
  cif VARCHAR(50),
  telefono VARCHAR(50),
  email VARCHAR(255),
  categoria VARCHAR(100) DEFAULT 'General',
  contacto VARCHAR(255),
  condiciones_pago VARCHAR(100) DEFAULT '30 días',
  notas TEXT,
  activo BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS materias_primas (
  id_producto SERIAL PRIMARY KEY,
  id_restaurante INT NOT NULL REFERENCES restaurantes(id_restaurante) ON DELETE CASCADE,
  sku VARCHAR(100),
  nombre VARCHAR(255) NOT NULL,
  aliases TEXT[] DEFAULT '{}',
  categoria VARCHAR(100) DEFAULT 'Despensa',
  unidad VARCHAR(50) NOT NULL DEFAULT 'kg',
  unidad_pack VARCHAR(50),
  factor_pack NUMERIC(12,4),
  ubicacion VARCHAR(100) DEFAULT 'Almacén',
  stock_minimo NUMERIC(12,3) DEFAULT 0,
  stock_actual NUMERIC(12,3) DEFAULT 0,
  iva_defecto INT DEFAULT 10,
  activo BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Albaranes, Facturas de Compra y Abonos
CREATE TABLE IF NOT EXISTS documentos_compra (
  id_documento SERIAL PRIMARY KEY,
  id_restaurante INT NOT NULL REFERENCES restaurantes(id_restaurante) ON DELETE CASCADE,
  id_proveedor INT REFERENCES proveedores(id_proveedor) ON DELETE SET NULL,
  proveedor_nombre_raw VARCHAR(255),
  tipo VARCHAR(30) NOT NULL DEFAULT 'Albarán', -- 'Albarán' | 'Factura' | 'Abono'
  numero_documento VARCHAR(120) NOT NULL,
  fecha_documento DATE NOT NULL,
  fecha_vencimiento DATE,
  estado VARCHAR(50) NOT NULL DEFAULT 'Pendiente de revisión',
  -- Estados: 'Pendiente de revisión', 'Validado', 'Incidencia', 'Pagado'
  base_imponible NUMERIC(12,2) DEFAULT 0,
  total_iva NUMERIC(12,2) DEFAULT 0,
  total_documento NUMERIC(12,2) DEFAULT 0,
  total_impreso NUMERIC(12,2),
  cuadre_matematico BOOLEAN DEFAULT TRUE,
  confianza_ia INT DEFAULT 99,
  motor_ia VARCHAR(50) DEFAULT 'gemini-vision',
  modelo_ia VARCHAR(100),
  archivos_storage JSONB DEFAULT '[]'::jsonb,
  notas_ignoradas JSONB DEFAULT '[]'::jsonb,
  datos_ia_raw JSONB,
  historial JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_doc_compra_no_dup
  ON documentos_compra (id_restaurante, COALESCE(id_proveedor, 0), tipo, LOWER(numero_documento));

CREATE TABLE IF NOT EXISTS documentos_compra_lineas (
  id_linea SERIAL PRIMARY KEY,
  id_documento INT NOT NULL REFERENCES documentos_compra(id_documento) ON DELETE CASCADE,
  id_producto INT REFERENCES materias_primas(id_producto) ON DELETE SET NULL,
  nombre_original VARCHAR(255) NOT NULL,
  cantidad NUMERIC(12,4) NOT NULL DEFAULT 1,
  unidad VARCHAR(50) NOT NULL DEFAULT 'ud',
  precio_unitario NUMERIC(12,4) NOT NULL DEFAULT 0,
  descuento_pct NUMERIC(6,2) NOT NULL DEFAULT 0,
  tipo_iva INT NOT NULL DEFAULT 10,
  total_linea_impreso NUMERIC(12,2),
  nota TEXT
);

CREATE TABLE IF NOT EXISTS gestoria_envios (
  id_envio SERIAL PRIMARY KEY,
  id_restaurante INT NOT NULL REFERENCES restaurantes(id_restaurante) ON DELETE CASCADE,
  destinatario VARCHAR(255) NOT NULL,
  asunto VARCHAR(255) NOT NULL,
  num_documentos INT NOT NULL DEFAULT 0,
  total_base NUMERIC(12,2) NOT NULL DEFAULT 0,
  total_iva NUMERIC(12,2) NOT NULL DEFAULT 0,
  total_bruto NUMERIC(12,2) NOT NULL DEFAULT 0,
  numeros_documento TEXT[] DEFAULT '{}',
  enviado_por VARCHAR(255),
  nota TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. FASE 2: Escandallos e Inventario
CREATE TABLE IF NOT EXISTS escandallos (
  id_escandallo SERIAL PRIMARY KEY,
  id_restaurante INT NOT NULL REFERENCES restaurantes(id_restaurante) ON DELETE CASCADE,
  nombre VARCHAR(255) NOT NULL,
  categoria VARCHAR(100) DEFAULT 'Principales',
  precio_venta_sin_iva NUMERIC(10,2) NOT NULL DEFAULT 0,
  coste_elaboracion NUMERIC(10,2) NOT NULL DEFAULT 0,
  activo BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS escandallo_ingredientes (
  id_ingrediente SERIAL PRIMARY KEY,
  id_escandallo INT NOT NULL REFERENCES escandallos(id_escandallo) ON DELETE CASCADE,
  id_producto INT NOT NULL REFERENCES materias_primas(id_producto) ON DELETE CASCADE,
  cantidad_neta NUMERIC(12,4) NOT NULL DEFAULT 0,
  merma_pct NUMERIC(5,2) NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS ajustes_inventario (
  id_ajuste SERIAL PRIMARY KEY,
  id_restaurante INT NOT NULL REFERENCES restaurantes(id_restaurante) ON DELETE CASCADE,
  id_producto INT NOT NULL REFERENCES materias_primas(id_producto) ON DELETE CASCADE,
  cantidad_anterior NUMERIC(12,3) NOT NULL DEFAULT 0,
  cantidad_nueva NUMERIC(12,3) NOT NULL DEFAULT 0,
  motivo VARCHAR(255) NOT NULL,
  usuario VARCHAR(255),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. FASE 2: Control de Caja, Propinas y Ventas TPV
CREATE TABLE IF NOT EXISTS caja_movimientos (
  id_movimiento SERIAL PRIMARY KEY,
  id_restaurante INT NOT NULL REFERENCES restaurantes(id_restaurante) ON DELETE CASCADE,
  fecha DATE NOT NULL,
  turno VARCHAR(50) NOT NULL DEFAULT 'Comida',
  tipo VARCHAR(50) NOT NULL, -- 'Entrada' | 'Salida' | 'Retirada' | 'Pago a proveedor' | 'Gasto extraordinario' | 'Ajuste positivo' | 'Ajuste negativo'
  importe NUMERIC(10,2) NOT NULL,
  nota TEXT,
  usuario VARCHAR(255),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS caja_cierres (
  id_cierre SERIAL PRIMARY KEY,
  id_restaurante INT NOT NULL REFERENCES restaurantes(id_restaurante) ON DELETE CASCADE,
  fecha DATE NOT NULL,
  turno VARCHAR(50) NOT NULL,
  responsable VARCHAR(255) NOT NULL,
  fondo_inicial NUMERIC(10,2) NOT NULL DEFAULT 300.00,
  ventas_efectivo NUMERIC(10,2) NOT NULL DEFAULT 0,
  ventas_tarjeta NUMERIC(10,2) NOT NULL DEFAULT 0,
  ventas_otros NUMERIC(10,2) NOT NULL DEFAULT 0,
  propina_efectivo NUMERIC(10,2) NOT NULL DEFAULT 0,
  propina_tarjeta NUMERIC(10,2) NOT NULL DEFAULT 0,
  efectivo_esperado NUMERIC(10,2) NOT NULL DEFAULT 0,
  efectivo_contado NUMERIC(10,2) NOT NULL DEFAULT 0,
  desglose_arqueo JSONB DEFAULT '{}'::jsonb,
  nota TEXT,
  estado VARCHAR(50) NOT NULL DEFAULT 'Borrador',
  historial JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS propinas_repartos (
  id_reparto SERIAL PRIMARY KEY,
  id_restaurante INT NOT NULL REFERENCES restaurantes(id_restaurante) ON DELETE CASCADE,
  fecha DATE NOT NULL,
  criterio VARCHAR(100) NOT NULL DEFAULT 'Horas trabajadas',
  importe_total NUMERIC(10,2) NOT NULL DEFAULT 0,
  repartos JSONB DEFAULT '[]'::jsonb,
  estado VARCHAR(50) NOT NULL DEFAULT 'Validado',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ventas_tickets (
  id_ticket SERIAL PRIMARY KEY,
  id_restaurante INT NOT NULL REFERENCES restaurantes(id_restaurante) ON DELETE CASCADE,
  numero_ticket VARCHAR(100) NOT NULL,
  fecha DATE NOT NULL,
  hora TIME NOT NULL,
  turno VARCHAR(50) NOT NULL DEFAULT 'Comida',
  forma_pago VARCHAR(50) NOT NULL DEFAULT 'Tarjeta',
  comensales INT NOT NULL DEFAULT 2,
  empleado VARCHAR(255),
  descuento NUMERIC(10,2) NOT NULL DEFAULT 0,
  total NUMERIC(10,2) NOT NULL DEFAULT 0,
  lineas JSONB DEFAULT '[]'::jsonb,
  origen VARCHAR(50) DEFAULT 'tpv',
  estado VARCHAR(50) DEFAULT 'Cerrado',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. FASE 2: Control Horario, Turnos y Ausencias
CREATE TABLE IF NOT EXISTS turnos_personal (
  id_turno_personal SERIAL PRIMARY KEY,
  id_restaurante INT NOT NULL REFERENCES restaurantes(id_restaurante) ON DELETE CASCADE,
  id_usuario INT NOT NULL REFERENCES usuarios_restaurante(id_usuario) ON DELETE CASCADE,
  fecha DATE NOT NULL,
  hora_inicio TIME NOT NULL,
  hora_fin TIME NOT NULL,
  publicado BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS fichajes_personal (
  id_fichaje SERIAL PRIMARY KEY,
  id_restaurante INT NOT NULL REFERENCES restaurantes(id_restaurante) ON DELETE CASCADE,
  id_usuario INT NOT NULL REFERENCES usuarios_restaurante(id_usuario) ON DELETE CASCADE,
  fecha DATE NOT NULL,
  entrada TIME NOT NULL,
  salida TIME,
  horas_ordinarias NUMERIC(5,2) DEFAULT 0,
  horas_extras NUMERIC(5,2) DEFAULT 0,
  origen VARCHAR(50) DEFAULT 'terminal',
  estado VARCHAR(50) DEFAULT 'Validado',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ausencias_personal (
  id_ausencia SERIAL PRIMARY KEY,
  id_restaurante INT NOT NULL REFERENCES restaurantes(id_restaurante) ON DELETE CASCADE,
  id_usuario INT NOT NULL REFERENCES usuarios_restaurante(id_usuario) ON DELETE CASCADE,
  tipo VARCHAR(50) NOT NULL DEFAULT 'Vacaciones',
  fecha_inicio DATE NOT NULL,
  fecha_fin DATE NOT NULL,
  estado VARCHAR(50) NOT NULL DEFAULT 'Pendiente',
  nota TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. Índices de rendimiento
CREATE INDEX IF NOT EXISTS idx_docs_compra_rest_fecha ON documentos_compra(id_restaurante, fecha_documento DESC);
CREATE INDEX IF NOT EXISTS idx_docs_compra_estado ON documentos_compra(id_restaurante, estado);
CREATE INDEX IF NOT EXISTS idx_ventas_tickets_rest_fecha ON ventas_tickets(id_restaurante, fecha DESC);
CREATE INDEX IF NOT EXISTS idx_caja_cierres_rest_fecha ON caja_cierres(id_restaurante, fecha DESC);
CREATE INDEX IF NOT EXISTS idx_usuarios_rest_pin ON usuarios_restaurante(id_restaurante, pin_acceso);

-- 10. Bucket privado para originales de albaranes y facturas
INSERT INTO storage.buckets (id, name, public)
VALUES ('albaranes-originales', 'albaranes-originales', FALSE)
ON CONFLICT (id) DO NOTHING;

-- 11. Semilla inicial de usuarios/roles para Restaurante Piloto (id_restaurante = 1)
INSERT INTO usuarios_restaurante (id_restaurante, nombre, email, rol, departamento, pin_acceso)
SELECT 1, 'Carlos Valdés', 'direccion@gastronova.es', 'propietario', 'Dirección', '1111'
WHERE NOT EXISTS (SELECT 1 FROM usuarios_restaurante WHERE id_restaurante = 1 AND pin_acceso = '1111');

INSERT INTO usuarios_restaurante (id_restaurante, nombre, email, rol, departamento, pin_acceso)
SELECT 1, 'Mateo Ruiz', 'sala@gastronova.es', 'sala', 'Sala', '3333'
WHERE NOT EXISTS (SELECT 1 FROM usuarios_restaurante WHERE id_restaurante = 1 AND pin_acceso = '3333');

INSERT INTO usuarios_restaurante (id_restaurante, nombre, email, rol, departamento, pin_acceso)
SELECT 1, 'Inés Ortega', 'cocina@gastronova.es', 'cocina', 'Cocina', '4444'
WHERE NOT EXISTS (SELECT 1 FROM usuarios_restaurante WHERE id_restaurante = 1 AND pin_acceso = '4444');

INSERT INTO usuarios_restaurante (id_restaurante, nombre, email, rol, departamento, pin_acceso)
SELECT 1, 'Bruno Costa', 'compras@gastronova.es', 'compras', 'Compras', '5555'
WHERE NOT EXISTS (SELECT 1 FROM usuarios_restaurante WHERE id_restaurante = 1 AND pin_acceso = '5555');

INSERT INTO usuarios_restaurante (id_restaurante, nombre, email, rol, departamento, pin_acceso)
SELECT 1, 'Elena Gil', 'fiscal@gestoria.es', 'gestoria', 'Administración', '7777'
WHERE NOT EXISTS (SELECT 1 FROM usuarios_restaurante WHERE id_restaurante = 1 AND pin_acceso = '7777');


-- ==============================================================================
-- 12. BLINDAJE DE SEGURIDAD: ROW LEVEL SECURITY (RLS) + STORAGE + COLUMNAS
-- ==============================================================================

-- Función segura para resolver los restaurantes a los que pertenece el usuario autenticado
CREATE OR REPLACE FUNCTION public.user_restaurant_ids()
RETURNS SETOF INT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT DISTINCT id_restaurante
  FROM public.usuarios_restaurante
  WHERE activo = TRUE
    AND (
      user_id = auth.uid()
      OR LOWER(email) = LOWER(COALESCE(auth.jwt() ->> 'email', ''))
    );
$$;

-- Revocar acceso anónimo a columnas críticas (tokens WhatsApp y PINs de acceso)
REVOKE ALL ON TABLE restaurantes FROM anon;
REVOKE ALL ON TABLE usuarios_restaurante FROM anon;
REVOKE SELECT (whatsapp_access_token) ON TABLE restaurantes FROM authenticated;
REVOKE SELECT (pin_acceso) ON TABLE usuarios_restaurante FROM authenticated;

-- Activar RLS en TODAS las tablas del sistema (Sala + Compras IA + Fase 2)
ALTER TABLE restaurantes ENABLE ROW LEVEL SECURITY;
ALTER TABLE zonas ENABLE ROW LEVEL SECURITY;
ALTER TABLE mesas ENABLE ROW LEVEL SECURITY;
ALTER TABLE turnos_servicio ENABLE ROW LEVEL SECURITY;
ALTER TABLE comensales ENABLE ROW LEVEL SECURITY;
ALTER TABLE reservas ENABLE ROW LEVEL SECURITY;
ALTER TABLE whatsapp_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE whatsapp_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE usuarios_restaurante ENABLE ROW LEVEL SECURITY;
ALTER TABLE consumo_ia_mensual ENABLE ROW LEVEL SECURITY;
ALTER TABLE proveedores ENABLE ROW LEVEL SECURITY;
ALTER TABLE materias_primas ENABLE ROW LEVEL SECURITY;
ALTER TABLE documentos_compra ENABLE ROW LEVEL SECURITY;
ALTER TABLE documentos_compra_lineas ENABLE ROW LEVEL SECURITY;
ALTER TABLE gestoria_envios ENABLE ROW LEVEL SECURITY;
ALTER TABLE escandallos ENABLE ROW LEVEL SECURITY;
ALTER TABLE escandallo_ingredientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE ajustes_inventario ENABLE ROW LEVEL SECURITY;
ALTER TABLE caja_movimientos ENABLE ROW LEVEL SECURITY;
ALTER TABLE caja_cierres ENABLE ROW LEVEL SECURITY;
ALTER TABLE propinas_repartos ENABLE ROW LEVEL SECURITY;
ALTER TABLE ventas_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE turnos_personal ENABLE ROW LEVEL SECURITY;
ALTER TABLE fichajes_personal ENABLE ROW LEVEL SECURITY;
ALTER TABLE ausencias_personal ENABLE ROW LEVEL SECURITY;

-- Políticas de aislamiento multi-inquilino estricto (solo usuarios autenticados de su local)
DROP POLICY IF EXISTS rls_restaurantes_tenant ON restaurantes;
CREATE POLICY rls_restaurantes_tenant ON restaurantes
  FOR ALL TO authenticated
  USING (id_restaurante IN (SELECT public.user_restaurant_ids()))
  WITH CHECK (id_restaurante IN (SELECT public.user_restaurant_ids()));

DROP POLICY IF EXISTS rls_zonas_tenant ON zonas;
CREATE POLICY rls_zonas_tenant ON zonas
  FOR ALL TO authenticated
  USING (id_restaurante IN (SELECT public.user_restaurant_ids()))
  WITH CHECK (id_restaurante IN (SELECT public.user_restaurant_ids()));

DROP POLICY IF EXISTS rls_mesas_tenant ON mesas;
CREATE POLICY rls_mesas_tenant ON mesas
  FOR ALL TO authenticated
  USING (id_restaurante IN (SELECT public.user_restaurant_ids()))
  WITH CHECK (id_restaurante IN (SELECT public.user_restaurant_ids()));

DROP POLICY IF EXISTS rls_turnos_servicio_tenant ON turnos_servicio;
CREATE POLICY rls_turnos_servicio_tenant ON turnos_servicio
  FOR ALL TO authenticated
  USING (id_restaurante IN (SELECT public.user_restaurant_ids()))
  WITH CHECK (id_restaurante IN (SELECT public.user_restaurant_ids()));

DROP POLICY IF EXISTS rls_comensales_tenant ON comensales;
CREATE POLICY rls_comensales_tenant ON comensales
  FOR ALL TO authenticated
  USING (id_restaurante IN (SELECT public.user_restaurant_ids()))
  WITH CHECK (id_restaurante IN (SELECT public.user_restaurant_ids()));

DROP POLICY IF EXISTS rls_reservas_tenant ON reservas;
CREATE POLICY rls_reservas_tenant ON reservas
  FOR ALL TO authenticated
  USING (id_restaurante IN (SELECT public.user_restaurant_ids()))
  WITH CHECK (id_restaurante IN (SELECT public.user_restaurant_ids()));

DROP POLICY IF EXISTS rls_wa_conv_tenant ON whatsapp_conversations;
CREATE POLICY rls_wa_conv_tenant ON whatsapp_conversations
  FOR ALL TO authenticated
  USING (client_id IN (SELECT public.user_restaurant_ids()))
  WITH CHECK (client_id IN (SELECT public.user_restaurant_ids()));

DROP POLICY IF EXISTS rls_wa_msgs_tenant ON whatsapp_messages;
CREATE POLICY rls_wa_msgs_tenant ON whatsapp_messages
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM whatsapp_conversations wc
      WHERE wc.id = whatsapp_messages.conversation_id
        AND wc.client_id IN (SELECT public.user_restaurant_ids())
    )
  );

DROP POLICY IF EXISTS rls_usuarios_rest_tenant ON usuarios_restaurante;
CREATE POLICY rls_usuarios_rest_tenant ON usuarios_restaurante
  FOR SELECT TO authenticated
  USING (id_restaurante IN (SELECT public.user_restaurant_ids()));

DROP POLICY IF EXISTS rls_consumo_ia_tenant ON consumo_ia_mensual;
CREATE POLICY rls_consumo_ia_tenant ON consumo_ia_mensual
  FOR SELECT TO authenticated
  USING (id_restaurante IN (SELECT public.user_restaurant_ids()));

DROP POLICY IF EXISTS rls_proveedores_tenant ON proveedores;
CREATE POLICY rls_proveedores_tenant ON proveedores
  FOR ALL TO authenticated
  USING (id_restaurante IN (SELECT public.user_restaurant_ids()))
  WITH CHECK (id_restaurante IN (SELECT public.user_restaurant_ids()));

DROP POLICY IF EXISTS rls_materias_tenant ON materias_primas;
CREATE POLICY rls_materias_tenant ON materias_primas
  FOR ALL TO authenticated
  USING (id_restaurante IN (SELECT public.user_restaurant_ids()))
  WITH CHECK (id_restaurante IN (SELECT public.user_restaurant_ids()));

DROP POLICY IF EXISTS rls_docs_compra_tenant ON documentos_compra;
CREATE POLICY rls_docs_compra_tenant ON documentos_compra
  FOR ALL TO authenticated
  USING (id_restaurante IN (SELECT public.user_restaurant_ids()))
  WITH CHECK (id_restaurante IN (SELECT public.user_restaurant_ids()));

DROP POLICY IF EXISTS rls_docs_lineas_tenant ON documentos_compra_lineas;
CREATE POLICY rls_docs_lineas_tenant ON documentos_compra_lineas
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM documentos_compra dc
      WHERE dc.id_documento = documentos_compra_lineas.id_documento
        AND dc.id_restaurante IN (SELECT public.user_restaurant_ids())
    )
  );

DROP POLICY IF EXISTS rls_gestoria_tenant ON gestoria_envios;
CREATE POLICY rls_gestoria_tenant ON gestoria_envios
  FOR ALL TO authenticated
  USING (id_restaurante IN (SELECT public.user_restaurant_ids()))
  WITH CHECK (id_restaurante IN (SELECT public.user_restaurant_ids()));

DROP POLICY IF EXISTS rls_escandallos_tenant ON escandallos;
CREATE POLICY rls_escandallos_tenant ON escandallos
  FOR ALL TO authenticated
  USING (id_restaurante IN (SELECT public.user_restaurant_ids()))
  WITH CHECK (id_restaurante IN (SELECT public.user_restaurant_ids()));

DROP POLICY IF EXISTS rls_escandallo_ing_tenant ON escandallo_ingredientes;
CREATE POLICY rls_escandallo_ing_tenant ON escandallo_ingredientes
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM escandallos e
      WHERE e.id_escandallo = escandallo_ingredientes.id_escandallo
        AND e.id_restaurante IN (SELECT public.user_restaurant_ids())
    )
  );

DROP POLICY IF EXISTS rls_ajustes_inv_tenant ON ajustes_inventario;
CREATE POLICY rls_ajustes_inv_tenant ON ajustes_inventario
  FOR ALL TO authenticated
  USING (id_restaurante IN (SELECT public.user_restaurant_ids()))
  WITH CHECK (id_restaurante IN (SELECT public.user_restaurant_ids()));

DROP POLICY IF EXISTS rls_caja_mov_tenant ON caja_movimientos;
CREATE POLICY rls_caja_mov_tenant ON caja_movimientos
  FOR ALL TO authenticated
  USING (id_restaurante IN (SELECT public.user_restaurant_ids()))
  WITH CHECK (id_restaurante IN (SELECT public.user_restaurant_ids()));

DROP POLICY IF EXISTS rls_caja_cierres_tenant ON caja_cierres;
CREATE POLICY rls_caja_cierres_tenant ON caja_cierres
  FOR ALL TO authenticated
  USING (id_restaurante IN (SELECT public.user_restaurant_ids()))
  WITH CHECK (id_restaurante IN (SELECT public.user_restaurant_ids()));

DROP POLICY IF EXISTS rls_propinas_tenant ON propinas_repartos;
CREATE POLICY rls_propinas_tenant ON propinas_repartos
  FOR ALL TO authenticated
  USING (id_restaurante IN (SELECT public.user_restaurant_ids()))
  WITH CHECK (id_restaurante IN (SELECT public.user_restaurant_ids()));

DROP POLICY IF EXISTS rls_ventas_tickets_tenant ON ventas_tickets;
CREATE POLICY rls_ventas_tickets_tenant ON ventas_tickets
  FOR ALL TO authenticated
  USING (id_restaurante IN (SELECT public.user_restaurant_ids()))
  WITH CHECK (id_restaurante IN (SELECT public.user_restaurant_ids()));

DROP POLICY IF EXISTS rls_turnos_pers_tenant ON turnos_personal;
CREATE POLICY rls_turnos_pers_tenant ON turnos_personal
  FOR ALL TO authenticated
  USING (id_restaurante IN (SELECT public.user_restaurant_ids()))
  WITH CHECK (id_restaurante IN (SELECT public.user_restaurant_ids()));

DROP POLICY IF EXISTS rls_fichajes_pers_tenant ON fichajes_personal;
CREATE POLICY rls_fichajes_pers_tenant ON fichajes_personal
  FOR ALL TO authenticated
  USING (id_restaurante IN (SELECT public.user_restaurant_ids()))
  WITH CHECK (id_restaurante IN (SELECT public.user_restaurant_ids()));

DROP POLICY IF EXISTS rls_ausencias_pers_tenant ON ausencias_personal;
CREATE POLICY rls_ausencias_pers_tenant ON ausencias_personal
  FOR ALL TO authenticated
  USING (id_restaurante IN (SELECT public.user_restaurant_ids()))
  WITH CHECK (id_restaurante IN (SELECT public.user_restaurant_ids()));

-- Política estricta en Storage privado: nadie sin prefijo de su restaurante puede leer ni subir
DROP POLICY IF EXISTS storage_albaranes_tenant ON storage.objects;
CREATE POLICY storage_albaranes_tenant ON storage.objects
  FOR ALL TO authenticated
  USING (
    bucket_id = 'albaranes-originales'
    AND (storage.foldername(name))[1] ~ '^\d+$'
    AND ((storage.foldername(name))[1])::int IN (SELECT public.user_restaurant_ids())
  )
  WITH CHECK (
    bucket_id = 'albaranes-originales'
    AND (storage.foldername(name))[1] ~ '^\d+$'
    AND ((storage.foldername(name))[1])::int IN (SELECT public.user_restaurant_ids())
  );
