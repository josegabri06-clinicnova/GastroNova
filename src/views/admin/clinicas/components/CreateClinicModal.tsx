import { useState, useEffect, useRef } from 'react';
import { supabase } from '../../../../lib/supabase';

interface CreateClinicModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const META_CONFIG_ID = '1618678500008400';

export default function CreateClinicModal({ isOpen, onClose, onSuccess }: CreateClinicModalProps) {
  const [formData, setFormData] = useState({
    nombre_clinica: '',
    direccion: '',
    ciudad: '',
    pais: '',
    telefono: '',
    email: '',
    phone_number_id: '',
    waba_id: '',
    descripcion: '',
    activo: true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const xfbmlRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && typeof window !== 'undefined') {
      try {
        (window as any).FB?.XFBML?.parse(xfbmlRef.current || undefined);
      } catch (err) {
        console.warn('[CreateClinicModal] Error parseando XFBML:', err);
      }

      const handleMetaAuth = (e: any) => {
        const detail = e?.detail;
        console.log('[CreateClinicModal] Meta Auth capturado:', detail);
      };
      window.addEventListener('meta-auth-success', handleMetaAuth);
      return () => window.removeEventListener('meta-auth-success', handleMetaAuth);
    }
  }, [isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validaciones
    if (!formData.nombre_clinica.trim()) {
      setError('El nombre de la clínica es obligatorio');
      return;
    }
    if (!formData.telefono.trim()) {
      setError('El teléfono es obligatorio');
      return;
    }

    try {
      setLoading(true);

      const { data: newClinic, error: insertError } = await supabase
        .from('clinicas')
        .insert([{
          nombre_clinica: formData.nombre_clinica.trim(),
          direccion: formData.direccion.trim() || null,
          ciudad: formData.ciudad.trim() || null,
          pais: formData.pais.trim() || null,
          telefono: formData.telefono.trim(),
          email: formData.email.trim() || null,
          phone_number_id: formData.phone_number_id.trim() || null,
          whatsapp_phone_number_id: formData.phone_number_id.trim() || null,
          waba_id: formData.waba_id.trim() || null,
          whatsapp_waba_id: formData.waba_id.trim() || null,
          whatsapp_connection_status: formData.phone_number_id ? 'connected' : 'disconnected',
          descripcion: formData.descripcion.trim() || null,
        }])
        .select()
        .single();

      if (insertError) throw insertError;

      // Disparar aprovisionamiento automático de plantillas en segundo plano
      if (newClinic?.id_clinica && (formData.waba_id || formData.phone_number_id)) {
        fetch('/api/whatsapp/provision', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ clientId: newClinic.id_clinica }),
        }).catch((e) => console.warn('[Provisioning] Error:', e));
      }

      // Resetear formulario
      setFormData({
        nombre_clinica: '',
        direccion: '',
        ciudad: '',
        pais: '',
        telefono: '',
        email: '',
        phone_number_id: '',
        waba_id: '',
        descripcion: '',
        activo: true,
      });

      onSuccess();
      onClose();
    } catch (err) {
      console.error('Error al crear clínica:', err);
      setError('Error al crear la clínica. Por favor, intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      setError('');
      setFormData({
        nombre_clinica: '',
        direccion: '',
        ciudad: '',
        pais: '',
        telefono: '',
        email: '',
        phone_number_id: '',
        waba_id: '',
        descripcion: '',
        activo: true,
      });
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end md:items-center justify-center z-50 p-0 md:p-4">
      <div className="bg-white rounded-t-2xl md:rounded-xl shadow-2xl w-full md:max-w-2xl max-h-[95vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-4 md:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-teal-100 rounded-lg flex items-center justify-center shrink-0">
              <i className="ri-hospital-line text-lg text-teal-600"></i>
            </div>
            <div className="min-w-0">
              <h2 className="text-lg md:text-xl font-bold text-gray-900 truncate">Nueva Clínica</h2>
              <p className="text-xs md:text-sm text-gray-600 hidden md:block">Registra una nueva clínica en el sistema</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            disabled={loading}
            className="w-11 h-11 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-500 transition-colors disabled:opacity-50 shrink-0"
          >
            <i className="ri-close-line text-2xl"></i>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-4 md:p-6">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
              <i className="ri-error-warning-line text-red-600 text-lg mt-0.5 shrink-0"></i>
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          <div className="space-y-4">
            {/* Nombre de la clínica */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Nombre de la Clínica <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="nombre_clinica"
                value={formData.nombre_clinica}
                onChange={handleChange}
                placeholder="Ej: Clínica Dental Madrid Centro"
                className="w-full px-4 py-3 md:py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm min-h-[44px]"
                disabled={loading}
                required
              />
            </div>

            {/* Dirección */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Dirección
              </label>
              <input
                type="text"
                name="direccion"
                value={formData.direccion}
                onChange={handleChange}
                placeholder="Ej: Calle Gran Vía, 45"
                className="w-full px-4 py-3 md:py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm min-h-[44px]"
                disabled={loading}
              />
            </div>

            {/* Ciudad y País */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Ciudad
                </label>
                <input
                  type="text"
                  name="ciudad"
                  value={formData.ciudad}
                  onChange={handleChange}
                  placeholder="Ej: Madrid"
                  className="w-full px-4 py-3 md:py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm min-h-[44px]"
                  disabled={loading}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  País
                </label>
                <input
                  type="text"
                  name="pais"
                  value={formData.pais}
                  onChange={handleChange}
                  placeholder="Ej: España"
                  className="w-full px-4 py-3 md:py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm min-h-[44px]"
                  disabled={loading}
                />
              </div>
            </div>

            {/* Teléfono y Email */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Teléfono <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  name="telefono"
                  value={formData.telefono}
                  onChange={handleChange}
                  placeholder="Ej: +34 912 345 678"
                  className="w-full px-4 py-3 md:py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm min-h-[44px]"
                  disabled={loading}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Ej: contacto@clinica.com"
                  className="w-full px-4 py-3 md:py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm min-h-[44px]"
                  disabled={loading}
                />
              </div>
            </div>

            {/* Conexión WhatsApp Business (Meta) */}
            <div className="p-4 bg-green-50/70 border border-green-200 rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-gray-900 flex items-center gap-1.5">
                  <i className="ri-whatsapp-fill text-green-600 text-lg"></i>
                  Conexión WhatsApp Business (Meta)
                </span>
                <span className="text-xs text-green-700 font-medium">Auto-relleno activo</span>
              </div>

              {/* Botón oficial de Facebook */}
              <button
                type="button"
                onClick={async () => {
                  try {
                    const { launchWhatsAppSignup } = await import('@/utils/whatsappEmbeddedSignup');
                    const res = await launchWhatsAppSignup();
                    if (res?.phoneNumberId) {
                      setFormData(prev => ({ ...prev, phone_number_id: res.phoneNumberId }));
                    }
                    if (res?.wabaId) {
                      setFormData(prev => ({ ...prev, waba_id: res.wabaId }));
                    }
                    if (res?.phoneNumber || res?.displayPhoneNumber) {
                      setFormData(prev => ({ ...prev, telefono: prev.telefono || res.phoneNumber || res.displayPhoneNumber }));
                    }
                  } catch (err) {
                    console.warn('[CreateClinicModal] Error en launchWhatsAppSignup:', err);
                  }
                }}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-white text-xs font-semibold bg-[#1877F2] hover:bg-[#166fe5] transition-colors cursor-pointer shadow-sm"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
                <span>Continue with Facebook</span>
              </button>

              <div
                ref={xfbmlRef}
                className="sr-only opacity-0 pointer-events-none h-0 w-0 overflow-hidden"
                aria-hidden="true"
                dangerouslySetInnerHTML={{
                  __html: `
                    <fb:login-button 
                      config_id="${META_CONFIG_ID}"
                      onlogin="checkLoginState();">
                    </fb:login-button>
                  `,
                }}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Meta Phone Number ID
                  </label>
                  <input
                    type="text"
                    name="phone_number_id"
                    value={formData.phone_number_id}
                    onChange={handleChange}
                    placeholder="Ej: 123456789012345"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    WhatsApp ID (WABA)
                  </label>
                  <input
                    type="text"
                    name="waba_id"
                    value={formData.waba_id}
                    onChange={handleChange}
                    placeholder="Ej: 1618678500008400"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white"
                  />
                </div>
              </div>
            </div>

            {/* Descripción */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Descripción
              </label>
              <textarea
                name="descripcion"
                value={formData.descripcion}
                onChange={handleChange}
                placeholder="Breve descripción de la clínica..."
                rows={3}
                className="w-full px-4 py-3 md:py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm resize-none min-h-[88px]"
                disabled={loading}
              />
            </div>

            {/* Estado */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Estado
              </label>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer min-h-[44px]">
                  <input
                    type="radio"
                    name="activo"
                    checked={formData.activo === true}
                    onChange={() => setFormData(prev => ({ ...prev, activo: true }))}
                    className="w-5 h-5 text-teal-600 focus:ring-teal-500 cursor-pointer"
                    disabled={loading}
                  />
                  <span className="text-sm text-gray-700">Activa</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer min-h-[44px]">
                  <input
                    type="radio"
                    name="activo"
                    checked={formData.activo === false}
                    onChange={() => setFormData(prev => ({ ...prev, activo: false }))}
                    className="w-5 h-5 text-gray-600 focus:ring-gray-500 cursor-pointer"
                    disabled={loading}
                  />
                  <span className="text-sm text-gray-700">Inactiva</span>
                </label>
              </div>
            </div>
          </div>

          {/* Footer - Sticky en móvil */}
          <div className="sticky bottom-0 left-0 right-0 bg-white border-t border-gray-200 -mx-4 md:-mx-6 px-4 md:px-6 py-4 mt-6 flex flex-col md:flex-row items-stretch md:items-center justify-end gap-3">
            <button
              type="button"
              onClick={handleClose}
              disabled={loading}
              className="w-full md:w-auto px-4 py-3 md:py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 whitespace-nowrap min-h-[44px]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="w-full md:w-auto px-4 py-3 md:py-2.5 text-sm font-medium text-white bg-teal-600 rounded-lg hover:bg-teal-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 whitespace-nowrap min-h-[44px]"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Creando...
                </>
              ) : (
                <>
                  <i className="ri-add-line text-lg"></i>
                  Crear Clínica
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}