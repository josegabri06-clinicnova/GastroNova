import { estadosCita } from '../../../../mocks/citas';

interface ListViewProps {
  appointments: any[];
  onEditAppointment: (appointment: any) => void;
}

export default function ListView({ appointments, onEditAppointment }: ListViewProps) {
  const formatDate = (fecha: string) => {
    const date = new Date(fecha + 'T00:00:00');
    return date.toLocaleDateString('es-ES', { 
      weekday: 'short',
      day: 'numeric', 
      month: 'short',
      year: 'numeric'
    });
  };

  const getStatusColor = (estado: string) => {
    const statusObj = estadosCita.find(e => e.value.toLowerCase() === (estado || '').toLowerCase());
    return statusObj?.color || 'bg-gray-100 text-gray-800 border border-gray-200';
  };

  const getStatusLabel = (estado: string) => {
    const statusObj = estadosCita.find(e => e.value.toLowerCase() === (estado || '').toLowerCase());
    return statusObj?.label || estado;
  };

  const getDotColor = (estado: string) => {
    const statusObj = estadosCita.find(e => e.value.toLowerCase() === (estado || '').toLowerCase());
    return statusObj?.dotColor || 'bg-gray-400';
  };

  const isNoShowRisk = (apt: any) => {
    if (!apt.fecha) return false;
    const norm = (apt.estado || '').toLowerCase();
    if (norm === 'cancelada' || norm === 'completada' || norm === 'no show') return false;
    const notasStr = (apt.notas || '').toLowerCase();
    if (notasStr.includes('asistencia confirmada') || notasStr.includes('[confirmed_attendance]')) {
      return false;
    }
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

  const isConfirmedAttendance = (apt: any) => {
    const notasStr = (apt.notas || '').toLowerCase();
    return notasStr.includes('asistencia confirmada') || notasStr.includes('[confirmed_attendance]');
  };

  const sortedAppointments = [...appointments].sort((a, b) => {
    const dateA = new Date(a.fecha + 'T' + a.hora);
    const dateB = new Date(b.fecha + 'T' + b.hora);
    return dateA.getTime() - dateB.getTime();
  });

  return (
    <>
      {/* Desktop Table View */}
      <div className="hidden md:block bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Paciente
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Especialista
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Fecha y Hora
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tipo
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Duración
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Estado y Confirmación
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Notas
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Acciones Rápidas
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {sortedAppointments.map((appointment) => {
                const cleanPhone = (appointment.telefono || '').replace(/\D/g, '');
                const waUrl = cleanPhone
                  ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                      `Hola ${appointment.pacienteNombre}, nos comunicamos de Clínica ClinicNova para confirmar tu asistencia a la cita programada para el ${appointment.fecha} a las ${appointment.hora}. ¿Nos confirmas que asistirás?`
                    )}`
                  : '';
                const telUrl = appointment.telefono ? `tel:${appointment.telefono}` : '';
                const noShow = isNoShowRisk(appointment);
                const confirmed = isConfirmedAttendance(appointment);

                return (
                  <tr key={appointment.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <img
                          src={appointment.pacienteFoto}
                          alt={appointment.pacienteNombre}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                        <div>
                          <div className="font-medium text-gray-900 text-sm">
                            {appointment.pacienteNombre}
                          </div>
                          {appointment.telefono && (
                            <div className="text-xs text-gray-400">
                              {appointment.telefono}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${appointment.doctor_palette?.dot || 'bg-sky-500'}`}></span>
                        <div>
                          <div className="font-semibold text-gray-900 text-sm">
                            {appointment.doctor_name || 'Dr. Especialista'}
                          </div>
                          <div className="text-[11px] text-gray-500">
                            {appointment.doctor_especialidad || 'Odontología General'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{formatDate(appointment.fecha)}</div>
                      <div className="text-xs text-gray-500">{appointment.hora}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{appointment.tipo}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-600">{appointment.duracion} min</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col gap-1.5 items-start">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 shadow-2xs ${getStatusColor(appointment.estado)}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${getDotColor(appointment.estado)}`}></span>
                          {getStatusLabel(appointment.estado)}
                        </span>
                        {noShow && (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span>
                            ⚠️ Sin confirmar (Riesgo No-Show)
                          </span>
                        )}
                        {confirmed && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <i className="ri-whatsapp-fill text-emerald-500"></i>
                            Confirmada por WhatsApp
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-600 max-w-xs truncate" title={appointment.notas}>
                        {appointment.notas || '-'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {waUrl && (
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-8 h-8 flex items-center justify-center text-[#25D366] hover:bg-[#25D366]/10 rounded-lg transition-colors cursor-pointer"
                            title="Abrir chat de WhatsApp para confirmar cita"
                          >
                            <i className="ri-whatsapp-line text-lg"></i>
                          </a>
                        )}
                        {telUrl && (
                          <a
                            href={telUrl}
                            className="w-8 h-8 flex items-center justify-center text-sky-600 hover:bg-sky-50 rounded-lg transition-colors cursor-pointer"
                            title="Llamar al paciente por teléfono"
                          >
                            <i className="ri-phone-line text-lg"></i>
                          </a>
                        )}
                        <button
                          onClick={() => onEditAppointment(appointment)}
                          className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-sky-600 hover:bg-sky-50 rounded-lg transition-colors cursor-pointer"
                          title="Editar detalles de la cita"
                        >
                          <i className="ri-edit-line text-lg"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {sortedAppointments.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 flex items-center justify-center bg-gray-100 rounded-full mx-auto mb-4">
              <i className="ri-calendar-line text-2xl text-gray-400"></i>
            </div>
            <h3 className="text-sm font-medium text-gray-900 mb-1">No hay citas</h3>
            <p className="text-sm text-gray-500">No se encontraron citas con los filtros seleccionados</p>
          </div>
        )}
      </div>

      {/* Mobile Agenda Stream View */}
      <div className="md:hidden space-y-4">
        {sortedAppointments.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-gray-200 p-6">
            <div className="w-16 h-16 flex items-center justify-center bg-sky-50 text-sky-600 rounded-full mx-auto mb-3 text-2xl">
              <i className="ri-calendar-line"></i>
            </div>
            <h3 className="text-base font-bold text-gray-900 mb-1">No hay citas</h3>
            <p className="text-xs text-gray-500">No se encontraron citas con los filtros seleccionados</p>
          </div>
        ) : (
          (() => {
            // Agrupar citas por fecha para una lectura rápida y organizada estilo Agenda nativa
            const groups: { [key: string]: any[] } = {};
            sortedAppointments.forEach((apt) => {
              const f = apt.fecha || 'Sin fecha';
              if (!groups[f]) groups[f] = [];
              groups[f].push(apt);
            });

            const todayStr = new Date().toISOString().split('T')[0];
            const tomorrowStr = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0];

            return Object.entries(groups).map(([dateKey, dayApts]) => {
              const isToday = dateKey === todayStr;
              const isTomorrow = dateKey === tomorrowStr;

              return (
                <div key={dateKey} className="space-y-2.5">
                  {/* Encabezado del Día */}
                  <div className={`flex items-center justify-between px-3.5 py-2 rounded-xl border ${
                    isToday
                      ? 'bg-sky-500 text-white border-sky-500 shadow-sm'
                      : isTomorrow
                      ? 'bg-teal-50 border-teal-200 text-teal-900'
                      : 'bg-gray-100/80 border-gray-200 text-gray-800'
                  }`}>
                    <div className="flex items-center gap-2">
                      <i className={`ri-calendar-event-fill ${isToday ? 'text-white' : 'text-sky-600'}`}></i>
                      <span className="font-extrabold text-sm capitalize">
                        {isToday ? '🌟 Hoy · ' : isTomorrow ? 'Mañana · ' : ''}
                        {formatDate(dateKey)}
                      </span>
                    </div>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      isToday ? 'bg-white/20 text-white' : 'bg-white text-gray-700 border border-gray-200'
                    }`}>
                      {dayApts.length} {dayApts.length === 1 ? 'cita' : 'citas'}
                    </span>
                  </div>

                  {/* Tarjetas de Citas del Día */}
                  {dayApts.map((appointment) => {
                    const cleanPhone = (appointment.telefono || '').replace(/\D/g, '');
                    const waUrl = cleanPhone
                      ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                          `Hola ${appointment.pacienteNombre}, nos comunicamos de Clínica ClinicNova para confirmar tu asistencia a la cita del ${appointment.fecha} a las ${appointment.hora}.`
                        )}`
                      : '';
                    const telUrl = appointment.telefono ? `tel:${appointment.telefono}` : '';
                    const noShow = isNoShowRisk(appointment);
                    const confirmed = isConfirmedAttendance(appointment);

                    return (
                      <div
                        key={appointment.id}
                        onClick={() => onEditAppointment(appointment)}
                        className={`bg-white border rounded-2xl p-4 transition-all shadow-xs active:scale-[0.99] cursor-pointer ${
                          noShow ? 'border-rose-300 ring-2 ring-rose-200/80' : 'border-gray-200 hover:border-sky-300'
                        }`}
                      >
                        {/* Cabecera Tarjeta: Hora Grande y Estado */}
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <div className="flex items-center gap-2">
                            <span className="px-3.5 py-1.5 bg-sky-50 text-sky-800 border border-sky-200 rounded-xl text-base font-black flex items-center gap-1.5 shadow-2xs">
                              <i className="ri-time-fill text-sky-600"></i>
                              {appointment.hora} h
                            </span>
                            <span className="text-xs text-gray-400 font-bold">
                              {appointment.duracion || 30} min
                            </span>
                          </div>
                          <span className={`px-3 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1.5 shadow-2xs ${getStatusColor(appointment.estado)}`}>
                            <span className={`w-2 h-2 rounded-full ${getDotColor(appointment.estado)}`}></span>
                            {getStatusLabel(appointment.estado)}
                          </span>
                        </div>

                        {/* Paciente y Motivo */}
                        <div className="flex items-center gap-3.5 mb-3.5">
                          <img
                            src={appointment.pacienteFoto || `https://ui-avatars.com/api/?name=${encodeURIComponent(appointment.pacienteNombre)}&background=0EA5E9&color=fff`}
                            alt={appointment.pacienteNombre}
                            className="w-12 h-12 rounded-full object-cover border border-gray-100 flex-shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <h4 className="text-base font-extrabold text-gray-900 truncate">
                              {appointment.pacienteNombre}
                            </h4>
                            <p className="text-xs text-gray-500 font-medium truncate mt-0.5">
                              {appointment.tipo || 'Consulta General'}
                            </p>
                          </div>
                        </div>

                        {/* Alertas No-Show o Confirmación WhatsApp */}
                        {noShow && (
                          <div className="mb-3 px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex items-center justify-between text-xs font-semibold">
                            <span className="flex items-center gap-1.5">
                              <i className="ri-alarm-warning-fill text-rose-600 text-base"></i>
                              🚨 Sin confirmar (Próximas 48h)
                            </span>
                            <span className="text-[10px] text-rose-700 bg-white border border-rose-200 px-2 py-0.5 rounded font-bold">
                              Riesgo No-Show
                            </span>
                          </div>
                        )}

                        {confirmed && (
                          <div className="mb-3 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-1.5 text-xs font-medium">
                            <i className="ri-whatsapp-fill text-emerald-600 text-sm"></i>
                            <span>Asistencia confirmada por WhatsApp</span>
                          </div>
                        )}

                        {/* Doctor Asignado */}
                        <div className="flex items-center justify-between px-3 py-2.5 bg-slate-50 rounded-xl mb-3 text-xs border border-gray-100">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${appointment.doctor_palette?.dot || 'bg-sky-500'}`}></span>
                            <span className="font-bold text-gray-800 truncate">{appointment.doctor_name || 'Dr. Especialista'}</span>
                          </div>
                          {appointment.telefono && (
                            <span className="text-gray-500 font-mono text-xs truncate font-medium">{appointment.telefono}</span>
                          )}
                        </div>

                        {/* Botonera de Acciones Táctiles Cómodas (min-h-[44px]) */}
                        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-gray-100" onClick={(e) => e.stopPropagation()}>
                          {waUrl ? (
                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="min-h-[44px] flex items-center justify-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs rounded-xl border border-emerald-200 transition-colors"
                            >
                              <i className="ri-whatsapp-fill text-base"></i>
                              <span>WhatsApp</span>
                            </a>
                          ) : (
                            <div className="min-h-[44px] opacity-40 bg-gray-50 text-gray-400 text-xs rounded-xl flex items-center justify-center border border-gray-100">
                              <span>WhatsApp</span>
                            </div>
                          )}

                          {telUrl ? (
                            <a
                              href={telUrl}
                              className="min-h-[44px] flex items-center justify-center gap-1.5 bg-sky-50 hover:bg-sky-100 text-sky-700 font-bold text-xs rounded-xl border border-sky-200 transition-colors"
                            >
                              <i className="ri-phone-fill text-base"></i>
                              <span>Llamar</span>
                            </a>
                          ) : (
                            <div className="min-h-[44px] opacity-40 bg-gray-50 text-gray-400 text-xs rounded-xl flex items-center justify-center border border-gray-100">
                              <span>Llamar</span>
                            </div>
                          )}

                          <button
                            type="button"
                            onClick={() => onEditAppointment(appointment)}
                            className="min-h-[44px] flex items-center justify-center gap-1.5 bg-gray-900 hover:bg-black text-white font-bold text-xs rounded-xl transition-colors cursor-pointer shadow-2xs"
                          >
                            <i className="ri-edit-line text-base"></i>
                            <span>Ver Ficha</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            });
          })()
        )}
      </div>
    </>
  );
}