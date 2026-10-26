
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { isSuperAdminEmail } from '@/utils/superadmin';

export interface CurrentUser {
  nombre: string;
  email: string;
  rol: string;
  especialidad: string;
  inicial: string;
  clinicaNombre?: string;
  id_trabajador?: number | null;
  id_clinica?: number | null;
  isDoctor: boolean;
  isAdmin: boolean;
}

const defaultUser: CurrentUser = {
  nombre: 'Usuario',
  email: '',
  rol: '',
  especialidad: '',
  inicial: 'U',
  id_trabajador: null,
  id_clinica: 1,
  isDoctor: false,
  isAdmin: true,
};

export function useCurrentUser() {
  const [user, setUser] = useState<CurrentUser>(defaultUser);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const fetchUser = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();

        // If no authenticated session, stop loading
        if (!session?.user?.email) {
          if (!cancelled) setLoading(false);
          return;
        }

        const authEmail = session.user.email.toLowerCase().trim();
        const userId = session.user.id;
        const isSuper = isSuperAdminEmail(authEmail) || authEmail === 'josegabri06@gmail.com';

        // 1. Consultar si tiene enlace en usuarios_clinica
        const { data: usuarioClinica } = await supabase
          .from('usuarios_clinica')
          .select('id_clinica, rol')
          .eq('user_id', userId)
          .maybeSingle();

        // Si es SuperAdmin / Jose Gabriel, forzar siempre rol Director / Administrador con selector de clínica
        if (isSuper || usuarioClinica?.rol === 'superadmin') {
          let selectedClinicId = usuarioClinica?.id_clinica || 1;
          if (typeof window !== 'undefined') {
            const stored = localStorage.getItem('clinicnova_superadmin_selected_clinic_id');
            if (stored && /^\d+$/.test(stored)) {
              selectedClinicId = Number(stored);
            }
          }

          let clinicName = 'Clínica Principal';
          try {
            const { data: cData } = await supabase
              .from('clinicas')
              .select('nombre_clinica')
              .eq('id_clinica', selectedClinicId)
              .maybeSingle();
            if (cData?.nombre_clinica) {
              clinicName = cData.nombre_clinica;
            }
          } catch (e) {
            // fallback
          }

          if (!cancelled) {
            setUser({
              nombre: 'Jose Gabriel',
              email: authEmail,
              rol: 'SuperAdmin / Director',
              especialidad: 'Dirección Médica & Multi-Clínica',
              inicial: 'J',
              clinicaNombre: clinicName,
              id_trabajador: null,
              id_clinica: selectedClinicId,
              isDoctor: false,
              isAdmin: true,
            });
          }
          return;
        }

        // 2. Consultar si está dado de alta en trabajadores_v2 por email
        const { data: trabajador, error: trabajadorError } = await supabase
          .from('trabajadores_v2')
          .select('id_trabajador, id_clinica, nombre, email, rol, especialidad')
          .eq('email', authEmail)
          .maybeSingle();

        if (trabajadorError) {
          console.error('Error fetching trabajador:', trabajadorError);
        }

        if (!cancelled) {
          if (trabajador && trabajador.nombre) {
            const rawRole = (trabajador.rol || usuarioClinica?.rol || 'doctor').toLowerCase();
            const isDoc = rawRole.includes('doctor') || rawRole.includes('dentista') || rawRole.includes('especialista');
            const isAdm = rawRole.includes('admin') || rawRole.includes('superadmin') || (!isDoc && rawRole === 'propietario');

            setUser({
              nombre: trabajador.nombre,
              email: trabajador.email ?? authEmail,
              rol: trabajador.rol ?? (isAdm ? 'Administrador' : 'Doctor'),
              especialidad: trabajador.especialidad ?? '',
              inicial: trabajador.nombre.charAt(0).toUpperCase(),
              id_trabajador: trabajador.id_trabajador,
              id_clinica: trabajador.id_clinica || usuarioClinica?.id_clinica || 1,
              isDoctor: isDoc,
              isAdmin: isAdm,
            });
          } else {
            const displayName =
              session.user.user_metadata?.full_name ??
              session.user.user_metadata?.name ??
              authEmail.split('@')[0];

            const rawRole = (usuarioClinica?.rol || session.user.user_metadata?.role || 'admin').toLowerCase();
            const isDoc = rawRole.includes('doctor') || rawRole.includes('dentista');
            const isAdm = !isDoc;

            setUser({
              nombre: displayName,
              email: authEmail,
              rol: isAdm ? 'Administrador' : 'Doctor',
              especialidad: '',
              inicial: displayName.charAt(0).toUpperCase(),
              id_trabajador: null,
              id_clinica: usuarioClinica?.id_clinica || 1,
              isDoctor: isDoc,
              isAdmin: isAdm,
            });
          }
        }
      } catch (err) {
        console.error('Unexpected error in useCurrentUser:', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    // Initial fetch
    fetchUser();

    // Listen to custom clinic change event for SuperAdmin
    const handleClinicChange = () => {
      fetchUser();
    };
    if (typeof window !== "undefined") {
      window.addEventListener("clinicnova-superadmin-clinic-change", handleClinicChange);
    }

    // Listen to auth state changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      // Refetch user data on auth change
      fetchUser();
    });

    // Cleanup on unmount
    return () => {
      cancelled = true;
      subscription.unsubscribe();
      if (typeof window !== "undefined") {
        window.removeEventListener("clinicnova-superadmin-clinic-change", handleClinicChange);
      }
    };
  }, []);

  return { user, loading };
}
