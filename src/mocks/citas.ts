export const citasMock = [
  {
    id: '1',
    pacienteId: '1',
    pacienteNombre: 'María García López',
    pacienteFoto: 'https://i.pravatar.cc/150?img=1',
    fecha: '2025-01-15',
    hora: '09:00',
    tipo: 'Consulta General',
    estado: 'Confirmada',
    notas: 'Primera consulta del año',
    duracion: 30
  },
  {
    id: '2',
    pacienteId: '2',
    pacienteNombre: 'Juan Martínez Ruiz',
    pacienteFoto: 'https://i.pravatar.cc/150?img=2',
    fecha: '2025-01-15',
    hora: '10:00',
    tipo: 'Revisión',
    estado: 'Pendiente',
    notas: 'Revisión trimestral',
    duracion: 45
  },
  {
    id: '3',
    pacienteId: '3',
    pacienteNombre: 'Ana Rodríguez Sánchez',
    pacienteFoto: 'https://i.pravatar.cc/150?img=3',
    fecha: '2025-01-15',
    hora: '11:30',
    tipo: 'Tratamiento',
    estado: 'Confirmada',
    notas: 'Sesión de fisioterapia',
    duracion: 60
  },
  {
    id: '4',
    pacienteId: '4',
    pacienteNombre: 'Carlos Fernández Torres',
    pacienteFoto: 'https://i.pravatar.cc/150?img=4',
    fecha: '2025-01-16',
    hora: '09:30',
    tipo: 'Consulta General',
    estado: 'Completada',
    notas: 'Consulta completada sin incidencias',
    duracion: 30
  },
  {
    id: '5',
    pacienteId: '5',
    pacienteNombre: 'Laura Gómez Díaz',
    pacienteFoto: 'https://i.pravatar.cc/150?img=5',
    fecha: '2025-01-16',
    hora: '12:00',
    tipo: 'Urgencia',
    estado: 'Cancelada',
    notas: 'Paciente canceló por motivos personales',
    duracion: 30
  },
  {
    id: '6',
    pacienteId: '6',
    pacienteNombre: 'Pedro López Moreno',
    pacienteFoto: 'https://i.pravatar.cc/150?img=6',
    fecha: '2025-01-17',
    hora: '10:00',
    tipo: 'Revisión',
    estado: 'Pendiente',
    notas: 'Control post-operatorio',
    duracion: 45
  },
  {
    id: '7',
    pacienteId: '7',
    pacienteNombre: 'Isabel Jiménez Castro',
    pacienteFoto: 'https://i.pravatar.cc/150?img=7',
    fecha: '2025-01-17',
    hora: '15:00',
    tipo: 'Consulta General',
    estado: 'Confirmada',
    notas: 'Primera visita',
    duracion: 30
  },
  {
    id: '8',
    pacienteId: '8',
    pacienteNombre: 'Miguel Ángel Romero',
    pacienteFoto: 'https://i.pravatar.cc/150?img=8',
    fecha: '2025-01-18',
    hora: '09:00',
    tipo: 'Tratamiento',
    estado: 'No Show',
    notas: 'Paciente no se presentó',
    duracion: 60
  },
  {
    id: '9',
    pacienteId: '9',
    pacienteNombre: 'Carmen Navarro Gil',
    pacienteFoto: 'https://i.pravatar.cc/150?img=9',
    fecha: '2025-01-18',
    hora: '11:00',
    tipo: 'Consulta General',
    estado: 'Confirmada',
    notas: 'Consulta de seguimiento',
    duracion: 30
  },
  {
    id: '10',
    pacienteId: '10',
    pacienteNombre: 'Francisco Herrera Vega',
    pacienteFoto: 'https://i.pravatar.cc/150?img=10',
    fecha: '2025-01-19',
    hora: '10:30',
    tipo: 'Revisión',
    estado: 'Pendiente',
    notas: 'Revisión anual',
    duracion: 45
  },
  {
    id: '11',
    pacienteId: '11',
    pacienteNombre: 'Rosa María Ortiz',
    pacienteFoto: 'https://i.pravatar.cc/150?img=11',
    fecha: '2025-01-20',
    hora: '09:00',
    tipo: 'Consulta General',
    estado: 'Confirmada',
    notas: 'Consulta programada',
    duracion: 30
  },
  {
    id: '12',
    pacienteId: '12',
    pacienteNombre: 'Antonio Serrano Ruiz',
    pacienteFoto: 'https://i.pravatar.cc/150?img=12',
    fecha: '2025-01-20',
    hora: '16:00',
    tipo: 'Tratamiento',
    estado: 'Pendiente',
    notas: 'Sesión de rehabilitación',
    duracion: 60
  },
  {
    id: '13',
    pacienteId: '1',
    pacienteNombre: 'María García López',
    pacienteFoto: 'https://i.pravatar.cc/150?img=1',
    fecha: '2025-01-22',
    hora: '10:00',
    tipo: 'Revisión',
    estado: 'Pendiente',
    notas: 'Revisión mensual',
    duracion: 30
  },
  {
    id: '14',
    pacienteId: '3',
    pacienteNombre: 'Ana Rodríguez Sánchez',
    pacienteFoto: 'https://i.pravatar.cc/150?img=3',
    fecha: '2025-01-23',
    hora: '11:00',
    tipo: 'Tratamiento',
    estado: 'Confirmada',
    notas: 'Continuación de tratamiento',
    duracion: 60
  },
  {
    id: '15',
    pacienteId: '5',
    pacienteNombre: 'Laura Gómez Díaz',
    pacienteFoto: 'https://i.pravatar.cc/150?img=5',
    fecha: '2025-01-24',
    hora: '09:30',
    tipo: 'Consulta General',
    estado: 'Pendiente',
    notas: 'Nueva consulta',
    duracion: 30
  }
];

export const tiposCita = [
  'Consulta General',
  'Revisión',
  'Tratamiento',
  'Urgencia',
  'Primera Visita',
  'Seguimiento'
];

export const estadosCita = [
  { value: 'Confirmada', label: 'Confirmada', color: 'bg-emerald-50 text-emerald-700 border border-emerald-200 ring-1 ring-emerald-600/10', dotColor: 'bg-emerald-500' },
  { value: 'Pendiente', label: 'Pendiente', color: 'bg-amber-50 text-amber-700 border border-amber-200 ring-1 ring-amber-600/10', dotColor: 'bg-amber-500' },
  { value: 'Completada', label: 'Completada', color: 'bg-blue-50 text-blue-700 border border-blue-200 ring-1 ring-blue-600/10', dotColor: 'bg-blue-500' },
  { value: 'Cancelada', label: 'Cancelada', color: 'bg-rose-50 text-rose-700 border border-rose-200 ring-1 ring-rose-600/10', dotColor: 'bg-rose-500' },
  { value: 'No Show', label: 'No Show', color: 'bg-slate-100 text-slate-700 border border-slate-200 ring-1 ring-slate-600/10', dotColor: 'bg-slate-500' }
];
