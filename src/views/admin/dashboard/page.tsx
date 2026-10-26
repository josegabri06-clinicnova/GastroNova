import { useState, useEffect, lazy, Suspense } from 'react';
import MetricCard from './components/MetricCard';
import UpcomingAppointments from './components/UpcomingAppointments';
import RecentActivity from './components/RecentActivity';
import { supabase } from '../../../lib/supabase';
import { useCurrentUser } from '../../../hooks/useCurrentUser';

const AppointmentsChart = lazy(() => import('./components/AppointmentsChart'));

interface DashboardMetrics {
  totalPatients: number;
  todayAppointments: number;
  pendingAppointments: number;
  completedAppointments: number;
}

interface Appointment {
  id: number;
  patientName: string;
  time: string;
  type: string;
  status: string;
  avatar: string;
}

interface Activity {
  id: number;
  type: string;
  description: string;
  time: string;
  icon: string;
  color: string;
}

export default function DashboardPage() {
  const { user } = useCurrentUser();
  const [headerVisible, setHeaderVisible] = useState(false);
  const [metrics, setMetrics] = useState<DashboardMetrics>({
    totalPatients: 0,
    todayAppointments: 0,
    pendingAppointments: 0,
    completedAppointments: 0,
  });
  const [upcomingAppointments, setUpcomingAppointments] = useState<Appointment[]>([]);
  const [recentActivity, setRecentActivity] = useState<Activity[]>([]);
  const [chartData, setChartData] = useState<Array<{ month: string; citas: number }>>([
    { month: 'Ene', citas: 12 },
    { month: 'Feb', citas: 19 },
    { month: 'Mar', citas: 25 },
    { month: 'Abr', citas: 32 },
    { month: 'May', citas: 28 },
    { month: 'Jun', citas: 45 },
    { month: 'Jul', citas: 40 },
    { month: 'Ago', citas: 35 },
    { month: 'Sep', citas: 52 },
    { month: 'Oct', citas: 48 },
  ]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [countdown, setCountdown] = useState(30);

  const REFRESH_INTERVAL = 30;

  useEffect(() => {
    loadDashboardData();

    const handleClinicChange = () => {
      loadDashboardData(false);
    };

    const handleFocus = () => {
      loadDashboardData(false);
    };

    window.addEventListener('clinicnova-superadmin-clinic-change', handleClinicChange);
    window.addEventListener('focus', handleFocus);

    return () => {
      window.removeEventListener('clinicnova-superadmin-clinic-change', handleClinicChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, [user?.id_clinica]);

  useEffect(() => {
    const timer = setTimeout(() => setHeaderVisible(true), 80);
    return () => clearTimeout(timer);
  }, []);

  // Auto-refresh cada 30 segundos
  useEffect(() => {
    const interval = setInterval(() => {
      refreshData();
    }, REFRESH_INTERVAL * 1000);
    return () => clearInterval(interval);
  }, [user?.id_clinica]);

  // Contador regresivo visual
  useEffect(() => {
    setCountdown(REFRESH_INTERVAL);
    const tick = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) return REFRESH_INTERVAL;
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(tick);
  }, [lastUpdated]);

  const refreshData = async () => {
    setRefreshing(true);
    await loadDashboardData(false);
    setRefreshing(false);
  };

  const loadDashboardData = async (showFullLoader = true) => {
    try {
      if (showFullLoader) setLoading(true);

      let clinicId = user?.id_clinica || 1;
      if (typeof window !== 'undefined') {
        const stored = localStorage.getItem('clinicnova_superadmin_selected_clinic_id');
        if (stored && /^\d+$/.test(stored)) {
          clinicId = Number(stored);
        }
      }

      const res = await fetch(`/api/dashboard/stats?clinicId=${clinicId}`);
      const data = await res.json();

      if (data.success && data.metrics) {
        setMetrics(data.metrics);
        setUpcomingAppointments(data.upcomingAppointments || []);
        setRecentActivity(data.recentActivity || []);
        if (data.chartData && data.chartData.length > 0) {
          setChartData(data.chartData);
        }
      }
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      if (showFullLoader) setLoading(false);
    }
  };

  const getTimeAgo = (date: Date): string => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) {
      return `Hace ${diffMins} min`;
    } else if (diffHours < 24) {
      return `Hace ${diffHours}h`;
    } else {
      return `Hace ${diffDays}d`;
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Buenos días';
    if (hour < 19) return 'Buenas tardes';
    return 'Buenas noches';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <i className="ri-loader-4-line text-4xl text-teal-600 animate-spin"></i>
          <p className="mt-4 text-gray-600">Cargando datos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div
        className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4"
        style={{
          opacity: headerVisible ? 1 : 0,
          transform: headerVisible ? 'translateY(0)' : 'translateY(-18px)',
          transition: 'opacity 0.55s cubic-bezier(0.4,0,0.2,1), transform 0.55s cubic-bezier(0.4,0,0.2,1)',
        }}
      >
        <div className="flex-1">
          <p
            className="text-sm font-medium text-teal-600 mb-1 flex flex-wrap items-center gap-2"
            style={{
              opacity: headerVisible ? 1 : 0,
              transform: headerVisible ? 'translateY(0)' : 'translateY(-10px)',
              transition: 'opacity 0.5s 0.1s cubic-bezier(0.4,0,0.2,1), transform 0.5s 0.1s cubic-bezier(0.4,0,0.2,1)',
            }}
          >
            <span className="truncate">{getGreeting()}</span>
            {user?.nombre && (
              <>
                <span className="text-gray-300">•</span>
                <span className="font-semibold text-gray-800 truncate">{user.nombre}</span>
              </>
            )}
            {user?.clinicaNombre && (
              <>
                <span className="text-gray-300">•</span>
                <span className="text-gray-500 font-normal truncate">{user.clinicaNombre}</span>
              </>
            )}
          </p>
          <h1
            className="text-2xl lg:text-3xl font-bold text-gray-900"
            style={{
              opacity: headerVisible ? 1 : 0,
              transform: headerVisible ? 'translateY(0)' : 'translateY(-6px)',
              transition: 'opacity 0.5s 0.18s cubic-bezier(0.4,0,0.2,1), transform 0.5s 0.18s cubic-bezier(0.4,0,0.2,1)',
            }}
          >
            Panel de Control
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Resumen general de la actividad de tu clínica
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => refreshData()}
            disabled={refreshing}
            className="px-3 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition flex items-center gap-1.5 shadow-sm disabled:opacity-50"
          >
            <i className={`ri-refresh-line ${refreshing ? 'animate-spin' : ''}`}></i>
            {refreshing ? 'Actualizando...' : 'Actualizar'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Pacientes"
          value={metrics.totalPatients}
          icon="ri-user-line"
          color="teal"
          to="/admin/pacientes"
        />
        <MetricCard
          title="Citas Hoy"
          value={metrics.todayAppointments}
          icon="ri-calendar-line"
          color="teal"
          to="/admin/citas"
        />
        <MetricCard
          title="Citas Pendientes"
          value={metrics.pendingAppointments}
          icon="ri-time-line"
          color="teal"
          to="/admin/citas"
        />
        <MetricCard
          title="Citas Completadas"
          value={metrics.completedAppointments}
          icon="ri-checkbox-circle-line"
          color="teal"
          to="/admin/citas"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Suspense fallback={
            <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100 h-[300px] flex items-center justify-center">
              <i className="ri-loader-4-line text-2xl text-gray-300 animate-spin"></i>
            </div>
          }>
            <AppointmentsChart data={chartData} />
          </Suspense>
        </div>
        <div>
          <UpcomingAppointments appointments={upcomingAppointments} />
        </div>
      </div>

      <div>
        <RecentActivity activities={recentActivity} />
      </div>
    </div>
  );
}
