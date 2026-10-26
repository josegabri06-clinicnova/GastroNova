import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';

interface UserProfile {
  id_trabajador: number | null;
  nombre: string;
  email: string;
  telefono: string;
  especialidad: string;
  rol: string;
  activo: boolean;
  created_at: string;
  id_clinica: number | null;
}

interface ClinicaData {
  nombre_clinica: string;
  ciudad: string;
  pais: string;
  direccion: string;
  telefono: string;
  email: string;
}

interface PasswordForm {
  newPassword: string;
  confirmPassword: string;
}

const getRolDisplay = (rol: string) => {
  const roles: Record<string, string> = {
    admin: 'Administrador',
    owner: 'Propietario',
    doctor: 'Doctor',
    recepcionista: 'Recepcionista',
    Administrador: 'Administrador',
  };
  return roles[rol] || rol || 'Administrador';
};

const getRolColor = (rol: string) => {
  const colors: Record<string, string> = {
    owner: 'bg-amber-100 text-amber-700',
    admin: 'bg-teal-100 text-teal-700',
    Administrador: 'bg-teal-100 text-teal-700',
    doctor: 'bg-sky-100 text-sky-700',
    recepcionista: 'bg-rose-100 text-rose-700',
  };
  return colors[rol] || 'bg-gray-100 text-gray-700';
};

export default function PerfilPage() {
  const [user, setUser] = useState<UserProfile>({
    id_trabajador: null,
    nombre: '',
    email: '',
    telefono: '',
    especialidad: '',
    rol: '',
    activo: true,
    created_at: '',
    id_clinica: null,
  });
  const [clinica, setClinica] = useState<ClinicaData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [passwordForm, setPasswordForm] = useState<PasswordForm>({ newPassword: '', confirmPassword: '' });
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [editData, setEditData] = useState({ nombre: '', telefono: '', especialidad: '' });

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session?.user?.email) { setLoading(false); return; }

        const authEmail = session.user.email;

        const { data: trabajador, error } = await supabase
          .from('trabajadores_v2')
          .select('id_trabajador, nombre, email, telefono, especialidad, rol, activo, created_at, id_clinica')
          .eq('email', authEmail)
          .maybeSingle();

        if (error) console.error('Error fetching profile:', error);

        let profileData: UserProfile;
        if (trabajador) {
          profileData = {
            id_trabajador: trabajador.id_trabajador,
            nombre: trabajador.nombre || '',
            email: trabajador.email || authEmail,
            telefono: trabajador.telefono || '',
            especialidad: trabajador.especialidad || '',
            rol: trabajador.rol || 'Administrador',
            activo: trabajador.activo ?? true,
            created_at: trabajador.created_at || '',
            id_clinica: trabajador.id_clinica || null,
          };
          setUser(profileData);
          setEditData({ nombre: profileData.nombre, telefono: profileData.telefono, especialidad: profileData.especialidad });

          if (trabajador.id_clinica) {
            const { data: clinicaData } = await supabase
              .from('clinicas')
              .select('nombre_clinica, ciudad, pais, direccion, telefono, email')
              .eq('id_clinica', trabajador.id_clinica)
              .maybeSingle();

            if (clinicaData) setClinica(clinicaData);
          }
        } else {
          const displayName = session.user.user_metadata?.full_name || session.user.user_metadata?.name || authEmail.split('@')[0];
          profileData = {
            id_trabajador: null,
            nombre: displayName,
            email: authEmail,
            telefono: '',
            especialidad: '',
            rol: 'Administrador',
            activo: true,
            created_at: session.user.created_at || '',
            id_clinica: null,
          };
          setUser(profileData);
          setEditData({ nombre: profileData.nombre, telefono: '', especialidad: '' });
        }
      } catch (err) {
        console.error('Unexpected error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user?.email) { showToast('error', 'No hay sesión activa'); return; }

      if (user.id_trabajador) {
        const { error } = await supabase
          .from('trabajadores_v2')
          .update({ nombre: editData.nombre, telefono: editData.telefono, especialidad: editData.especialidad, updated_at: new Date().toISOString() })
          .eq('id_trabajador', user.id_trabajador);

        if (error) { showToast('error', 'Error al guardar los cambios'); return; }
      } else {
        const { data: newWorker, error } = await supabase
          .from('trabajadores_v2')
          .insert({ nombre: editData.nombre, email: user.email, telefono: editData.telefono, especialidad: editData.especialidad, rol: 'Administrador', activo: true })
          .select('id_trabajador')
          .maybeSingle();

        if (error) { showToast('error', 'Error al crear el perfil'); return; }
        if (newWorker) setUser(prev => ({ ...prev, id_trabajador: newWorker.id_trabajador }));
      }

      setUser(prev => ({ ...prev, ...editData }));
      setEditMode(false);
      showToast('success', 'Perfil actualizado correctamente');
    } catch (err) {
      console.error('Save error:', err);
      showToast('error', 'Error inesperado al guardar');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (passwordForm.newPassword.length < 6) {
      showToast('error', 'La contraseña debe tener al menos 6 caracteres');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      showToast('error', 'Las contraseñas no coinciden');
      return;
    }
    setChangingPassword(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: passwordForm.newPassword });
      if (error) { showToast('error', 'Error al cambiar la contraseña'); return; }
      setPasswordForm({ newPassword: '', confirmPassword: '' });
      setShowPasswordSection(false);
      showToast('success', 'Contraseña actualizada correctamente');
    } catch (err) {
      console.error('Password error:', err);
      showToast('error', 'Error inesperado al cambiar la contraseña');
    } finally {
      setChangingPassword(false);
    }
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' });
  };

  const inicial = user.nombre ? user.nombre.charAt(0).toUpperCase() : 'U';

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-teal-600 mx-auto mb-4"></div>
          <p className="text-gray-500 text-sm">Cargando perfil...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="mb-2">
        <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: "'Poppins', sans-serif" }}>Mi Perfil</h1>
        <p className="text-gray-500 text-sm mt-1">Gestiona tu información personal y configuración de seguridad</p>
      </div>

      {/* Toast */}
      {toast && (
        <div className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-5 py-4 rounded-xl text-sm font-medium transition-all shadow-lg ${
          toast.type === 'success' ? 'bg-teal-600 text-white' : 'bg-red-500 text-white'
        }`}>
          <i className={`text-lg ${toast.type === 'success' ? 'ri-checkbox-circle-line' : 'ri-error-warning-line'}`}></i>
          {toast.message}
        </div>
      )}

      {/* Profile Card */}
      <div className="bg-white border border-gray-200 rounded-xl p-8">
        {/* Avatar + name + edit button row */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 mb-8">
          <div className="flex items-center gap-5">
            <div
              className="w-16 h-16 rounded-2xl bg-teal-100 flex items-center justify-center flex-shrink-0"
              style={{ boxShadow: '0 0 0 4px #f0fdf4' }}
            >
              <span className="text-2xl font-bold text-teal-700">{inicial}</span>
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900" style={{ fontFamily: "'Poppins', sans-serif" }}>
                {user.nombre || '—'}
              </h2>
              <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${getRolColor(user.rol)}`}>
                  {getRolDisplay(user.rol)}
                </span>
                {user.especialidad && (
                  <span className="text-xs text-gray-500 flex items-center gap-1">
                    <i className="ri-stethoscope-line"></i>
                    {user.especialidad}
                  </span>
                )}
                <span className={`text-xs flex items-center gap-1 ${user.activo ? 'text-emerald-600' : 'text-gray-400'}`}>
                  <i className="ri-record-circle-fill text-xs"></i>
                  {user.activo ? 'Activo' : 'Inactivo'}
                </span>
              </div>
            </div>
          </div>

          {!editMode && (
            <button
              onClick={() => setEditMode(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-teal-600 text-white text-sm font-medium rounded-lg hover:bg-teal-700 transition-colors whitespace-nowrap cursor-pointer self-start sm:self-auto"
            >
              <i className="ri-edit-line"></i>
              Editar perfil
            </button>
          )}
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-gray-50 rounded-xl p-4">
            <p className="text-xs text-gray-500 mb-1">Email</p>
            <p className="text-sm font-medium text-gray-800 truncate">{user.email || '—'}</p>
          </div>
          <div className="bg-gray-50 rounded-xl p-4">
            <p className="text-xs text-gray-500 mb-1">Teléfono</p>
            <p className="text-sm font-medium text-gray-800">{user.telefono || '—'}</p>
          </div>
          <div className="bg-gray-50 rounded-xl p-4 col-span-2 sm:col-span-1">
            <p className="text-xs text-gray-500 mb-1">Miembro desde</p>
            <p className="text-sm font-medium text-gray-800">{formatDate(user.created_at)}</p>
          </div>
        </div>

        {/* Edit Form */}
        {editMode && (
          <div className="border border-teal-100 bg-teal-50/40 rounded-xl p-6 mb-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <i className="ri-edit-2-line text-teal-600"></i>
              Editando información personal
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Nombre completo</label>
                <input
                  type="text"
                  value={editData.nombre}
                  onChange={(e) => setEditData(prev => ({ ...prev, nombre: e.target.value }))}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-400 focus:border-transparent outline-none"
                  placeholder="Tu nombre completo"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Teléfono</label>
                <input
                  type="tel"
                  value={editData.telefono}
                  onChange={(e) => setEditData(prev => ({ ...prev, telefono: e.target.value }))}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-400 focus:border-transparent outline-none"
                  placeholder="+34 600 000 000"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Especialidad</label>
                <input
                  type="text"
                  value={editData.especialidad}
                  onChange={(e) => setEditData(prev => ({ ...prev, especialidad: e.target.value }))}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-400 focus:border-transparent outline-none"
                  placeholder="Ej: Odontología General, Ortodoncia..."
                />
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button
                onClick={handleSaveProfile}
                disabled={saving}
                className="flex items-center gap-2 px-5 py-2.5 bg-teal-600 text-white text-sm font-medium rounded-lg hover:bg-teal-700 transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap"
              >
                {saving ? (
                  <><div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div> Guardando...</>
                ) : (
                  <><i className="ri-save-line"></i> Guardar cambios</>
                )}
              </button>
              <button
                onClick={() => { setEditMode(false); setEditData({ nombre: user.nombre, telefono: user.telefono, especialidad: user.especialidad }); }}
                className="px-5 py-2.5 bg-white border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Clinic Info Card */}
      {clinica && (
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-9 h-9 flex items-center justify-center bg-teal-100 rounded-lg">
              <i className="ri-hospital-line text-teal-600 text-lg"></i>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-900">Clínica asociada</h3>
              <p className="text-xs text-gray-500">Información de tu clínica</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 flex items-center justify-center text-gray-400 flex-shrink-0 mt-0.5">
                <i className="ri-building-2-line text-base"></i>
              </div>
              <div>
                <p className="text-xs text-gray-500">Nombre</p>
                <p className="text-sm font-medium text-gray-800">{clinica.nombre_clinica || '—'}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 flex items-center justify-center text-gray-400 flex-shrink-0 mt-0.5">
                <i className="ri-map-pin-line text-base"></i>
              </div>
              <div>
                <p className="text-xs text-gray-500">Ubicación</p>
                <p className="text-sm font-medium text-gray-800">
                  {[clinica.ciudad, clinica.pais].filter(Boolean).join(', ') || '—'}
                </p>
              </div>
            </div>
            {clinica.direccion && (
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 flex items-center justify-center text-gray-400 flex-shrink-0 mt-0.5">
                  <i className="ri-road-map-line text-base"></i>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Dirección</p>
                  <p className="text-sm font-medium text-gray-800">{clinica.direccion}</p>
                </div>
              </div>
            )}
            {clinica.telefono && (
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 flex items-center justify-center text-gray-400 flex-shrink-0 mt-0.5">
                  <i className="ri-phone-line text-base"></i>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Teléfono</p>
                  <p className="text-sm font-medium text-gray-800">{clinica.telefono}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Security Card */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 flex items-center justify-center bg-amber-100 rounded-lg">
              <i className="ri-shield-keyhole-line text-amber-600 text-lg"></i>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-900">Seguridad</h3>
              <p className="text-xs text-gray-500">Gestiona tu contraseña</p>
            </div>
          </div>
          <button
            onClick={() => setShowPasswordSection(!showPasswordSection)}
            className="text-sm text-teal-600 hover:text-teal-700 font-medium flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <i className={`ri-${showPasswordSection ? 'arrow-up-s-line' : 'lock-password-line'}`}></i>
            {showPasswordSection ? 'Ocultar' : 'Cambiar contraseña'}
          </button>
        </div>

        {!showPasswordSection && (
          <div className="flex items-center gap-3 py-3 px-4 bg-gray-50 rounded-xl">
            <div className="w-8 h-8 flex items-center justify-center text-gray-400 flex-shrink-0">
              <i className="ri-lock-line text-base"></i>
            </div>
            <div className="flex-1">
              <p className="text-sm text-gray-700 font-medium">Contraseña</p>
              <p className="text-xs text-gray-500">Última actualización desconocida</p>
            </div>
            <span className="text-xs bg-emerald-100 text-emerald-700 font-semibold px-2.5 py-1 rounded-full">Activa</span>
          </div>
        )}

        {showPasswordSection && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Nueva contraseña</label>
                <input
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm(prev => ({ ...prev, newPassword: e.target.value }))}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-400 focus:border-transparent outline-none"
                  placeholder="Mínimo 6 caracteres"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Confirmar contraseña</label>
                <input
                  type="password"
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-400 focus:border-transparent outline-none"
                  placeholder="Repite la contraseña"
                />
              </div>
            </div>
            {passwordForm.newPassword && passwordForm.confirmPassword && passwordForm.newPassword !== passwordForm.confirmPassword && (
              <p className="text-xs text-red-500 flex items-center gap-1">
                <i className="ri-error-warning-line"></i>
                Las contraseñas no coinciden
              </p>
            )}
            <button
              onClick={handleChangePassword}
              disabled={changingPassword || !passwordForm.newPassword || !passwordForm.confirmPassword}
              className="flex items-center gap-2 px-5 py-2.5 bg-amber-500 text-white text-sm font-medium rounded-lg hover:bg-amber-600 transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              {changingPassword ? (
                <><div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div> Actualizando...</>
              ) : (
                <><i className="ri-lock-password-line"></i> Actualizar contraseña</>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Account Info */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-9 h-9 flex items-center justify-center bg-gray-100 rounded-lg">
            <i className="ri-information-line text-gray-500 text-lg"></i>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900">Información de la cuenta</h3>
            <p className="text-xs text-gray-500">Datos de tu cuenta en el sistema</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 bg-gray-50 rounded-xl">
            <p className="text-xs text-gray-500 mb-1">ID de trabajador</p>
            <p className="text-sm font-semibold text-gray-800">#{user.id_trabajador || '—'}</p>
          </div>
          <div className="p-4 bg-gray-50 rounded-xl">
            <p className="text-xs text-gray-500 mb-1">Estado</p>
            <p className={`text-sm font-semibold ${user.activo ? 'text-emerald-600' : 'text-gray-400'}`}>
              {user.activo ? 'Cuenta activa' : 'Cuenta inactiva'}
            </p>
          </div>
          <div className="p-4 bg-gray-50 rounded-xl">
            <p className="text-xs text-gray-500 mb-1">Registrado el</p>
            <p className="text-sm font-semibold text-gray-800">{formatDate(user.created_at)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
