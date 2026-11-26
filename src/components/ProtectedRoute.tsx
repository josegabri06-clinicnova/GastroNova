import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { ensureBrowserSupabaseConfig, supabase } from "../lib/supabase";

export default function ProtectedRoute({
  children,
}: {
  children: React.ReactNode;
}) {
  const [status, setStatus] = useState<"checking" | "authed" | "unauthed">(
    "checking",
  );
  const location = useLocation();

  useEffect(() => {
    let alive = true;
    let unsubscribe = () => {};

    (async () => {
      const ok = await ensureBrowserSupabaseConfig();
      if (!alive) return;
      if (!ok) {
        setStatus("unauthed");
        return;
      }

      supabase.auth
        .getSession()
        .then(({ data }) => {
          if (!alive) return;
          setStatus(data.session ? "authed" : "unauthed");
        })
        .catch(() => {
          if (alive) setStatus("unauthed");
        });

      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event, session) => {
        if (!alive) return;
        setStatus(session ? "authed" : "unauthed");
      });
      unsubscribe = () => subscription.unsubscribe();
    })();

    return () => {
      alive = false;
      unsubscribe();
    };
  }, []);

  if (status === "checking") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FBFBFA] text-[#18181B]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-9 h-9 border-2 border-[#E5E7EB] border-t-[#183B6B] rounded-full animate-spin" />
          <p className="text-xs font-medium text-[#52525B]">
            Verificando sesión segura en GastroNova...
          </p>
        </div>
      </div>
    );
  }

  if (status === "unauthed") {
    return (
      <Navigate
        to="/admin/login"
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  }

  return <>{children}</>;
}
