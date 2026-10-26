import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDoctorSession } from '../../../context/DoctorSessionContext';
import { useNoIndex } from '../../../hooks/useNoIndex';
import ClinicNovaLogo from '../../../components/ClinicNovaLogo';

interface DoctorItem {
  id_trabajador: number;
  nombre: string;
  displayName?: string;
  especialidad: string;
  palette?: {
    dot: string;
    bg: string;
    text: string;
    border: string;
    badge: string;
  };
}

export default function PerfilesSelectorPage() {
  useNoIndex();
  const navigate = useNavigate();
  const { enterAdminWithPin, enterDoctorWithPin, logoutClinic } = useDoctorSession();

  const [doctors, setDoctors] = useState<DoctorItem[]>([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);

  // Perfil seleccionado para ingresar PIN
  const [selectedTarget, setSelectedTarget] = useState<{
    type: 'admin' | 'doctor';
    id?: number;
    name: string;
    role: string;
    avatarText: string;
    avatarBg: string;
    avatarColor: string;
    isDoctor: boolean;
  } | null>(null);

  const [pin, setPin] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isShaking, setIsShaking] = useState(false);

  // Cargar lista de doctores oficiales de la clínica
  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const res = await fetch('/api/clinicas/equipo');
        const data = await res.json();
        if (data.success && Array.isArray(data.doctors)) {
          setDoctors(data.doctors);
        } else {
          setDoctors([
            { id_trabajador: 1, nombre: 'Jose', displayName: '👨‍⚕️ Dr. Jose', especialidad: 'Odontología General' },
            { id_trabajador: 2, nombre: 'Manuel', displayName: '👨‍⚕️ Dr. Manuel', especialidad: 'Cirugía e Implantes' },
          ]);
        }
      } catch (err) {
        console.error('Error cargando equipo para perfiles:', err);
        setDoctors([
          { id_trabajador: 1, nombre: 'Jose', displayName: '👨‍⚕️ Dr. Jose', especialidad: 'Odontología General' },
          { id_trabajador: 2, nombre: 'Manuel', displayName: '👨‍⚕️ Dr. Manuel', especialidad: 'Cirugía e Implantes' },
        ]);
      } finally {
        setLoadingDoctors(false);
      }
    };

    fetchDoctors();
  }, []);

  const triggerShake = () => {
    setIsShaking(true);
    setTimeout(() => setIsShaking(false), 500);
  };

  const handleVerify = useCallback(async (pinToVerify: string) => {
    if (!selectedTarget || pinToVerify.length !== 4) return;
    setVerifying(true);
    setErrorMessage('');

    try {
      if (selectedTarget.type === 'admin') {
        const res = await enterAdminWithPin(pinToVerify);
        if (res.success) {
          navigate('/admin/dashboard');
        } else {
          triggerShake();
          setErrorMessage(res.error || 'PIN incorrecto. (PIN Maestro: 0000)');
          setPin('');
        }
      } else if (selectedTarget.type === 'doctor' && selectedTarget.id) {
        const res = await enterDoctorWithPin(selectedTarget.id, pinToVerify);
        if (res.success) {
          navigate('/admin/citas');
        } else {
          triggerShake();
          setErrorMessage(res.error || 'PIN incorrecto. Revisa con el director de la clínica.');
          setPin('');
        }
      }
    } catch (err: any) {
      triggerShake();
      setErrorMessage(err.message || 'Error de conexión al verificar PIN');
      setPin('');
    } finally {
      setVerifying(false);
    }
  }, [selectedTarget, enterAdminWithPin, enterDoctorWithPin, navigate]);

  const handleDigit = (digit: string) => {
    if (verifying) return;
    if (pin.length < 4) {
      const nextPin = pin + digit;
      setPin(nextPin);
      setErrorMessage('');
      if (nextPin.length === 4) {
        handleVerify(nextPin);
      }
    }
  };

  const handleBackspace = () => {
    if (verifying) return;
    setPin((prev) => prev.slice(0, -1));
    setErrorMessage('');
  };

  const handleCloseModal = () => {
    setSelectedTarget(null);
    setPin('');
    setErrorMessage('');
  };

  // Escuchar teclado físico
  useEffect(() => {
    if (!selectedTarget) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        handleBackspace();
      } else if (e.key === 'Escape') {
        handleCloseModal();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedTarget, pin, verifying]);

  const handleSelectAdmin = () => {
    setSelectedTarget({
      type: 'admin',
      name: 'Director General',
      role: 'Acceso Total · Dirección Médica & Administración',
      avatarText: '👑',
      avatarBg: 'bg-slate-900 text-amber-400',
      avatarColor: 'text-amber-400',
      isDoctor: false,
    });
    setPin('');
    setErrorMessage('');
  };

  const handleSelectDoctor = (doc: DoctorItem) => {
    const cleanName = doc.displayName || (doc.nombre.startsWith('Dr') ? doc.nombre : `Dr. ${doc.nombre}`);
    const initial = doc.nombre.replace(/^(Dr\.|Dra\.|👨‍⚕️|👩‍⚕️)\s*/i, '').trim().charAt(0).toUpperCase() || 'D';

    setSelectedTarget({
      type: 'doctor',
      id: doc.id_trabajador,
      name: cleanName,
      role: doc.especialidad || 'Especialista Médico',
      avatarText: initial,
      avatarBg: 'bg-gradient-to-br from-teal-500 to-sky-600 text-white',
      avatarColor: 'text-teal-700',
      isDoctor: true,
    });
    setPin('');
    setErrorMessage('');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 flex flex-col justify-between selection:bg-slate-900 selection:text-white font-sans antialiased">
      {/* Header Superior Ejecutivo */}
      <header className="w-full bg-white border-b border-slate-200/80 px-4 sm:px-8 py-3.5 flex items-center justify-between shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="cursor-pointer" onClick={() => navigate('/')}>
            <ClinicNovaLogo size="md" />
          </div>
          <div className="hidden sm:block h-4 w-[1px] bg-slate-200"></div>
          <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-teal-50 border border-teal-200 text-teal-800">
            <span className="w-1.5 h-1.5 rounded-full bg-teal-500"></span>
            Terminal de Clínica Activo
          </span>
        </div>

        <button
          onClick={logoutClinic}
          className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 hover:border-rose-200 transition-colors flex items-center gap-2 cursor-pointer"
          title="Cerrar la sesión de la clínica en este ordenador"
        >
          <i className="ri-logout-box-r-line text-sm"></i>
          <span>Cerrar sesión de la clínica</span>
        </button>
      </header>

      {/* Contenido Central */}
      <main className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 flex-1 flex flex-col justify-center items-center">
        {/* Cabecera del selector */}
        <div className="text-center max-w-xl mx-auto mb-8 sm:mb-10 space-y-2.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200/80">
            <i className="ri-shield-keyhole-line text-teal-600"></i>
            Acceso Rápido por PIN
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            ¿Quién está pasando consulta hoy?
          </h1>
          <p className="text-sm text-slate-500 leading-relaxed">
            Selecciona tu perfil de usuario e introduce tu PIN de 4 dígitos para acceder a tu entorno de trabajo.
          </p>
        </div>

        {/* Cuadrícula de Perfiles Médicos */}
        <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 max-w-4xl">
          {/* TARJETA 1: DIRECTOR GENERAL / ADMIN */}
          <div
            onClick={handleSelectAdmin}
            className="group relative bg-white border border-slate-200/90 hover:border-slate-800 rounded-2xl p-6 sm:p-7 flex flex-col items-center text-center shadow-xs hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
          >
            <div className="absolute top-4 right-4">
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-800">
                Dirección
              </span>
            </div>

            <div className="w-16 h-16 rounded-2xl bg-slate-900 text-amber-400 flex items-center justify-center text-2xl font-bold shadow-xs mb-4 group-hover:scale-105 transition-transform">
              <i className="ri-shield-star-fill text-2xl"></i>
            </div>

            <h3 className="text-base font-bold text-slate-900 group-hover:text-slate-800 transition-colors">
              Director General
            </h3>
            <p className="text-xs text-slate-500 mt-1 mb-5">
              Panel completo, facturación, citas y ajustes
            </p>

            <button
              type="button"
              className="mt-auto w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <i className="ri-lock-password-line text-sm text-amber-400"></i>
              <span>Entrar con PIN Maestro</span>
            </button>
          </div>

          {/* TARJETAS 2, 3...: DOCTORES / ESPECIALISTAS */}
          {loadingDoctors ? (
            <div className="col-span-1 sm:col-span-2 flex items-center justify-center py-12">
              <div className="w-7 h-7 border-2 border-teal-500/30 border-t-teal-600 rounded-full animate-spin"></div>
            </div>
          ) : (
            doctors.map((doc) => {
              const cleanName = doc.displayName || (doc.nombre.startsWith('Dr') ? doc.nombre : `Dr. ${doc.nombre}`);
              const initials = doc.nombre.replace(/^(Dr\.|Dra\.|👨‍⚕️|👩‍⚕️)\s*/i, '').trim().charAt(0) || 'D';

              return (
                <div
                  key={doc.id_trabajador}
                  onClick={() => handleSelectDoctor(doc)}
                  className="group relative bg-white border border-slate-200/90 hover:border-teal-500 rounded-2xl p-6 sm:p-7 flex flex-col items-center text-center shadow-xs hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
                >
                  <div className="absolute top-4 right-4">
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md bg-teal-50 border border-teal-200 text-teal-800">
                      Doctor
                    </span>
                  </div>

                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-teal-500 to-sky-600 text-white flex items-center justify-center text-xl font-bold shadow-xs mb-4 group-hover:scale-105 transition-transform">
                    {initials}
                  </div>

                  <h3 className="text-base font-bold text-slate-900 group-hover:text-teal-700 transition-colors">
                    {cleanName}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 mb-5 truncate w-full">
                    {doc.especialidad || 'Odontología General'}
                  </p>

                  <button
                    type="button"
                    className="mt-auto w-full py-2.5 px-4 bg-slate-50 hover:bg-teal-600 group-hover:bg-teal-600 text-slate-700 group-hover:text-white hover:text-white border border-slate-200 group-hover:border-transparent text-xs font-semibold rounded-xl shadow-2xs transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <i className="ri-key-2-line text-sm"></i>
                    <span>Entrar con PIN de 4 dígitos</span>
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Nota informativa de flujo de trabajo */}
        <div className="mt-10 bg-white border border-slate-200/80 rounded-xl px-4 py-3 text-xs text-slate-500 max-w-xl shadow-2xs flex items-center gap-3">
          <i className="ri-information-line text-base text-teal-600 flex-shrink-0"></i>
          <p className="leading-relaxed">
            <strong className="text-slate-800">Modo Terminal Compartido:</strong> Al terminar tu consulta, pulsa en el botón superior <span className="text-slate-800 font-semibold">"Cambiar Perfil"</span> para volver a esta pantalla al instante sin tener que volver a escribir tu usuario y contraseña.
          </p>
        </div>
      </main>

      {/* Footer Discreto */}
      <footer className="w-full py-4 text-center text-xs text-slate-400 border-t border-slate-200/60 bg-white">
        ClinicNova Medical Suite · Terminal Clínico Multi-operador
      </footer>

      {/* ============================================================== */}
      {/* MODAL TECLADO NUMÉRICO PROFESIONAL DE PIN                      */}
      {/* ============================================================== */}
      {selectedTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150">
          <div
            className={`w-full max-w-sm bg-white border border-slate-200 rounded-3xl p-6 sm:p-7 shadow-2xl flex flex-col items-center relative ${
              isShaking ? 'animate-bounce' : ''
            }`}
          >
            {/* Botón cerrar modal */}
            <button
              onClick={handleCloseModal}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 text-slate-400 hover:text-slate-700 hover:bg-slate-200 flex items-center justify-center transition-colors cursor-pointer"
            >
              <i className="ri-close-line text-lg"></i>
            </button>

            {/* Avatar del usuario */}
            <div className={`w-14 h-14 rounded-2xl ${selectedTarget.avatarBg} flex items-center justify-center text-xl font-bold shadow-xs mb-3`}>
              {selectedTarget.avatarText}
            </div>

            <h3 className="text-base font-bold text-slate-900 text-center">
              {selectedTarget.name}
            </h3>
            <p className="text-xs text-slate-500 text-center mb-6">
              {selectedTarget.role}
            </p>

            {/* Indicadores de PIN (4 puntos limpios) */}
            <div className="flex items-center justify-center gap-3.5 mb-6">
              {[0, 1, 2, 3].map((idx) => {
                const filled = pin.length > idx;
                return (
                  <div
                    key={idx}
                    className={`w-3.5 h-3.5 rounded-full transition-all duration-150 ${
                      filled
                        ? selectedTarget.type === 'admin'
                          ? 'bg-slate-900 scale-110 shadow-xs'
                          : 'bg-teal-600 scale-110 shadow-xs'
                        : 'border-2 border-slate-300 bg-slate-100'
                    }`}
                  />
                );
              })}
            </div>

            {/* Mensaje de Error o Ayuda */}
            {errorMessage ? (
              <div className="mb-4 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-1.5 text-center animate-fade-in">
                {errorMessage}
              </div>
            ) : (
              <p className="text-[11px] text-slate-400 mb-4 text-center">
                {selectedTarget.type === 'admin'
                  ? 'Introduce el PIN Maestro de administración (Por defecto: 0000)'
                  : 'Introduce tu PIN de 4 dígitos para acceder a tu agenda'}
              </p>
            )}

            {/* Teclado Numérico Profesional Estilo TPV / iPad */}
            <div className="grid grid-cols-3 gap-2.5 w-full max-w-[260px] mb-3">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                <button
                  key={digit}
                  type="button"
                  onClick={() => handleDigit(digit)}
                  disabled={verifying}
                  className="h-12 rounded-xl bg-slate-50 hover:bg-slate-100 active:bg-slate-200 text-slate-800 font-bold text-lg border border-slate-200/80 transition-colors shadow-2xs flex items-center justify-center cursor-pointer select-none"
                >
                  {digit}
                </button>
              ))}

              <button
                type="button"
                onClick={() => setPin('')}
                disabled={verifying}
                className="h-12 rounded-xl bg-white hover:bg-slate-50 text-slate-500 hover:text-slate-800 text-xs font-semibold border border-slate-200 transition-colors flex items-center justify-center cursor-pointer select-none"
              >
                Borrar
              </button>

              <button
                type="button"
                onClick={() => handleDigit('0')}
                disabled={verifying}
                className="h-12 rounded-xl bg-slate-50 hover:bg-slate-100 active:bg-slate-200 text-slate-800 font-bold text-lg border border-slate-200/80 transition-colors shadow-2xs flex items-center justify-center cursor-pointer select-none"
              >
                0
              </button>

              <button
                type="button"
                onClick={handleBackspace}
                disabled={verifying}
                className="h-12 rounded-xl bg-white hover:bg-slate-50 text-slate-500 hover:text-rose-600 text-base border border-slate-200 transition-colors flex items-center justify-center cursor-pointer select-none"
              >
                <i className="ri-delete-back-2-line"></i>
              </button>
            </div>

            {/* Estado de Verificación */}
            {verifying && (
              <div className="flex items-center gap-2 text-xs font-semibold text-teal-700 py-1">
                <span className="w-3 h-3 border-2 border-teal-600/30 border-t-teal-600 rounded-full animate-spin"></span>
                <span>Verificando PIN...</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
