import { estadosCita } from '../../../../mocks/citas';

interface PipelineViewProps {
  appointments: any[];
  onEditAppointment: (appointment: any) => void;
  onChangeStatus: (appointmentId: string, newStatus: string) => void;
}

export default function PipelineView({ appointments, onEditAppointment, onChangeStatus }: PipelineViewProps) {
  const getAppointmentsByStatus = (status: string) => {
    return appointments.filter(apt => (apt.estado || '').toLowerCase() === status.toLowerCase());
  };

  const formatDate = (fecha: string) => {
    const date = new Date(fecha + 'T00:00:00');
    return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
      {estadosCita.map((estado) => {
        const statusAppointments = getAppointmentsByStatus(estado.value);
        
        return (
          <div key={estado.value} className="bg-gray-50 rounded-xl p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900 text-sm">{estado.label}</h3>
              <span className="px-2 py-1 bg-white rounded-full text-xs font-medium text-gray-600">
                {statusAppointments.length}
              </span>
            </div>

            <div className="space-y-3">
              {statusAppointments.map((appointment) => (
                <div
                  key={appointment.id}
                  className="bg-white rounded-lg p-3 border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => onEditAppointment(appointment)}
                >
                  <div className="flex items-start gap-3 mb-3">
                    <img
                      src={appointment.pacienteFoto}
                      alt={appointment.pacienteNombre}
                      className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-gray-900 text-sm truncate">
                        {appointment.pacienteNombre}
                      </h4>
                      <p className="text-xs text-gray-500 mt-0.5">{appointment.tipo}</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <div className="w-4 h-4 flex items-center justify-center">
                        <i className="ri-calendar-line"></i>
                      </div>
                      <span>{formatDate(appointment.fecha)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <div className="w-4 h-4 flex items-center justify-center">
                        <i className="ri-time-line"></i>
                      </div>
                      <span>{appointment.hora}</span>
                    </div>
                  </div>

                  {appointment.notas && (
                    <p className="text-xs text-gray-500 mt-3 line-clamp-2">
                      {appointment.notas}
                    </p>
                  )}

                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <select
                      value={appointment.estado}
                      onChange={(e) => {
                        e.stopPropagation();
                        onChangeStatus(appointment.id, e.target.value);
                      }}
                      className="w-full px-2 py-1.5 text-xs border border-gray-200 rounded-md focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {estadosCita.map((est) => (
                        <option key={est.value} value={est.value}>{est.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}

              {statusAppointments.length === 0 && (
                <div className="text-center py-8 text-gray-400 text-xs">
                  No hay citas
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
