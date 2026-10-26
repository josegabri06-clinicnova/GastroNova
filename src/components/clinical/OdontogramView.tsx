import { useState } from 'react';
import { ToothData, ToothCondition } from '../../lib/clinical-records';

interface OdontogramViewProps {
  odontograma: Record<number, ToothData>;
  onChangeTooth: (tooth: ToothData) => void;
  readOnly?: boolean;
}

const UPPER_RIGHT = [18, 17, 16, 15, 14, 13, 12, 11];
const UPPER_LEFT = [21, 22, 23, 24, 25, 26, 27, 28];
const LOWER_RIGHT = [48, 47, 46, 45, 44, 43, 42, 41];
const LOWER_LEFT = [31, 32, 33, 34, 35, 36, 37, 38];

const CONDITIONS: Array<{
  id: ToothCondition;
  label: string;
  color: string;
  bgColor: string;
  desc: string;
}> = [
  { id: 'sano', label: 'Sano', color: '#10B981', bgColor: 'bg-emerald-500', desc: 'Pieza íntegra sin patología' },
  { id: 'caries', label: 'Caries activa', color: '#EF4444', bgColor: 'bg-rose-500', desc: 'Lesión cariosa a tratar' },
  { id: 'obturacion', label: 'Obturación / Empaste', color: '#3B82F6', bgColor: 'bg-blue-500', desc: 'Restauración realizada' },
  { id: 'endodoncia', label: 'Endodoncia', color: '#F59E0B', bgColor: 'bg-amber-500', desc: 'Tratamiento de conductos' },
  { id: 'corona', label: 'Corona / Funda', color: '#8B5CF6', bgColor: 'bg-purple-500', desc: 'Prótesis fija unitaria' },
  { id: 'implante', label: 'Implante', color: '#06B6D4', bgColor: 'bg-cyan-500', desc: 'Fijación de titanio colocada' },
  { id: 'ausente', label: 'Pieza ausente', color: '#64748B', bgColor: 'bg-slate-500', desc: 'Diente no presente' },
  { id: 'extraccion', label: 'Extracción indicada', color: '#DC2626', bgColor: 'bg-red-700', desc: 'Extracción programada' },
  { id: 'protesis', label: 'Puente / Prótesis', color: '#EC4899', bgColor: 'bg-pink-500', desc: 'Rehabilitación protésica' },
];

export default function OdontogramView({
  odontograma,
  onChangeTooth,
  readOnly = false,
}: OdontogramViewProps) {
  const [selectedToothNum, setSelectedToothNum] = useState<number>(11);
  const [selectedSurface, setSelectedSurface] = useState<'general' | 'O' | 'V' | 'L' | 'M' | 'D'>('general');

  const currentTooth: ToothData = odontograma[selectedToothNum] || {
    pieza: selectedToothNum,
    caras: {},
    estado_general: 'sano',
  };

  const handleApplyCondition = (condition: ToothCondition) => {
    if (readOnly) return;
    const updated: ToothData = {
      ...currentTooth,
      pieza: selectedToothNum,
      caras: { ...currentTooth.caras },
    };

    if (selectedSurface === 'general') {
      updated.estado_general = condition;
      if (condition === 'ausente') {
        updated.caras = {};
      }
    } else {
      updated.caras[selectedSurface] = condition;
      // Si aplicamos caries o empaste a una cara, el estado general deja de ser 'sano'
      if (condition === 'caries' && updated.estado_general === 'sano') {
        updated.estado_general = 'caries';
      }
    }

    onChangeTooth(updated);
  };

  const getFaceColor = (tooth: ToothData, face: 'O' | 'V' | 'L' | 'M' | 'D') => {
    const faceCond = tooth.caras?.[face];
    if (faceCond === 'caries') return '#EF4444'; // Rojo
    if (faceCond === 'obturacion') return '#3B82F6'; // Azul
    if (faceCond === 'endodoncia') return '#F59E0B'; // Amarillo

    // Si la pieza general tiene un estado especial:
    if (tooth.estado_general === 'corona') return '#8B5CF6';
    if (tooth.estado_general === 'implante') return '#06B6D4';
    if (tooth.estado_general === 'ausente') return '#E2E8F0';
    return '#FFFFFF';
  };

  const renderToothSVG = (pieza: number) => {
    const tooth = odontograma[pieza] || { pieza, caras: {}, estado_general: 'sano' };
    const isSelected = selectedToothNum === pieza;
    const isAusente = tooth.estado_general === 'ausente';
    const isImplante = tooth.estado_general === 'implante';
    const isCorona = tooth.estado_general === 'corona';
    const isExtraccion = tooth.estado_general === 'extraccion';

    return (
      <div
        key={pieza}
        onClick={() => setSelectedToothNum(pieza)}
        className={`flex flex-col items-center cursor-pointer transition-all p-1 rounded-xl group ${
          isSelected
            ? 'bg-sky-100 ring-2 ring-sky-500 scale-105 shadow-md'
            : 'hover:bg-slate-100 hover:scale-102'
        }`}
        title={`Pieza ${pieza} (${tooth.estado_general})`}
      >
        <span
          className={`text-[11px] font-bold mb-1 ${
            isSelected ? 'text-sky-700' : 'text-slate-600'
          }`}
        >
          {pieza}
        </span>

        {/* Esquema anatómico de 5 caras: Oclusal (centro), Vestibular (arriba), Lingual (abajo), Mesial y Distal */}
        <div className="relative w-8 h-8 sm:w-9 sm:h-9">
          <svg viewBox="0 0 40 40" className="w-full h-full drop-shadow-xs">
            {/* Cara Vestibular (Arriba) */}
            <polygon
              points="0,0 40,0 30,10 10,10"
              fill={getFaceColor(tooth, 'V')}
              stroke="#64748B"
              strokeWidth="1.2"
              className="transition-colors hover:opacity-80"
            />
            {/* Cara Lingual / Palatina (Abajo) */}
            <polygon
              points="10,30 30,30 40,40 0,40"
              fill={getFaceColor(tooth, 'L')}
              stroke="#64748B"
              strokeWidth="1.2"
              className="transition-colors hover:opacity-80"
            />
            {/* Cara Mesial (Izquierda) */}
            <polygon
              points="0,0 10,10 10,30 0,40"
              fill={getFaceColor(tooth, 'M')}
              stroke="#64748B"
              strokeWidth="1.2"
              className="transition-colors hover:opacity-80"
            />
            {/* Cara Distal (Derecha) */}
            <polygon
              points="40,0 40,40 30,30 30,10"
              fill={getFaceColor(tooth, 'D')}
              stroke="#64748B"
              strokeWidth="1.2"
              className="transition-colors hover:opacity-80"
            />
            {/* Cara Oclusal / Incisal (Centro) */}
            <polygon
              points="10,10 30,10 30,30 10,30"
              fill={getFaceColor(tooth, 'O')}
              stroke="#64748B"
              strokeWidth="1.2"
              className="transition-colors hover:opacity-80"
            />

            {/* Simbología sobrepuesta de estado general */}
            {isAusente && (
              <g stroke="#EF4444" strokeWidth="3" strokeLinecap="round">
                <line x1="4" y1="4" x2="36" y2="36" />
                <line x1="36" y1="4" x2="4" y2="36" />
              </g>
            )}
            {isImplante && (
              <circle cx="20" cy="20" r="7" fill="#06B6D4" stroke="#0891B2" strokeWidth="2" />
            )}
            {isCorona && (
              <circle cx="20" cy="20" r="6" fill="#8B5CF6" stroke="#6D28D9" strokeWidth="1.5" />
            )}
            {isExtraccion && (
              <g stroke="#DC2626" strokeWidth="2.5" strokeDasharray="3,3">
                <circle cx="20" cy="20" r="14" fill="none" />
              </g>
            )}
          </svg>
        </div>

        {/* Indicador de patología general */}
        <span
          className={`w-2 h-2 rounded-full mt-1.5 ${
            tooth.estado_general === 'sano'
              ? 'bg-emerald-400'
              : tooth.estado_general === 'caries'
              ? 'bg-rose-500 animate-pulse'
              : tooth.estado_general === 'obturacion'
              ? 'bg-blue-500'
              : tooth.estado_general === 'endodoncia'
              ? 'bg-amber-500'
              : tooth.estado_general === 'implante'
              ? 'bg-cyan-500'
              : tooth.estado_general === 'corona'
              ? 'bg-purple-500'
              : tooth.estado_general === 'ausente'
              ? 'bg-slate-400'
              : 'bg-gray-300'
          }`}
        ></span>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-xs">
      {/* Header Odontograma */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-teal-500 animate-pulse"></span>
            <h3 className="text-base font-bold text-slate-900">
              Odontograma Dental Interactivo (FDI)
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Haz clic sobre una pieza para inspeccionar sus 5 caras anatómicas y aplicar diagnóstico
          </p>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200">
            Piezas adultas (18-48)
          </span>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-sky-50 text-sky-700 border border-sky-200">
            32 Piezas
          </span>
        </div>
      </div>

      {/* Rejilla Dental: Arcada Superior e Inferior */}
      <div className="my-6 overflow-x-auto pb-2">
        <div className="min-w-[580px] flex flex-col items-center gap-5">
          {/* Arcada Superior (Maxilar) */}
          <div className="w-full flex items-center justify-center gap-4 bg-slate-50/70 p-3 rounded-2xl border border-slate-200/80">
            {/* Cuadrante 1 (Derecha Paciente) */}
            <div className="flex items-center gap-1 sm:gap-2">
              {UPPER_RIGHT.map(renderToothSVG)}
            </div>
            {/* Separador Línea Media */}
            <div className="w-0.5 h-16 bg-sky-300 rounded-full"></div>
            {/* Cuadrante 2 (Izquierda Paciente) */}
            <div className="flex items-center gap-1 sm:gap-2">
              {UPPER_LEFT.map(renderToothSVG)}
            </div>
          </div>

          <span className="text-[10px] font-bold tracking-widest uppercase text-slate-400 bg-white px-3 py-0.5 rounded-full border border-slate-200 shadow-2xs">
            Línea de Oclusión Media
          </span>

          {/* Arcada Inferior (Mandíbula) */}
          <div className="w-full flex items-center justify-center gap-4 bg-slate-50/70 p-3 rounded-2xl border border-slate-200/80">
            {/* Cuadrante 4 (Derecha Paciente) */}
            <div className="flex items-center gap-1 sm:gap-2">
              {LOWER_RIGHT.map(renderToothSVG)}
            </div>
            {/* Separador Línea Media */}
            <div className="w-0.5 h-16 bg-sky-300 rounded-full"></div>
            {/* Cuadrante 3 (Izquierda Paciente) */}
            <div className="flex items-center gap-1 sm:gap-2">
              {LOWER_LEFT.map(renderToothSVG)}
            </div>
          </div>
        </div>
      </div>

      {/* Panel de Control de la Pieza Seleccionada */}
      <div className="bg-gradient-to-br from-slate-50 via-white to-sky-50/30 rounded-2xl border border-slate-200/90 p-4 sm:p-5 mt-4">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-slate-200/60">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-sky-500 text-white font-extrabold text-lg flex items-center justify-center shadow-xs">
              {selectedToothNum}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-bold text-slate-900">
                  Pieza Dental {selectedToothNum}
                </h4>
                <span className="text-xs px-2 py-0.5 rounded-md font-semibold bg-white border border-slate-200 text-slate-700 capitalize">
                  {currentTooth.estado_general}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {selectedToothNum <= 28 ? 'Arcada Superior (Maxilar)' : 'Arcada Inferior (Mandíbula)'}
              </p>
            </div>
          </div>

          {/* Selector de Cara Anatómica */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-semibold text-slate-600 mr-1">Superficie:</span>
            {[
              { id: 'general', label: 'Toda la pieza' },
              { id: 'O', label: 'Oclusal (O)' },
              { id: 'V', label: 'Vestibular (V)' },
              { id: 'L', label: 'Lingual (L)' },
              { id: 'M', label: 'Mesial (M)' },
              { id: 'D', label: 'Distal (D)' },
            ].map((s) => (
              <button
                key={s.id}
                onClick={() => setSelectedSurface(s.id as any)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  selectedSurface === s.id
                    ? 'bg-sky-600 text-white shadow-2xs'
                    : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Paleta de Diagnóstico y Tratamiento */}
        {!readOnly && (
          <div className="pt-4">
            <p className="text-xs font-semibold text-slate-700 mb-2.5">
              Aplicar patología / tratamiento a {selectedSurface === 'general' ? 'toda la pieza' : `cara ${selectedSurface}`}:
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
              {CONDITIONS.map((cond) => (
                <button
                  key={cond.id}
                  onClick={() => handleApplyCondition(cond.id)}
                  className="flex items-center gap-2 p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 hover:border-sky-300 transition-all text-left cursor-pointer group shadow-2xs"
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: cond.color }}
                  ></span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-800 leading-tight group-hover:text-sky-700">
                      {cond.label}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
