import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import ClinicNovaLogo from '../../components/ClinicNovaLogo';
import { useDoctorSession, DoctorProfile } from '../../context/DoctorSessionContext';
import { useIsSuperAdmin } from '../../hooks/useIsSuperAdmin';
import { playChime, showDesktopNotification, requestDesktopNotificationPermission } from '../../utils/audioAlert';

interface TopBarProps {
  onMenuClick: () => void;
  onOpenInstall?: () => void;
  userName: string;
  userRol: string;
  userInicial: string;
}

interface Notification {
  id: string;
  type: 'cita_creada' | 'cita_cancelada' | 'cita_modificada' | 'cita_adelantada' | 'cita_completada' | 'factura' | 'factura_vencida';
  category: 'citas' | 'facturas';
  channel: 'whatsapp' | 'plataforma';
  title: string;
  description: string;
  time: string;
  timestamp: number;
  link: string;
  citaId?: number | string;
  facturaId?: number | string;
}

interface LiveToast {
  id: string;
  type: 'cita_cancelada' | 'cita_modificada' | 'cita_creada' | 'cita_adelantada';
  title: string;
  description: string;
  time: string;
  citaId?: number | string;
}

const timeAgo = (dateStr: string): string => {
  if (!dateStr) return 'Reciente';
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  if (isNaN(diffMs) || diffMs < 0) return 'Ahora mismo';
  const diffMin = Math.floor(diffMs / 60000);
  const diffHrs = Math.floor(diffMin / 60);
  const diffDays = Math.floor(diffHrs / 24);

  if (diffMin < 1) return 'Ahora mismo';
  if (diffMin < 60) return `hace ${diffMin}m`;
  if (diffHrs < 24) return `hace ${diffHrs}h`;
  if (diffDays === 1) return 'Ayer';
  return `hace ${diffDays}d`;
};

export default function TopBar({
  onMenuClick,
  onOpenInstall,
  userName,
  userRol,
  userInicial,
}: TopBarProps) {
  const navigate = useNavigate();
  const { activeProfile, activeDoctor, isDoctorMode, lockProfile, logoutClinic, enterDoctorWithPin } = useDoctorSession();
  const [showDoctorPinModal, setShowDoctorPinModal] = useState(false);
  const [doctorsList, setDoctorsList] = useState<DoctorProfile[]>([]);
  const [selectedDoctorForPin, setSelectedDoctorForPin] = useState<DoctorProfile | null>(null);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [pinVerifying, setPinVerifying] = useState(false);

  // Superadmin Clinic Switcher State
  const { isSuperAdmin } = useIsSuperAdmin();
  const [clinicsList, setClinicsList] = useState<any[]>([]);
  const [showClinicSwitcher, setShowClinicSwitcher] = useState(false);
  const [currentSuperClinicId, setCurrentSuperClinicId] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('clinicnova_superadmin_selected_clinic_id');
      if (stored && /^\d+$/.test(stored)) return Number(stored);
    }
    return 1;
  });

  useEffect(() => {
    if (isSuperAdmin) {
      supabase
        .from('clinicas')
        .select('id_clinica, nombre_clinica, telefono, ciudad')
        .order('id_clinica', { ascending: true })
        .then(({ data }) => {
          if (data && data.length > 0) {
            setClinicsList(data);
          }
        });
    }
  }, [isSuperAdmin]);

  const activeSuperClinic = clinicsList.find((c) => c.id_clinica === currentSuperClinicId) || clinicsList[0];

  const handleSelectSuperClinic = (id: number) => {
    localStorage.setItem('clinicnova_superadmin_selected_clinic_id', String(id));
    setCurrentSuperClinicId(id);
    setShowClinicSwitcher(false);
    window.dispatchEvent(new Event('clinicnova-superadmin-clinic-change'));
  };

  const fetchDoctorsForPin = async () => {
    try {
      const res = await fetch('/api/clinicas/equipo');
      const data = await res.json();
      if (data.success && Array.isArray(data.doctors)) {
        setDoctorsList(data.doctors);
        if (data.doctors.length > 0 && !selectedDoctorForPin) {
          setSelectedDoctorForPin(data.doctors[0]);
        }
      }
    } catch (err) {
      console.error('Error fetching doctors for PIN modal:', err);
    }
  };

  const handleOpenDoctorPinModal = () => {
    setPinInput('');
    setPinError('');
    setShowDoctorPinModal(true);
    fetchDoctorsForPin();
  };

  const handleVerifyDoctorPin = async (pinToTest?: string) => {
    const candidatePin = pinToTest || pinInput;
    if (!selectedDoctorForPin) {
      setPinError('Selecciona un especialista');
      return;
    }
    if (candidatePin.length < 4) {
      setPinError('Introduce los 4 dígitos del PIN');
      return;
    }

    setPinVerifying(true);
    setPinError('');
    try {
      const res = await enterDoctorWithPin(selectedDoctorForPin.id_trabajador, candidatePin);
      if (res.success) {
        setShowDoctorPinModal(false);
        setPinInput('');
        navigate('/admin/citas');
      } else {
        setPinError(res.error || 'PIN incorrecto');
        setPinInput('');
      }
    } catch (e: any) {
      setPinError(e.message || 'Error al validar PIN');
      setPinInput('');
    } finally {
      setPinVerifying(false);
    }
  };

  const handlePinDigit = (digit: string) => {
    if (pinInput.length < 4) {
      const newPin = pinInput + digit;
      setPinInput(newPin);
      setPinError('');
      if (newPin.length === 4) {
        handleVerifyDoctorPin(newPin);
      }
    }
  };

  const handlePinBackspace = () => {
    setPinInput((prev) => prev.slice(0, -1));
    setPinError('');
  };

  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loadingNotifs, setLoadingNotifs] = useState(false);
  const [readIds, setReadIds] = useState<Set<string>>(() => {
    try {
      if (typeof window !== 'undefined') {
        const stored = localStorage.getItem('clinicnova_read_notifs');
        return stored ? new Set(JSON.parse(stored)) : new Set();
      }
    } catch {}
    return new Set();
  });
  const notifRef = useRef<HTMLDivElement>(null);

  // Control de alertas sonoras en recepción
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    try {
      if (typeof window !== 'undefined') {
        const stored = localStorage.getItem('clinicnova_sound_enabled');
        return stored !== 'false';
      }
    } catch {}
    return true;
  });

  // Banner emergente en vivo para el recepcionista
  const [activeToast, setActiveToast] = useState<LiveToast | null>(null);
  const toastTimerRef = useRef<NodeJS.Timeout | null>(null);

  const unreadCount = notifications.filter(n => !readIds.has(n.id)).length;

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    try {
      localStorage.setItem('clinicnova_sound_enabled', String(next));
    } catch {}
    if (next) {
      playChime('test');
      requestDesktopNotificationPermission().catch(() => {});
    }
  };

  const triggerLiveAlert = (
    toast: LiveToast,
    chimeType: 'cancelada' | 'modificada' | 'creada' | 'adelantada'
  ) => {
    if (soundEnabled) {
      playChime(chimeType);
    }
    setActiveToast(toast);

    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setActiveToast(null);
    }, 8000);

    // Si la pestaña está oculta o minimizada en recepción, lanza notificación de escritorio
    showDesktopNotification(toast.title, toast.description, () => {
      if (toast.citaId) {
        window.dispatchEvent(
          new CustomEvent('open-appointment-detail', {
            detail: { citaId: toast.citaId },
          })
        );
        navigate(`/admin/citas?citaId=${toast.citaId}`);
      }
    });
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const markIdsAsRead = (ids: string[]) => {
    setReadIds(prev => {
      const next = new Set(prev);
      ids.forEach(id => next.add(id));
      try {
        localStorage.setItem('clinicnova_read_notifs', JSON.stringify(Array.from(next)));
      } catch {}
      return next;
    });
  };

  const fetchNotifications = async () => {
    try {
      const [citasRes, facturasRes] = await Promise.all([
        supabase
          .from('citas_generadas_v2')
          .select('id_cita, nombre_cliente, telefono, motivo, fecha, estado, notas, created_at, updated_at')
          .order('updated_at', { ascending: false })
          .limit(20),
        supabase
          .from('facturas')
          .select('id_factura, numero_factura, cliente_nombre, total, estado, fecha_vencimiento, created_at')
          .in('estado', ['pendiente', 'vencida'])
          .order('created_at', { ascending: false })
          .limit(5),
      ]);

      const notifList: Notification[] = [];

      if (citasRes.data) {
        citasRes.data.forEach((c: any) => {
          const estadoNorm = (c.estado || '').toLowerCase().trim();
          const notasNorm = (c.notas || '').toLowerCase();
          const createdAt = c.created_at ? new Date(c.created_at).getTime() : 0;
          const updatedAt = c.updated_at ? new Date(c.updated_at).getTime() : createdAt;
          const isUpdatedLater = updatedAt - createdAt > 15000;

          // Detección precisa de canal (WhatsApp vs Panel de Administración)
          const isWhatsApp =
            notasNorm.includes('whatsapp') ||
            notasNorm.includes('flow') ||
            notasNorm.includes('bot') ||
            notasNorm.includes('anti-huecos') ||
            notasNorm.includes('adelantad') ||
            Boolean(c.telefono && !notasNorm.includes('panel') && !notasNorm.includes('plataforma'));

          const channel: 'whatsapp' | 'plataforma' = isWhatsApp ? 'whatsapp' : 'plataforma';
          const channelName = isWhatsApp ? 'WhatsApp' : 'Plataforma';

          // Fecha y hora formateada en español
          let fechaFormat = '';
          let horaFormat = '';
          if (c.fecha) {
            try {
              const d = new Date(c.fecha);
              fechaFormat = d.toLocaleDateString('es-ES', { day: '2-digit', month: 'short' });
              if (c.fecha.includes('T')) {
                horaFormat = c.fecha.split('T')[1].slice(0, 5) + 'h';
              }
            } catch (e) {}
          }

          let type: Notification['type'] = 'cita_creada';
          let title = `Nueva cita agendada (${channelName})`;
          let description = `${c.nombre_cliente || 'Paciente'} · ${c.motivo || 'Consulta'}${fechaFormat ? ` (${fechaFormat} ${horaFormat})` : ''}`;

          if (estadoNorm === 'cancelada') {
            type = 'cita_cancelada';
            title = `Cita cancelada (${channelName})`;
            description = `${c.nombre_cliente || 'Paciente'} canceló su cita de ${c.motivo || 'consulta'}${fechaFormat ? ` del ${fechaFormat}` : ''}`;
          } else if (notasNorm.includes('anti-huecos') || notasNorm.includes('adelantad')) {
            type = 'cita_adelantada';
            title = `⚡ Hueco recuperado (WhatsApp)`;
            description = `${c.nombre_cliente || 'Paciente'} adelantó su turno a ${fechaFormat} ${horaFormat}`;
          } else if (notasNorm.includes('modificada') || notasNorm.includes('reagend') || (isUpdatedLater && estadoNorm !== 'completada')) {
            type = 'cita_modificada';
            title = `Cita reagendada (${channelName})`;
            description = `${c.nombre_cliente || 'Paciente'} modificó fecha a ${fechaFormat} ${horaFormat}`;
          } else if (estadoNorm === 'completada') {
            type = 'cita_completada';
            title = `Cita completada`;
            description = `${c.nombre_cliente || 'Paciente'} · ${c.motivo || 'Consulta'} atendida`;
          }

          notifList.push({
            id: `cita-${c.id_cita}-${updatedAt}`,
            type,
            category: 'citas',
            channel,
            title,
            description,
            time: timeAgo(c.updated_at || c.created_at),
            timestamp: updatedAt || createdAt,
            link: `/admin/citas?citaId=${c.id_cita}`,
            citaId: c.id_cita,
          });
        });
      }

      if (facturasRes.data) {
        facturasRes.data.forEach((f: any) => {
          const isVencida = f.estado === 'vencida';
          const fCreated = f.created_at ? new Date(f.created_at).getTime() : Date.now();
          notifList.push({
            id: `factura-${f.id_factura}`,
            type: isVencida ? 'factura_vencida' : 'factura',
            category: 'facturas',
            channel: 'plataforma',
            title: isVencida ? 'Factura vencida' : 'Factura pendiente de cobro',
            description: `${f.cliente_nombre || 'Cliente'} · ${f.numero_factura || `#${f.id_factura}`} · ${f.total ? `${Number(f.total).toFixed(2)}€` : ''}`,
            time: timeAgo(f.created_at),
            timestamp: fCreated,
            link: `/admin/facturas?facturaId=${f.id_factura}`,
            facturaId: f.id_factura,
          });
        });
      }

      // Ordenar por timestamp descendente (lo más reciente arriba de todo)
      notifList.sort((a, b) => b.timestamp - a.timestamp);

      setNotifications(notifList);
    } catch (err) {
      console.error('Error fetching notifications:', err);
    } finally {
      setLoadingNotifs(false);
    }
  };

  // Carga inicial y suscripción a Supabase Realtime
  useEffect(() => {
    fetchNotifications();

    const channel = supabase
      .channel('realtime_topbar_notifs')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'citas_generadas_v2' },
        (payload: any) => {
          fetchNotifications();

          if (!payload) return;
          const { eventType, new: newRow, old: oldRow } = payload;
          if (!newRow) return;

          const patient = newRow.nombre_cliente || 'Paciente';
          const motivo = newRow.motivo || 'Consulta';
          let fechaStr = '';
          if (newRow.fecha) {
            try {
              const d = new Date(newRow.fecha);
              fechaStr = d.toLocaleDateString('es-ES', { day: '2-digit', month: 'short' });
              if (newRow.fecha.includes('T')) {
                fechaStr += ' ' + newRow.fecha.split('T')[1].slice(0, 5) + 'h';
              }
            } catch {}
          }

          if (eventType === 'INSERT') {
            triggerLiveAlert(
              {
                id: `toast-${newRow.id_cita}-${Date.now()}`,
                type: 'cita_creada',
                title: '📅 Nueva Cita Agendada',
                description: `${patient} · ${motivo}${fechaStr ? ` (${fechaStr})` : ''}`,
                time: 'Ahora mismo',
                citaId: newRow.id_cita,
              },
              'creada'
            );
          } else if (eventType === 'UPDATE') {
            const newEstado = (newRow.estado || '').toLowerCase().trim();
            const oldEstado = (oldRow?.estado || '').toLowerCase().trim();
            const newNotas = (newRow.notas || '').toLowerCase();

            if (newEstado === 'cancelada' && oldEstado !== 'cancelada') {
              triggerLiveAlert(
                {
                  id: `toast-${newRow.id_cita}-${Date.now()}`,
                  type: 'cita_cancelada',
                  title: '🚨 Cita Cancelada',
                  description: `${patient} canceló su cita de ${motivo}${fechaStr ? ` (${fechaStr})` : ''}. Hueco liberado.`,
                  time: 'Ahora mismo',
                  citaId: newRow.id_cita,
                },
                'cancelada'
              );
            } else if (newNotas.includes('anti-huecos') || newNotas.includes('adelantad')) {
              triggerLiveAlert(
                {
                  id: `toast-${newRow.id_cita}-${Date.now()}`,
                  type: 'cita_adelantada',
                  title: '⚡ Hueco Recuperado (WhatsApp)',
                  description: `${patient} adelantó su turno a ${fechaStr}`,
                  time: 'Ahora mismo',
                  citaId: newRow.id_cita,
                },
                'adelantada'
              );
            } else if (
              (oldRow?.fecha && newRow.fecha !== oldRow.fecha) ||
              newNotas.includes('modific') ||
              newNotas.includes('reagend')
            ) {
              triggerLiveAlert(
                {
                  id: `toast-${newRow.id_cita}-${Date.now()}`,
                  type: 'cita_modificada',
                  title: '🔄 Cita Reagendada',
                  description: `${patient} modificó su cita para ${fechaStr}`,
                  time: 'Ahora mismo',
                  citaId: newRow.id_cita,
                },
                'modificada'
              );
            }
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'facturas' },
        () => {
          fetchNotifications();
        }
      )
      .subscribe();

    // Polling de respaldo cada 12 segundos
    const pollInterval = setInterval(() => {
      fetchNotifications();
    }, 12000);

    return () => {
      supabase.removeChannel(channel);
      clearInterval(pollInterval);
    };
  }, []);

  const handleOpenNotifications = () => {
    const next = !showNotifications;
    setShowNotifications(next);
    if (next) {
      fetchNotifications();
    }
  };

  const handleMarkAllRead = () => {
    markIdsAsRead(notifications.map(n => n.id));
  };

  const handleNotifClick = (notif: Notification) => {
    markIdsAsRead([notif.id]);
    setShowNotifications(false);

    if (notif.citaId) {
      // 1. Despachar evento para que si la página de citas ya está abierta se abra de inmediato
      window.dispatchEvent(
        new CustomEvent('open-appointment-detail', {
          detail: { citaId: notif.citaId }
        })
      );
      // 2. Navegar a /admin/citas con el parámetro citaId
      navigate(`/admin/citas?citaId=${notif.citaId}`);
    } else if (notif.link) {
      navigate(notif.link);
    }
  };

  const handleLockTerminal = () => {
    lockProfile();
    navigate('/admin/perfiles');
  };

  const handleLogout = async () => {
    try {
      await logoutClinic();
      navigate('/admin/login');
    } catch (error) {
      console.error('Error during logout:', error);
    }
  };

  const getNotifVisuals = (type: Notification['type']) => {
    switch (type) {
      case 'cita_cancelada':
        return { icon: 'ri-close-circle-fill', bg: 'bg-rose-100', color: 'text-rose-600', ring: 'border-rose-200' };
      case 'cita_adelantada':
        return { icon: 'ri-flashlight-fill', bg: 'bg-amber-100', color: 'text-amber-600', ring: 'border-amber-200' };
      case 'cita_modificada':
        return { icon: 'ri-history-line', bg: 'bg-sky-100', color: 'text-sky-600', ring: 'border-sky-200' };
      case 'cita_completada':
        return { icon: 'ri-checkbox-circle-fill', bg: 'bg-emerald-100', color: 'text-emerald-600', ring: 'border-emerald-200' };
      case 'factura_vencida':
        return { icon: 'ri-error-warning-fill', bg: 'bg-rose-100', color: 'text-rose-600', ring: 'border-rose-200' };
      case 'factura':
        return { icon: 'ri-file-list-3-fill', bg: 'bg-amber-100', color: 'text-amber-600', ring: 'border-amber-200' };
      case 'cita_creada':
      default:
        return { icon: 'ri-calendar-check-fill', bg: 'bg-teal-100', color: 'text-teal-600', ring: 'border-teal-200' };
    }
  };

  return (
    <div className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-3 sm:px-4 lg:px-6">
      <div className="flex items-center gap-2.5 sm:gap-3 lg:gap-4">
        <button
          onClick={onMenuClick}
          className="w-10 h-10 flex items-center justify-center text-gray-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
          title="Menú de opciones"
        >
          <i className="ri-menu-line text-xl"></i>
        </button>

        {/* Logomarca oficial de ClinicNova en móvil y tablet */}
        <Link to="/admin/dashboard" className="lg:hidden flex items-center py-1">
          <ClinicNovaLogo size="sm" />
        </Link>

        <div className="relative hidden lg:block">
          <input
            type="text"
            placeholder="Buscar pacientes, citas..."
            className="w-80 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent text-sm bg-white text-gray-900 placeholder:text-gray-400 font-normal"
          />
          <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {/* Selector de Clínica Activa para Superadmin */}
        {isSuperAdmin && (
          <div className="relative">
            <button
              onClick={() => setShowClinicSwitcher(!showClinicSwitcher)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 text-white hover:bg-slate-800 border border-slate-700/80 text-xs font-semibold shadow-xs transition-all cursor-pointer"
              title="SuperAdmin: Seleccionar clínica activa"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <i className="ri-hospital-line text-sm text-sky-400"></i>
              <span className="max-w-[120px] sm:max-w-[180px] truncate">
                {activeSuperClinic?.nombre_clinica || `Clínica #${currentSuperClinicId}`}
              </span>
              <i className="ri-arrow-down-s-line text-slate-400 text-xs"></i>
            </button>

            {showClinicSwitcher && (
              <>
                <div className="fixed inset-0 z-30" onClick={() => setShowClinicSwitcher(false)} />
                <div className="absolute right-0 sm:left-0 mt-2 w-72 bg-white rounded-xl border border-gray-200 shadow-xl py-2 z-40">
                  <div className="px-3 py-1.5 border-b border-gray-100 flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                      Intercambiar Clínica
                    </span>
                    <span className="text-[10px] bg-sky-100 text-sky-800 font-bold px-1.5 py-0.5 rounded">
                      SuperAdmin
                    </span>
                  </div>
                  <div className="max-h-64 overflow-y-auto py-1 divide-y divide-gray-50">
                    {clinicsList.map((c) => (
                      <button
                        key={c.id_clinica}
                        onClick={() => handleSelectSuperClinic(c.id_clinica)}
                        className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer ${
                          currentSuperClinicId === c.id_clinica ? "bg-sky-50 text-sky-900 font-bold" : "text-gray-700"
                        }`}
                      >
                        <div className="truncate pr-2">
                          <div className="truncate font-semibold">{c.nombre_clinica}</div>
                          <div className="text-[10px] text-gray-400 font-normal">
                            ID: {c.id_clinica} {c.telefono ? `· 📞 ${c.telefono}` : ""}
                          </div>
                        </div>
                        {currentSuperClinicId === c.id_clinica && (
                          <i className="ri-check-line text-sky-600 text-base font-bold"></i>
                        )}
                      </button>
                    ))}
                  </div>
                  <div className="border-t border-gray-100 p-2">
                    <button
                      onClick={() => {
                        setShowClinicSwitcher(false);
                        navigate('/admin/clinicas/nueva');
                      }}
                      className="w-full py-1.5 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <i className="ri-add-line text-sky-600"></i>
                      Añadir Nueva Clínica
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* Modo Doctor vs Modo Director */}
        {isDoctorMode && activeDoctor ? (
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-50 border border-purple-200 text-purple-900 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <i className="ri-stethoscope-line text-purple-600 text-sm"></i>
              <span className="max-w-[130px] sm:max-w-none truncate">{activeDoctor.displayName}</span>
            </div>
            <button
              onClick={() => {
                lockProfile();
                navigate('/admin/perfiles');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition-all cursor-pointer shadow-2xs"
              title="Bloquear pantalla del ordenador y salir al Kiosco de doctores"
            >
              <i className="ri-lock-line text-sm"></i>
              <span className="hidden sm:inline">Bloquear / Salir</span>
              <span className="sm:hidden">Salir</span>
            </button>
          </div>
        ) : (
          <button
            onClick={() => navigate('/doctor')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300/80 text-xs font-semibold transition-all cursor-pointer shadow-2xs"
            title="Dejar este ordenador bloqueado en Modo Box para los doctores con PIN"
          >
            <i className="ri-tablet-line text-teal-600 text-sm"></i>
            <span className="hidden sm:inline">Modo Box (PIN)</span>
            <span className="sm:hidden">Box</span>
          </button>
        )}

        {/* Botón rápido Instalar App para Tablet y Escritorio */}
        {onOpenInstall && (
          <button
            onClick={onOpenInstall}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 text-xs font-semibold transition-all cursor-pointer shadow-2xs"
            title="Instalar ClinicNova en tu móvil, tablet o PC"
          >
            <i className="ri-download-cloud-line text-sm text-sky-600"></i>
            <span>Instalar App</span>
          </button>
        )}

        {/* Control de sonido de alertas para recepción */}
        <button
          onClick={handleToggleSound}
          className={`relative w-10 h-10 flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
            soundEnabled
              ? 'text-teal-600 hover:bg-teal-50'
              : 'text-gray-400 hover:bg-gray-100 hover:text-gray-600'
          }`}
          title={
            soundEnabled
              ? 'Alertas sonoras activas (Clic para silenciar)'
              : 'Alertas sonoras silenciadas (Clic para activar)'
          }
        >
          <i className={`${soundEnabled ? 'ri-volume-up-line text-xl' : 'ri-volume-mute-line text-xl'}`}></i>
          {soundEnabled && (
            <span className="absolute bottom-1.5 right-1.5 w-2 h-2 bg-emerald-500 rounded-full"></span>
          )}
        </button>

        {/* Botón de notificaciones con badge en tiempo real */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={handleOpenNotifications}
            className="relative w-10 h-10 flex items-center justify-center text-gray-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
            title={`${unreadCount} movimientos registrados`}
          >
            <i className="ri-notification-3-line text-xl"></i>
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-xs animate-pulse">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div
              className="absolute right-0 mt-2 w-96 bg-white rounded-xl border border-gray-200 z-30 overflow-hidden shadow-2xl"
              style={{ boxShadow: '0 12px 32px rgba(0,0,0,0.12)' }}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-slate-50/70">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-gray-900">Movimientos & Alertas</h3>
                  {unreadCount > 0 && (
                    <span className="text-[11px] font-semibold bg-rose-100 text-rose-700 px-2 py-0.5 rounded-full">
                      {unreadCount} nuevos
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    className="text-xs text-sky-600 hover:text-sky-800 font-medium cursor-pointer whitespace-nowrap"
                  >
                    Marcar leídas
                  </button>
                )}
              </div>

              {/* Content */}
              <div className="max-h-[420px] overflow-y-auto divide-y divide-gray-50">
                {loadingNotifs && notifications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10 gap-3">
                    <div className="animate-spin rounded-full h-7 w-7 border-b-2 border-sky-500"></div>
                    <p className="text-xs text-gray-400">Sincronizando movimientos...</p>
                  </div>
                ) : notifications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 gap-2">
                    <div className="w-12 h-12 flex items-center justify-center bg-gray-100 rounded-full">
                      <i className="ri-notification-off-line text-xl text-gray-400"></i>
                    </div>
                    <p className="text-sm text-gray-700 font-medium">Sin movimientos recientes</p>
                    <p className="text-xs text-gray-400">Los cambios de WhatsApp y la plataforma aparecerán aquí</p>
                  </div>
                ) : (
                  <ul className="divide-y divide-gray-100">
                    {notifications.map((n) => {
                      const { icon, bg, color } = getNotifVisuals(n.type);
                      const isUnread = !readIds.has(n.id);
                      return (
                        <li key={n.id}>
                          <button
                            onClick={() => handleNotifClick(n)}
                            className={`w-full flex items-start gap-3 px-4 py-3 hover:bg-slate-50 transition-colors text-left cursor-pointer ${
                              isUnread ? 'bg-sky-50/50' : ''
                            }`}
                          >
                            <div className={`w-9 h-9 flex items-center justify-center ${bg} rounded-lg flex-shrink-0 mt-0.5 shadow-xs`}>
                              <i className={`${icon} ${color} text-base`}></i>
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <p className={`text-xs md:text-sm font-semibold ${isUnread ? 'text-gray-900' : 'text-gray-700'} leading-snug`}>
                                  {n.title}
                                </p>
                                <span className="text-[11px] text-gray-400 whitespace-nowrap flex-shrink-0 mt-0.5">
                                  {n.time}
                                </span>
                              </div>
                              <p className="text-xs text-gray-600 mt-0.5 leading-snug line-clamp-2">
                                {n.description}
                              </p>
                              <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
                                {n.channel === 'whatsapp' ? (
                                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                                    <i className="ri-whatsapp-fill"></i> WhatsApp
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-200">
                                    <i className="ri-computer-line"></i> Plataforma
                                  </span>
                                )}
                                <span className="text-[10px] text-sky-600 font-medium hover:underline">
                                  · Ver ficha completa →
                                </span>
                              </div>
                            </div>
                            {isUnread && (
                              <div className="w-2 h-2 bg-sky-500 rounded-full flex-shrink-0 mt-2"></div>
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              {/* Footer */}
              {notifications.length > 0 && (
                <div className="border-t border-gray-100 px-5 py-3 bg-slate-50/50 flex items-center justify-between">
                  <span className="text-xs text-gray-500">Sincronización en vivo activa</span>
                  <button
                    onClick={() => { setShowNotifications(false); navigate('/admin/citas'); }}
                    className="text-xs text-sky-600 hover:text-sky-800 font-semibold cursor-pointer"
                  >
                    Ver todas las citas →
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Botón Rápido Cambiar Perfil / Bloquear Terminal */}
        <button
          onClick={handleLockTerminal}
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200/80 text-slate-700 border border-slate-200 transition-colors cursor-pointer"
          title="Bloquear terminal y cambiar de perfil con PIN"
        >
          <i className="ri-lock-password-line text-sm text-teal-600"></i>
          <span>Cambiar Perfil</span>
        </button>

        {/* Menú de usuario */}
        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2 lg:gap-3 hover:bg-gray-100 rounded-lg px-2 lg:px-3 py-2 transition-colors cursor-pointer"
          >
            <div className="w-8 h-8 bg-teal-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
              {userInicial}
            </div>
            <div className="hidden md:block text-left">
              <p className="text-sm font-medium text-gray-900">{userName}</p>
              <p className="text-xs text-gray-500">{userRol}</p>
            </div>
            <i className="ri-arrow-down-s-line text-gray-400 hidden md:block"></i>
          </button>

          {showUserMenu && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setShowUserMenu(false)}
              ></div>
              <div className="absolute right-0 mt-2 w-60 bg-white rounded-lg border border-gray-200 py-2 z-20"
                style={{ boxShadow: '0 8px 24px rgba(0,0,0,0.08)' }}>
                <button
                  onClick={() => { handleLockTerminal(); setShowUserMenu(false); }}
                  className="w-full px-4 py-2.5 text-left text-sm text-teal-700 bg-teal-50/50 hover:bg-teal-100/70 flex items-center gap-3 cursor-pointer font-semibold"
                >
                  <i className="ri-lock-password-line text-base text-teal-600"></i>
                  Bloquear / Cambiar Perfil
                </button>
                <div className="border-t border-gray-100 my-1"></div>
                <button
                  onClick={() => { navigate('/admin/configuracion'); setShowUserMenu(false); }}
                  className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-3 cursor-pointer"
                >
                  <i className="ri-settings-3-line"></i>
                  Configuración
                </button>
                <button
                  onClick={() => { navigate('/admin/perfil'); setShowUserMenu(false); }}
                  className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-3 cursor-pointer"
                >
                  <i className="ri-user-line"></i>
                  Mi perfil
                </button>
                {onOpenInstall && (
                  <button
                    onClick={() => { onOpenInstall(); setShowUserMenu(false); }}
                    className="w-full px-4 py-2 text-left text-sm text-sky-700 hover:bg-sky-50 flex items-center gap-3 cursor-pointer font-medium"
                  >
                    <i className="ri-download-cloud-line text-sky-600"></i>
                    Instalar App en Móvil
                  </button>
                )}
                <div className="border-t border-gray-200 my-2"></div>
                <button
                  onClick={handleLogout}
                  className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-3 cursor-pointer"
                >
                  <i className="ri-logout-box-line"></i>
                  Cerrar sesión de la clínica
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Modal Acceso Rápido por PIN de Doctor */}
      {showDoctorPinModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-600">
                  <i className="ri-key-2-fill text-base"></i>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900">Acceso Rápido Doctor</h3>
                  <p className="text-[11px] text-gray-500">Introduce el PIN de 4 dígitos</p>
                </div>
              </div>
              <button
                onClick={() => setShowDoctorPinModal(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 cursor-pointer"
              >
                <i className="ri-close-line text-lg"></i>
              </button>
            </div>

            {/* Selector de Doctor */}
            <div className="mb-4">
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Selecciona Doctor / Especialista:
              </label>
              <div className="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto p-1">
                {doctorsList.map((doc) => {
                  const isSelected = selectedDoctorForPin?.id_trabajador === doc.id_trabajador;
                  return (
                    <button
                      key={doc.id_trabajador}
                      type="button"
                      onClick={() => {
                        setSelectedDoctorForPin(doc);
                        setPinInput('');
                        setPinError('');
                      }}
                      className={`flex items-center gap-2 p-2 rounded-xl border text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'border-teal-500 bg-teal-50 text-teal-900 ring-2 ring-teal-200'
                          : 'border-gray-200 hover:border-gray-300 bg-white text-gray-700'
                      }`}
                    >
                      <div className="w-7 h-7 rounded-full bg-teal-100 text-teal-800 font-bold text-xs flex items-center justify-center flex-shrink-0">
                        {doc.nombre.charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold truncate">{doc.displayName}</p>
                        <p className="text-[10px] text-gray-400 truncate">{doc.especialidad}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Visualizador de PIN (4 dígitos) */}
            <div className="my-5 flex flex-col items-center">
              <div className="flex items-center gap-3 mb-2">
                {[0, 1, 2, 3].map((idx) => {
                  const hasDigit = pinInput.length > idx;
                  return (
                    <div
                      key={idx}
                      className={`w-11 h-12 rounded-xl flex items-center justify-center text-xl font-mono font-bold transition-all border ${
                        hasDigit
                          ? 'bg-teal-50 border-teal-500 text-teal-700 shadow-xs scale-105'
                          : 'bg-gray-50 border-gray-200 text-gray-300'
                      }`}
                    >
                      {hasDigit ? '•' : ''}
                    </div>
                  );
                })}
              </div>

              {pinError && (
                <p className="text-xs text-rose-600 font-medium mt-1 flex items-center gap-1">
                  <i className="ri-error-warning-fill"></i> {pinError}
                </p>
              )}
              {pinVerifying && (
                <p className="text-xs text-teal-600 font-medium mt-1 flex items-center gap-1">
                  <i className="ri-loader-4-line animate-spin"></i> Verificando PIN...
                </p>
              )}
            </div>

            {/* Teclado numérico táctil */}
            <div className="grid grid-cols-3 gap-2 mb-4">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                <button
                  key={digit}
                  type="button"
                  onClick={() => handlePinDigit(digit)}
                  disabled={pinVerifying}
                  className="h-12 rounded-xl bg-gray-50 hover:bg-gray-100 active:bg-gray-200 text-gray-900 font-semibold text-lg flex items-center justify-center transition-colors cursor-pointer border border-gray-100"
                >
                  {digit}
                </button>
              ))}
              <button
                type="button"
                onClick={() => { setPinInput(''); setPinError(''); }}
                disabled={pinVerifying}
                className="h-12 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-500 text-xs font-semibold flex items-center justify-center transition-colors cursor-pointer border border-gray-100"
              >
                Limpiar
              </button>
              <button
                type="button"
                onClick={() => handlePinDigit('0')}
                disabled={pinVerifying}
                className="h-12 rounded-xl bg-gray-50 hover:bg-gray-100 active:bg-gray-200 text-gray-900 font-semibold text-lg flex items-center justify-center transition-colors cursor-pointer border border-gray-100"
              >
                0
              </button>
              <button
                type="button"
                onClick={handlePinBackspace}
                disabled={pinVerifying}
                className="h-12 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-700 text-lg flex items-center justify-center transition-colors cursor-pointer border border-gray-100"
              >
                <i className="ri-delete-back-2-line"></i>
              </button>
            </div>

            {/* Footer con links para el Director */}
            <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
              <Link
                to="/doctor"
                onClick={() => setShowDoctorPinModal(false)}
                className="text-sky-600 hover:text-sky-800 font-medium inline-flex items-center gap-1 cursor-pointer"
              >
                <i className="ri-tablet-line"></i> Pantalla Kiosco
              </Link>
              <Link
                to="/admin/equipo"
                onClick={() => setShowDoctorPinModal(false)}
                className="text-teal-600 hover:text-teal-800 font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <i className="ri-settings-3-line"></i> Gestionar PINs
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Toast Flotante de Alerta en Tiempo Real para Recepción */}
      {activeToast && (
        <div className="fixed top-4 right-4 z-50 max-w-sm sm:max-w-md bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-2xl shadow-2xl p-4 flex items-start gap-3.5 animate-in slide-in-from-top-3 fade-in duration-300">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-xs ${
              activeToast.type === 'cita_cancelada'
                ? 'bg-rose-100 text-rose-600'
                : activeToast.type === 'cita_adelantada'
                ? 'bg-amber-100 text-amber-600'
                : activeToast.type === 'cita_modificada'
                ? 'bg-sky-100 text-sky-600'
                : 'bg-teal-100 text-teal-600'
            }`}
          >
            <i
              className={`text-xl ${
                activeToast.type === 'cita_cancelada'
                  ? 'ri-close-circle-fill'
                  : activeToast.type === 'cita_adelantada'
                  ? 'ri-flashlight-fill'
                  : activeToast.type === 'cita_modificada'
                  ? 'ri-history-line'
                  : 'ri-calendar-check-fill'
              }`}
            ></i>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-sm font-bold text-slate-900 leading-tight">
                {activeToast.title}
              </h4>
              <button
                onClick={() => setActiveToast(null)}
                className="text-slate-400 hover:text-slate-600 p-0.5 rounded-lg transition-colors cursor-pointer"
                title="Cerrar aviso"
              >
                <i className="ri-close-line text-lg"></i>
              </button>
            </div>
            <p className="text-xs text-slate-600 mt-1 leading-snug">
              {activeToast.description}
            </p>
            <div className="mt-2.5 flex items-center gap-2">
              {activeToast.citaId && (
                <button
                  onClick={() => {
                    const cid = activeToast.citaId;
                    setActiveToast(null);
                    window.dispatchEvent(
                      new CustomEvent('open-appointment-detail', {
                        detail: { citaId: cid },
                      })
                    );
                    navigate(`/admin/citas?citaId=${cid}`);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold transition-all shadow-xs cursor-pointer flex items-center gap-1"
                >
                  <i className="ri-calendar-line text-xs"></i>
                  <span>Ver Cita</span>
                </button>
              )}
              <button
                onClick={() => setActiveToast(null)}
                className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-medium transition-all cursor-pointer"
              >
                Descartar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
