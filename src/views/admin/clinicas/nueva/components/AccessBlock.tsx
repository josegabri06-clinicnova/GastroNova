import { useState } from 'react';
import { AccessFormData } from '@/views/admin/clinicas/nueva/types';

interface AccessBlockProps {
  data: AccessFormData;
  onChange: (field: keyof AccessFormData, value: string) => void;
}

const inputClass =
  'w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-900 bg-white focus:ring-2 focus:ring-teal-500 focus:border-transparent min-h-[44px]';
const labelClass = 'block text-sm font-medium text-gray-700 mb-1.5';

export default function AccessBlock({ data, onChange }: AccessBlockProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <section className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <header className="flex items-start gap-3 px-5 md:px-6 py-5 border-b border-gray-100">
        <span className="w-8 h-8 rounded-full bg-teal-50 text-teal-700 text-sm font-semibold flex items-center justify-center flex-shrink-0">
          3
        </span>
        <div>
          <h2 className="text-base font-semibold text-gray-900">Acceso del dueño de la clínica</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            Credenciales con las que el cliente iniciará sesión en la plataforma.
          </p>
        </div>
      </header>

      <div className="px-5 md:px-6 py-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={labelClass}>
              Email de Acceso <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              value={data.email}
              onChange={(e) => onChange('email', e.target.value)}
              placeholder="Ej: dueno@clinica.com"
              className={inputClass}
              autoComplete="off"
            />
          </div>

          <div>
            <label className={labelClass}>
              Contraseña Temporal <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={data.password}
                onChange={(e) => onChange('password', e.target.value)}
                placeholder="Mínimo 6 caracteres"
                className={`${inputClass} pr-12`}
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
                title={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              >
                <i className={showPassword ? 'ri-eye-off-line' : 'ri-eye-line'}></i>
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-start gap-2.5 p-3.5 bg-teal-50 border border-teal-100 rounded-lg">
          <i className="ri-information-line text-teal-600 text-lg mt-0.5 flex-shrink-0"></i>
          <p className="text-xs text-teal-800">
            El dueño podrá iniciar sesión de inmediato con estas credenciales. Compártelas por un canal
            seguro y recomiéndale cambiarla tras el primer acceso.
          </p>
        </div>
      </div>
    </section>
  );
}