import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { isSuperAdminEmail } from '@/utils/superadmin';

export interface CurrentUser {
  nombre: string;
  email: string;
  rol: string;
  especialidad: string;
  inicial: string;
  restauranteNombre?: string;
  id_trabajador?: number | null;
  id_restaurante?: number | null;
  isAdmin: boolean;
}

const defaultUser: CurrentUser = {
  nombre: 'Usuario',
  email: '',
  rol: '',
  especialidad: '',
  inicial: 'U',
  id_trabajador: null,
  id_restaurante: 1,
  isAdmin: true,
};

export function useCurrentUser() {
  const [user, setUser] = useState<CurrentUser>(defaultUser);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const fetchUser = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!session?.user?.email) {
          if (!cancelled) setLoading(false);
          return;
        }

        const authEmail = session.user.email.toLowerCase().trim();
        const userId = session.user.id;
        const isSuper = isSuperAdminEmail(authEmail);

        const { data: usuarioRestaurante } = await supabase
          .from('usuarios_restaurante')
          .select('id, id_restaurante, nombre, email, rol, activo')
          .or(`user_id.eq.${userId},email.eq.${authEmail}`)
          .maybeSingle();

        let selectedRestaurantId = usuarioRestaurante?.id_restaurante || 1;
        if (isSuper && typeof window !== 'undefined') {
          const stored = localStorage.getItem('gastronova_superadmin_selected_restaurant_id');
          if (stored && /^\d+$/.test(stored)) {
            selectedRestaurantId = Number(stored);
          }
        }

        let restaurantName = 'Restaurante GastroNova';
        try {
          const { data: rData } = await supabase
            .from('restaurantes')
            .select('nombre')
            .eq('id_restaurante', selectedRestaurantId)
            .maybeSingle();
          if (rData?.nombre) {
            restaurantName = rData.nombre;
          }
        } catch {
          // ignore fallback
        }

        const displayName =
          usuarioRestaurante?.nombre ||
          session.user.user_metadata?.full_name ||
          session.user.user_metadata?.name ||
          authEmail.split('@')[0];

        const rawRole = (usuarioRestaurante?.rol || session.user.user_metadata?.role || (isSuper ? 'owner' : 'encargado')).toLowerCase();
        const isAdm = isSuper || rawRole === 'owner' || rawRole === 'admin' || rawRole === 'gerente' || rawRole === 'encargado';

        if (!cancelled) {
          setUser({
            nombre: displayName,
            email: authEmail,
            rol: usuarioRestaurante?.rol || (isSuper ? 'Director de Operaciones' : 'Equipo GastroNova'),
            especialidad: restaurantName,
            inicial: displayName.charAt(0).toUpperCase(),
            restauranteNombre: restaurantName,
            id_trabajador: usuarioRestaurante?.id ?? null,
            id_restaurante: selectedRestaurantId,
            isAdmin: isAdm,
          });
        }
      } catch (err) {
        console.error('Unexpected error in useCurrentUser:', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchUser();

    const handleRestaurantChange = () => {
      fetchUser();
    };
    if (typeof window !== 'undefined') {
      window.addEventListener('gastronova-superadmin-restaurant-change', handleRestaurantChange);
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      fetchUser();
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
      if (typeof window !== 'undefined') {
        window.removeEventListener('gastronova-superadmin-restaurant-change', handleRestaurantChange);
      }
    };
  }, []);

  return { user, loading };
}
