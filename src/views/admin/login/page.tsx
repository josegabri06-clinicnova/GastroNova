import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ensureBrowserSupabaseConfig, supabase } from '../../../lib/supabase';
import { useNoIndex } from '../../../hooks/useNoIndex';
import GastroNovaLogo from '../../../components/GastroNovaLogo';

export default function AdminLogin() {
  useNoIndex();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Bootstrap primer usuario (solo disponible cuando Auth tiene 0 usuarios)
  const [needsSetup, setNeedsSetup] = useState(false);
  const [setupMode, setSetupMode] = useState(false);
  const [setupData, setSetupData] = useState({
    nombre: '',
    restaurantName: '',
    email: '',
    password: '',
  });

  // Recuperar contraseña
  const [forgotMode, setForgotMode] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotSuccess, setForgotSuccess] = useState(false);
  const [forgotError, setForgotError] = useState('');

  useEffect(() => {
    ensureBrowserSupabaseConfig().then((ok) => {
      if (!ok) return;
      supabase.auth
        .getSession()
        .then(({ data }) => {
          if (data.session) {
            navigate('/admin/dashboard', { replace: true });
          }
        })
        .catch(() => {});
    });
    fetch('/api/auth/bootstrap')
      .then((r) => r.json())
      .then((d) => {
        if (d.needsSetup) {
          setNeedsSetup(true);
          setSetupMode(true);
        }
      })
      .catch(() => {});
  }, [navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!formData.email || !formData.password) {
      setError('Introduce tu correo y contraseña.');
      setLoading(false);
      return;
    }

    try {
      const configured = await ensureBrowserSupabaseConfig();
      if (!configured) {
        setError(
          'Falta configurar SUPABASE_URL y SUPABASE_ANON_KEY (o NEXT_PUBLIC_SUPABASE_*) en Vercel → Settings → Environment Variables.',
        );
        return;
      }

      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: formData.email.trim(),
        password: formData.password,
      });

      if (signInError) throw signInError;
      if (data.user) {
        navigate('/admin/dashboard', { replace: true });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('SUPABASE_CONFIG_MISSING') || msg.includes('supabaseUrl')) {
        setError(
          'Faltan variables de Supabase en Vercel. Añade SUPABASE_URL y SUPABASE_ANON_KEY en Environment Variables y haz Redeploy.',
        );
      } else {
        setError('Credenciales no válidas. Si no recuerdas la contraseña de esta cuenta, pulsa «¿Olvidaste tu clave?».');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleBootstrapSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/bootstrap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(setupData),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'No se pudo inicializar el propietario.');
      }

      await ensureBrowserSupabaseConfig();
      const { error: loginErr } = await supabase.auth.signInWithPassword({
        email: setupData.email.trim().toLowerCase(),
        password: setupData.password,
      });
      if (loginErr) throw loginErr;

      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Error creando cuenta inicial.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError('');
    if (!forgotEmail) {
      setForgotError('Introduce tu correo electrónico.');
      return;
    }
    setForgotLoading(true);
    try {
      const ok = await ensureBrowserSupabaseConfig();
      if (!ok) {
        setForgotError('Falta configurar Supabase en Vercel.');
        return;
      }
      const { error } = await supabase.auth.resetPasswordForEmail(forgotEmail, {
        redirectTo: `${window.location.origin}/admin/nueva-contrasena`,
      });
      if (error) throw error;
      setForgotSuccess(true);
    } catch {
      setForgotError('No se pudo enviar el correo de recuperación.');
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FBFBFA] flex flex-col justify-between items-center p-4 sm:p-6 font-sans text-[#18181B] antialiased selection:bg-[#183B6B] selection:text-white">
      <header className="w-full max-w-5xl flex items-center justify-between py-4">
        <div
          className="flex items-center cursor-pointer select-none"
          onClick={() => navigate('/')}
        >
          <GastroNovaLogo size="md" />
        </div>

        <button
          onClick={() => navigate('/')}
          className="text-xs font-medium text-[#52525B] hover:text-[#18181B] transition-colors flex items-center gap-1.5 py-1.5 px-3 rounded-lg hover:bg-[#F4F5F7] cursor-pointer"
        >
          <i className="ri-arrow-left-line text-xs"></i>
          <span>Sitio web</span>
        </button>
      </header>

      <main className="w-full max-w-md my-auto py-8">
        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 sm:p-8 shadow-xs">
          {setupMode && needsSetup ? (
            <>
              <div className="mb-6">
                <span className="inline-block text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#EEF2F9] text-[#183B6B] mb-2">
                  Configuración inicial segura
                </span>
                <h1 className="text-2xl font-semibold text-[#18181B] tracking-tight">
                  Crea tu cuenta de Propietario
                </h1>
                <p className="text-xs text-[#52525B] mt-1">
                  Aún no hay usuarios registrados. Este asistente se bloqueará automáticamente tras crear el primer propietario.
                </p>
              </div>

              {error && (
                <div className="mb-4 p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C]">
                  {error}
                </div>
              )}

              <form onSubmit={handleBootstrapSubmit} className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-[#52525B] block mb-1">
                    Tu nombre completo
                  </label>
                  <input
                    required
                    value={setupData.nombre}
                    onChange={(e) => setSetupData({ ...setupData, nombre: e.target.value })}
                    placeholder="Ej. Jose Gabriel"
                    className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-[#52525B] block mb-1">
                    Nombre de tu restaurante
                  </label>
                  <input
                    value={setupData.restaurantName}
                    onChange={(e) =>
                      setSetupData({ ...setupData, restaurantName: e.target.value })
                    }
                    placeholder="Ej. La Baja Marisquería"
                    className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-[#52525B] block mb-1">
                    Correo de acceso
                  </label>
                  <input
                    type="email"
                    required
                    value={setupData.email}
                    onChange={(e) => setSetupData({ ...setupData, email: e.target.value })}
                    placeholder="tu@restaurante.com"
                    className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-[#52525B] block mb-1">
                    Contraseña segura (mín. 10 caracteres)
                  </label>
                  <input
                    type="password"
                    required
                    minLength={10}
                    value={setupData.password}
                    onChange={(e) =>
                      setSetupData({ ...setupData, password: e.target.value })
                    }
                    placeholder="Mínimo 10 caracteres"
                    className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 rounded-lg bg-[#183B6B] hover:bg-[#122C52] text-white text-sm font-medium transition-colors cursor-pointer disabled:opacity-50"
                >
                  {loading ? 'Inicializando...' : 'Crear propietario y entrar'}
                </button>
              </form>
            </>
          ) : forgotMode ? (
            <>
              <h1 className="text-xl font-semibold text-[#18181B] mb-1">
                Recuperar contraseña
              </h1>
              <p className="text-xs text-[#52525B] mb-5">
                Te enviaremos un enlace seguro para restablecer tu clave.
              </p>

              {forgotSuccess ? (
                <div className="p-4 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] text-xs text-[#15803D] space-y-2">
                  <p className="font-semibold">Enlace enviado</p>
                  <p>Revisa la bandeja de entrada de {forgotEmail}.</p>
                </div>
              ) : (
                <form onSubmit={handleForgotSubmit} className="space-y-4">
                  <input
                    type="email"
                    required
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="tu@restaurante.com"
                    className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2 text-sm"
                  />
                  {forgotError && (
                    <p className="text-xs text-[#B91C1C]">{forgotError}</p>
                  )}
                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className="w-full py-2.5 rounded-lg bg-[#183B6B] text-white text-sm font-medium cursor-pointer"
                  >
                    {forgotLoading ? 'Enviando...' : 'Enviar enlace'}
                  </button>
                </form>
              )}

              <button
                type="button"
                onClick={() => setForgotMode(false)}
                className="mt-4 text-xs text-[#183B6B] hover:underline cursor-pointer"
              >
                ← Volver al inicio de sesión
              </button>
            </>
          ) : (
            <>
              <div className="mb-6">
                <h1 className="text-2xl font-semibold text-[#18181B] tracking-tight">
                  Acceso al restaurante
                </h1>
                <p className="text-xs text-[#52525B] mt-1">
                  Inicia sesión con tu cuenta verificada de GastroNova.
                </p>
              </div>

              {error && (
                <div className="mb-4 p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C]">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-[#52525B] block mb-1">
                    Correo electrónico
                  </label>
                  <input
                    name="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="direccion@turestaurante.es"
                    className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-medium text-[#52525B]">
                      Contraseña
                    </label>
                    <button
                      type="button"
                      onClick={() => setForgotMode(true)}
                      className="text-[11px] text-[#183B6B] hover:underline cursor-pointer"
                    >
                      ¿Olvidaste tu clave?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="••••••••"
                      className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2 pr-10 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#71717A] cursor-pointer"
                    >
                      <i className={showPassword ? 'ri-eye-off-line' : 'ri-eye-line'}></i>
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 rounded-lg bg-[#183B6B] hover:bg-[#122C52] text-white text-sm font-medium transition-colors cursor-pointer disabled:opacity-50"
                >
                  {loading ? 'Accediendo...' : 'Entrar al panel'}
                </button>
              </form>
            </>
          )}
        </div>
      </main>

      <footer className="text-xs text-[#9CA3AF] py-3">
        GastroNova · Plataforma de Gestión para Restaurantes
      </footer>
    </div>
  );
}
