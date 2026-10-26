import {
  ClinicaFormData,
  DIAS_SEMANA,
  HorarioAtencion,
  HorarioDia,
  TIMEZONES,
} from '@/views/admin/clinicas/nueva/types';

interface GeneralDataBlockProps {
  data: ClinicaFormData;
  onChange: (field: keyof ClinicaFormData, value: string | number) => void;
  onHorarioChange: (dia: keyof HorarioAtencion, campo: keyof HorarioDia, value: string) => void;
}

const inputClass =
  'w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:ring-2 focus:ring-teal-500 focus:border-transparent min-h-[44px]';
const labelClass = 'block text-sm font-medium text-gray-700 mb-1.5';

export default function GeneralDataBlock({
  data,
  onChange,
  onHorarioChange,
}: GeneralDataBlockProps) {
  return (
    <section className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <header className="flex items-start gap-3 px-5 md:px-6 py-5 border-b border-gray-100">
        <span className="w-8 h-8 rounded-full bg-teal-50 text-teal-700 text-sm font-semibold flex items-center justify-center flex-shrink-0">
          1
        </span>
        <div>
          <h2 className="text-base font-semibold text-gray-900">Datos generales de la clínica</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            Información de contacto, WhatsApp Business y horario de atención.
          </p>
        </div>
      </header>

      <div className="px-5 md:px-6 py-6 space-y-5">
        <div>
          <label className={labelClass}>
            Nombre de la Clínica <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={data.nombre_clinica}
            onChange={(e) => onChange('nombre_clinica', e.target.value)}
            placeholder="Ej: Clínica Dental Madrid Centro"
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={labelClass}>
              Teléfono de WhatsApp <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={data.telefono}
              onChange={(e) => onChange('telefono', e.target.value)}
              placeholder="Ej: 34618298911"
              className={inputClass}
            />
            <p className="text-xs text-gray-400 mt-1.5">Formato internacional, sin símbolos ni espacios.</p>
          </div>
          <div>
            <label className={labelClass}>
              Email de Contacto <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              value={data.email}
              onChange={(e) => onChange('email', e.target.value)}
              placeholder="Ej: contacto@clinica.com"
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={labelClass}>Dirección</label>
            <input
              type="text"
              value={data.direccion}
              onChange={(e) => onChange('direccion', e.target.value)}
              placeholder="Ej: Calle Gran Vía 45, 2º"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Ciudad</label>
            <input
              type="text"
              value={data.ciudad}
              onChange={(e) => onChange('ciudad', e.target.value)}
              placeholder="Ej: Madrid"
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={labelClass}>Zona Horaria</label>
            <select
              value={data.timezone}
              onChange={(e) => onChange('timezone', e.target.value)}
              className={inputClass}
            >
              {TIMEZONES.map((tz) => (
                <option key={tz} value={tz}>
                  {tz}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Horas de Antelación del Recordatorio</label>
            <div className="relative">
              <input
                type="number"
                min={1}
                max={168}
                value={data.horas_recordatorio}
                onChange={(e) => onChange('horas_recordatorio', Number(e.target.value))}
                className={`${inputClass} pr-16`}
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-gray-400">
                horas
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-1.5">
              Antelación con la que se envía el recordatorio por WhatsApp.
            </p>
          </div>
        </div>

        <div className="pt-5 border-t border-gray-100">
          <div className="flex items-center gap-2 mb-4">
            <i className="ri-time-line text-teal-600 text-lg"></i>
            <h3 className="text-sm font-semibold text-gray-900">Horario de Atención General</h3>
          </div>
          <div className="space-y-3">
            {DIAS_SEMANA.map((dia) => (
              <div
                key={dia.key}
                className="grid grid-cols-1 sm:grid-cols-[120px_1fr_1fr] items-center gap-3"
              >
                <span className="text-sm text-gray-600">{dia.label}</span>
                <div className="relative">
                  <span className="sm:hidden block text-xs text-gray-400 mb-1">Inicio</span>
                  <input
                    type="time"
                    value={data.horario_atencion[dia.key].inicio}
                    onChange={(e) => onHorarioChange(dia.key, 'inicio', e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div className="relative">
                  <span className="sm:hidden block text-xs text-gray-400 mb-1">Fin</span>
                  <input
                    type="time"
                    value={data.horario_atencion[dia.key].fin}
                    onChange={(e) => onHorarioChange(dia.key, 'fin', e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}