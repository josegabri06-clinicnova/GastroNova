"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type {
  AiQuotaStatus,
  CashClosure,
  CashMovement,
  GestoriaDispatch,
  InventoryAdjustment,
  ProductRecord,
  PurchaseDoc,
  RecipeRecord,
  RestaurantLocation,
  RestaurantOperationsState,
  SalesTicket,
  StaffLeave,
  StaffMember,
  StaffRole,
  StaffShift,
  StaffTimeclock,
  SupplierRecord,
  TipDistribution,
} from "@/lib/gastronova-types";
import {
  createEmptyOperationsState,
  DEFAULT_LOCATIONS,
  DEFAULT_STAFF,
} from "@/lib/albaranes/seed";
import { authFetch } from "@/lib/auth-fetch";

const ROLE_ACCESS: Record<StaffRole, string[]> = {
  propietario: ["*"],
  administrador: ["*"],
  sala: ["dashboard", "sala", "reservas", "comensales", "chat", "caja", "ventas", "horarios"],
  cocina: ["dashboard", "albaranes", "productos", "horarios"],
  compras: ["dashboard", "albaranes", "proveedores", "productos", "informes-fiscales"],
  empleado: ["dashboard", "horarios"],
  gestoria: ["albaranes", "proveedores", "informes-fiscales", "pg", "caja", "ventas"],
};

const STORAGE_ACTIVE_LOC = "gastronova_active_restaurant_id";
const STORAGE_ACTIVE_STAFF = "gastronova_active_staff_v2";
const opsStorageKey = (locId: number) => `gastronova_ops_state_r${locId}_v2`;

interface RestaurantContextValue {
  locations: RestaurantLocation[];
  activeLocationId: number;
  activeLocation: RestaurantLocation;
  switchLocation: (id: number) => void;
  createLocation: (payload: {
    nombre: string;
    cif?: string;
    direccion?: string;
    ciudad?: string;
    aforo_maximo?: number;
  }) => Promise<{ ok: boolean; error?: string }>;
  updateLocation: (patch: Partial<RestaurantLocation>) => Promise<void>;

  staff: StaffMember[];
  activeStaff: StaffMember;
  verifyAndSwitchPin: (
    userId: number,
    pin: string,
  ) => Promise<{ ok: boolean; error?: string }>;
  upsertStaffMember: (
    member: Partial<StaffMember> & { nombre: string; crearAcceso?: boolean },
  ) => Promise<{ inviteLink?: string | null; emailSent?: boolean } | void>;
  canAccess: (section: string) => boolean;

  aiQuota: AiQuotaStatus;
  isSuperAdmin: boolean;
  setAiQuota: (q: AiQuotaStatus) => void;
  refreshContext: () => Promise<void>;

  ops: RestaurantOperationsState;
  opsLoading: boolean;
  migrationRequired: boolean;

  upsertSupplier: (supplier: SupplierRecord) => Promise<SupplierRecord>;
  upsertProduct: (product: ProductRecord) => Promise<ProductRecord>;
  saveDocument: (doc: PurchaseDoc) => Promise<PurchaseDoc>;
  deleteDocuments: (ids: string[]) => Promise<void>;
  upsertRecipe: (recipe: RecipeRecord) => Promise<void>;
  addAdjustment: (adj: InventoryAdjustment) => Promise<void>;
  addMovement: (move: CashMovement) => Promise<void>;
  saveClosure: (closure: CashClosure) => Promise<void>;
  saveTipDistribution: (tip: TipDistribution) => Promise<void>;
  addTicket: (ticket: SalesTicket) => Promise<void>;
  addTicketsBatch: (tickets: SalesTicket[], source?: string) => Promise<void>;
  upsertShift: (shift: StaffShift) => void;
  addTimeclock: (tc: StaffTimeclock) => void;
  upsertLeave: (leave: StaffLeave) => void;
  recordGestoriaDispatch: (dispatch: GestoriaDispatch) => Promise<void>;
}

const RestaurantContext = createContext<RestaurantContextValue | null>(null);

function loadLocalOps(locId: number): RestaurantOperationsState {
  if (typeof window === "undefined") return createEmptyOperationsState();
  try {
    const raw = localStorage.getItem(opsStorageKey(locId));
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<RestaurantOperationsState>;
      const empty = createEmptyOperationsState();
      return { ...empty, ...parsed };
    }
  } catch {}
  return createEmptyOperationsState();
}

function saveLocalOps(locId: number, state: RestaurantOperationsState) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(opsStorageKey(locId), JSON.stringify(state));
  } catch {}
}

export function RestaurantProvider({ children }: { children: React.ReactNode }) {
  const [locations, setLocations] = useState<RestaurantLocation[]>(DEFAULT_LOCATIONS);
  const [activeLocationId, setActiveLocationId] = useState<number>(() => {
    if (typeof window === "undefined") return 1;
    const saved = localStorage.getItem(STORAGE_ACTIVE_LOC);
    return saved && /^\d+$/.test(saved) ? Number(saved) : 1;
  });

  const [staff, setStaff] = useState<StaffMember[]>(DEFAULT_STAFF);
  const [activeStaff, setActiveStaff] = useState<StaffMember>(() => {
    if (typeof window !== "undefined") {
      try {
        const raw = sessionStorage.getItem(STORAGE_ACTIVE_STAFF);
        if (raw) return JSON.parse(raw) as StaffMember;
      } catch {}
    }
    return {
      id_usuario: 0,
      id_restaurante: 1,
      nombre: "Propietario",
      email: "",
      rol: "propietario",
      departamento: "Dirección",
      pin_acceso: "••••",
      vacaciones_anuales: 30,
      activo: true,
    };
  });

  const [aiQuota, setAiQuota] = useState<AiQuotaStatus>({
    periodo: new Date().toISOString().slice(0, 7),
    documentos_procesados: 0,
    paginas_procesadas: 0,
    cuota_limite: 400,
    restantes: 400,
  });

  const [ops, setOps] = useState<RestaurantOperationsState>(() =>
    loadLocalOps(activeLocationId),
  );
  const [opsLoading, setOpsLoading] = useState(false);
  const [migrationRequired, setMigrationRequired] = useState(false);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);

  const refreshContext = useCallback(async () => {
    try {
      setOpsLoading(true);
      const [ctxRes, extractStatusRes, stateRes] = await Promise.all([
        authFetch(`/api/gastronova/context?restaurantId=${activeLocationId}`),
        authFetch(`/api/albaranes/extract?restaurantId=${activeLocationId}`),
        authFetch(`/api/gastronova/state?restaurantId=${activeLocationId}`),
      ]);

      if (ctxRes.ok) {
        const ctxJson = await ctxRes.json();
        if (Array.isArray(ctxJson.locations) && ctxJson.locations.length) {
          setLocations(ctxJson.locations);
        }
        if (Array.isArray(ctxJson.staff) && ctxJson.staff.length) {
          setStaff(ctxJson.staff);
        }
        setIsSuperAdmin(Boolean(ctxJson.isSuperAdmin));
        if (ctxJson.migrationRequired) setMigrationRequired(true);
      }

      if (extractStatusRes.ok) {
        const extJson = await extractStatusRes.json();
        if (extJson.quota) setAiQuota(extJson.quota);
      }

      if (stateRes.ok) {
        const stJson = await stateRes.json();
        if (stJson.missingMigration) setMigrationRequired(true);
        if (stJson.syncedWithSupabase && stJson.state) {
          const remoteState = {
            ...createEmptyOperationsState(),
            ...stJson.state,
          };
          setOps(remoteState);
          saveLocalOps(activeLocationId, remoteState);
          return;
        }
      }
      setOps(loadLocalOps(activeLocationId));
    } catch {
      setOps(loadLocalOps(activeLocationId));
    } finally {
      setOpsLoading(false);
    }
  }, [activeLocationId]);

  useEffect(() => {
    refreshContext();
  }, [refreshContext]);

  const activeLocation = useMemo(
    () =>
      locations.find((l) => l.id_restaurante === activeLocationId) ||
      locations[0] ||
      DEFAULT_LOCATIONS[0],
    [locations, activeLocationId],
  );

  const switchLocation = useCallback((id: number) => {
    setActiveLocationId(id);
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_ACTIVE_LOC, String(id));
    }
  }, []);

  const createLocation = useCallback(
    async (payload: {
      nombre: string;
      cif?: string;
      direccion?: string;
      ciudad?: string;
      aforo_maximo?: number;
    }) => {
      try {
        const res = await authFetch("/api/gastronova/context", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "create_location", ...payload }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          return { ok: false, error: data.error || "Error creando el local." };
        }
        await refreshContext();
        if (data.location?.id_restaurante) {
          switchLocation(data.location.id_restaurante);
        }
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : "Error de red",
        };
      }
    },
    [refreshContext, switchLocation],
  );

  const updateLocation = useCallback(
    async (patch: Partial<RestaurantLocation>) => {
      setLocations((prev) =>
        prev.map((l) =>
          l.id_restaurante === activeLocationId ? { ...l, ...patch } : l,
        ),
      );
      const res = await authFetch("/api/gastronova/context", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_location",
          id_restaurante: activeLocationId,
          ...patch,
        }),
      }).catch(() => null);
      if (res?.ok && (patch.plan || patch.cuota_albaranes_mes)) {
        await refreshContext();
      }
    },
    [activeLocationId, refreshContext],
  );

  const verifyAndSwitchPin = useCallback(
    async (userId: number, pin: string) => {
      try {
        const res = await authFetch("/api/gastronova/context", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "verify_pin",
            id_restaurante: activeLocationId,
            id_usuario: userId,
            pin,
          }),
        });
        const data = await res.json();
        if (res.ok && data.success && data.user) {
          setActiveStaff(data.user);
          if (typeof window !== "undefined") {
            sessionStorage.setItem(STORAGE_ACTIVE_STAFF, JSON.stringify(data.user));
          }
          return { ok: true };
        }
        return { ok: false, error: data.error || "PIN incorrecto." };
      } catch {
        return { ok: false, error: "Error de conexión verificando el PIN." };
      }
    },
    [activeLocationId],
  );

  const upsertStaffMember = useCallback(
    async (
      member: Partial<StaffMember> & { nombre: string; crearAcceso?: boolean },
    ) => {
      const res = await authFetch("/api/gastronova/context", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "upsert_staff",
          id_restaurante: activeLocationId,
          ...member,
        }),
      }).catch(() => null);
      if (res?.ok) {
        const json = await res.json().catch(() => ({}));
        await refreshContext();
        return {
          inviteLink: json.inviteLink || null,
          emailSent: Boolean(json.emailSent),
        };
      } else {
        setStaff((prev) => {
          const nextId = member.id_usuario || Date.now();
          const full: StaffMember = {
            id_usuario: nextId,
            id_restaurante: activeLocationId,
            nombre: member.nombre,
            email: member.email || "",
            telefono: member.telefono || "",
            rol: member.rol || "sala",
            departamento: member.departamento || "Sala",
            pin_acceso: member.pin_acceso || "1111",
            vacaciones_anuales: member.vacaciones_anuales || 30,
            activo: member.activo !== false,
          };
          return [full, ...prev.filter((p) => p.id_usuario !== nextId)];
        });
      }
    },
    [activeLocationId, refreshContext],
  );

  const canAccess = useCallback(
    (section: string) => {
      const allowed = ROLE_ACCESS[activeStaff.rol] || ["*"];
      return allowed.includes("*") || allowed.includes(section);
    },
    [activeStaff.rol],
  );

  const updateOps = useCallback(
    (updater: (prev: RestaurantOperationsState) => RestaurantOperationsState) => {
      setOps((prev) => {
        const next = updater(prev);
        saveLocalOps(activeLocationId, next);
        return next;
      });
    },
    [activeLocationId],
  );

  const syncRemote = useCallback(
    async (payload: Record<string, unknown>) => {
      try {
        const res = await authFetch("/api/gastronova/state", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ restaurantId: activeLocationId, ...payload }),
        });
        return await res.json();
      } catch {
        return null;
      }
    },
    [activeLocationId],
  );

  const upsertSupplier = useCallback(
    async (supplier: SupplierRecord): Promise<SupplierRecord> => {
      updateOps((prev) => ({
        ...prev,
        suppliers: [supplier, ...prev.suppliers.filter((s) => s.id !== supplier.id)],
      }));
      const res = await syncRemote({ action: "upsert_supplier", supplier });
      const persistedId = res?.success && res?.id ? String(res.id) : supplier.id;
      const persisted: SupplierRecord = { ...supplier, id: persistedId };
      if (persistedId !== supplier.id) {
        updateOps((prev) => ({
          ...prev,
          suppliers: [
            persisted,
            ...prev.suppliers.filter((s) => s.id !== supplier.id && s.id !== persistedId),
          ],
          documents: prev.documents.map((d) =>
            d.supplier === supplier.id ? { ...d, supplier: persistedId } : d,
          ),
        }));
      }
      return persisted;
    },
    [updateOps, syncRemote],
  );

  const upsertProduct = useCallback(
    async (product: ProductRecord): Promise<ProductRecord> => {
      updateOps((prev) => ({
        ...prev,
        products: [product, ...prev.products.filter((p) => p.id !== product.id)],
      }));
      const res = await syncRemote({ action: "upsert_product", product });
      const persistedId = res?.success && res?.id ? String(res.id) : product.id;
      const persisted: ProductRecord = { ...product, id: persistedId };
      if (persistedId !== product.id) {
        updateOps((prev) => ({
          ...prev,
          products: [
            persisted,
            ...prev.products.filter((p) => p.id !== product.id && p.id !== persistedId),
          ],
          documents: prev.documents.map((d) => ({
            ...d,
            lines: d.lines.map((l) =>
              l.product === product.id ? { ...l, product: persistedId } : l,
            ),
          })),
        }));
      }
      return persisted;
    },
    [updateOps, syncRemote],
  );

  const saveDocument = useCallback(
    async (doc: PurchaseDoc): Promise<PurchaseDoc> => {
      updateOps((prev) => ({
        ...prev,
        documents: [doc, ...prev.documents.filter((d) => d.id !== doc.id)],
      }));
      const res = await syncRemote({ action: "save_document", document: doc });
      const persistedId = res?.success && res?.id ? String(res.id) : doc.id;
      const persisted: PurchaseDoc = { ...doc, id: persistedId };
      if (persistedId !== doc.id) {
        updateOps((prev) => ({
          ...prev,
          documents: [
            persisted,
            ...prev.documents.filter((d) => d.id !== doc.id && d.id !== persistedId),
          ],
        }));
      }
      return persisted;
    },
    [updateOps, syncRemote],
  );

  const deleteDocuments = useCallback(
    async (ids: string[]) => {
      const idSet = new Set(ids);
      updateOps((prev) => ({
        ...prev,
        documents: prev.documents.filter((d) => !idSet.has(d.id)),
      }));
      await syncRemote({ action: "delete_documents", ids });
    },
    [updateOps, syncRemote],
  );

  const upsertRecipe = useCallback(
    async (recipe: RecipeRecord) => {
      updateOps((prev) => ({
        ...prev,
        recipes: [recipe, ...prev.recipes.filter((r) => r.id !== recipe.id)],
      }));
      await syncRemote({ action: "save_recipe", recipe });
    },
    [updateOps, syncRemote],
  );

  const addAdjustment = useCallback(
    async (adj: InventoryAdjustment) => {
      updateOps((prev) => ({
        ...prev,
        adjustments: [adj, ...prev.adjustments],
        products: prev.products.map((p) =>
          p.id === adj.product ? { ...p, stock: adj.after, updated: adj.date } : p,
        ),
      }));
      await syncRemote({ action: "save_adjustment", adjustment: adj });
    },
    [updateOps, syncRemote],
  );

  const addMovement = useCallback(
    async (move: CashMovement) => {
      updateOps((prev) => ({ ...prev, moves: [move, ...prev.moves] }));
      await syncRemote({ action: "save_movement", movement: move });
    },
    [updateOps, syncRemote],
  );

  const saveClosure = useCallback(
    async (closure: CashClosure) => {
      updateOps((prev) => ({
        ...prev,
        closures: [closure, ...prev.closures.filter((c) => c.id !== closure.id)],
      }));
      await syncRemote({ action: "save_closure", closure });
    },
    [updateOps, syncRemote],
  );

  const saveTipDistribution = useCallback(
    async (tip: TipDistribution) => {
      updateOps((prev) => ({
        ...prev,
        tips: [tip, ...prev.tips.filter((t) => t.id !== tip.id)],
      }));
    },
    [updateOps],
  );

  const addTicketsBatch = useCallback(
    async (tickets: SalesTicket[], source = "tpv") => {
      if (!tickets.length) return;
      const incomingIds = new Set(tickets.map((t) => t.id));
      updateOps((prev) => ({
        ...prev,
        tickets: [...tickets, ...prev.tickets.filter((t) => !incomingIds.has(t.id))],
      }));
      await syncRemote({ action: "save_tickets", tickets, source });
    },
    [updateOps, syncRemote],
  );

  const addTicket = useCallback(
    async (ticket: SalesTicket) => {
      await addTicketsBatch([ticket], "manual");
    },
    [addTicketsBatch],
  );

  const upsertShift = useCallback(
    (shift: StaffShift) => {
      updateOps((prev) => ({
        ...prev,
        shifts: [shift, ...prev.shifts.filter((s) => s.id !== shift.id)],
      }));
    },
    [updateOps],
  );

  const addTimeclock = useCallback(
    (tc: StaffTimeclock) => {
      updateOps((prev) => ({
        ...prev,
        timeclocks: [tc, ...prev.timeclocks.filter((t) => t.id !== tc.id)],
      }));
    },
    [updateOps],
  );

  const upsertLeave = useCallback(
    (leave: StaffLeave) => {
      updateOps((prev) => ({
        ...prev,
        leaves: [leave, ...prev.leaves.filter((l) => l.id !== leave.id)],
      }));
    },
    [updateOps],
  );

  const recordGestoriaDispatch = useCallback(
    async (dispatch: GestoriaDispatch) => {
      updateOps((prev) => ({
        ...prev,
        gestoriaDispatches: [dispatch, ...prev.gestoriaDispatches],
      }));
      await syncRemote({ action: "record_gestoria", dispatch });
    },
    [updateOps, syncRemote],
  );

  const value: RestaurantContextValue = {
    locations,
    activeLocationId,
    activeLocation,
    switchLocation,
    createLocation,
    updateLocation,
    staff,
    activeStaff,
    verifyAndSwitchPin,
    upsertStaffMember,
    canAccess,
    aiQuota,
    isSuperAdmin,
    setAiQuota,
    refreshContext,
    ops,
    opsLoading,
    migrationRequired,
    upsertSupplier,
    upsertProduct,
    saveDocument,
    deleteDocuments,
    upsertRecipe,
    addAdjustment,
    addMovement,
    saveClosure,
    saveTipDistribution,
    addTicket,
    addTicketsBatch,
    upsertShift,
    addTimeclock,
    upsertLeave,
    recordGestoriaDispatch,
  };

  return (
    <RestaurantContext.Provider value={value}>
      {children}
    </RestaurantContext.Provider>
  );
}

export function useRestaurant() {
  const ctx = useContext(RestaurantContext);
  if (!ctx) {
    throw new Error("useRestaurant debe usarse dentro de RestaurantProvider");
  }
  return ctx;
}
