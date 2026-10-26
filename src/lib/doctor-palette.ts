// Paleta de colores predefinida para doctores y especialistas en agenda
export const DOCTOR_PALETTES = [
  { id: "sky", name: "Celeste Clínico", hex: "#0284c7", bg: "bg-sky-50", text: "text-sky-700", border: "border-sky-200", dot: "bg-sky-500", badge: "bg-sky-100 text-sky-800" },
  { id: "indigo", name: "Índigo Real", hex: "#6366f1", bg: "bg-indigo-50", text: "text-indigo-700", border: "border-indigo-200", dot: "bg-indigo-500", badge: "bg-indigo-100 text-indigo-800" },
  { id: "emerald", name: "Verde Esmeralda", hex: "#059669", bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200", dot: "bg-emerald-500", badge: "bg-emerald-100 text-emerald-800" },
  { id: "amber", name: "Ámbar Cálido", hex: "#d97706", bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200", dot: "bg-amber-500", badge: "bg-amber-100 text-amber-800" },
  { id: "purple", name: "Púrpura Dental", hex: "#9333ea", bg: "bg-purple-50", text: "text-purple-700", border: "border-purple-200", dot: "bg-purple-500", badge: "bg-purple-100 text-purple-800" },
  { id: "rose", name: "Rosa Salud", hex: "#e11d48", bg: "bg-rose-50", text: "text-rose-700", border: "border-rose-200", dot: "bg-rose-500", badge: "bg-rose-100 text-rose-800" },
  { id: "teal", name: "Turquesa", hex: "#0d9488", bg: "bg-teal-50", text: "text-teal-700", border: "border-teal-200", dot: "bg-teal-500", badge: "bg-teal-100 text-teal-800" },
];

export function getDoctorPalette(indexOrId: number | string = 0) {
  const num = typeof indexOrId === "number" ? indexOrId : parseInt(String(indexOrId).replace(/\D/g, "") || "0");
  const idx = Math.abs(num) % DOCTOR_PALETTES.length;
  return DOCTOR_PALETTES[idx];
}
