import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { authErrorResponse, requireTenantAccess } from "@/lib/auth-server";
import { taxBreakdown } from "@/lib/albaranes/calculations";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const reqRestId =
      Number(new URL(request.url).searchParams.get("restaurantId") || "0") || null;

    const tenant = await requireTenantAccess(request, reqRestId);
    const restaurantId = tenant.restaurantId;
    const admin = getSupabaseAdmin();

    const probe = await admin
      .from("proveedores")
      .select("id_proveedor")
      .eq("id_restaurante", restaurantId)
      .limit(1);

    if (probe.error) {
      return NextResponse.json({
        success: true,
        syncedWithSupabase: false,
        missingMigration: true,
      });
    }

    const [
      supRes,
      prodRes,
      docRes,
      recRes,
      adjRes,
      movRes,
      cloRes,
      tipRes,
      tikRes,
      shRes,
      tcRes,
      lvRes,
      gesRes,
    ] = await Promise.all([
      admin.from("proveedores").select("*").eq("id_restaurante", restaurantId).order("id_proveedor", { ascending: false }),
      admin.from("materias_primas").select("*").eq("id_restaurante", restaurantId).order("id_producto", { ascending: false }),
      admin.from("documentos_compra").select("*").eq("id_restaurante", restaurantId).order("fecha_documento", { ascending: false }),
      admin.from("escandallos").select("*").eq("id_restaurante", restaurantId),
      admin.from("ajustes_inventario").select("*").eq("id_restaurante", restaurantId).order("created_at", { ascending: false }),
      admin.from("caja_movimientos").select("*").eq("id_restaurante", restaurantId).order("created_at", { ascending: false }),
      admin.from("caja_cierres").select("*").eq("id_restaurante", restaurantId).order("fecha", { ascending: false }),
      admin.from("propinas_repartos").select("*").eq("id_restaurante", restaurantId).order("fecha", { ascending: false }),
      admin.from("ventas_tickets").select("*").eq("id_restaurante", restaurantId).order("fecha", { ascending: false }).limit(200),
      admin.from("turnos_personal").select("*").eq("id_restaurante", restaurantId),
      admin.from("fichajes_personal").select("*").eq("id_restaurante", restaurantId).order("fecha", { ascending: false }),
      admin.from("ausencias_personal").select("*").eq("id_restaurante", restaurantId).order("created_at", { ascending: false }),
      admin.from("gestoria_envios").select("*").eq("id_restaurante", restaurantId).order("created_at", { ascending: false }),
    ]);

    // Fetch ONLY lines belonging to this restaurant's documents (strict tenant isolation)
    const docIds = (docRes.data || []).map((d: any) => d.id_documento);
    const recIds = (recRes.data || []).map((r: any) => r.id_escandallo);

    const [lineRes, ingRes] = await Promise.all([
      docIds.length
        ? admin.from("documentos_compra_lineas").select("*").in("id_documento", docIds)
        : Promise.resolve({ data: [] as any[] }),
      recIds.length
        ? admin.from("escandallo_ingredientes").select("*").in("id_escandallo", recIds)
        : Promise.resolve({ data: [] as any[] }),
    ]);

    const linesByDoc = new Map<number, any[]>();
    for (const l of lineRes.data || []) {
      const list = linesByDoc.get(l.id_documento) || [];
      list.push({
        product: l.id_producto ? String(l.id_producto) : "unmatched",
        rawName: l.nombre_original,
        qty: Number(l.cantidad),
        unit: l.unidad,
        price: Number(l.precio_unitario),
        discount: Number(l.descuento_pct || 0),
        tax: Number(l.tipo_iva ?? 10),
        printedLineTotal: l.total_linea_impreso != null ? Number(l.total_linea_impreso) : undefined,
        note: l.nota || undefined,
      });
      linesByDoc.set(l.id_documento, list);
    }

    const ingByRec = new Map<number, any[]>();
    for (const ing of ingRes.data || []) {
      const list = ingByRec.get(ing.id_escandallo) || [];
      list.push({
        product: String(ing.id_producto),
        qty: Number(ing.cantidad_neta),
        loss: Number(ing.merma_pct || 0),
      });
      ingByRec.set(ing.id_escandallo, list);
    }

    const hasRealData =
      Boolean(supRes.data?.length) ||
      Boolean(prodRes.data?.length) ||
      Boolean(docRes.data?.length) ||
      Boolean(tikRes.data?.length);

    if (!hasRealData) {
      return NextResponse.json({
        success: true,
        syncedWithSupabase: true,
        emptyRemote: true,
      });
    }

    return NextResponse.json({
      success: true,
      syncedWithSupabase: true,
      emptyRemote: false,
      state: {
        suppliers: (supRes.data || []).map((s: any) => ({
          id: String(s.id_proveedor),
          name: s.nombre,
          legal: s.razon_social || s.nombre,
          tax: s.cif || "",
          phone: s.telefono || "",
          email: s.email || "",
          category: s.categoria || "General",
          contact: s.contacto || "",
          terms: s.condiciones_pago || "30 días",
          notes: s.notas || "",
          active: s.activo !== false,
        })),
        products: (prodRes.data || []).map((p: any) => ({
          id: String(p.id_producto),
          sku: p.sku || undefined,
          name: p.nombre,
          aliases: Array.isArray(p.aliases) ? p.aliases : [],
          category: p.categoria || "Secos y Despensa",
          unit: p.unidad || "kg",
          packUnit: p.unidad_pack || undefined,
          packQty: p.factor_pack ? Number(p.factor_pack) : undefined,
          location: p.ubicacion || "Almacén",
          min: Number(p.stock_minimo || 0),
          stock: Number(p.stock_actual || 0),
          tax: Number(p.iva_defecto ?? 10),
          updated: String(p.updated_at || "").slice(0, 10),
        })),
        documents: (docRes.data || []).map((d: any) => ({
          id: String(d.id_documento),
          number: d.numero_documento,
          supplier: d.id_proveedor ? String(d.id_proveedor) : d.proveedor_nombre_raw || "s0",
          supplierNameRaw: d.proveedor_nombre_raw || undefined,
          date: d.fecha_documento,
          dueDate: d.fecha_vencimiento || undefined,
          type: d.tipo,
          status: d.estado,
          files: Array.isArray(d.archivos_storage) ? d.archivos_storage : undefined,
          lines: linesByDoc.get(d.id_documento) || [],
          history: Array.isArray(d.historial) ? d.historial : [],
          printedBase: d.base_imponible != null ? Number(d.base_imponible) : undefined,
          printedTotal: d.total_impreso != null ? Number(d.total_impreso) : undefined,
          extractionMeta: {
            engine: d.motor_ia || "gemini-vision",
            model: d.modelo_ia || undefined,
            confidence: Number(d.confianza_ia || 99),
            mathBalanced: Boolean(d.cuadre_matematico),
            delta: 0,
            warnings: [],
            ignoredNotes: Array.isArray(d.notas_ignoradas) ? d.notas_ignoradas : undefined,
          },
        })),
        recipes: (recRes.data || []).map((r: any) => ({
          id: String(r.id_escandallo),
          name: r.nombre,
          category: r.categoria || "Principales",
          price: Number(r.precio_venta_sin_iva || 0),
          labor: Number(r.coste_elaboracion || 0),
          ingredients: ingByRec.get(r.id_escandallo) || [],
        })),
        adjustments: (adjRes.data || []).map((a: any) => ({
          id: String(a.id_ajuste),
          product: String(a.id_producto),
          date: String(a.created_at || "").slice(0, 10),
          before: Number(a.cantidad_anterior),
          after: Number(a.cantidad_nueva),
          reason: a.motivo,
          user: a.usuario || undefined,
        })),
        moves: (movRes.data || []).map((m: any) => ({
          id: String(m.id_movimiento),
          date: m.fecha,
          shift: m.turno,
          type: m.tipo,
          amount: Number(m.importe),
          note: m.nota || "",
          user: m.usuario || undefined,
        })),
        closures: (cloRes.data || []).map((c: any) => ({
          id: String(c.id_cierre),
          date: c.fecha,
          shift: c.turno,
          person: c.responsable,
          opening: Number(c.fondo_inicial),
          cash: Number(c.ventas_efectivo),
          card: Number(c.ventas_tarjeta),
          other: Number(c.ventas_otros),
          tipCash: Number(c.propina_efectivo),
          tipCard: Number(c.propina_tarjeta),
          expected: Number(c.efectivo_esperado),
          counted: Number(c.efectivo_contado),
          note: c.nota || "",
          status: c.estado,
          history: Array.isArray(c.historial) ? c.historial : [],
          balances: c.desglose_arqueo || {},
        })),
        tips: (tipRes.data || []).map((t: any) => ({
          id: String(t.id_reparto),
          date: t.fecha,
          criterion: t.criterio,
          total: Number(t.importe_total),
          shares: Array.isArray(t.repartos) ? t.repartos : [],
          status: t.estado,
        })),
        tickets: (tikRes.data || []).map((tk: any) => ({
          id: tk.numero_ticket || String(tk.id_ticket),
          date: tk.fecha,
          time: String(tk.hora || "").slice(0, 5),
          total: Number(tk.total),
          payment: tk.forma_pago,
          guests: Number(tk.comensales || 2),
          employee: tk.empleado || "Sala",
          shift: tk.turno || "Comida",
          lines: Array.isArray(tk.lineas) ? tk.lineas : [],
          discount: Number(tk.descuento || 0),
          status: tk.estado || "Cerrado",
        })),
        shifts: (shRes.data || []).map((s: any) => ({
          id: String(s.id_turno_personal),
          employeeId: Number(s.id_usuario),
          date: s.fecha,
          start: String(s.hora_inicio || "").slice(0, 5),
          end: String(s.hora_fin || "").slice(0, 5),
          published: Boolean(s.publicado),
        })),
        timeclocks: (tcRes.data || []).map((tc: any) => ({
          id: String(tc.id_fichaje),
          employeeId: Number(tc.id_usuario),
          date: tc.fecha,
          clockIn: String(tc.entrada || "").slice(0, 5),
          clockOut: String(tc.salida || "").slice(0, 5),
          regularHours: Number(tc.horas_ordinarias || 0),
          extraHours: Number(tc.horas_extras || 0),
          source: tc.origen || "terminal",
          status: tc.estado || "Validado",
        })),
        leaves: (lvRes.data || []).map((lv: any) => ({
          id: String(lv.id_ausencia),
          employeeId: Number(lv.id_usuario),
          type: lv.tipo,
          startDate: lv.fecha_inicio,
          endDate: lv.fecha_fin,
          status: lv.estado,
          note: lv.nota || undefined,
        })),
        gestoriaDispatches: (gesRes.data || []).map((g: any) => ({
          id: String(g.id_envio),
          date: String(g.created_at || "").slice(0, 10),
          recipient: g.destinatario,
          subject: g.asunto,
          docCount: Number(g.num_documentos || 0),
          totalBase: Number(g.total_base || 0),
          totalTax: Number(g.total_iva || 0),
          totalGross: Number(g.total_bruto || 0),
          documentNumbers: Array.isArray(g.numeros_documento) ? g.numeros_documento : [],
          sender: g.enviado_por || "Dirección",
          status: "Enviado",
          note: g.nota || undefined,
        })),
      },
    });
  } catch (err) {
    return authErrorResponse(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const reqRestId = Number(body.restaurantId || "0") || null;
    const action = String(body.action || "");

    const restrictedActions = new Set(["delete_documents", "upsert_supplier"]);
    const tenant = await requireTenantAccess(
      request,
      reqRestId,
      restrictedActions.has(action)
        ? ["propietario", "administrador", "compras"]
        : undefined,
    );
    const restaurantId = tenant.restaurantId;
    const admin = getSupabaseAdmin();

    if (action === "upsert_supplier") {
      const s = body.supplier;
      const numericId = /^\d+$/.test(String(s.id || "")) ? Number(s.id) : null;
      const payload = {
        id_restaurante: restaurantId,
        nombre: s.name,
        razon_social: s.legal || s.name,
        cif: s.tax || null,
        telefono: s.phone || null,
        email: s.email || null,
        categoria: s.category || "General",
        contacto: s.contact || null,
        condiciones_pago: s.terms || "30 días",
        notas: s.notes || null,
        activo: s.active !== false,
        updated_at: new Date().toISOString(),
      };
      const res = numericId
        ? await admin
          .from("proveedores")
          .update(payload)
          .eq("id_proveedor", numericId)
          .eq("id_restaurante", restaurantId)
          .select("*")
          .single()
        : await admin.from("proveedores").insert(payload).select("*").single();
      if (res.error) return NextResponse.json({ success: false, skipped: true });
      return NextResponse.json({ success: true, id: String(res.data.id_proveedor) });
    }

    if (action === "upsert_product") {
      const p = body.product;
      const numericId = /^\d+$/.test(String(p.id || "")) ? Number(p.id) : null;
      const payload = {
        id_restaurante: restaurantId,
        sku: p.sku || null,
        nombre: p.name,
        aliases: p.aliases || [],
        categoria: p.category || "Secos y Despensa",
        unidad: p.unit || "kg",
        unidad_pack: p.packUnit || null,
        factor_pack: p.packQty ?? null,
        ubicacion: p.location || "Almacén",
        stock_minimo: Number(p.min || 0),
        stock_actual: Number(p.stock || 0),
        iva_defecto: Number(p.tax ?? 10),
        updated_at: new Date().toISOString(),
      };
      const res = numericId
        ? await admin
          .from("materias_primas")
          .update(payload)
          .eq("id_producto", numericId)
          .eq("id_restaurante", restaurantId)
          .select("*")
          .single()
        : await admin.from("materias_primas").insert(payload).select("*").single();
      if (res.error) return NextResponse.json({ success: false, skipped: true });
      return NextResponse.json({ success: true, id: String(res.data.id_producto) });
    }

    if (action === "save_document") {
      const doc = body.document;
      const numericId = /^\d+$/.test(String(doc.id || "")) ? Number(doc.id) : null;
      const suppId = /^\d+$/.test(String(doc.supplier || "")) ? Number(doc.supplier) : null;
      const b = taxBreakdown(doc);

      const payload = {
        id_restaurante: restaurantId,
        id_proveedor: suppId,
        proveedor_nombre_raw: doc.supplierNameRaw || doc.supplier || null,
        tipo: doc.type || "Albarán",
        numero_documento: doc.number,
        fecha_documento: doc.date,
        fecha_vencimiento: doc.dueDate || null,
        estado: doc.status || "Pendiente de revisión",
        base_imponible: b.baseTotal,
        total_iva: b.taxTotal,
        total_documento: b.total,
        total_impreso: doc.printedTotal ?? null,
        cuadre_matematico: doc.extractionMeta?.mathBalanced ?? true,
        confianza_ia: doc.extractionMeta?.confidence ?? 99,
        motor_ia: doc.extractionMeta?.engine || "gemini-vision",
        modelo_ia: doc.extractionMeta?.model || null,
        archivos_storage: Array.isArray(doc.files) ? doc.files : [],
        notas_ignoradas: doc.extractionMeta?.ignoredNotes || [],
        historial: doc.history || [],
        updated_at: new Date().toISOString(),
      };

      const docRes = numericId
        ? await admin
          .from("documentos_compra")
          .update(payload)
          .eq("id_documento", numericId)
          .eq("id_restaurante", restaurantId)
          .select("*")
          .single()
        : await admin.from("documentos_compra").insert(payload).select("*").single();

      if (docRes.error || !docRes.data) {
        return NextResponse.json({ success: false, skipped: true, error: docRes.error?.message });
      }

      const savedDocId = docRes.data.id_documento;
      await admin.from("documentos_compra_lineas").delete().eq("id_documento", savedDocId);

      if (Array.isArray(doc.lines) && doc.lines.length) {
        await admin.from("documentos_compra_lineas").insert(
          doc.lines.map((l: any) => ({
            id_documento: savedDocId,
            id_producto: /^\d+$/.test(String(l.product || "")) ? Number(l.product) : null,
            nombre_original: l.rawName || l.product || "Producto",
            cantidad: Number(l.qty || 1),
            unidad: l.unit || "ud",
            precio_unitario: Number(l.price || 0),
            descuento_pct: Number(l.discount || 0),
            tipo_iva: Number(l.tax ?? 10),
            total_linea_impreso: l.printedLineTotal ?? null,
            nota: l.note || null,
          })),
        );
      }

      return NextResponse.json({ success: true, id: String(savedDocId) });
    }

    if (action === "delete_documents") {
      const ids = (Array.isArray(body.ids) ? body.ids : [])
        .filter((x: any) => /^\d+$/.test(String(x)))
        .map(Number);
      if (ids.length) {
        await admin
          .from("documentos_compra")
          .delete()
          .eq("id_restaurante", restaurantId)
          .in("id_documento", ids);
      }
      return NextResponse.json({ success: true });
    }

    if (action === "save_closure") {
      const c = body.closure;
      const numericId = /^\d+$/.test(String(c.id || "")) ? Number(c.id) : null;
      const payload = {
        id_restaurante: restaurantId,
        fecha: c.date,
        turno: c.shift,
        responsable: c.person,
        fondo_inicial: Number(c.opening || 0),
        ventas_efectivo: Number(c.cash || 0),
        ventas_tarjeta: Number(c.card || 0),
        ventas_otros: Number(c.other || 0),
        propina_efectivo: Number(c.tipCash || 0),
        propina_tarjeta: Number(c.tipCard || 0),
        efectivo_esperado: Number(c.expected || 0),
        efectivo_contado: Number(c.counted || 0),
        desglose_arqueo: c.balances || {},
        nota: c.note || null,
        estado: c.status || "Borrador",
        historial: c.history || [],
      };
      const res = numericId
        ? await admin
          .from("caja_cierres")
          .update(payload)
          .eq("id_cierre", numericId)
          .eq("id_restaurante", restaurantId)
          .select("*")
          .single()
        : await admin.from("caja_cierres").insert(payload).select("*").single();
      if (res.error) return NextResponse.json({ success: false, skipped: true });
      return NextResponse.json({ success: true, id: String(res.data.id_cierre) });
    }

    if (action === "save_movement") {
      const m = body.movement;
      const res = await admin
        .from("caja_movimientos")
        .insert({
          id_restaurante: restaurantId,
          fecha: m.date,
          turno: m.shift,
          tipo: m.type,
          importe: Number(m.amount || 0),
          nota: m.note || null,
          usuario: m.user || null,
        })
        .select("*")
        .single();
      if (res.error) return NextResponse.json({ success: false, skipped: true });
      return NextResponse.json({ success: true, id: String(res.data.id_movimiento) });
    }

    if (action === "save_recipe") {
      const r = body.recipe;
      const numericId = /^\d+$/.test(String(r.id || "")) ? Number(r.id) : null;
      const payload = {
        id_restaurante: restaurantId,
        nombre: r.name,
        categoria: r.category || "Principales",
        precio_venta_sin_iva: Number(r.price || 0),
        coste_elaboracion: Number(r.labor || 0),
        updated_at: new Date().toISOString(),
      };
      const res = numericId
        ? await admin
          .from("escandallos")
          .update(payload)
          .eq("id_escandallo", numericId)
          .eq("id_restaurante", restaurantId)
          .select("*")
          .single()
        : await admin.from("escandallos").insert(payload).select("*").single();
      if (res.error || !res.data) return NextResponse.json({ success: false, skipped: true });
      const recId = res.data.id_escandallo;
      await admin.from("escandallo_ingredientes").delete().eq("id_escandallo", recId);
      const validIng = (r.ingredients || []).filter((i: any) => /^\d+$/.test(String(i.product)));
      if (validIng.length) {
        await admin.from("escandallo_ingredientes").insert(
          validIng.map((i: any) => ({
            id_escandallo: recId,
            id_producto: Number(i.product),
            cantidad_neta: Number(i.qty || 0),
            merma_pct: Number(i.loss || 0),
          })),
        );
      }
      return NextResponse.json({ success: true, id: String(recId) });
    }

    if (action === "save_adjustment") {
      const a = body.adjustment;
      const prodId = /^\d+$/.test(String(a.product)) ? Number(a.product) : null;
      if (!prodId) return NextResponse.json({ success: false, skipped: true });
      const res = await admin
        .from("ajustes_inventario")
        .insert({
          id_restaurante: restaurantId,
          id_producto: prodId,
          cantidad_anterior: Number(a.before || 0),
          cantidad_nueva: Number(a.after || 0),
          motivo: a.reason,
          usuario: a.user || null,
        })
        .select("*")
        .single();
      if (!res.error) {
        await admin
          .from("materias_primas")
          .update({ stock_actual: Number(a.after || 0), updated_at: new Date().toISOString() })
          .eq("id_producto", prodId)
          .eq("id_restaurante", restaurantId);
      }
      return NextResponse.json({ success: true });
    }

    if (action === "record_gestoria") {
      const g = body.dispatch;
      await admin
        .from("gestoria_envios")
        .insert({
          id_restaurante: restaurantId,
          destinatario: g.recipient,
          asunto: g.subject,
          num_documentos: Number(g.docCount || 0),
          total_base: Number(g.totalBase || 0),
          total_iva: Number(g.totalTax || 0),
          total_bruto: Number(g.totalGross || 0),
          numeros_documento: g.documentNumbers || [],
          enviado_por: g.sender || tenant.email,
          nota: g.note || null,
        })
        .then(() => null, () => null);
      return NextResponse.json({ success: true });
    }

    if (action === "save_tickets") {
      const list = Array.isArray(body.tickets) ? body.tickets : body.ticket ? [body.ticket] : [];
      if (!list.length) {
        return NextResponse.json({ success: false, error: "Sin tickets para guardar." }, { status: 400 });
      }
      const rows = list.slice(0, 500).map((t: any) => ({
        id_restaurante: restaurantId,
        numero_ticket: String(t.id || `TK-${Date.now()}`).slice(0, 95),
        fecha: String(t.date || new Date().toISOString().slice(0, 10)).slice(0, 10),
        hora: String(t.time || "23:55").slice(0, 5),
        turno: String(t.shift || "Cena").slice(0, 45),
        forma_pago: String(t.payment || "Tarjeta").slice(0, 45),
        comensales: Math.max(1, Number(t.guests || 1)),
        empleado: String(t.employee || tenant.email || "TPV").slice(0, 200),
        descuento: Number(t.discount || 0),
        total: Number(t.total || 0),
        lineas: Array.isArray(t.lines) ? t.lines : [],
        origen: String(body.source || "tpv").slice(0, 45),
        estado: String(t.status || "Cerrado").slice(0, 45),
      }));
      const res = await admin.from("ventas_tickets").insert(rows).select("id_ticket");
      if (res.error) {
        return NextResponse.json({ success: false, error: res.error.message }, { status: 500 });
      }
      return NextResponse.json({ success: true, count: res.data?.length || rows.length });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    return authErrorResponse(err);
  }
}
