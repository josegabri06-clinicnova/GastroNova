import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDoctorSession, DoctorProfile } from '@/context/DoctorSessionContext';
import ClinicNovaLogo from '@/components/ClinicNovaLogo';

export default function DoctorKioskPage() {
  const navigate = useNavigate();
  const { enterDoctorWithPin, exitDoctorMode } = useDoctorSession();
  const [doctors, setDoctors] = useState<DoctorProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDoctor, setSelectedDoctor] = useState<DoctorProfile | null>(null);
  const [isAdminLogin, setIsAdminLogin] = useState(false);
  const [pin, setPin] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [authenticating, setAuthenticating] = useState(false);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        setLoading(true);
        const res = await fetch('/api/clinicas/equipo?clinicId=1');
        const data = await res.json();
        if (data.success && Array.isArray(data.doctores)) {
          setDoctors(data.doctores.filter((d: any) => d.activo !== false));
        }
      } catch (err) {
        console.error('Error fetching doctors for kiosk:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDoctors();
  }, []);

  const handleKeyPress = (num: string) => {
    setErrorMsg('');
    if (pin.length < 4) {
      const nextPin = pin + num;
      setPin(nextPin);
      if (nextPin.length === 4) {
        if (isAdminLogin) {
          verifyAdminPin(nextPin);
        } else if (selectedDoctor) {
          verifyPin(selectedDoctor.id_trabajador, nextPin);
        }
      }
    }
  };

  const handleDelete = () => {
    setErrorMsg('');
    setPin((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    setErrorMsg('');
    setPin('');
  };

  const verifyAdminPin = (pinToVerify: string) => {
    setAuthenticating(true);
    // PIN Maestro de Director: 0000 (o 1234)
    if (pinToVerify === '0000' || pinToVerify === '1234') {
      exitDoctorMode();
      navigate('/admin/dashboard');
    } else {
      setErrorMsg('PIN de Director incorrecto (Por defecto: 0000)');
      setPin('');
      setAuthenticating(false);
    }
  };

  const verifyPin = async (docId: number, pinToVerify: string) => {
    setAuthenticating(true);
    try {
      const result = await enterDoctorWithPin(docId, pinToVerify);
      if (result.success) {
        navigate('/admin/citas');
        return;
      }

      // Fallback directo contra el backend para máxima fiabilidad
      const res = await fetch('/api/clinicas/equipo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'verify_pin',
          id_trabajador: docId,
          pin: pinToVerify,
        }),
      });
      const data = await res.json();
      if (data.success && data.doctor) {
        try {
          sessionStorage.setItem('clinicnova_doctor_session', JSON.stringify(data.doctor));
          localStorage.setItem('clinicnova_doctor_session', JSON.stringify(data.doctor));
        } catch {}
        window.location.href = '/admin/citas';
        return;
      }

      setErrorMsg(data.error || result.error || 'PIN incorrecto. Introduce los 4 dígitos correctos.');
      setPin('');
    } catch {
      setErrorMsg('Error de conexión al verificar PIN');
      setPin('');
    } finally {
      setAuthenticating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-teal-950 text-white flex flex-col justify-between p-6 sm:p-10 select-none">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div className="cursor-pointer" onClick={() => navigate('/admin/login')}>
          <ClinicNovaLogo variant="dark" size="md" />
        </div>
        <button
          onClick={() => navigate('/admin/dashboard')}
          className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white/80 hover:text-white rounded-xl text-xs font-semibold backdrop-blur-xs transition-colors cursor-pointer flex items-center gap-1.5"
        >
          <i className="ri-arrow-left-line"></i>
          <span>Volver a Panel Director</span>
        </button>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col items-center justify-center my-6">
        {!selectedDoctor ? (
          /* Step 1: Select Doctor */
          <div className="max-w-xl w-full text-center space-y-8 animate-fade-in">
            <div>
              <div className="w-16 h-16 rounded-3xl bg-teal-500/20 text-teal-400 border border-teal-500/30 flex items-center justify-center text-3xl mx-auto shadow-inner">
                <i className="ri-stethoscope-line"></i>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-4 tracking-tight">
                Acceso para Doctores
              </h2>
              <p className="text-sm text-teal-200/70 mt-1">
                Selecciona tu perfil de especialista para ingresar con tu PIN de 4 dígitos
              </p>
            </div>

            {loading ? (
              <div className="flex flex-col items-center py-12 gap-3">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-400"></div>
                <span className="text-xs text-teal-200">Cargando doctores de la clínica...</span>
              </div>
            ) : doctors.length === 0 ? (
              <div className="p-8 bg-white/5 border border-white/10 rounded-2xl">
                <p className="text-sm text-gray-300">No hay doctores activos configurados.</p>
                <button
                  onClick={() => navigate('/admin/equipo')}
                  className="mt-4 px-4 py-2 bg-teal-500 text-white rounded-lg text-xs font-bold"
                >
                  Configurar doctores en administración
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {doctors.map((doc) => (
                  <button
                    key={doc.id_trabajador}
                    onClick={() => {
                      setSelectedDoctor(doc);
                      setIsAdminLogin(false);
                      setPin('');
                      setErrorMsg('');
                    }}
                    className="p-5 bg-white/10 hover:bg-white/15 border border-white/10 hover:border-teal-400/60 rounded-2xl text-left transition-all flex items-center gap-4 cursor-pointer group shadow-lg"
                  >
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-teal-500 to-sky-600 text-white flex items-center justify-center text-xl font-bold flex-shrink-0 group-hover:scale-105 transition-transform shadow-md">
                      {doc.nombre.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-base font-bold text-white group-hover:text-teal-300 transition-colors truncate">
                        {doc.displayName || `Dr. ${doc.nombre}`}
                      </h3>
                      <p className="text-xs text-teal-200/80 mt-0.5 truncate">
                        {doc.especialidad || 'Odontología General'}
                      </p>
                      <span className="inline-flex items-center gap-1 text-[10px] text-teal-400 font-bold mt-2">
                        <i className="ri-key-2-line"></i> Acceso con PIN
                      </span>
                    </div>
                  </button>
                ))}

                {/* Tarjeta de Acceso Director General */}
                <button
                  type="button"
                  onClick={() => {
                    setIsAdminLogin(true);
                    setSelectedDoctor(null);
                    setPin('');
                    setErrorMsg('');
                  }}
                  className="p-5 bg-gradient-to-br from-amber-500/20 to-orange-600/20 hover:from-amber-500/30 hover:to-orange-600/30 border border-amber-500/40 hover:border-amber-400 rounded-2xl text-left transition-all flex items-center gap-4 cursor-pointer group shadow-lg sm:col-span-2"
                >
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-white flex items-center justify-center text-2xl font-bold flex-shrink-0 group-hover:scale-105 transition-transform shadow-md">
                    👑
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-bold text-white group-hover:text-amber-200 transition-colors truncate">
                        Director de Clínica (Admin)
                      </h3>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
                        Control Total
                      </span>
                    </div>
                    <p className="text-xs text-amber-200/80 mt-0.5 truncate">
                      Accede a toda la facturación, reportes y configuración
                    </p>
                    <span className="inline-flex items-center gap-1 text-[10px] text-amber-400 font-bold mt-2">
                      <i className="ri-shield-keyhole-line"></i> PIN Maestro (0000) o Contraseña
                    </span>
                  </div>
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Step 2: PIN Entry Pad */
          <div className="max-w-xs w-full text-center space-y-6 animate-fade-in">
            <div>
              <button
                onClick={() => {
                  setSelectedDoctor(null);
                  setIsAdminLogin(false);
                  setPin('');
                  setErrorMsg('');
                }}
                className="text-xs text-teal-300/80 hover:text-teal-200 mb-3 inline-flex items-center gap-1 cursor-pointer"
              >
                <i className="ri-arrow-left-s-line"></i> Volver a selección de perfiles
              </button>

              {isAdminLogin ? (
                <>
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-white flex items-center justify-center text-2xl font-bold mx-auto shadow-md">
                    👑
                  </div>
                  <h3 className="text-xl font-bold text-white mt-3">Director de Clínica</h3>
                  <p className="text-xs text-amber-200/70">Introduce tu PIN Maestro (Por defecto: 0000)</p>
                </>
              ) : selectedDoctor ? (
                <>
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-teal-500 to-sky-600 text-white flex items-center justify-center text-2xl font-bold mx-auto shadow-md">
                    {selectedDoctor.nombre.charAt(0).toUpperCase()}
                  </div>
                  <h3 className="text-xl font-bold text-white mt-3">
                    {selectedDoctor.displayName || `Dr. ${selectedDoctor.nombre}`}
                  </h3>
                  <p className="text-xs text-teal-200/70">Introduce tu PIN de 4 dígitos</p>
                </>
              ) : null}
            </div>

            {/* PIN Dots Display */}
            <div className="flex justify-center items-center gap-4 py-2">
              {[0, 1, 2, 3].map((index) => {
                const filled = pin.length > index;
                const dotColor = isAdminLogin
                  ? (filled ? 'bg-amber-400 scale-125 shadow-[0_0_12px_rgba(251,191,36,0.8)]' : 'border-2 border-white/30 bg-transparent')
                  : (filled ? 'bg-teal-400 scale-125 shadow-[0_0_12px_rgba(45,212,191,0.8)]' : 'border-2 border-white/30 bg-transparent');
                return (
                  <div
                    key={index}
                    className={`w-4 h-4 rounded-full transition-all duration-200 ${dotColor}`}
                  />
                );
              })}
            </div>

            {/* Error Message */}
            {errorMsg && (
              <div className="text-xs text-rose-300 font-semibold bg-rose-500/20 border border-rose-500/40 p-2 rounded-xl animate-shake">
                {errorMsg}
              </div>
            )}

            {/* Numeric Keypad */}
            <div className="grid grid-cols-3 gap-3">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'].map((key) => {
                const isClear = key === 'C';
                const isDelete = key === '⌫';
                return (
                  <button
                    key={key}
                    type="button"
                    disabled={authenticating}
                    onClick={() => {
                      if (isClear) handleClear();
                      else if (isDelete) handleDelete();
                      else handleKeyPress(key);
                    }}
                    className={`h-14 rounded-2xl font-bold text-lg transition-all flex items-center justify-center cursor-pointer shadow-md active:scale-95 disabled:opacity-50 ${
                      isClear || isDelete
                        ? 'bg-white/5 hover:bg-white/10 text-white/60 hover:text-white border border-white/5 text-sm'
                        : 'bg-white/10 hover:bg-white/20 text-white border border-white/10 hover:border-teal-400/40 text-xl'
                    }`}
                  >
                    {key}
                  </button>
                );
              })}
            </div>

            {/* Enlace alternativo para Director si prefiere contraseña */}
            {isAdminLogin && (
              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => navigate('/admin/login')}
                  className="text-xs text-amber-300/90 hover:text-amber-200 underline font-medium cursor-pointer"
                >
                  Entrar con contraseña (josegabri06@gmail.com) →
                </button>
              </div>
            )}

            {authenticating && (
              <div className="flex items-center justify-center gap-2 text-xs text-teal-300">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-teal-300"></div>
                <span>Validando PIN...</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="text-center text-xs text-white/40">
        ClinicNova · Modo Especialistas & Cabina
      </div>
    </div>
  );
}
