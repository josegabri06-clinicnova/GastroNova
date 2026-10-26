import { DoctorForm, ROLES_DOCTOR } from '@/views/admin/clinicas/nueva/types';

interface DoctorsBlockProps {
  doctores: DoctorForm[];
  onAdd: () => void;
  onRemove: (id: string) => void;
  onChange: (id: string, field: keyof DoctorForm, value: string) => void;
}

const inputClass =
  'w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:ring-2 focus:ring-teal-500 focus:border-transparent min-h-[44px]';
const labelClass = 'block text-sm font-medium text-gray-700 mb-1.5';

export default function DoctorsBlock({ doctores, onAdd, onRemove, onChange }: DoctorsBlockProps) {
  return (
    <section className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <header className="flex items-start gap-3 px-5 md:px-6 py-5 border-b border-gray-100">
        <span className="w-8 h-8 rounded-full bg-teal-50 text-teal-700 text-sm font-semibold flex items-center justify-center flex-shrink-0">
          2
        </span>
        <div>
          <h2 className="text-base font-semibold text-gray-900">Doctores / Especialistas</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            Añade los profesionales y su calendario de Google para las citas.
          </p>
        </div>
      </header>

      <div className="px-5 md:px-6 py-6 space-y-4">
        {doctores.map((doctor, index) => (
          <div key={doctor.id} className="rounded-lg border border-gray-200 p-4 md:p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-teal-50 flex items-center justify-center">
                  <i className="ri-user-star-line text-teal-600"></i>
                </div>
                <span className="text-sm font-semibold text-gray-800">Doctor {index + 1}</span>
              </div>
              {doctores.length > 1 && (
                <button
                  type="button"
                  onClick={() => onRemove(doctor.id)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                  title="Eliminar doctor"
                >
                  <i className="ri-delete-bin-line text-lg"></i>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className={labelClass}>
                  Nombre del Doctor <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={doctor.nombre}
                  onChange={(e) => onChange(doctor.id, 'nombre', e.target.value)}
                  placeholder="Ej: Dr. Carlos Ruiz"
                  className={inputClass}
                />
              </div>

              <div className="md:col-span-2">
                <label className={labelClass}>
                  Email de Google Calendar <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  value={doctor.id_calendario_google}
                  onChange={(e) => onChange(doctor.id, 'id_calendario_google', e.target.value)}
                  placeholder="Ej: citas@clinica.com"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Especialidad</label>
                <input
                  type="text"
                  value={doctor.especialidad}
                  onChange={(e) => onChange(doctor.id, 'especialidad', e.target.value)}
                  placeholder="Ej: Odontología General / Ortodoncia"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Rol</label>
                <select
                  value={doctor.rol}
                  onChange={(e) => onChange(doctor.id, 'rol', e.target.value)}
                  className={inputClass}
                >
                  {ROLES_DOCTOR.map((rol) => (
                    <option key={rol.value} value={rol.value}>
                      {rol.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        ))}

        <button
          type="button"
          onClick={onAdd}
          className="w-full border-2 border-dashed border-gray-300 rounded-lg py-3 text-sm font-medium text-gray-600 hover:border-teal-400 hover:text-teal-600 hover:bg-teal-50/40 transition-colors cursor-pointer flex items-center justify-center gap-2"
        >
          <i className="ri-add-line text-lg"></i>
          Añadir Doctor
        </button>
      </div>
    </section>
  );
}