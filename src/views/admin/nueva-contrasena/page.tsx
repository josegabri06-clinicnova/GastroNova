import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../../lib/supabase';
import { useNoIndex } from '../../../hooks/useNoIndex';
import ClinicNovaLogo from '../../../components/ClinicNovaLogo';

export default function NuevaContrasena() {
  useNoIndex();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [sessionReady, setSessionReady] = useState(false);

  useEffect(() => {
    // 1. Manejo de PKCE (?code=...) si Supabase envía el token en la query
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    if (code) {
      supabase.auth.exchangeCodeForSession(code).then(({ data, error: codeErr }) => {
        if (!codeErr && data.session) {
          setSessionReady(true);
        }
      });
    }

    // 2. Intentar extraer tokens del hash de la URL manualmente (#access_token=...)
    const hash = window.location.hash;
    if (hash) {
      const params = new URLSearchParams(hash.replace('#', ''));
      const accessToken = params.get('access_token');
      const refreshToken = params.get('refresh_token');
      const type = params.get('type');

      if (accessToken && refreshToken && (type === 'recovery' || type === 'invite')) {
        supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken })
          .then(({ error }) => {
            if (!error) setSessionReady(true);
          });
        return;
      }
    }

    // Escuchar eventos de auth (Supabase procesa el hash automáticamente)
    const { data: authListener } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY' || event === 'SIGNED_IN') {
        setSessionReady(true);
      }
    });

    // Verificar si ya hay sesión activa (caso invite)
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        setSessionReady(true);
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const getPasswordStrength = (pwd: string) => {
    if (pwd.length === 0) return null;
    if (pwd.length < 6) return { level: 1, label: 'Muy débil', color: 'bg-red-400' };
    if (pwd.length < 8) return { level: 2, label: 'Débil', color: 'bg-orange-400' };
    const hasUpper = /[A-Z]/.test(pwd);
    const hasNumber = /[0-9]/.test(pwd);
    const hasSpecial = /[^A-Za-z0-9]/.test(pwd);
    const score = [hasUpper, hasNumber, hasSpecial].filter(Boolean).length;
    if (score === 0) return { level: 2, label: 'Débil', color: 'bg-orange-400' };
    if (score === 1) return { level: 3, label: 'Aceptable', color: 'bg-yellow-400' };
    if (score === 2) return { level: 4, label: 'Fuerte', color: 'bg-green-400' };
    return { level: 5, label: 'Muy fuerte', color: 'bg-emerald-500' };
  };

  const strength = getPasswordStrength(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.');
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
      setTimeout(() => navigate('/admin/login'), 3000);
    } catch (err: any) {
      setError('No se pudo actualizar la contraseña. El enlace puede haber expirado.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Panel izquierdo */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <img
          src="https://readdy.ai/api/search-image?query=Modern%20medical%20clinic%20interior%20with%20clean%20white%20walls%20and%20soft%20blue%20accent%20lighting%20minimalist%20reception%20desk%20with%20digital%20screens%20showing%20patient%20management%20dashboard%20professional%20healthcare%20environment%20with%20warm%20ambient%20lighting%20and%20contemporary%20furniture&width=960&height=1080&seq=login-bg-1&orientation=portrait"
          alt="ClinicNova"
          className="absolute inset-0 w-full h-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#1a1a2e]/90 via-[#16213e]/80 to-[#0f3460]/70"></div>
        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          <div className="cursor-pointer" onClick={() => navigate('/')}>
            <ClinicNovaLogo variant="dark" size="lg" />
          </div>
          <div>
            <h2 className="text-4xl font-bold text-white mb-4 leading-tight">
              Protege tu cuenta<br />con una contraseña segura
            </h2>
            <p className="text-white/70 text-lg max-w-md">
              Elige una contraseña única y segura para proteger el acceso al panel de administración de tu clínica.
            </p>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-white/60 text-sm">
              <div className="w-5 h-5 flex items-center justify-center">
                <i className="ri-shield-check-line text-base"></i>
              </div>
              Datos protegidos
            </div>
            <div className="flex items-center gap-2 text-white/60 text-sm">
              <div className="w-5 h-5 flex items-center justify-center">
                <i className="ri-lock-line text-base"></i>
              </div>
              Acceso seguro
            </div>
            <div className="flex items-center gap-2 text-white/60 text-sm">
              <div className="w-5 h-5 flex items-center justify-center">
                <i className="ri-cloud-line text-base"></i>
              </div>
              En la nube
            </div>
          </div>
        </div>
      </div>

      {/* Panel derecho */}
      <div className="w-full lg:w-1/2 flex items-center justify-center bg-[#FAFBFC] px-6 py-12">
        <div className="w-full max-w-md">
          {/* Logo móvil */}
          <div className="lg:hidden flex items-center justify-center mb-8 cursor-pointer" onClick={() => navigate('/')}>
            <ClinicNovaLogo size="md" />
          </div>

          {success ? (
            /* Estado de éxito */
            <div className="text-center">
              <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <i className="ri-checkbox-circle-line text-4xl text-emerald-500"></i>
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">¡Contraseña establecida!</h1>
              <p className="text-gray-500 text-sm mb-6">
                Tu contraseña ha sido guardada correctamente. Serás redirigido al inicio de sesión en unos segundos.
              </p>
              <div className="flex items-center justify-center gap-2 text-sm text-gray-400">
                <div className="w-4 h-4 border-2 border-gray-300 border-t-[#2B7FFF] rounded-full animate-spin"></div>
                Redirigiendo...
              </div>
            </div>
          ) : (
            <>
              {/* Encabezado */}
              <div className="mb-8">
                <div className="w-12 h-12 bg-[#EEF2FF] rounded-xl flex items-center justify-center mb-4">
                  <i className="ri-lock-password-line text-2xl text-[#2B7FFF]"></i>
                </div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">Establece tu contraseña</h1>
                <p className="text-gray-500 text-sm">
                  Crea una contraseña segura para acceder al panel de ClinicNova.
                </p>
              </div>

              {/* Error */}
              {error && (
                <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
                  <div className="w-5 h-5 flex items-center justify-center flex-shrink-0">
                    <i className="ri-error-warning-line text-base"></i>
                  </div>
                  {error}
                </div>
              )}

              {/* Aviso si la sesión no está lista */}
              {!sessionReady && (
                <div className="mb-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 text-sm flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-amber-400 border-t-transparent rounded-full animate-spin flex-shrink-0"></div>
                  Verificando enlace de acceso...
                </div>
              )}

              {/* Formulario */}
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Nueva contraseña */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Nueva contraseña
                  </label>
                  <div className="relative">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center text-gray-400">
                      <i className="ri-lock-line text-base"></i>
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => { setPassword(e.target.value); setError(''); }}
                      placeholder="Mínimo 8 caracteres"
                      className="w-full pl-10 pr-10 py-2.5 rounded-lg border border-gray-200 bg-white text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#2B7FFF]/20 focus:border-[#2B7FFF] transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center text-gray-400 hover:text-gray-600 cursor-pointer"
                    >
                      <i className={`${showPassword ? 'ri-eye-off-line' : 'ri-eye-line'} text-base`}></i>
                    </button>
                  </div>

                  {/* Indicador de fortaleza */}
                  {strength && (
                    <div className="mt-2">
                      <div className="flex gap-1 mb-1">
                        {[1, 2, 3, 4, 5].map((i) => (
                          <div
                            key={i}
                            className={`h-1 flex-1 rounded-full transition-all ${
                              i <= strength.level ? strength.color : 'bg-gray-200'
                            }`}
                          />
                        ))}
                      </div>
                      <p className="text-xs text-gray-500">
                        Seguridad: <span className="font-medium text-gray-700">{strength.label}</span>
                      </p>
                    </div>
                  )}
                </div>

                {/* Confirmar contraseña */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Confirmar contraseña
                  </label>
                  <div className="relative">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center text-gray-400">
                      <i className="ri-lock-2-line text-base"></i>
                    </div>
                    <input
                      type={showConfirm ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => { setConfirmPassword(e.target.value); setError(''); }}
                      placeholder="Repite la contraseña"
                      className={`w-full pl-10 pr-10 py-2.5 rounded-lg border bg-white text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 transition-all ${
                        confirmPassword && confirmPassword !== password
                          ? 'border-red-300 focus:ring-red-200 focus:border-red-400'
                          : confirmPassword && confirmPassword === password
                          ? 'border-emerald-300 focus:ring-emerald-200 focus:border-emerald-400'
                          : 'border-gray-200 focus:ring-[#2B7FFF]/20 focus:border-[#2B7FFF]'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm(!showConfirm)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center text-gray-400 hover:text-gray-600 cursor-pointer"
                    >
                      <i className={`${showConfirm ? 'ri-eye-off-line' : 'ri-eye-line'} text-base`}></i>
                    </button>
                  </div>
                  {confirmPassword && confirmPassword === password && (
                    <p className="mt-1 text-xs text-emerald-600 flex items-center gap-1">
                      <i className="ri-checkbox-circle-line"></i> Las contraseñas coinciden
                    </p>
                  )}
                </div>

                {/* Requisitos */}
                <div className="bg-[#F8FAFF] border border-[#E0E8FF] rounded-lg p-3 space-y-1.5">
                  <p className="text-xs font-medium text-gray-600 mb-2">Requisitos de la contraseña:</p>
                  {[
                    { check: password.length >= 8, label: 'Al menos 8 caracteres' },
                    { check: /[A-Z]/.test(password), label: 'Una letra mayúscula' },
                    { check: /[0-9]/.test(password), label: 'Un número' },
                    { check: /[^A-Za-z0-9]/.test(password), label: 'Un carácter especial (!@#$...)' },
                  ].map((req, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <div className={`w-4 h-4 flex items-center justify-center flex-shrink-0 ${req.check ? 'text-emerald-500' : 'text-gray-300'}`}>
                        <i className={`text-sm ${req.check ? 'ri-checkbox-circle-fill' : 'ri-checkbox-blank-circle-line'}`}></i>
                      </div>
                      <span className={`text-xs ${req.check ? 'text-emerald-700' : 'text-gray-400'}`}>{req.label}</span>
                    </div>
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={loading || !sessionReady}
                  className="w-full bg-[#2B7FFF] text-white py-2.5 rounded-lg font-semibold text-sm hover:bg-[#1E6FEF] transition-all shadow-lg hover:shadow-xl disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      Guardando contraseña...
                    </>
                  ) : (
                    <>
                      <i className="ri-save-line"></i>
                      Establecer contraseña
                    </>
                  )}
                </button>
              </form>

              <div className="text-center mt-6">
                <button
                  onClick={() => navigate('/admin/login')}
                  className="text-sm text-gray-400 hover:text-gray-600 transition-colors cursor-pointer flex items-center justify-center gap-1 mx-auto whitespace-nowrap"
                >
                  <div className="w-4 h-4 flex items-center justify-center">
                    <i className="ri-arrow-left-line text-sm"></i>
                  </div>
                  Volver al inicio de sesión
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
