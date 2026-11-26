import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../../lib/supabase';
import { useNoIndex } from '../../../hooks/useNoIndex';
import GastroNovaLogo from '../../../components/GastroNovaLogo';

export default function NuevaContrasena() {
  useNoIndex();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [sessionReady, setSessionReady] = useState(false);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    if (code) {
      supabase.auth.exchangeCodeForSession(code).then(({ data, error: codeErr }) => {
        if (!codeErr && data.session) setSessionReady(true);
      });
    }

    const hash = window.location.hash;
    if (hash) {
      const params = new URLSearchParams(hash.replace('#', ''));
      const accessToken = params.get('access_token');
      const refreshToken = params.get('refresh_token');
      const type = params.get('type');

      if (accessToken && refreshToken && (type === 'recovery' || type === 'invite')) {
        supabase.auth
          .setSession({ access_token: accessToken, refresh_token: refreshToken })
          .then(({ error: sessErr }) => {
            if (!sessErr) setSessionReady(true);
          });
        return;
      }
    }

    const { data: authListener } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY' || event === 'SIGNED_IN') {
        setSessionReady(true);
      }
    });

    supabase.auth.getSession().then(({ data }) => {
      if (data.session) setSessionReady(true);
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 10) {
      setError('La contraseña debe tener al menos 10 caracteres.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setLoading(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) throw updateError;
      setSuccess(true);
      setTimeout(() => navigate('/admin/dashboard', { replace: true }), 2000);
    } catch {
      setError('No se pudo actualizar la contraseña. El enlace puede haber expirado.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FBFBFA] flex flex-col justify-between items-center p-4 sm:p-6 font-sans text-[#18181B]">
      <header className="w-full max-w-5xl flex items-center justify-between py-4">
        <div className="cursor-pointer" onClick={() => navigate('/')}>
          <GastroNovaLogo size="md" />
        </div>
      </header>

      <main className="w-full max-w-md my-auto">
        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 sm:p-8 shadow-xs space-y-5">
          {success ? (
            <div className="text-center space-y-3">
              <i className="ri-checkbox-circle-line text-4xl text-[#15803D]"></i>
              <h1 className="text-xl font-semibold">Contraseña establecida</h1>
              <p className="text-xs text-[#52525B]">
                Accediendo a tu restaurante en GastroNova...
              </p>
            </div>
          ) : (
            <>
              <div>
                <h1 className="text-2xl font-semibold">Establece tu contraseña</h1>
                <p className="text-xs text-[#52525B] mt-1">
                  Crea una contraseña segura de al menos 10 caracteres para acceder a GastroNova.
                </p>
              </div>

              {!sessionReady && (
                <div className="p-3 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E]">
                  Verificando enlace seguro de invitación...
                </div>
              )}

              {error && (
                <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C]">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-[#52525B] block mb-1">
                    Nueva contraseña
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={10}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2 pr-10 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#71717A]"
                    >
                      <i className={showPassword ? 'ri-eye-off-line' : 'ri-eye-line'}></i>
                    </button>
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium text-[#52525B] block mb-1">
                    Confirmar contraseña
                  </label>
                  <input
                    type="password"
                    required
                    minLength={10}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading || !sessionReady}
                  className="w-full py-2.5 rounded-lg bg-[#183B6B] hover:bg-[#122C52] text-white text-sm font-medium disabled:opacity-50 cursor-pointer"
                >
                  {loading ? 'Guardando...' : 'Guardar contraseña'}
                </button>
              </form>
            </>
          )}
        </div>
      </main>

      <footer className="text-xs text-[#9CA3AF] py-3">
        GastroNova · Acceso Seguro
      </footer>
    </div>
  );
}
