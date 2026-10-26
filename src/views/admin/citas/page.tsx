import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { supabase } from '../../../lib/supabase';
import { estadosCita } from '../../../mocks/citas';
import { useCurrentUser } from '../../../hooks/useCurrentUser';
import { useDoctorSession } from '../../../context/DoctorSessionContext';
import AppointmentModal from './components/AppointmentModal';
import ImportAppointmentsModal from './components/ImportAppointmentsModal';
import CalendarView from './components/CalendarView';
import ListView from './components/ListView';

type ViewType = 'calendar' | 'list';

interface Appointment {
  id_cita: number;
  id_cliente: number;
  fecha: string;
  motivo: string;
  estado: string;
  notas: string;
  nombre_cliente: string;
  telefono: string;
  created_at: string;
  updated_at: string;
}

export default function CitasPage() {
  const { user: currentUser } = useCurrentUser();
  const { activeDoctor, isDoctorMode, exitDoctorMode } = useDoctorSession();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlCitaId = searchParams.get('citaId');

  const [appointments, setAppointments] = useState<any[]>([]);
  const [doctores, setDoctores] = useState<any[]>([]);
  const [selectedDoctorFilter, setSelectedDoctorFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [currentView, setCurrentView] = useState<ViewType>(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      return 'list';
    }
    return 'calendar';
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<any>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // Sincronizar filtro según si estamos en modo Doctor (PIN) o en subcuenta asignada
  useEffect(() => {
    if (isDoctorMode && activeDoctor) {
      setSelectedDoctorFilter(String(activeDoctor.id_trabajador));
    } else if (currentUser.isDoctor && !currentUser.isAdmin && currentUser.id_trabajador) {
      setSelectedDoctorFilter(String(currentUser.id_trabajador));
    } else {
      // Director General: puede ver todos los doctores
      setSelectedDoctorFilter('all');
    }
  }, [isDoctorMode, activeDoctor, currentUser.isDoctor, currentUser.isAdmin, currentUser.id_trabajador]);

  // Apertura directa de cita por ID (desde campanita de notificaciones o deep link)
  const openAppointmentById = async (targetId: string | number) => {
    const idStr = targetId.toString();
    let found = appointments.find((a) => a.id === idStr || a.id_cita?.toString() === idStr);

    if (!found) {
      try {
        const { data: directCita } = await supabase
          .from('citas_generadas_v2')
          .select('*')
          .eq('id_cita', Number(idStr))
          .maybeSingle();

        if (directCita) {
          let fechaStr = '';
          let hora = '10:00';
          if (typeof directCita.fecha === 'string' && directCita.fecha.trim()) {
            const raw = directCita.fecha.trim();
            if (raw.includes('T')) {
              const [d, t] = raw.split('T');
              fechaStr = d;
              hora = t.slice(0, 5);
            } else if (raw.includes(' ')) {
              const [d, t] = raw.split(' ');
              fechaStr = d;
              hora = t.slice(0, 5);
            } else {
              fechaStr = raw;
            }
          }

          found = {
            id: directCita.id_cita.toString(),
            pacienteId: directCita.id_cliente?.toString() || '1',
            pacienteNombre: directCita.nombre_cliente || 'Sin nombre',
            pacienteFoto: `https://ui-avatars.com/api/?name=${encodeURIComponent(directCita.nombre_cliente || 'Usuario')}&background=0EA5E9&color=fff`,
            fecha: fechaStr,
            hora: hora,
            tipo: directCita.motivo || 'Consulta General',
            estado: directCita.estado || 'Pendiente',
            notas: directCita.notas || '',
            duracion: 30,
            telefono: directCita.telefono || '',
          };
        }
      } catch (err) {
        console.error('Error fetching appointment by ID for modal:', err);
      }
    }

    if (found) {
      // Si el estado de la cita abierta difiere del filtro activo, quitar el filtro para que el usuario también la vea en agenda
      if (filterStatus !== 'all' && (found.estado || '').toLowerCase() !== filterStatus.toLowerCase()) {
        setFilterStatus('all');
      }
      setSelectedAppointment(found);
      setIsModalOpen(true);
    }
  };

  // 1. Efecto para escuchar apertura de cita desde URL param (?citaId=123)
  useEffect(() => {
    if (urlCitaId) {
      openAppointmentById(urlCitaId);
    }
  }, [urlCitaId, appointments.length]);

  // 2. Efecto para escuchar evento personalizado 'open-appointment-detail' (desde campanita en la misma pestaña)
  useEffect(() => {
    const handleDetailEvent = (e: any) => {
      if (e.detail?.citaId) {
        openAppointmentById(e.detail.citaId);
      }
    };
    window.addEventListener('open-appointment-detail', handleDetailEvent);
    return () => window.removeEventListener('open-appointment-detail', handleDetailEvent);
  }, [appointments]);

  useEffect(() => {
    // 1. Carga inicial con spinner de pantalla
    loadAppointments(true);

    // 2. Suscripción en tiempo real con Supabase Realtime (WebSockets)
    const channel = supabase
      .channel('realtime_admin_citas')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'citas_generadas_v2' },
        (payload) => {
          console.log('[Dashboard Realtime] Cambio en citas_generadas_v2 detectado:', payload);
          loadAppointments(false);
        }
      )
      .subscribe();

    // 3. Polling de respaldo automático cada 10 segundos
    const pollInterval = setInterval(() => {
      loadAppointments(false);
    }, 10000);

    // 4. Refresco automático instantáneo al regresar a la pestaña del navegador
    const handleFocus = () => loadAppointments(false);
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        loadAppointments(false);
      }
    };

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      supabase.removeChannel(channel);
      clearInterval(pollInterval);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [currentUser.id_clinica]);

  const loadAppointments = async (showFullLoading = false) => {
    try {
      if (showFullLoading) {
        setLoading(true);
      }
      const clinicId = currentUser.id_clinica || 1;
      const res = await fetch(`/api/citas/manage?clinicId=${clinicId}`);
      const data = await res.json();

      if (data.success && Array.isArray(data.doctores)) {
        setDoctores((prev) => {
          if (
            prev.length === data.doctores.length &&
            prev.every((d, i) => d.id_trabajador === data.doctores[i]?.id_trabajador && d.nombre === data.doctores[i]?.nombre)
          ) {
            return prev;
          }
          return data.doctores;
        });
      }

      const citas = data.success ? data.citas : [];
      const normalizeStatus = (raw?: string, fechaStr?: string, horaStr?: string) => {
        if (!raw) return 'Pendiente';
        const s = raw.trim().toLowerCase();
        if (s === 'cancelada' || s === 'cancelled') return 'Cancelada';
        if (s === 'no show' || s === 'no_show') return 'No Show';

        // Si ya está marcada como completada
        if (s === 'completada' || s === 'completed') return 'Completada';

        // Si la cita no fue cancelada y su fecha y hora ya pasaron en el tiempo, se marca como Completada
        if (fechaStr) {
          try {
            const timePart = horaStr ? `${horaStr}:00` : '10:00:00';
            const apptTimestamp = new Date(`${fechaStr}T${timePart}`).getTime();
            // Si pasaron 30 minutos desde la hora fijada de la cita
            if (!isNaN(apptTimestamp) && apptTimestamp + 30 * 60 * 1000 < Date.now()) {
              return 'Completada';
            }
          } catch (e) {
            // fallback
          }
        }

        if (s === 'confirmada' || s === 'confirmed') return 'Confirmada';
        if (s === 'pendiente' || s === 'pending') return 'Pendiente';
        return raw.charAt(0).toUpperCase() + raw.slice(1);
      };

      const formattedAppointments = (citas || []).map((cita: any) => {
        let fechaStr = '';
        let hora = '10:00';

        if (typeof cita.fecha === 'string' && cita.fecha.trim()) {
          const raw = cita.fecha.trim();
          if (raw.includes('T')) {
            const [d, t] = raw.split('T');
            fechaStr = d;
            hora = t.slice(0, 5);
          } else if (raw.includes(' ')) {
            const [d, t] = raw.split(' ');
            fechaStr = d;
            hora = t.slice(0, 5);
          } else {
            fechaStr = raw;
          }
        }

        return {
          id: cita.id_cita.toString(),
          id_cita: cita.id_cita,
          id_trabajador: cita.id_trabajador || 1,
          doctor: cita.doctor || cita.doctor_name || 'Dr. Especialista',
          doctor_name: cita.doctor_name || cita.doctor || 'Dr. Especialista',
          doctor_especialidad: cita.doctor_especialidad || 'Odontología General',
          doctor_palette: cita.doctor_palette,
          pacienteId: cita.id_cliente?.toString() || '1',
          pacienteNombre: cita.nombre_cliente || 'Sin nombre',
          pacienteFoto: `https://ui-avatars.com/api/?name=${encodeURIComponent(cita.nombre_cliente || 'Usuario')}&background=0EA5E9&color=fff`,
          fecha: fechaStr,
          hora: hora,
          tipo: cita.motivo || 'Consulta General',
          estado: normalizeStatus(cita.estado, fechaStr, hora),
          notas: cita.notas || '',
          duracion: cita.duracion || 30,
          telefono: cita.telefono || ''
        };
      });

      setAppointments(formattedAppointments);
    } catch (error) {
      console.error('Error al cargar citas:', error);
    } finally {
      if (showFullLoading) {
        setLoading(false);
      }
    }
  };

  const handleManualRefresh = async () => {
    try {
      setIsRefreshing(true);
      await loadAppointments(false);
      setNotificationToast({
        message: 'Citas y estados sincronizados al instante en tiempo real.',
        type: 'info'
      });
    } catch (e) {
      console.error('Error al refrescar:', e);
    } finally {
      setTimeout(() => {
        setIsRefreshing(false);
      }, 500);
    }
  };

  const [notificationToast, setNotificationToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  useEffect(() => {
    if (notificationToast) {
      const timer = setTimeout(() => {
        setNotificationToast(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [notificationToast]);

  const handleCreateAppointment = () => {
    setSelectedAppointment(null);
    setIsModalOpen(true);
  };

  const handleEditAppointment = (appointment: any) => {
    setSelectedAppointment(appointment);
    setIsModalOpen(true);
  };

  const handleSaveAppointment = async (appointmentData: any) => {
    try {
      const action = selectedAppointment ? 'update' : 'create';
      const res = await fetch('/api/citas/manage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          id_cita: selectedAppointment?.id,
          pacienteNombre: appointmentData.pacienteNombre,
          telefono: appointmentData.telefono,
          fecha: appointmentData.fecha,
          hora: appointmentData.hora,
          tipo: appointmentData.tipo,
          estado: appointmentData.estado,
          notas: appointmentData.notas,
          duracion: appointmentData.duracion || 60,
          doctor: appointmentData.doctor || 'Dr. Jose',
          id_trabajador: appointmentData.id_trabajador,
          clinicId: currentUser?.id_clinica || 1,
          clinicName: currentUser?.clinicaNombre || 'Clínica ClinicNova',
        })
      });

      const result = await res.json();
      if (!result.success) {
        throw new Error(result.error || 'Error al guardar en el servidor');
      }

      if (result.whatsappSent) {
        setNotificationToast({
          message: `✅ Cita guardada y WhatsApp enviado con éxito a ${appointmentData.telefono}`,
          type: 'success'
        });
      } else {
        setNotificationToast({
          message: `✅ Cita guardada correctamente${appointmentData.telefono ? ` (Tel: ${appointmentData.telefono})` : ''}`,
          type: 'success'
        });
      }

      await loadAppointments();
    } catch (error: any) {
      console.error('Error al guardar cita:', error);
      alert('Error al guardar la cita: ' + (error.message || 'Por favor intenta de nuevo.'));
      throw error;
    }
  };

  const handleChangeStatus = async (appointmentId: string, newStatus: string) => {
    try {
      const apt = appointments.find(a => a.id === appointmentId);
      const action = newStatus === 'Cancelada' ? 'cancel' : 'status_change';

      // 1. Actualización optimista inmediata en appointments y en selectedAppointment
      setAppointments(prev =>
        prev.map(a => (a.id === appointmentId ? { ...a, estado: newStatus } : a))
      );
      setSelectedAppointment((prev: any) =>
        prev && prev.id === appointmentId ? { ...prev, estado: newStatus } : prev
      );

      // 2. Llamada directa con ruta relativa sin problemas de CORS ni hostnames
      const res = await fetch('/api/citas/manage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          id_cita: appointmentId,
          pacienteNombre: apt?.pacienteNombre,
          telefono: apt?.telefono,
          fecha: apt?.fecha,
          hora: apt?.hora,
          tipo: apt?.tipo,
          estado: newStatus
        })
      });

      const result = await res.json();
      if (!result.success) {
        throw new Error(result.error || 'Error al actualizar estado en el servidor');
      }

      if (result.whatsappSent) {
        setNotificationToast({
          message: `Estado actualizado a "${newStatus}". Notificación enviada por WhatsApp al ${apt?.telefono}.`,
          type: 'success'
        });
      } else {
        setNotificationToast({
          message: `Estado actualizado a "${newStatus}" correctamente.`,
          type: 'info'
        });
      }

      // 3. Sincronizar datos oficiales
      await loadAppointments();
    } catch (error: any) {
      console.error('Error al cambiar estado:', error);
      alert('Error al cambiar el estado: ' + (error.message || 'Error de conexión'));
      await loadAppointments();
    }
  };

  // Helper para detectar citas con riesgo de No-Show (próximas 48h sin confirmación)
  const isNoShowRisk = (apt: any) => {
    if (!apt.fecha) return false;
    const norm = (apt.estado || '').toLowerCase();
    if (norm === 'cancelada' || norm === 'completada' || norm === 'no show') return false;

    // Si ya confirmó asistencia por WhatsApp o notas
    const notasStr = (apt.notas || '').toLowerCase();
    if (notasStr.includes('asistencia confirmada') || notasStr.includes('[confirmed_attendance]')) {
      return false;
    }

    // Comprobar ventana de tiempo: desde ahora hasta dentro de 48 horas
    try {
      const timePart = apt.hora ? `${apt.hora}:00` : '10:00:00';
      const apptTime = new Date(`${apt.fecha}T${timePart}`).getTime();
      const now = Date.now();
      const in48h = now + 48 * 60 * 60 * 1000;
      return apptTime >= now && apptTime <= in48h;
    } catch (e) {
      return false;
    }
  };

  const noShowRiskCount = appointments.filter(isNoShowRisk).length;

  const filteredAppointments = appointments.filter(apt => {
    // 1. Filtro por doctor / especialista
    if (selectedDoctorFilter !== 'all') {
      if (String(apt.id_trabajador) !== String(selectedDoctorFilter)) {
        return false;
      }
    }

    const matchesSearch =
      (apt.pacienteNombre || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (apt.tipo || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (apt.doctor_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (apt.telefono || '').includes(searchTerm);

    if (!matchesSearch) return false;

    if (filterStatus === 'all') return true;
    if (filterStatus === 'noshow_risk') return isNoShowRisk(apt);

    return (apt.estado || '').toLowerCase() === filterStatus.toLowerCase();
  });

  const getStatusCount = (status: string) => {
    return appointments.filter(apt => (apt.estado || '').toLowerCase() === status.toLowerCase()).length;
  };

  if (loading) {
    return (
      <div className="p-4 md:p-6 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-sky-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando citas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-4 md:space-y-6 relative">
      {/* WhatsApp Notification Toast */}
      {notificationToast && (
        <div className={`fixed bottom-6 right-6 z-50 p-4 rounded-xl shadow-2xl flex items-center gap-3 border transition-all animate-fade-in ${
          notificationToast.type === 'success'
            ? 'bg-[#0B132B] text-white border-emerald-500/40 shadow-emerald-500/10'
            : 'bg-white text-gray-900 border-gray-200'
        }`}>
          <div className="w-9 h-9 rounded-full bg-[#25D366]/20 text-[#25D366] flex items-center justify-center text-xl flex-shrink-0">
            <i className="ri-whatsapp-fill"></i>
          </div>
          <div>
            <p className="text-sm font-semibold">{notificationToast.message}</p>
            <span className="text-xs text-slate-400">Notificación oficial enviada por WhatsApp Cloud API</span>
          </div>
          <button
            onClick={() => setNotificationToast(null)}
            className="ml-2 text-slate-400 hover:text-white p-1"
          >
            <i className="ri-close-line text-lg"></i>
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl md:text-2xl font-bold text-gray-900 truncate">Gestión de Citas</h1>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              En vivo
            </span>
          </div>
          <p className="text-xs md:text-sm text-gray-500 mt-1 hidden sm:block">
            Administra y organiza todas las citas de tus pacientes con sincronización en tiempo real
          </p>
        </div>
        <div className="flex items-center gap-2 md:gap-3 flex-shrink-0">
          <button
            onClick={handleManualRefresh}
            disabled={isRefreshing}
            className="min-h-[44px] px-3 md:px-4 py-2 md:py-2.5 bg-white text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-gray-300 transition-all font-medium text-sm flex items-center justify-center gap-2 shadow-sm disabled:opacity-60 cursor-pointer"
            title="Recargar citas y sincronizar datos al instante"
          >
            <i className={`ri-refresh-line text-lg ${isRefreshing ? 'animate-spin text-sky-500' : 'text-gray-600'}`}></i>
            <span className="hidden sm:inline">{isRefreshing ? 'Actualizando...' : 'Recargar'}</span>
          </button>
          <button
            onClick={() => setIsImportModalOpen(true)}
            className="min-h-[44px] px-3 md:px-4 py-2 md:py-2.5 bg-white text-emerald-700 border border-emerald-200 hover:bg-emerald-50 hover:border-emerald-300 rounded-lg transition-all font-medium text-sm flex items-center justify-center gap-2 shadow-xs cursor-pointer"
            title="Importar agenda desde Excel, Gesden, Odontonet o iCal"
          >
            <i className="ri-file-upload-line text-lg text-emerald-600"></i>
            <span className="hidden sm:inline">Importar Agenda</span>
          </button>
          <button
            onClick={handleCreateAppointment}
            className="min-w-[44px] min-h-[44px] w-11 h-11 md:w-auto md:h-auto md:px-4 md:py-2.5 bg-sky-500 text-white rounded-lg hover:bg-sky-600 transition-colors font-medium flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <i className="ri-add-line text-xl md:text-lg"></i>
            <span className="hidden md:inline">Nueva Cita</span>
          </button>
        </div>
      </div>

      {/* Banner de Modo Doctor Activo (Sesión con PIN) */}
      {isDoctorMode && activeDoctor && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-50 via-indigo-50 to-purple-100/60 border border-purple-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs animate-in fade-in">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-purple-600 text-white flex items-center justify-center font-bold text-lg shadow-sm">
              <i className="ri-stethoscope-fill"></i>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-purple-950">
                  Agenda del Especialista: {activeDoctor.displayName}
                </h2>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-purple-200/80 text-purple-900 border border-purple-300">
                  <i className="ri-key-2-line mr-1"></i>Sesión PIN
                </span>
              </div>
              <p className="text-xs text-purple-700">
                Mostrando únicamente tus citas y pacientes programados · {filteredAppointments.length} citas activas
              </p>
            </div>
          </div>
          <button
            onClick={() => exitDoctorMode()}
            className="px-4 py-2 rounded-xl bg-white hover:bg-purple-100 text-purple-900 border border-purple-300 text-xs font-bold transition-all shadow-2xs cursor-pointer inline-flex items-center gap-1.5 self-start sm:self-auto"
            title="Volver a la vista del Director de la Clínica"
          >
            <i className="ri-logout-box-r-line"></i> Salir a Vista Director
          </button>
        </div>
      )}

      {/* Stats Grid - Tarjetas de Estado Interactivas con Semáforo de No-Show */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3 md:gap-4">
        {estadosCita.map((estado) => {
          const isSelected = filterStatus.toLowerCase() === estado.value.toLowerCase();
          const count = getStatusCount(estado.value);

          const getStatusIcon = (val: string) => {
            switch (val.toLowerCase()) {
              case 'confirmada':
                return 'ri-checkbox-circle-line';
              case 'pendiente':
                return 'ri-time-line';
              case 'completada':
                return 'ri-check-double-line';
              case 'cancelada':
                return 'ri-close-circle-line';
              case 'no show':
                return 'ri-user-unfollow-line';
              default:
                return 'ri-calendar-check-line';
            }
          };

          return (
            <button
              key={estado.value}
              type="button"
              onClick={() => {
                setFilterStatus(isSelected ? 'all' : estado.value);
              }}
              className={`text-left rounded-xl border p-2.5 sm:p-3 md:p-4 transition-all duration-200 cursor-pointer relative group ${
                isSelected
                  ? 'bg-sky-50/70 border-sky-500 ring-2 ring-sky-500 shadow-md transform -translate-y-0.5'
                  : 'bg-white border-gray-200 hover:border-sky-300 hover:shadow-sm hover:bg-gray-50/60'
              }`}
              title={isSelected ? `Quitar filtro de ${estado.label}` : `Filtrar agenda por ${estado.label}`}
            >
              <div className="flex items-center justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p
                      className={`text-xs md:text-sm font-medium truncate ${
                        isSelected ? 'text-sky-900 font-semibold' : 'text-gray-500'
                      }`}
                    >
                      {estado.label}
                    </p>
                    {isSelected && (
                      <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-sky-500 text-white text-[10px]">
                        <i className="ri-check-line"></i>
                      </span>
                    )}
                  </div>
                  <p
                    className={`text-xl md:text-2xl font-bold mt-1 ${
                      isSelected ? 'text-sky-600' : 'text-gray-900'
                    }`}
                  >
                    {count}
                  </p>
                </div>
                <div
                  className={`w-10 h-10 md:w-12 md:h-12 flex items-center justify-center rounded-full flex-shrink-0 transition-transform group-hover:scale-105 ${
                    estado.color
                  } ${isSelected ? 'ring-2 ring-sky-400 ring-offset-1' : ''}`}
                >
                  <i className={`${getStatusIcon(estado.value)} text-lg md:text-xl`}></i>
                </div>
              </div>
              <div className="mt-2.5 flex items-center justify-between text-[11px] pt-2 border-t border-gray-100">
                <span
                  className={`${
                    isSelected ? 'text-sky-700 font-semibold' : 'text-gray-400 group-hover:text-gray-600'
                  } transition-colors`}
                >
                  {isSelected ? 'Filtro activo' : 'Filtrar estado'}
                </span>
                <i
                  className={`ri-arrow-right-s-line text-xs ${
                    isSelected ? 'text-sky-500 font-bold' : 'text-gray-300 group-hover:text-gray-500'
                  } transition-colors`}
                ></i>
              </div>
            </button>
          );
        })}

        {/* Tarjeta 6: Semáforo / Riesgo No-Show (Próximas 48h sin confirmación) */}
        <button
          type="button"
          onClick={() => {
            setFilterStatus(filterStatus === 'noshow_risk' ? 'all' : 'noshow_risk');
          }}
          className={`text-left rounded-xl border p-3 md:p-4 transition-all duration-200 cursor-pointer relative group ${
            filterStatus === 'noshow_risk'
              ? 'bg-rose-50 border-rose-500 ring-2 ring-rose-500 shadow-md transform -translate-y-0.5'
              : 'bg-white border-rose-200 hover:border-rose-400 hover:shadow-sm hover:bg-rose-50/30'
          }`}
          title={filterStatus === 'noshow_risk' ? 'Quitar filtro de Riesgo No-Show' : 'Filtrar citas con Riesgo de No-Show en próximas 48h'}
        >
          <div className="flex items-center justify-between">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <p
                  className={`text-xs md:text-sm font-medium truncate ${
                    filterStatus === 'noshow_risk' ? 'text-rose-900 font-semibold' : 'text-rose-700'
                  }`}
                >
                  Riesgo No-Show
                </p>
                {filterStatus === 'noshow_risk' ? (
                  <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-rose-500 text-white text-[10px]">
                    <i className="ri-check-line"></i>
                  </span>
                ) : noShowRiskCount > 0 ? (
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                  </span>
                ) : null}
              </div>
              <p className="text-xl md:text-2xl font-bold mt-1 text-rose-600">
                {noShowRiskCount}
              </p>
            </div>
            <div
              className={`w-10 h-10 md:w-12 md:h-12 flex items-center justify-center rounded-full flex-shrink-0 transition-transform group-hover:scale-105 bg-rose-100 text-rose-700 border border-rose-200 ${
                filterStatus === 'noshow_risk' ? 'ring-2 ring-rose-400 ring-offset-1' : ''
              }`}
            >
              <i className="ri-alarm-warning-line text-lg md:text-xl"></i>
            </div>
          </div>
          <div className="mt-2.5 flex items-center justify-between text-[11px] pt-2 border-t border-rose-100">
            <span
              className={`${
                filterStatus === 'noshow_risk' ? 'text-rose-700 font-semibold' : 'text-rose-500 group-hover:text-rose-700'
              } transition-colors`}
            >
              {filterStatus === 'noshow_risk' ? 'Filtro activo' : 'Próx. 48h sin confirmar'}
            </span>
            <i
              className={`ri-arrow-right-s-line text-xs ${
                filterStatus === 'noshow_risk' ? 'text-rose-500 font-bold' : 'text-rose-300 group-hover:text-rose-500'
              } transition-colors`}
            ></i>
          </div>
        </button>
      </div>

      {/* Banner Informativo de Filtro Activo con botón de reseteo */}
      {filterStatus !== 'all' && (
        <div className={`flex items-center justify-between px-4 py-2.5 rounded-xl text-sm animate-fade-in shadow-xs ${
          filterStatus === 'noshow_risk'
            ? 'bg-rose-50 border border-rose-300 text-rose-900'
            : 'bg-sky-50/80 border border-sky-200 text-sky-900'
        }`}>
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full animate-pulse ${
              filterStatus === 'noshow_risk' ? 'bg-rose-500' : 'bg-sky-500'
            }`}></span>
            <span>
              {filterStatus === 'noshow_risk' ? (
                <>
                  Filtrando agenda por: <strong>🚨 Riesgo de No-Show (Próximas 48h sin confirmar asistencia)</strong> ({filteredAppointments.length} citas detectadas)
                </>
              ) : (
                <>
                  Filtrando agenda por estado:{' '}
                  <strong>
                    {estadosCita.find((e) => e.value.toLowerCase() === filterStatus.toLowerCase())?.label ||
                      filterStatus}
                  </strong>{' '}
                  ({filteredAppointments.length} citas encontradas)
                </>
              )}
            </span>
          </div>
          <button
            onClick={() => setFilterStatus('all')}
            className={`text-xs font-semibold px-3 py-1 rounded-lg transition-all flex items-center gap-1.5 shadow-xs cursor-pointer ${
              filterStatus === 'noshow_risk'
                ? 'text-rose-700 hover:text-rose-900 bg-white border border-rose-300 hover:bg-rose-100'
                : 'text-sky-700 hover:text-sky-900 bg-white border border-sky-300 hover:bg-sky-100'
            }`}
          >
            <i className="ri-close-line"></i>
            Mostrar todas las citas
          </button>
        </div>
      )}

      {/* Main Content Card */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 md:p-6">
        {/* Barra de Filtro Rápido por Doctor para el Director General */}
        {(!isDoctorMode || !activeDoctor) && doctores.length > 0 && (
          <div className="mb-4 p-3 bg-slate-50/80 rounded-xl border border-gray-200/80 flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider mr-1 flex items-center gap-1.5">
              <i className="ri-shield-user-line text-sky-600"></i> Vista Director:
            </span>
            <button
              type="button"
              onClick={() => setSelectedDoctorFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer border ${
                selectedDoctorFilter === 'all'
                  ? 'bg-gray-900 text-white border-gray-900 shadow-xs'
                  : 'bg-white hover:bg-gray-100 text-gray-700 border-gray-200'
              }`}
            >
              🏥 Todos los Doctores ({appointments.length})
            </button>
            {doctores.map((doc) => {
              const count = appointments.filter(a => Number(a.id_trabajador) === Number(doc.id_trabajador)).length;
              const isSelected = selectedDoctorFilter === String(doc.id_trabajador);
              return (
                <button
                  key={doc.id_trabajador}
                  type="button"
                  onClick={() => setSelectedDoctorFilter(String(doc.id_trabajador))}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer border flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                      : 'bg-white hover:bg-teal-50 text-gray-700 border-gray-200 hover:border-teal-300'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${isSelected ? 'bg-white' : (doc.palette?.dot || 'bg-teal-500')}`}></span>
                  <span>{doc.displayName}</span>
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${isSelected ? 'bg-teal-700 text-white' : 'bg-gray-100 text-gray-600'}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Controls - Stacked on mobile */}
        <div className="flex flex-col gap-3 md:gap-4 mb-4 md:mb-6">
          {/* View Toggle Buttons */}
          <div className="flex bg-gray-100/90 p-1 rounded-xl w-full sm:w-auto shadow-inner border border-gray-200/60">
            <button
              type="button"
              onClick={() => setCurrentView('list')}
              className={`flex-1 sm:flex-none min-h-[44px] px-4 py-2.5 rounded-lg font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
                currentView === 'list'
                  ? 'bg-white text-gray-900 shadow-sm border border-gray-200/70 font-extrabold'
                  : 'text-gray-600 hover:text-gray-900 font-semibold'
              }`}
            >
              <i className={`ri-list-check text-base ${currentView === 'list' ? 'text-sky-600' : 'text-gray-400'}`}></i>
              <span>Agenda de Citas</span>
            </button>
            <button
              type="button"
              onClick={() => setCurrentView('calendar')}
              className={`flex-1 sm:flex-none min-h-[44px] px-4 py-2.5 rounded-lg font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
                currentView === 'calendar'
                  ? 'bg-white text-gray-900 shadow-sm border border-gray-200/70 font-extrabold'
                  : 'text-gray-600 hover:text-gray-900 font-semibold'
              }`}
            >
              <i className={`ri-calendar-line text-base ${currentView === 'calendar' ? 'text-sky-600' : 'text-gray-400'}`}></i>
              <span>Calendario Mensual</span>
            </button>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col md:flex-row gap-3 md:ml-auto md:w-auto items-stretch md:items-center">
            {/* Search Input */}
            <div className="relative flex-1 md:w-64">
              <input
                type="text"
                placeholder="Buscar citas o doctor..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full min-h-[44px] pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent text-sm"
              />
              <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
            </div>

            {/* Selector de Especialista / Subcuenta */}
            {isDoctorMode && activeDoctor ? (
              <div className="min-h-[44px] px-3.5 py-2 bg-purple-50 border border-purple-200 rounded-lg flex items-center gap-2 text-purple-900 text-sm font-semibold">
                <i className="ri-stethoscope-line text-purple-600"></i>
                <span className="truncate">Mi Agenda: {activeDoctor.displayName}</span>
              </div>
            ) : currentUser.isDoctor && !currentUser.isAdmin ? (
              <div className="min-h-[44px] px-3.5 py-2 bg-sky-50 border border-sky-200 rounded-lg flex items-center gap-2 text-sky-800 text-sm font-semibold">
                <i className="ri-stethoscope-line text-sky-600"></i>
                <span className="truncate">Mi Agenda: {currentUser.nombre}</span>
              </div>
            ) : (
              <select
                value={selectedDoctorFilter}
                onChange={(e) => setSelectedDoctorFilter(e.target.value)}
                className="w-full md:w-auto min-h-[44px] px-3.5 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent text-sm font-medium bg-white text-gray-800 cursor-pointer"
              >
                <option value="all">👨‍⚕️ Todos los especialistas ({appointments.length})</option>
                {doctores.map((doc) => {
                  const docCount = appointments.filter(a => Number(a.id_trabajador) === Number(doc.id_trabajador)).length;
                  return (
                    <option key={doc.id_trabajador} value={String(doc.id_trabajador)}>
                      {doc.displayName} ({docCount} citas)
                    </option>
                  );
                })}
              </select>
            )}

            {/* Filter Dropdown - Full width on mobile */}
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full md:w-auto min-h-[44px] px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent text-sm cursor-pointer"
            >
              <option value="all">Todos los estados</option>
              <option value="noshow_risk">🚨 Riesgo No-Show (Próx. 48h sin confirmar)</option>
              {estadosCita.map((estado) => (
                <option key={estado.value} value={estado.value}>{estado.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Views */}
        {currentView === 'calendar' && (
          <CalendarView
            appointments={filteredAppointments}
            onEditAppointment={handleEditAppointment}
          />
        )}

        {currentView === 'list' && (
          <ListView
            appointments={filteredAppointments}
            onEditAppointment={handleEditAppointment}
          />
        )}
      </div>

      <AppointmentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveAppointment}
        onStatusChange={handleChangeStatus}
        appointment={selectedAppointment}
        doctores={doctores}
      />

      <ImportAppointmentsModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onSuccess={() => {
          setIsImportModalOpen(false);
          handleManualRefresh();
        }}
        doctores={doctores}
      />
    </div>
  );
}