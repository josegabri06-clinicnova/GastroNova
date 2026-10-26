import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { useMetaWhatsAppSignup } from '@/hooks/useMetaWhatsAppSignup';
import { launchWhatsAppSignup, WHATSAPP_DIRECT_ONBOARD_URL } from '@/utils/whatsappEmbeddedSignup';
import { isSuperAdminEmail } from '@/utils/superadmin';
import EditClinicModal from './components/EditClinicModal';
import DeleteClinicModal from './components/DeleteClinicModal';
import DoctorsManagementModal from './components/DoctorsManagementModal';
import Toast from './nueva/components/Toast';

interface Clinica {
  id_clinica: number;
  nombre_clinica: string;
  direccion: string | null;
  ciudad: string | null;
  pais: string | null;
  telefono: string;
  email: string | null;
  descripcion: string | null;
  phone_number_id: string | null;
  waba_id: string | null;
  whatsapp_display_phone_number: string | null;
  whatsapp_verified_name: string | null;
  whatsapp_connection_status: string | null;
  activo: boolean | null;
  created_at: string | null;
}

export default function ClinicasPage() {
  const navigate = useNavigate();
  const { user, loading: userLoading } = useCurrentUser();
  const [clinicas, setClinicas] = useState<Clinica[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasAccess, setHasAccess] = useState(false);

  // Modal states
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDoctorsModalOpen, setIsDoctorsModalOpen] = useState(false);
  const [selectedClinica, setSelectedClinica] = useState<Clinica | null>(null);
  const [selectedDoctorsClinica, setSelectedDoctorsClinica] = useState<Clinica | null>(null);
  const [relinkingId, setRelinkingId] = useState<number | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Listener unificado del Meta Embedded Signup: captura los IDs del número que
  // se está re-vinculando y avisa al backend de ClinicNova (Vercel).
  useMetaWhatsAppSignup({
    clinicId: relinkingId,
    onSuccess: ({ wabaId, phoneId }) => {
      setClinicas((prev) =>
        prev.map((c) =>
          c.id_clinica === relinkingId
            ? {
                ...c,
                phone_number_id: phoneId || c.phone_number_id,
                waba_id: wabaId || c.waba_id,
                whatsapp_connection_status: 'connected',
              }
            : c,
        ),
      );
      setToast({ type: 'success', message: '¡WhatsApp vinculado con éxito!' });
      setTimeout(() => setToast(null), 3200);
      setRelinkingId(null);
    },
  });

  // Verificar acceso (superadmin: correos conocidos o rol 'superadmin' en usuarios_clinica)
  useEffect(() => {
    let cancelled = false;

    const checkAccess = async () => {
      if (userLoading) return;

      // 1) Correos de superadmin conocidos
      if (isSuperAdminEmail(user?.email)) {
        if (!cancelled) setHasAccess(true);
        return;
      }

      // 2) Rol 'superadmin' en la base de datos
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!session?.user) {
          if (!cancelled) {
            setHasAccess(false);
            setLoading(false);
          }
          return;
        }

        const { data, error } = await supabase
          .from('usuarios_clinica')
          .select('rol')
          .eq('user_id', session.user.id);

        if (error) console.error('Error al comprobar el rol del usuario:', error);

        const hasSuperRole = (data ?? []).some((row) => row?.rol === 'superadmin');
        if (!cancelled) {
          setHasAccess(hasSuperRole);
          if (!hasSuperRole) setLoading(false);
        }
      } catch (err) {
        console.error('Error inesperado al comprobar acceso:', err);
        if (!cancelled) {
          setHasAccess(false);
          setLoading(false);
        }
      }
    };

    checkAccess();

    return () => {
      cancelled = true;
    };
  }, [user, userLoading]);

  // Redirigir si no tiene acceso
  useEffect(() => {
    if (!userLoading && !hasAccess) {
      const timer = setTimeout(() => navigate('/admin/dashboard'), 2000);
      return () => clearTimeout(timer);
    }
  }, [userLoading, hasAccess, navigate]);

  // Cargar clínicas desde Supabase
  useEffect(() => {
    if (hasAccess) {
      fetchClinicas();
    }
  }, [hasAccess]);

  const fetchClinicas = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('clinicas')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setClinicas(data || []);
    } catch (error) {
      console.error('Error al cargar clínicas:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (clinica: Clinica) => {
    setSelectedClinica(clinica);
    setIsEditModalOpen(true);
  };

  const handleDeleteClick = (clinica: Clinica) => {
    setSelectedClinica(clinica);
    setIsDeleteModalOpen(true);
  };

  const handleModalSuccess = () => {
    fetchClinicas();
  };

  const handleWhatsAppRelink = async (clinica: Clinica) => {
    setRelinkingId(clinica.id_clinica);
    try {
      const result = await launchWhatsAppSignup(clinica.id_clinica);
      // El listener unificado captura los IDs y avisa al backend de ClinicNova.
      if (!result.wabaId && !result.code) {
        setToast({
          type: 'error',
          message:
            'Meta cerró el flujo sin devolver datos (ni authorization code ni WABA). Revisa que el config_id tenga la Coexistencia activada.',
        });
        setTimeout(() => setToast(null), 3500);
      }
    } catch (err) {
      // Cancelación del popup: restauramos el botón sin mostrar error.
      if (err instanceof Error && err.name === 'WhatsAppSignupCancelledError') return;
      setToast({
        type: 'error',
        message: err instanceof Error ? err.message : 'No se pudo vincular WhatsApp.',
      });
      setTimeout(() => setToast(null), 3500);
    } finally {
      setRelinkingId(null);
    }
  };

  // Pantalla de carga
  if (userLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-600 text-sm">Cargando...</p>
        </div>
      </div>
    );
  }

  // Pantalla de acceso denegado
  if (!hasAccess) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <i className="ri-lock-line text-3xl text-red-600"></i>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Acceso Denegado</h2>
          <p className="text-gray-600 mb-6">
            No tienes permisos para acceder a esta sección. Solo los superadministradores pueden gestionar clínicas.
          </p>
          <p className="text-sm text-gray-500">Redirigiendo al panel principal...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 text-white text-xs font-semibold mb-2 shadow-2xs">
            <span>👑 Panel SuperAdmin</span>
            <span className="text-slate-500">·</span>
            <span className="text-sky-400 font-mono text-[11px]">{user?.email || 'josegabri06@gmail.com'}</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Gestión Global de Clínicas</h1>
          <p className="text-sm text-gray-600 mt-1">Administra clínicas, horarios de 30/60 min y calendarios de doctores</p>
          <a
            href={WHATSAPP_DIRECT_ONBOARD_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-green-700 hover:text-green-800 hover:underline whitespace-nowrap cursor-pointer"
          >
            <i className="ri-external-link-line"></i>
            ¿No se abre el popup de Meta? Onboarding directo
          </a>
        </div>
        <button
          onClick={() => navigate('/admin/clinicas/nueva')}
          className="px-4 py-2.5 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer min-h-[44px]"
        >
          <i className="ri-add-line text-lg"></i>
          <span className="hidden sm:inline">Nueva Clínica</span>
          <span className="sm:hidden">Nueva</span>
        </button>
      </div>

      {/* Tabla de clínicas para desktop */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-6">
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Clínica
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Ubicación
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Contacto
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  WhatsApp
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Estado
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Fecha Alta
                </th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {clinicas.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                        <i className="ri-hospital-line text-3xl text-gray-400"></i>
                      </div>
                      <p className="text-gray-600 font-medium">No hay clínicas registradas</p>
                      <p className="text-sm text-gray-500">Crea la primera clínica para comenzar</p>
                    </div>
                  </td>
                </tr>
              ) : (
                clinicas.map((clinica) => (
                  <tr key={clinica.id_clinica} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-teal-100 rounded-lg flex items-center justify-center">
                          <i className="ri-hospital-line text-lg text-teal-600"></i>
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{clinica.nombre_clinica}</p>
                          <p className="text-xs text-gray-500">ID: {clinica.id_clinica}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm">
                        <p className="text-gray-900">{clinica.direccion || '—'}</p>
                        <p className="text-gray-500">
                          {[clinica.ciudad, clinica.pais].filter(Boolean).join(', ') || '—'}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm">
                        <p className="text-gray-900 flex items-center gap-1">
                          <i className="ri-phone-line text-gray-400"></i>
                          {clinica.telefono}
                        </p>
                        {clinica.email && (
                          <p className="text-gray-500 flex items-center gap-1">
                            <i className="ri-mail-line text-gray-400"></i>
                            {clinica.email}
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {clinica.phone_number_id ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                          <i className="ri-whatsapp-fill"></i>
                          Conectado · {clinica.whatsapp_display_phone_number || clinica.phone_number_id}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
                          <i className="ri-whatsapp-line"></i>
                          No Vinculado
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {clinica.activo ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                          <i className="ri-checkbox-circle-fill"></i>
                          Activa
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                          <i className="ri-close-circle-fill"></i>
                          Inactiva
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {clinica.created_at
                        ? new Date(clinica.created_at).toLocaleDateString('es-ES', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                          })
                        : '—'}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => {
                            setSelectedDoctorsClinica(clinica);
                            setIsDoctorsModalOpen(true);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1 border border-sky-200/60"
                          title="Gestionar Doctores y Google Calendar"
                        >
                          👨‍⚕️ Doctores
                        </button>
                        <button
                          onClick={() => handleWhatsAppRelink(clinica)}
                          disabled={relinkingId === clinica.id_clinica}
                          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-green-50 text-green-600 transition-colors cursor-pointer disabled:opacity-60"
                          title="Vincular / Re-vincular WhatsApp"
                        >
                          {relinkingId === clinica.id_clinica ? (
                            <div className="w-4 h-4 border-2 border-green-600 border-t-transparent rounded-full animate-spin"></div>
                          ) : (
                            <i className="ri-whatsapp-line text-lg"></i>
                          )}
                        </button>
                        <button
                          onClick={() => handleEdit(clinica)}
                          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-blue-50 text-blue-600 transition-colors cursor-pointer"
                          title="Editar"
                        >
                          <i className="ri-edit-line text-lg"></i>
                        </button>
                        <button
                          onClick={() => handleDeleteClick(clinica)}
                          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-red-50 text-red-600 transition-colors cursor-pointer"
                          title="Eliminar"
                        >
                          <i className="ri-delete-bin-line text-lg"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Vista de tarjetas para móvil */}
        <div className="md:hidden p-4 space-y-3">
          {clinicas.length === 0 ? (
            <div className="py-12 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="ri-hospital-line text-3xl text-gray-400"></i>
              </div>
              <p className="text-gray-600 font-medium">No hay clínicas registradas</p>
              <p className="text-sm text-gray-500 mt-2">Crea la primera clínica para comenzar</p>
            </div>
          ) : (
            clinicas.map((clinica) => (
              <div
                key={clinica.id_clinica}
                className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-12 h-12 bg-teal-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <i className="ri-hospital-line text-teal-600 text-xl"></i>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 text-base truncate">
                      {clinica.nombre_clinica}
                    </h3>
                    <p className="text-sm text-gray-500">ID: {clinica.id_clinica}</p>
                  </div>
                  <div className="flex gap-1 flex-shrink-0">
                    <button
                      onClick={() => {
                        setSelectedDoctorsClinica(clinica);
                        setIsDoctorsModalOpen(true);
                      }}
                      className="px-2 py-1 rounded-lg bg-sky-50 text-sky-700 text-xs font-bold transition-colors cursor-pointer"
                      title="Doctores"
                    >
                      👨‍⚕️
                    </button>
                    <button
                      onClick={() => handleEdit(clinica)}
                      className="w-11 h-11 flex items-center justify-center text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                      title="Editar"
                    >
                      <i className="ri-edit-line text-xl"></i>
                    </button>
                    <button
                      onClick={() => handleDeleteClick(clinica)}
                      className="w-11 h-11 flex items-center justify-center text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                      title="Eliminar"
                    >
                      <i className="ri-delete-bin-line text-xl"></i>
                    </button>
                  </div>
                </div>
                
                <div className="space-y-2 text-sm">
                  <div className="flex items-start gap-2 text-gray-700">
                    <i className="ri-map-pin-line text-gray-400 mt-0.5 flex-shrink-0"></i>
                    <div>
                      <p>{clinica.direccion || '—'}</p>
                      <p className="text-gray-500">
                        {[clinica.ciudad, clinica.pais].filter(Boolean).join(', ') || '—'}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 text-gray-700">
                    <i className="ri-phone-line text-gray-400"></i>
                    <span>{clinica.telefono}</span>
                  </div>
                  
                  {clinica.email && (
                    <div className="flex items-center gap-2 text-gray-700">
                      <i className="ri-mail-line text-gray-400"></i>
                      <span className="truncate">{clinica.email}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-gray-100">
                    {clinica.phone_number_id ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700 min-w-0 truncate">
                        <i className="ri-whatsapp-fill"></i>
                        Conectado · {clinica.whatsapp_display_phone_number || clinica.phone_number_id}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700 whitespace-nowrap">
                        <i className="ri-whatsapp-line"></i>
                        No Vinculado
                      </span>
                    )}
                    <button
                      onClick={() => handleWhatsAppRelink(clinica)}
                      disabled={relinkingId === clinica.id_clinica}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#25D366] text-white text-xs font-semibold hover:bg-[#1DA851] transition-colors disabled:opacity-60 whitespace-nowrap cursor-pointer flex-shrink-0"
                    >
                      {relinkingId === clinica.id_clinica ? (
                        <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      ) : (
                        <i className="ri-whatsapp-line"></i>
                      )}
                      Re-vincular
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                    <div>
                      {clinica.activo ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                          <i className="ri-checkbox-circle-fill"></i>
                          Activa
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                          <i className="ri-close-circle-fill"></i>
                          Inactiva
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-gray-500">
                      {clinica.created_at
                        ? new Date(clinica.created_at).toLocaleDateString('es-ES', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                          })
                        : '—'}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Estadísticas rápidas */}
      {clinicas.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-teal-100 rounded-lg flex items-center justify-center">
                <i className="ri-hospital-line text-lg text-teal-600"></i>
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Clínicas</p>
                <p className="text-2xl font-bold text-gray-900">{clinicas.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <i className="ri-checkbox-circle-line text-lg text-green-600"></i>
              </div>
              <div>
                <p className="text-sm text-gray-600">Activas</p>
                <p className="text-2xl font-bold text-gray-900">
                  {clinicas.filter(c => c.activo).length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                <i className="ri-close-circle-line text-lg text-gray-600"></i>
              </div>
              <div>
                <p className="text-sm text-gray-600">Inactivas</p>
                <p className="text-2xl font-bold text-gray-900">
                  {clinicas.filter(c => !c.activo).length}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <EditClinicModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedClinica(null);
        }}
        onSuccess={handleModalSuccess}
        clinica={selectedClinica}
        onOpenDoctors={(c) => {
          setSelectedDoctorsClinica(c);
          setIsDoctorsModalOpen(true);
        }}
      />

      <DoctorsManagementModal
        isOpen={isDoctorsModalOpen}
        onClose={() => {
          setIsDoctorsModalOpen(false);
          setSelectedDoctorsClinica(null);
        }}
        clinica={selectedDoctorsClinica}
      />

      <DeleteClinicModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setSelectedClinica(null);
        }}
        onSuccess={handleModalSuccess}
        clinica={selectedClinica}
      />

      {toast && <Toast type={toast.type} message={toast.message} />}
    </div>
  );
}