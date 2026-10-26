import { useState } from 'react';
import { estadosCita } from '../../../../mocks/citas';

interface CalendarViewProps {
  appointments: any[];
  onEditAppointment: (appointment: any) => void;
}

export default function CalendarView({ appointments, onEditAppointment }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<number | null>(() => {
    return new Date().getDate();
  });

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    return { daysInMonth, startingDayOfWeek, year, month };
  };

  const { daysInMonth, startingDayOfWeek, year, month } = getDaysInMonth(currentDate);

  const previousMonth = () => {
    const prev = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1);
    setCurrentDate(prev);
    const isCurrent = prev.getFullYear() === new Date().getFullYear() && prev.getMonth() === new Date().getMonth();
    setSelectedDay(isCurrent ? new Date().getDate() : 1);
  };

  const nextMonth = () => {
    const next = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1);
    setCurrentDate(next);
    const isCurrent = next.getFullYear() === new Date().getFullYear() && next.getMonth() === new Date().getMonth();
    setSelectedDay(isCurrent ? new Date().getDate() : 1);
  };

  const getAppointmentsForDay = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return appointments.filter(apt => apt.fecha === dateStr);
  };

  const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  const dayNamesLong = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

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
    if (notasStr.includes('asistencia confirmada') || notasStr.includes('[confirmed_attendance]')) return false;
    try {
      const timePart = apt.hora ? `${apt.hora}:00` : '10:00:00';
      const apptTime = new Date(`${apt.fecha}T${timePart}`).getTime();
      const now = Date.now();
      const in48h = now + 48 * 60 * 60 * 1000;
      return apptTime >= now && apptTime <= in48h;
    } catch {
      return false;
    }
  };

  const effectiveSelectedDay = selectedDay ?? (currentDate.getMonth() === new Date().getMonth() ? new Date().getDate() : 1);
  const selectedDayAppointments = getAppointmentsForDay(effectiveSelectedDay);
  const selectedDate = new Date(year, month, effectiveSelectedDay);

  return (
    <>
      <div className="flex flex-col md:flex-row gap-4">
        {/* Calendar Card */}
        <div className="bg-white rounded-2xl border border-gray-200 transition-all duration-300 w-full md:flex-1 shadow-xs">
          {/* Header Calendario */}
          <div className="p-3.5 sm:p-5 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center font-bold text-sm">
                <i className="ri-calendar-line"></i>
              </span>
              <h2 className="text-base md:text-xl font-bold text-gray-900 capitalize">
                {monthNames[month]} {year}
              </h2>
            </div>
            <div className="flex gap-1.5 sm:gap-2">
              <button
                onClick={previousMonth}
                className="min-w-[40px] min-h-[40px] w-10 h-10 flex items-center justify-center border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors cursor-pointer text-gray-700 active:scale-95 shadow-2xs"
                title="Mes anterior"
              >
                <i className="ri-arrow-left-s-line text-lg"></i>
              </button>
              <button
                onClick={() => {
                  const now = new Date();
                  setCurrentDate(now);
                  setSelectedDay(now.getDate());
                }}
                className="hidden sm:flex px-3 min-h-[40px] items-center justify-center border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors text-xs font-bold text-gray-700 cursor-pointer shadow-2xs"
              >
                Hoy
              </button>
              <button
                onClick={nextMonth}
                className="min-w-[40px] min-h-[40px] w-10 h-10 flex items-center justify-center border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors cursor-pointer text-gray-700 active:scale-95 shadow-2xs"
                title="Mes siguiente"
              >
                <i className="ri-arrow-right-s-line text-lg"></i>
              </button>
            </div>
          </div>

          {/* Grid de Días */}
          <div className="p-2.5 sm:p-5">
            <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-2">
              {dayNames.map((day) => (
                <div key={day} className="text-center text-[11px] sm:text-xs font-bold text-gray-400 py-1 uppercase tracking-wider">
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1 sm:gap-2">
              {Array.from({ length: startingDayOfWeek }).map((_, index) => (
                <div key={`empty-${index}`} className="aspect-square min-h-[42px] sm:min-h-[50px] opacity-0" />
              ))}

              {Array.from({ length: daysInMonth }).map((_, index) => {
                const day = index + 1;
                const dayAppointments = getAppointmentsForDay(day);
                const isToday = new Date().getDate() === day &&
                  new Date().getMonth() === month &&
                  new Date().getFullYear() === year;
                const isSelected = effectiveSelectedDay === day;
                const hasNoShow = dayAppointments.some(isNoShowRisk);

                return (
                  <div
                    key={day}
                    onClick={() => setSelectedDay(day)}
                    className={`aspect-square min-h-[42px] md:min-h-[85px] border rounded-xl p-1 md:p-2 cursor-pointer transition-all duration-150 flex flex-col justify-between ${
                      isSelected
                        ? 'bg-sky-600 border-sky-600 text-white shadow-md ring-2 ring-sky-300 md:ring-0 transform -translate-y-0.5'
                        : isToday
                        ? 'bg-sky-50/70 border-sky-300 hover:border-sky-400'
                        : 'bg-white border-gray-200/90 hover:border-gray-400 hover:bg-gray-50/70'
                    }`}
                  >
                    {/* Header del día */}
                    <div className="flex items-center justify-between w-full">
                      <span className={`text-xs md:text-sm font-bold ${
                        isSelected ? 'text-white' : isToday ? 'text-sky-600 font-extrabold' : 'text-gray-900'
                      }`}>
                        {day}
                      </span>
                      {/* Badge con total de citas en móvil */}
                      {dayAppointments.length > 0 && (
                        <span className={`md:hidden px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                          isSelected ? 'bg-white text-sky-700 shadow-2xs' : 'bg-sky-100 text-sky-800'
                        }`}>
                          {dayAppointments.length}
                        </span>
                      )}
                    </div>

                    {/* Indicadores de bolitas de colores en Móvil (sin microtexto ilegible) */}
                    <div className="md:hidden flex items-center justify-center gap-1 mt-auto pb-0.5">
                      {hasNoShow && (
                        <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
                      )}
                      {dayAppointments.slice(0, 3).map((apt, i) => (
                        <span
                          key={i}
                          className={`w-1.5 h-1.5 rounded-full ${
                            isSelected ? 'bg-white' : (apt.doctor_palette?.dot || getDotColor(apt.estado))
                          }`}
                        ></span>
                      ))}
                    </div>

                    {/* Chips de citas en Escritorio (Desktop) */}
                    <div className="hidden md:block space-y-1 mt-1">
                      {dayAppointments.slice(0, 3).map((apt) => {
                        const docNameShort = (apt.doctor_name || '').replace(/^(Dr\.|Dra\.|👨‍⚕️|👩‍⚕️)\s*/, '');
                        return (
                          <button
                            key={apt.id}
                            onClick={(e) => { e.stopPropagation(); onEditAppointment(apt); }}
                            className={`w-full text-left px-1.5 py-0.5 rounded-md text-[10px] md:text-xs truncate transition-all cursor-pointer flex items-center gap-1 font-medium shadow-2xs border ${
                              isSelected ? 'bg-white/20 text-white border-transparent' : getStatusColor(apt.estado)
                            }`}
                            title={`${apt.hora} · ${apt.pacienteNombre} (${apt.doctor_name || 'Dr. Especialista'})`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${isSelected ? 'bg-white' : (apt.doctor_palette?.dot || getDotColor(apt.estado))}`}></span>
                            <span className="font-bold flex-shrink-0">{apt.hora}</span>
                            <span className="truncate">{apt.pacienteNombre.split(' ')[0]}</span>
                            {docNameShort && (
                              <span className="hidden lg:inline text-[9px] opacity-80 truncate ml-auto font-normal">
                                {docNameShort.split(' ')[0]}
                              </span>
                            )}
                          </button>
                        );
                      })}
                      {dayAppointments.length > 3 && (
                        <div className={`text-[10px] md:text-xs px-1.5 font-medium ${isSelected ? 'text-white/80' : 'text-gray-500'}`}>
                          +{dayAppointments.length - 3} más
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ============================================================== */}
          {/* AGENDA DIARIA EMBEBIDA EN MÓVIL (Con tarjetas grandes y legibles) */}
          {/* ============================================================== */}
          <div className="md:hidden p-3.5 sm:p-4 border-t border-gray-200 bg-slate-50/70 rounded-b-2xl">
            <div className="flex items-center justify-between mb-3 px-1">
              <div>
                <p className="text-[11px] font-bold text-sky-600 uppercase tracking-wider">
                  {dayNamesLong[selectedDate.getDay()]}
                </p>
                <h3 className="text-base font-extrabold text-gray-900 mt-0.5">
                  Agenda del {effectiveSelectedDay} de {monthNames[month]}
                </h3>
              </div>
              <span className="px-3 py-1 bg-white border border-gray-200 text-gray-800 rounded-full text-xs font-bold shadow-2xs">
                {selectedDayAppointments.length} {selectedDayAppointments.length === 1 ? 'cita' : 'citas'}
              </span>
            </div>

            {selectedDayAppointments.length === 0 ? (
              <div className="py-8 px-4 bg-white rounded-xl border border-dashed border-gray-200 text-center">
                <div className="w-12 h-12 rounded-full bg-sky-50 text-sky-500 flex items-center justify-center mx-auto mb-2 text-xl">
                  <i className="ri-calendar-check-line"></i>
                </div>
                <p className="text-sm font-bold text-gray-800">Sin citas este día</p>
                <p className="text-xs text-gray-400 mt-0.5">Toca otro día en el calendario de arriba para ver su horario</p>
              </div>
            ) : (
              <div className="space-y-3">
                {selectedDayAppointments
                  .sort((a, b) => (a.hora || '').localeCompare(b.hora || ''))
                  .map((apt) => {
                    const cleanPhone = (apt.telefono || '').replace(/\D/g, '');
                    const waUrl = cleanPhone
                      ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                          `Hola ${apt.pacienteNombre}, nos comunicamos de Clínica ClinicNova sobre tu cita de las ${apt.hora}.`
                        )}`
                      : '';
                    const telUrl = apt.telefono ? `tel:${apt.telefono}` : '';
                    const noShow = isNoShowRisk(apt);

                    return (
                      <div
                        key={apt.id}
                        onClick={() => onEditAppointment(apt)}
                        className={`bg-white border rounded-xl p-3.5 shadow-xs transition-all cursor-pointer ${
                          noShow ? 'border-rose-300 ring-1 ring-rose-200' : 'border-gray-200'
                        }`}
                      >
                        {/* Cabecera Tarjeta: Hora y Estado */}
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span className="px-3 py-1 bg-sky-50 text-sky-700 border border-sky-200 rounded-lg text-sm font-extrabold flex items-center gap-1.5 shadow-2xs">
                              <i className="ri-time-line text-sky-600"></i>
                              {apt.hora} h
                            </span>
                            <span className="text-xs text-gray-400 font-medium">{apt.duracion || 30} min</span>
                          </div>
                          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 shadow-2xs ${getStatusColor(apt.estado)}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${getDotColor(apt.estado)}`}></span>
                            {getStatusLabel(apt.estado)}
                          </span>
                        </div>

                        {/* Paciente y Motivo */}
                        <div className="flex items-center gap-3 mb-3">
                          <img
                            src={apt.pacienteFoto || `https://ui-avatars.com/api/?name=${encodeURIComponent(apt.pacienteNombre)}&background=0EA5E9&color=fff`}
                            alt={apt.pacienteNombre}
                            className="w-11 h-11 rounded-full object-cover border border-gray-100 flex-shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <h4 className="text-base font-bold text-gray-900 truncate">
                              {apt.pacienteNombre}
                            </h4>
                            <p className="text-xs text-gray-500 truncate mt-0.5 font-medium">
                              {apt.tipo || 'Consulta General'}
                            </p>
                          </div>
                        </div>

                        {/* Alerta No-Show si aplica */}
                        {noShow && (
                          <div className="mb-2.5 px-3 py-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 flex items-center justify-between text-xs font-semibold">
                            <span className="flex items-center gap-1.5">
                              <i className="ri-alarm-warning-fill text-rose-600 text-sm"></i>
                              🚨 Sin confirmar (48h)
                            </span>
                            <span className="text-[10px] text-rose-700 bg-white border border-rose-200 px-2 py-0.5 rounded font-bold">
                              Riesgo No-Show
                            </span>
                          </div>
                        )}

                        {/* Especialista Asignado */}
                        <div className="flex items-center justify-between px-3 py-2 bg-gray-50 rounded-lg mb-3 text-xs border border-gray-100">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className={`w-2 h-2 rounded-full flex-shrink-0 ${apt.doctor_palette?.dot || 'bg-sky-500'}`}></span>
                            <span className="font-semibold text-gray-800 truncate">{apt.doctor_name || 'Dr. Especialista'}</span>
                          </div>
                          {apt.telefono && (
                            <span className="text-gray-400 font-mono text-[11px] truncate">{apt.telefono}</span>
                          )}
                        </div>

                        {/* Botonera de Acciones Táctiles (Mínimo 44px de alto) */}
                        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-gray-100" onClick={(e) => e.stopPropagation()}>
                          {waUrl ? (
                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="min-h-[44px] flex items-center justify-center gap-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs rounded-xl border border-emerald-200 transition-colors"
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
                              className="min-h-[44px] flex items-center justify-center gap-1 bg-sky-50 hover:bg-sky-100 text-sky-700 font-bold text-xs rounded-xl border border-sky-200 transition-colors"
                            >
                              <i className="ri-phone-fill text-base"></i>
                              <span>Llamar</span>
                            </a>
                          ) : (
                            <div className="min-h-[44px] opacity-40 bg-gray-50 text-gray-400 text-xs rounded-xl flex items-center justify-center border border-gray-100">
                              <span>Teléfono</span>
                            </div>
                          )}

                          <button
                            type="button"
                            onClick={() => onEditAppointment(apt)}
                            className="min-h-[44px] flex items-center justify-center gap-1 bg-gray-900 hover:bg-black text-white font-bold text-xs rounded-xl transition-colors cursor-pointer shadow-2xs"
                          >
                            <i className="ri-edit-line text-base"></i>
                            <span>Ver Ficha</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        </div>

        {/* Panel Lateral de Citas para Escritorio (Desktop Sidebar) */}
        {selectedDay && selectedDate && (
          <div className="hidden md:flex w-80 lg:w-96 bg-white rounded-2xl border border-gray-200 flex-col overflow-hidden animate-fade-in shadow-xs">
            {/* Header */}
            <div className="p-4 lg:p-5 border-b border-gray-100 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-sky-600 uppercase tracking-wider">
                  {dayNamesLong[selectedDate.getDay()]}
                </p>
                <h3 className="text-lg font-bold text-gray-900 mt-0.5">
                  {selectedDay} de {monthNames[month]}
                </h3>
              </div>
              <button
                onClick={() => setSelectedDay(null)}
                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors cursor-pointer text-gray-400 hover:text-gray-600"
                title="Cerrar panel"
              >
                <i className="ri-close-line text-lg"></i>
              </button>
            </div>

            {/* Contador de citas */}
            <div className="px-5 py-2.5 bg-gray-50/70 border-b border-gray-100">
              <span className="text-xs text-gray-600">
                <span className="font-bold text-gray-900">{selectedDayAppointments.length}</span>{' '}
                {selectedDayAppointments.length === 1 ? 'cita programada' : 'citas programadas'}
              </span>
            </div>

            {/* Lista de citas en escritorio */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {selectedDayAppointments.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="w-12 h-12 flex items-center justify-center bg-gray-100 rounded-full mb-3 text-gray-400 text-xl">
                    <i className="ri-calendar-line"></i>
                  </div>
                  <p className="text-sm font-medium text-gray-500">Sin citas este día</p>
                </div>
              ) : (
                selectedDayAppointments
                  .sort((a, b) => (a.hora || '').localeCompare(b.hora || ''))
                  .map((apt) => (
                    <button
                      key={apt.id}
                      onClick={() => onEditAppointment(apt)}
                      className="w-full text-left bg-white border border-gray-200 rounded-xl p-3.5 hover:border-sky-400 hover:shadow-md transition-all duration-150 cursor-pointer group space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-sky-600 font-bold text-xs">
                          <i className="ri-time-line text-xs"></i>
                          <span>{apt.hora} h</span>
                        </div>
                        <span className={`text-[11px] px-2 py-0.5 rounded-full font-semibold flex items-center gap-1 ${getStatusColor(apt.estado)}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${getDotColor(apt.estado)}`}></span>
                          {getStatusLabel(apt.estado)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <img
                          src={apt.pacienteFoto || `https://ui-avatars.com/api/?name=${encodeURIComponent(apt.pacienteNombre)}&background=0EA5E9&color=fff`}
                          alt={apt.pacienteNombre}
                          className="w-8 h-8 rounded-full object-cover border border-gray-200 flex-shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-gray-900 truncate group-hover:text-sky-600 transition-colors">
                            {apt.pacienteNombre}
                          </p>
                          <p className="text-xs text-gray-500 truncate flex items-center gap-1">
                            <i className="ri-stethoscope-line text-[10px]"></i>
                            {apt.tipo}
                          </p>
                        </div>
                      </div>

                      {isNoShowRisk(apt) && (
                        <div className="p-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 flex items-center justify-between text-xs font-semibold">
                          <span className="flex items-center gap-1.5 text-[11px]">
                            <i className="ri-alarm-warning-fill text-rose-600 text-sm"></i>
                            🚨 Riesgo No-Show (48h)
                          </span>
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-xs">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className={`w-2 h-2 rounded-full flex-shrink-0 ${apt.doctor_palette?.dot || 'bg-sky-500'}`}></span>
                          <span className="font-semibold text-gray-800 truncate">{apt.doctor_name || 'Dr. Especialista'}</span>
                        </div>
                        <span className="text-[11px] text-gray-400 font-medium flex-shrink-0">{apt.duracion || 30} min</span>
                      </div>
                    </button>
                  ))
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}