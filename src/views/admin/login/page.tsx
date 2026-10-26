import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../../lib/supabase';
import { useNoIndex } from '../../../hooks/useNoIndex';
import ClinicNovaLogo from '../../../components/ClinicNovaLogo';

export default function AdminLogin() {
  useNoIndex();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Modo recuperar contraseña
  const [forgotMode, setForgotMode] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotSuccess, setForgotSuccess] = useState(false);
  const [forgotError, setForgotError] = useState('');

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
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password,
      });

      if (signInError) throw signInError;

      if (data.user) {
        try {
          sessionStorage.removeItem('clinicnova_active_profile');
          sessionStorage.removeItem('clinicnova_doctor_session');
          localStorage.removeItem('clinicnova_active_profile');
          localStorage.removeItem('clinicnova_doctor_session');
        } catch {}
        navigate('/admin/perfiles');
      }
    } catch (err: any) {
      setError('Credenciales no válidas. Comprueba tu usuario y contraseña.');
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
      const { error } = await supabase.auth.resetPasswordForEmail(forgotEmail, {
        redirectTo: `${window.location.origin}/admin/nueva-contrasena`,
      });
      if (error) throw error;
      setForgotSuccess(true);
    } catch (err: any) {
      setForgotError('No se pudo enviar el correo de recuperación. Revisa el email introducido.');
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-between items-center p-4 sm:p-6 font-sans text-slate-800 antialiased selection:bg-slate-900 selection:text-white">
      {/* Barra superior de navegación discreta */}
      <header className="w-full max-w-5xl flex items-center justify-between py-4">
        <div
          className="flex items-center cursor-pointer group select-none transition-transform hover:scale-[1.02]"
          onClick={() => navigate('/')}
        >
          <ClinicNovaLogo size="md" />
        </div>

        <button
          onClick={() => navigate('/')}
          className="text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors flex items-center gap-1.5 py-1.5 px-3 rounded-lg hover:bg-slate-200/60 cursor-pointer"
        >
          <i className="ri-arrow-left-line text-xs"></i>
          <span>Sitio Web</span>
        </button>
      </header>

      {/* Contenedor Central: Tarjeta Ejecutiva de Acceso Clínico */}
      <main className="w-full max-w-[420px] my-auto">
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xl shadow-slate-900/[0.04] p-7 sm:p-9 space-y-6">
          {forgotMode ? (
            /* ── MODO RECUPERAR CONTRASEÑA ── */
            <div className="space-y-5">
              <button
                onClick={() => {
                  setForgotMode(false);
                  setForgotSuccess(false);
                  setForgotError('');
                  setForgotEmail('');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
              >
                <i className="ri-arrow-left-line text-xs"></i>
                <span>Volver al acceso</span>
              </button>

              <div className="space-y-1.5">
                <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                  Recuperar Contraseña
                </h1>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Introduce el correo asignado a tu perfil médico para recibir las instrucciones de restablecimiento.
                </p>
              </div>

              {forgotSuccess ? (
                <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 text-emerald-800 space-y-1.5 text-xs">
                  <div className="flex items-center gap-2 font-semibold">
                    <i className="ri-checkbox-circle-fill text-emerald-600 text-sm"></i>
                    Correo de recuperación enviado
                  </div>
                  <p className="text-emerald-700 leading-relaxed">
                    Hemos enviado un enlace a <strong>{forgotEmail}</strong>. Revisa la bandeja de entrada o spam.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleForgotSubmit} className="space-y-4">
                  {forgotError && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                      <i className="ri-error-warning-fill text-rose-500 text-sm flex-shrink-0"></i>
                      <span>{forgotError}</span>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                      Correo Electrónico
                    </label>
                    <input
                      type="email"
                      required
                      autoFocus
                      value={forgotEmail}
                      onChange={(e) => {
                        setForgotEmail(e.target.value);
                        setForgotError('');
                      }}
                      placeholder="director@clinica.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition-all font-medium"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs tracking-wide uppercase transition-all shadow-sm hover:shadow disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {forgotLoading ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        <span>Enviando...</span>
                      </>
                    ) : (
                      <span>Enviar Instrucciones</span>
                    )}
                  </button>
                </form>
              )}
            </div>
          ) : (
            /* ── MODO INICIO DE SESIÓN EJECUTIVO ── */
            <div className="space-y-5">
              <div className="space-y-1 text-center sm:text-left">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200/80 text-slate-700 text-[11px] font-semibold tracking-wide uppercase mb-1">
                  <i className="ri-shield-check-line text-slate-500"></i>
                  Portal de Dirección Médica
                </div>
                <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                  Iniciar Sesión
                </h1>
                <p className="text-xs text-slate-500">
                  Introduce tus credenciales para acceder al panel de gestión.
                </p>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2.5">
                  <i className="ri-error-warning-fill text-rose-500 text-base flex-shrink-0 mt-0.5"></i>
                  <div className="leading-relaxed">
                    <span className="font-semibold block">Error de autenticación</span>
                    {error}
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                    Correo Electrónico
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      name="email"
                      required
                      autoComplete="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="admin@clinicnova.com"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition-all font-medium"
                    />
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none text-base">
                      <i className="ri-mail-line"></i>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                      Contraseña
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setForgotMode(true);
                        setError('');
                      }}
                      className="text-xs text-sky-600 hover:text-sky-700 font-medium cursor-pointer"
                    >
                      ¿Olvidaste tu contraseña?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      required
                      autoComplete="current-password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="••••••••••••"
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition-all font-medium"
                    />
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none text-base">
                      <i className="ri-lock-2-line"></i>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer text-base"
                      title={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                    >
                      <i className={showPassword ? 'ri-eye-off-line' : 'ri-eye-line'}></i>
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-0.5">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      defaultChecked
                      className="w-4 h-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900 cursor-pointer"
                    />
                    <span className="text-xs text-slate-600">Mantener sesión iniciada</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs tracking-wider uppercase transition-all shadow-sm hover:shadow disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer mt-1"
                >
                  {loading ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      <span>Verificando credenciales...</span>
                    </>
                  ) : (
                    <>
                      <span>Acceder al Sistema</span>
                      <i className="ri-arrow-right-line text-sm"></i>
                    </>
                  )}
                </button>
              </form>
            </div>
          )}

          {/* Línea divisoria de seguridad */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-center gap-2 text-[11px] text-slate-400 text-center">
            <i className="ri-shield-keyhole-line text-slate-400"></i>
            <span>Acceso cifrado de extremo a extremo · RGPD Sanitario</span>
          </div>
        </div>
      </main>

      {/* Pie de página institucional sobrio */}
      <footer className="w-full max-w-5xl py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
        <p>© {new Date().getFullYear()} ClinicNova Medical Systems. Todos los derechos reservados.</p>
        <div className="flex items-center gap-4">
          <span className="text-[11px] font-mono">v2.4 (Producción)</span>
          <span className="text-slate-300">·</span>
          <span className="text-[11px] flex items-center gap-1 text-emerald-600 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Sistema Operativo
          </span>
        </div>
      </footer>
    </div>
  );
}
