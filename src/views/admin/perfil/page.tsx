import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRestaurant } from '@/context/RestaurantContext';

interface UserProfile {
  id: string | null;
  nombre: string;
  email: string;
  rol: string;
  activo: boolean;
  created_at: string;
  id_restaurante: number | null;
}

const getRolDisplay = (rol: string) => {
  const roles: Record<string, string> = {
    owner: 'Propietario',
    propietario: 'Propietario',
    admin: 'Administrador',
    gerente: 'Gerente',
    encargado: 'Encargado de Sala',
    cocina: 'Jefe de Cocina',
    camarero: 'Camarero',
    gestor: 'Gestoría',
  };
  return roles[rol.toLowerCase()] || rol || 'Propietario';
};

export default function PerfilPage() {
  const { activeLocation } = useRestaurant();
  const [user, setUser] = useState<UserProfile>({
    id: null,
    nombre: '',
    email: '',
    rol: 'owner',
    activo: true,
    created_at: '',
    id_restaurante: null,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [passwordForm, setPasswordForm] = useState({ newPassword: '', confirmPassword: '' });
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [editNombre, setEditNombre] = useState('');

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (!session?.user?.email) {
          setLoading(false);
          return;
        }

        const authEmail = session.user.email.toLowerCase().trim();
        const { data: staff } = await supabase
          .from('usuarios_restaurante')
          .select('id, id_restaurante, nombre, email, rol, activo, created_at')
          .or(`user_id.eq.${session.user.id},email.eq.${authEmail}`)
          .maybeSingle();

        const displayName =
          staff?.nombre ||
          session.user.user_metadata?.full_name ||
          session.user.user_metadata?.name ||
          authEmail.split('@')[0];

        setUser({
          id: staff?.id || null,
          nombre: displayName,
          email: staff?.email || authEmail,
          rol: staff?.rol || 'owner',
          activo: staff?.activo ?? true,
          created_at: staff?.created_at || session.user.created_at || '',
          id_restaurante: staff?.id_restaurante || activeLocation?.id_restaurante || null,
        });
        setEditNombre(displayName);
      } catch (err) {
        console.error('Error cargando perfil:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [activeLocation?.id_restaurante]);

  const handleSaveProfile = async () => {
    const cleanName = editNombre.trim();
    if (!cleanName) {
      showToast('error', 'El nombre no puede estar vacío');
      return;
    }
    setSaving(true);
    try {
      await supabase.auth.updateUser({ data: { full_name: cleanName } });
      if (user.id) {
        const { error } = await supabase
          .from('usuarios_restaurante')
          .update({ nombre: cleanName })
          .eq('id', user.id);
        if (error) {
          showToast('error', 'No se pudo actualizar el nombre en el restaurante');
          return;
        }
      }
      setUser((prev) => ({ ...prev, nombre: cleanName }));
      setEditMode(false);
      showToast('success', 'Perfil actualizado correctamente');
    } catch {
      showToast('error', 'Error inesperado al guardar');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (passwordForm.newPassword.length < 10) {
      showToast('error', 'La contraseña debe tener al menos 10 caracteres');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      showToast('error', 'Las contraseñas no coinciden');
      return;
    }
    setChangingPassword(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: passwordForm.newPassword });
      if (error) {
        showToast('error', error.message || 'Error al cambiar la contraseña');
        return;
      }
      setPasswordForm({ newPassword: '', confirmPassword: '' });
      setShowPasswordSection(false);
      showToast('success', 'Contraseña actualizada correctamente');
    } catch {
      showToast('error', 'Error inesperado al cambiar la contraseña');
    } finally {
      setChangingPassword(false);
    }
  };

  const inicial = user.nombre ? user.nombre.charAt(0).toUpperCase() : 'G';
  const fechaAlta = user.created_at
    ? new Date(user.created_at).toLocaleDateString('es-ES', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })
    : '—';

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#183B6B] mx-auto mb-4" />
          <p className="text-sm text-[#71717A]">Cargando perfil...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#18181B]">Mi Perfil</h1>
        <p className="text-sm text-[#71717A] mt-1">
          Gestiona tu cuenta personal y seguridad de acceso en GastroNova
        </p>
      </div>

      {toast && (
        <div
          className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-xl text-sm font-medium shadow-lg ${
            toast.type === 'success' ? 'bg-[#183B6B] text-white' : 'bg-red-600 text-white'
          }`}
        >
          <i className={`text-lg ${toast.type === 'success' ? 'ri-checkbox-circle-line' : 'ri-error-warning-line'}`} />
          {toast.message}
        </div>
      )}

      <div className="bg-white border border-[#E5E7EB] rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#EEF2FF] border border-[#C7D2FE] flex items-center justify-center flex-shrink-0">
              <span className="text-2xl font-bold text-[#183B6B]">{inicial}</span>
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="text-xl font-bold text-[#18181B]">{user.nombre || 'Usuario'}</h2>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#EEF2FF] text-[#183B6B]">
                  {getRolDisplay(user.rol)}
                </span>
              </div>
              <p className="text-sm text-[#71717A] mt-0.5">{user.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setEditMode((prev) => !prev)}
            className="px-4 py-2 text-sm font-medium rounded-lg border border-[#E5E7EB] text-[#18181B] hover:bg-[#F4F4F5] transition-colors cursor-pointer"
          >
            {editMode ? 'Cancelar' : 'Editar nombre'}
          </button>
        </div>

        {editMode ? (
          <div className="pt-4 border-t border-[#E5E7EB] flex flex-col sm:flex-row gap-3 items-end">
            <div className="flex-1 w-full">
              <label className="block text-xs font-medium text-[#52525B] mb-1.5">Nombre completo</label>
              <input
                type="text"
                value={editNombre}
                onChange={(e) => setEditNombre(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[#E5E7EB] rounded-lg text-sm text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#183B6B]"
              />
            </div>
            <button
              type="button"
              onClick={handleSaveProfile}
              disabled={saving}
              className="px-5 py-2.5 bg-[#183B6B] text-white text-sm font-medium rounded-lg hover:bg-[#122D52] disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Guardando...' : 'Guardar'}
            </button>
          </div>
        ) : (
          <div className="pt-4 border-t border-[#E5E7EB] grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div>
              <span className="block text-xs text-[#71717A]">Restaurante activo</span>
              <span className="font-medium text-[#18181B]">
                {activeLocation?.nombre || 'Sin local asignado'}
              </span>
            </div>
            <div>
              <span className="block text-xs text-[#71717A]">Estado</span>
              <span className="font-medium text-emerald-700">{user.activo ? 'Activo' : 'Inactivo'}</span>
            </div>
            <div>
              <span className="block text-xs text-[#71717A]">Fecha de alta</span>
              <span className="font-medium text-[#18181B]">{fechaAlta}</span>
            </div>
          </div>
        )}
      </div>

      <div className="bg-white border border-[#E5E7EB] rounded-xl p-6 sm:p-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-[#18181B]">Seguridad de la cuenta</h3>
            <p className="text-sm text-[#71717A] mt-0.5">
              Actualiza tu contraseña (mínimo 10 caracteres).
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowPasswordSection((prev) => !prev)}
            className="px-4 py-2 text-sm font-medium rounded-lg border border-[#E5E7EB] text-[#18181B] hover:bg-[#F4F4F5] transition-colors cursor-pointer"
          >
            {showPasswordSection ? 'Ocultar' : 'Cambiar contraseña'}
          </button>
        </div>

        {showPasswordSection && (
          <div className="mt-5 pt-5 border-t border-[#E5E7EB] grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#52525B] mb-1.5">
                Nueva contraseña
              </label>
              <input
                type="password"
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))}
                placeholder="Mínimo 10 caracteres"
                className="w-full px-3.5 py-2.5 border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#183B6B]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#52525B] mb-1.5">
                Confirmar contraseña
              </label>
              <input
                type="password"
                value={passwordForm.confirmPassword}
                onChange={(e) => setPasswordForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                placeholder="Repite la contraseña"
                className="w-full px-3.5 py-2.5 border border-[#E5E7EB] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#183B6B]"
              />
            </div>
            <div className="sm:col-span-2 flex justify-end">
              <button
                type="button"
                onClick={handleChangePassword}
                disabled={changingPassword}
                className="px-5 py-2.5 bg-[#183B6B] text-white text-sm font-medium rounded-lg hover:bg-[#122D52] disabled:opacity-60 cursor-pointer"
              >
                {changingPassword ? 'Actualizando...' : 'Actualizar contraseña'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
