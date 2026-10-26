export const dashboardMetrics = {
  totalPatients: 248,
  todayAppointments: 12,
  monthRevenue: 45680,
  pendingAppointments: 8
};

export const monthlyAppointments = [
  { month: 'Ene', citas: 145 },
  { month: 'Feb', citas: 168 },
  { month: 'Mar', citas: 192 },
  { month: 'Abr', citas: 178 },
  { month: 'May', citas: 205 },
  { month: 'Jun', citas: 223 },
  { month: 'Jul', citas: 198 },
  { month: 'Ago', citas: 156 },
  { month: 'Sep', citas: 189 },
  { month: 'Oct', citas: 234 },
  { month: 'Nov', citas: 267 },
  { month: 'Dic', citas: 245 }
];

export const upcomingAppointments = [
  {
    id: 1,
    patientName: 'María García López',
    time: '09:00',
    type: 'Consulta General',
    status: 'Confirmada',
    avatar: 'https://readdy.ai/api/search-image?query=professional%20portrait%20of%20a%20middle%20aged%20woman%20with%20warm%20smile%20wearing%20casual%20clothing%20against%20soft%20neutral%20background%20natural%20lighting%20friendly%20approachable%20expression&width=100&height=100&seq=dashboard-patient-1&orientation=squarish'
  },
  {
    id: 2,
    patientName: 'Carlos Rodríguez Martín',
    time: '10:30',
    type: 'Revisión',
    status: 'Pendiente',
    avatar: 'https://readdy.ai/api/search-image?query=professional%20portrait%20of%20a%20young%20man%20with%20confident%20smile%20wearing%20business%20casual%20attire%20against%20soft%20neutral%20background%20natural%20lighting%20friendly%20demeanor&width=100&height=100&seq=dashboard-patient-2&orientation=squarish'
  },
  {
    id: 3,
    patientName: 'Ana Fernández Ruiz',
    time: '11:00',
    type: 'Tratamiento',
    status: 'Confirmada',
    avatar: 'https://readdy.ai/api/search-image?query=professional%20portrait%20of%20a%20young%20woman%20with%20gentle%20smile%20wearing%20modern%20casual%20clothing%20against%20soft%20neutral%20background%20natural%20lighting%20warm%20expression&width=100&height=100&seq=dashboard-patient-3&orientation=squarish'
  },
  {
    id: 4,
    patientName: 'Javier Sánchez Torres',
    time: '12:30',
    type: 'Primera Consulta',
    status: 'Confirmada',
    avatar: 'https://readdy.ai/api/search-image?query=professional%20portrait%20of%20a%20mature%20man%20with%20friendly%20smile%20wearing%20smart%20casual%20attire%20against%20soft%20neutral%20background%20natural%20lighting%20approachable%20look&width=100&height=100&seq=dashboard-patient-4&orientation=squarish'
  },
  {
    id: 5,
    patientName: 'Laura Martínez Gómez',
    time: '15:00',
    type: 'Seguimiento',
    status: 'Pendiente',
    avatar: 'https://readdy.ai/api/search-image?query=professional%20portrait%20of%20a%20middle%20aged%20woman%20with%20warm%20smile%20wearing%20elegant%20casual%20clothing%20against%20soft%20neutral%20background%20natural%20lighting%20confident%20expression&width=100&height=100&seq=dashboard-patient-5&orientation=squarish'
  }
];

export const recentActivity = [
  {
    id: 1,
    type: 'appointment',
    description: 'Nueva cita programada con María García López',
    time: 'Hace 5 minutos',
    icon: 'ri-calendar-check-line',
    color: 'text-green-600 bg-green-100'
  },
  {
    id: 2,
    type: 'patient',
    description: 'Nuevo paciente registrado: Carlos Rodríguez Martín',
    time: 'Hace 15 minutos',
    icon: 'ri-user-add-line',
    color: 'text-blue-600 bg-blue-100'
  },
  {
    id: 3,
    type: 'invoice',
    description: 'Factura #2024-0156 marcada como pagada',
    time: 'Hace 1 hora',
    icon: 'ri-file-text-line',
    color: 'text-purple-600 bg-purple-100'
  },
  {
    id: 4,
    type: 'appointment',
    description: 'Cita cancelada: Ana Fernández Ruiz',
    time: 'Hace 2 horas',
    icon: 'ri-calendar-close-line',
    color: 'text-red-600 bg-red-100'
  },
  {
    id: 5,
    type: 'medical',
    description: 'Historial médico actualizado para Javier Sánchez',
    time: 'Hace 3 horas',
    icon: 'ri-heart-pulse-line',
    color: 'text-sky-600 bg-sky-100'
  },
  {
    id: 6,
    type: 'appointment',
    description: 'Cita confirmada con Laura Martínez Gómez',
    time: 'Hace 4 horas',
    icon: 'ri-calendar-check-line',
    color: 'text-green-600 bg-green-100'
  }
];
