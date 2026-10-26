interface Appointment {
  id: number;
  patientName: string;
  time: string;
  type: string;
  status: string;
  avatar: string;
}

interface UpcomingAppointmentsProps {
  appointments: Appointment[];
}

export default function UpcomingAppointments({ appointments }: UpcomingAppointmentsProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Confirmada':
        return 'bg-green-100 text-green-700';
      case 'Pendiente':
        return 'bg-yellow-100 text-yellow-700';
      case 'Cancelada':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Próximas Citas</h3>
          <p className="text-sm text-gray-500 mt-1">Citas programadas para hoy</p>
        </div>
        <button className="text-sm font-medium text-sky-600 hover:text-sky-700 whitespace-nowrap">
          Ver todas
        </button>
      </div>
      <div className="space-y-4">
        {appointments.map((appointment) => (
          <div 
            key={appointment.id}
            className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
          >
            <img 
              src={appointment.avatar}
              alt={appointment.patientName}
              className="w-12 h-12 rounded-full object-cover"
            />
            <div className="flex-1 min-w-0">
              <p className="font-medium text-gray-900 truncate">{appointment.patientName}</p>
              <p className="text-sm text-gray-500">{appointment.type}</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900 mb-1">{appointment.time}</p>
              <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${getStatusColor(appointment.status)}`}>
                {appointment.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
