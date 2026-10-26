import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { isSuperAdminEmail } from '@/utils/superadmin';

/**
 * Determina si el usuario autenticado es superadministrador.
 * - Primero comprueba los correos de superadmin conocidos.
 * - Si no coincide, consulta la tabla `usuarios_clinica` y busca el rol 'superadmin'.
 */
export function useIsSuperAdmin() {
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const checkAccess = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!session?.user) {
          if (!cancelled) {
            setIsSuperAdmin(false);
            setLoading(false);
          }
          return;
        }

        if (isSuperAdminEmail(session.user.email)) {
          if (!cancelled) {
            setIsSuperAdmin(true);
            setLoading(false);
          }
          return;
        }

        const { data, error } = await supabase
          .from('usuarios_clinica')
          .select('rol')
          .eq('user_id', session.user.id);

        if (error) {
          console.error('Error al comprobar el rol del usuario:', error);
        }

        const hasSuperRole = (data ?? []).some((row) => row?.rol === 'superadmin');

        if (!cancelled) {
          setIsSuperAdmin(hasSuperRole);
        }
      } catch (err) {
        console.error('Error inesperado al comprobar acceso:', err);
        if (!cancelled) setIsSuperAdmin(false);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    checkAccess();

    return () => {
      cancelled = true;
    };
  }, []);

  return { isSuperAdmin, loading };
}