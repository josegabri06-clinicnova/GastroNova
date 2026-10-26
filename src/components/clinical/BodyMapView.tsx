import { useState } from 'react';
import { BodyZoneTreatment } from '../../lib/clinical-records';

interface BodyMapViewProps {
  zonas: BodyZoneTreatment[];
  onAddZone: (zone: BodyZoneTreatment) => void;
  onUpdateZone: (zone: BodyZoneTreatment) => void;
  readOnly?: boolean;
}

const BODY_REGIONS = [
  { id: 'facial_superior', nombre: 'Facial - Tercio Superior (Frente / Entrecejo)', cat: 'estetica' },
  { id: 'facial_medio', nombre: 'Facial - Tercio Medio (Ojeras / Pómulos / Rinomodelación)', cat: 'estetica' },
  { id: 'facial_inferior', nombre: 'Facial - Tercio Inferior (Labios / Surcos / Mentón)', cat: 'estetica' },
  { id: 'cuello_escote', nombre: 'Cuello & Escote (Flacidez / Rejuvenecimiento)', cat: 'estetica' },
  { id: 'columna_cervical', nombre: 'Columna Cervical & Trapecios', cat: 'fisioterapia' },
  { id: 'columna_dorsal', nombre: 'Columna Dorsal & Escapular', cat: 'fisioterapia' },
  { id: 'columna_lumbar', nombre: 'Zona Lumbar & Ciática', cat: 'fisioterapia' },
  { id: 'hombros_brazos', nombre: 'Hombros & Extremidades Superiores', cat: 'fisioterapia' },
  { id: 'abdomen_flancos', nombre: 'Abdomen & Flancos (Reducción / Firmeza)', cat: 'estetica' },
  { id: 'gluteos_caderas', nombre: 'Glúteos & Caderas (Celulitis / Reafirmación)', cat: 'estetica' },
  { id: 'piernas_rodillas', nombre: 'Piernas, Rodillas & Circulatorio', cat: 'fisioterapia' },
  { id: 'tobillos_pies', nombre: 'Tobillos & Fascia Plantar', cat: 'fisioterapia' },
];

export default function BodyMapView({
  zonas,
  onAddZone,
  onUpdateZone,
  readOnly = false,
}: BodyMapViewProps) {
  const [selectedFilter, setSelectedFilter] = useState<'todos' | 'estetica' | 'fisioterapia'>('todos');
  const [showAddModal, setShowAddModal] = useState(false);

  const [formData, setFormData] = useState({
    zona_id: BODY_REGIONS[0].id,
    categoria: 'estetica' as 'estetica' | 'fisioterapia' | 'medicina',
    tratamiento: '',
    sesiones_totales: 5,
    sesiones_completadas: 1,
    intensidad_dolor: 0,
    notas: '',
  });

  const filteredZonas = zonas.filter((z) => {
    if (selectedFilter === 'todos') return true;
    return z.categoria === selectedFilter;
  });

  const handleCreateZone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.tratamiento.trim()) return;

    const matchedRegion = BODY_REGIONS.find((r) => r.id === formData.zona_id);
    const newZone: BodyZoneTreatment = {
      id: `zone_${Date.now()}`,
      zona_id: formData.zona_id,
      zona_nombre: matchedRegion ? matchedRegion.nombre : 'Zona Corporal',
      categoria: formData.categoria,
      tratamiento: formData.tratamiento.trim(),
      sesiones_totales: Number(formData.sesiones_totales) || 1,
      sesiones_completadas: Number(formData.sesiones_completadas) || 0,
      intensidad_dolor: Number(formData.intensidad_dolor) || 0,
      notas: formData.notas.trim() || undefined,
      fecha_inicio: new Date().toISOString(),
      fecha_ultima: new Date().toISOString(),
      activo: true,
    };

    onAddZone(newZone);
    setShowAddModal(false);
    setFormData({
      zona_id: BODY_REGIONS[0].id,
      categoria: 'estetica',
      tratamiento: '',
      sesiones_totales: 5,
      sesiones_completadas: 1,
      intensidad_dolor: 0,
      notas: '',
    });
  };

  const handleIncrementSession = (zone: BodyZoneTreatment) => {
    if (readOnly) return;
    const nextCompleted = Math.min(zone.sesiones_totales, zone.sesiones_completadas + 1);
    onUpdateZone({
      ...zone,
      sesiones_completadas: nextCompleted,
      fecha_ultima: new Date().toISOString(),
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse"></span>
            <h3 className="text-base font-bold text-slate-900">
              Mapa Corporal & Protocolo de Zonas (Estética y Fisioterapia)
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Seguimiento de sesiones contratadas, técnicas aplicadas y evolución por área anatómica
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Filtros */}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200 text-xs">
            <button
              onClick={() => setSelectedFilter('todos')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                selectedFilter === 'todos' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
              }`}
            >
              Todos
            </button>
            <button
              onClick={() => setSelectedFilter('estetica')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                selectedFilter === 'estetica' ? 'bg-white text-pink-700 shadow-2xs' : 'text-slate-600'
              }`}
            >
              ✨ Estética
            </button>
            <button
              onClick={() => setSelectedFilter('fisioterapia')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                selectedFilter === 'fisioterapia' ? 'bg-white text-indigo-700 shadow-2xs' : 'text-slate-600'
              }`}
            >
              🏃 Fisioterapia
            </button>
          </div>

          {!readOnly && (
            <button
              onClick={() => setShowAddModal(true)}
              className="px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1.5 flex-shrink-0"
            >
              <i className="ri-add-line text-sm"></i>
              <span>Añadir Zona</span>
            </button>
          )}
        </div>
      </div>

      {/* Lista de Zonas / Protocolos Activos */}
      <div className="my-5">
        {filteredZonas.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 px-4 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            <div className="w-12 h-12 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center text-2xl mb-3 shadow-2xs">
              <i className="ri-user-heart-line"></i>
            </div>
            <h4 className="text-sm font-bold text-slate-800">
              Sin protocolos de zona registrados
            </h4>
            <p className="text-xs text-slate-500 max-w-sm mt-1">
              Registra los tratamientos de medicina estética o fisioterapia del paciente para hacer seguimiento de sesiones y evolución.
            </p>
            {!readOnly && (
              <button
                onClick={() => setShowAddModal(true)}
                className="mt-4 px-3 py-1.5 rounded-xl bg-teal-600 text-white text-xs font-semibold hover:bg-teal-700 transition-colors shadow-2xs"
              >
                + Registrar Primera Zona
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredZonas.map((zone) => {
              const pct = Math.round((zone.sesiones_completadas / zone.sesiones_totales) * 100);
              const isCompleted = zone.sesiones_completadas >= zone.sesiones_totales;

              return (
                <div
                  key={zone.id}
                  className="p-4 rounded-2xl border border-slate-200 bg-gradient-to-br from-white to-slate-50/60 shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span
                          className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border ${
                            zone.categoria === 'estetica'
                              ? 'bg-pink-50 text-pink-700 border-pink-200'
                              : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                          }`}
                        >
                          {zone.categoria === 'estetica' ? 'Medicina Estética' : 'Fisioterapia'}
                        </span>
                        <h4 className="text-sm font-bold text-slate-900 mt-1.5 leading-snug">
                          {zone.zona_nombre}
                        </h4>
                        <p className="text-xs font-semibold text-teal-700 mt-0.5">
                          {zone.tratamiento}
                        </p>
                      </div>

                      {/* Escala de dolor EVA o Sesión */}
                      {zone.intensidad_dolor !== undefined && zone.intensidad_dolor > 0 && (
                        <span className="text-xs font-bold px-2 py-0.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 flex items-center gap-1">
                          EVA {zone.intensidad_dolor}/10
                        </span>
                      )}
                    </div>

                    {zone.notas && (
                      <p className="text-xs text-slate-600 mt-2.5 bg-slate-100/70 p-2 rounded-xl italic">
                        "{zone.notas}"
                      </p>
                    )}
                  </div>

                  {/* Barra de Progreso de Sesiones */}
                  <div className="mt-4 pt-3 border-t border-slate-100">
                    <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                      <span className="text-slate-600">
                        Sesiones: {zone.sesiones_completadas} de {zone.sesiones_totales}
                      </span>
                      <span
                        className={isCompleted ? 'text-emerald-600 font-bold' : 'text-slate-500'}
                      >
                        {isCompleted ? 'Completado ✓' : `${pct}%`}
                      </span>
                    </div>

                    <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isCompleted ? 'bg-emerald-500' : 'bg-teal-600'
                        }`}
                        style={{ width: `${Math.min(100, pct)}%` }}
                      ></div>
                    </div>

                    {!readOnly && !isCompleted && (
                      <div className="mt-3 flex justify-end">
                        <button
                          onClick={() => handleIncrementSession(zone)}
                          className="px-2.5 py-1 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                        >
                          <i className="ri-check-line text-xs"></i>
                          <span>Registrar Sesión Realizada</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal Añadir Nueva Zona */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-base font-bold text-slate-900">
                Añadir Protocolo de Tratamiento / Zona
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <i className="ri-close-line text-xl"></i>
              </button>
            </div>

            <form onSubmit={handleCreateZone} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Categoría Clínica
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, categoria: 'estetica' })}
                    className={`p-2 rounded-xl text-xs font-bold border transition-all text-center ${
                      formData.categoria === 'estetica'
                        ? 'bg-pink-50 border-pink-400 text-pink-800 shadow-2xs'
                        : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    ✨ Medicina Estética
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, categoria: 'fisioterapia' })}
                    className={`p-2 rounded-xl text-xs font-bold border transition-all text-center ${
                      formData.categoria === 'fisioterapia'
                        ? 'bg-indigo-50 border-indigo-400 text-indigo-800 shadow-2xs'
                        : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    🏃 Fisioterapia
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Área Anatómica
                </label>
                <select
                  value={formData.zona_id}
                  onChange={(e) => setFormData({ ...formData, zona_id: e.target.value })}
                  className="w-full text-xs font-medium border border-slate-300 rounded-xl px-3 py-2 bg-white focus:ring-2 focus:ring-teal-500"
                >
                  {BODY_REGIONS.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Tratamiento / Técnica
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Botox 3 zonas, Ácido Hialurónico Labios, Punción Seca Lumbar..."
                  value={formData.tratamiento}
                  onChange={(e) => setFormData({ ...formData, tratamiento: e.target.value })}
                  className="w-full text-xs border border-slate-300 rounded-xl px-3 py-2 bg-white focus:ring-2 focus:ring-teal-500 font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Sesiones Totales (Bono)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={formData.sesiones_totales}
                    onChange={(e) => setFormData({ ...formData, sesiones_totales: Number(e.target.value) })}
                    className="w-full text-xs border border-slate-300 rounded-xl px-3 py-2 bg-white focus:ring-2 focus:ring-teal-500 font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Sesiones Completadas
                  </label>
                  <input
                    type="number"
                    min="0"
                    max={formData.sesiones_totales}
                    value={formData.sesiones_completadas}
                    onChange={(e) => setFormData({ ...formData, sesiones_completadas: Number(e.target.value) })}
                    className="w-full text-xs border border-slate-300 rounded-xl px-3 py-2 bg-white focus:ring-2 focus:ring-teal-500 font-medium"
                  />
                </div>
              </div>

              {formData.categoria === 'fisioterapia' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nivel de Dolor Inicial (Escala EVA: {formData.intensidad_dolor}/10)
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={formData.intensidad_dolor}
                    onChange={(e) => setFormData({ ...formData, intensidad_dolor: Number(e.target.value) })}
                    className="w-full accent-teal-600"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Notas de Protocolo / Observaciones
                </label>
                <textarea
                  rows={2}
                  placeholder="Observaciones de dosificación, lote o pauta de ejercicios..."
                  value={formData.notas}
                  onChange={(e) => setFormData({ ...formData, notas: e.target.value })}
                  className="w-full text-xs border border-slate-300 rounded-xl px-3 py-2 bg-white focus:ring-2 focus:ring-teal-500 font-medium"
                ></textarea>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-xs transition-colors"
                >
                  Guardar Protocolo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
