import { useState, useRef } from 'react';

interface ImportAppointmentsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  doctores?: any[];
}

interface ParsedAppointmentRow {
  id: string;
  fecha: string;
  hora: string;
  pacienteNombre: string;
  telefono: string;
  motivo: string;
  doctor: string;
  id_trabajador: number;
  duracion: number;
  status: 'valid' | 'warning' | 'error';
  errorMessage?: string;
}

export default function ImportAppointmentsModal({
  isOpen,
  onClose,
  onSuccess,
  doctores = [],
}: ImportAppointmentsModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [csvHeaders, setCsvHeaders] = useState<string[]>([]);
  const [rawRows, setRawRows] = useState<string[][]>([]);
  const [parsedRows, setParsedRows] = useState<ParsedAppointmentRow[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [importProgress, setImportProgress] = useState<{ current: number; total: number } | null>(null);
  const [importResult, setImportResult] = useState<{ success: number; failed: number } | null>(null);

  // Mapeo de columnas
  const [columnMapping, setColumnMapping] = useState<{
    fecha: string;
    hora: string;
    paciente: string;
    telefono: string;
    motivo: string;
    doctor: string;
  }>({
    fecha: '',
    hora: '',
    paciente: '',
    telefono: '',
    motivo: '',
    doctor: '',
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  // Descargar plantilla CSV de ejemplo
  const handleDownloadTemplate = () => {
    const csvContent =
      'Fecha,Hora,Paciente,Telefono,Motivo,Doctor\n' +
      '2026-10-20,10:00,Maria Garcia,611223344,Revision y Limpieza,Dr. Jose\n' +
      '2026-10-20,11:30,Carlos Fernandez,622334455,Primera Consulta Implantes,Dr. Manuel\n' +
      '2026-10-21,16:00,Laura Sanchez,633445566,Ortodoncia Invisible,Dr. Jose\n';

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'plantilla_citas_clinicnova.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Normalizar fecha (soporta YYYY-MM-DD, DD/MM/YYYY, DD-MM-YYYY)
  const normalizeDate = (val: string): string => {
    const clean = (val || '').trim();
    if (!clean) return '';

    // Si ya es YYYY-MM-DD
    if (/^\d{4}-\d{2}-\d{2}$/.test(clean)) return clean;

    // Si es DD/MM/YYYY o DD-MM-YYYY
    const dmyMatch = clean.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
    if (dmyMatch) {
      const [, day, month, year] = dmyMatch;
      return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    }

    // Si contiene T (ISO)
    if (clean.includes('T')) return clean.split('T')[0];

    return clean;
  };

  // Normalizar hora
  const normalizeTime = (val: string): string => {
    const clean = (val || '').trim();
    if (!clean) return '10:00';
    if (/^\d{1,2}$/.test(clean)) return `${clean.padStart(2, '0')}:00`;
    if (/^\d{1,2}:\d{2}$/.test(clean)) {
      const [h, m] = clean.split(':');
      return `${h.padStart(2, '0')}:${m}`;
    }
    if (/^\d{1,2}:\d{2}:\d{2}$/.test(clean)) {
      const [h, m] = clean.split(':');
      return `${h.padStart(2, '0')}:${m}`;
    }
    return '10:00';
  };

  // Normalizar teléfono
  const normalizePhone = (val: string): string => {
    let digits = (val || '').replace(/\D/g, '');
    if (!digits) return '';
    if (digits.length === 9 && (digits.startsWith('6') || digits.startsWith('7'))) {
      digits = `34${digits}`;
    }
    return digits;
  };

  // Detección automática inteligente de columnas
  const autoDetectColumns = (headers: string[]) => {
    const mapping = {
      fecha: '',
      hora: '',
      paciente: '',
      telefono: '',
      motivo: '',
      doctor: '',
    };

    headers.forEach((h) => {
      const lower = h.toLowerCase().trim();
      if (!mapping.fecha && (lower.includes('fecha') || lower.includes('date') || lower.includes('dia'))) {
        mapping.fecha = h;
      } else if (!mapping.hora && (lower.includes('hora') || lower.includes('time') || lower.includes('inicio'))) {
        mapping.hora = h;
      } else if (
        !mapping.paciente &&
        (lower.includes('paciente') || lower.includes('nombre') || lower.includes('cliente') || lower.includes('patient'))
      ) {
        mapping.paciente = h;
      } else if (
        !mapping.telefono &&
        (lower.includes('telefono') || lower.includes('teléfono') || lower.includes('movil') || lower.includes('móvil') || lower.includes('phone') || lower.includes('contacto'))
      ) {
        mapping.telefono = h;
      } else if (
        !mapping.motivo &&
        (lower.includes('motivo') || lower.includes('tratamiento') || lower.includes('concepto') || lower.includes('tipo') || lower.includes('observ'))
      ) {
        mapping.motivo = h;
      } else if (
        !mapping.doctor &&
        (lower.includes('doctor') || lower.includes('odontologo') || lower.includes('profesional') || lower.includes('especialista') || lower.includes('medico'))
      ) {
        mapping.doctor = h;
      }
    });

    setColumnMapping(mapping);
    return mapping;
  };

  // Procesar archivo CSV / iCal
  const processFile = (uploadedFile: File) => {
    setFile(uploadedFile);
    setImportResult(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      if (!text) return;

      // Soporte iCal (.ics)
      if (uploadedFile.name.endsWith('.ics')) {
        parseICal(text);
        return;
      }

      // Parser CSV
      parseCsv(text);
    };
    reader.readAsText(uploadedFile);
  };

  const parseCsv = (csvText: string) => {
    const lines = csvText.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length < 2) {
      alert('El archivo no contiene suficientes datos.');
      return;
    }

    // Detectar separador (coma o punto y coma)
    const firstLine = lines[0];
    const separator = firstLine.includes(';') ? ';' : ',';

    const headers = firstLine.split(separator).map((h) => h.trim().replace(/^["']|["']$/g, ''));
    setCsvHeaders(headers);

    const rawData = lines.slice(1).map((line) => {
      // Split respetando comillas
      const regex = new RegExp(`(?:${separator}|^)(?:"([^"]*)"|([^"${separator}]*))`, 'g');
      const row: string[] = [];
      let match;
      while ((match = regex.exec(line)) !== null) {
        row.push((match[1] || match[2] || '').trim());
      }
      return row;
    });

    setRawRows(rawData);
    const mapping = autoDetectColumns(headers);
    recalculateParsedRows(rawData, headers, mapping);
  };

  const parseICal = (icsText: string) => {
    const events: ParsedAppointmentRow[] = [];
    const eventBlocks = icsText.split('BEGIN:VEVENT');

    eventBlocks.slice(1).forEach((block, idx) => {
      const summaryMatch = block.match(/SUMMARY:(.*)/i);
      const dtStartMatch = block.match(/DTSTART(?:;[^:]+)?:(.*)/i);
      const descriptionMatch = block.match(/DESCRIPTION:(.*)/i);

      let summary = summaryMatch ? summaryMatch[1].trim() : 'Consulta Importada';
      let rawDt = dtStartMatch ? dtStartMatch[1].trim() : '';

      let fecha = '';
      let hora = '10:00';
      if (rawDt.length >= 8) {
        const y = rawDt.substring(0, 4);
        const m = rawDt.substring(4, 6);
        const d = rawDt.substring(6, 8);
        fecha = `${y}-${m}-${d}`;

        if (rawDt.includes('T') && rawDt.length >= 13) {
          const tIdx = rawDt.indexOf('T');
          const hh = rawDt.substring(tIdx + 1, tIdx + 3);
          const mm = rawDt.substring(tIdx + 3, tIdx + 5);
          hora = `${hh}:${mm}`;
        }
      }

      events.push({
        id: `ical-${idx}`,
        fecha: normalizeDate(fecha),
        hora: normalizeTime(hora),
        pacienteNombre: summary,
        telefono: '',
        motivo: descriptionMatch ? descriptionMatch[1].trim() : 'Consulta Importada iCal',
        doctor: 'Dr. Jose',
        id_trabajador: 1,
        duracion: 30,
        status: fecha ? 'warning' : 'error',
        errorMessage: !fecha ? 'Fecha inválida en evento iCal' : 'Falta número de teléfono para WhatsApp',
      });
    });

    setParsedRows(events);
    setCsvHeaders(['iCal Direct Event']);
  };

  const recalculateParsedRows = (
    data: string[][],
    headers: string[],
    mapping: typeof columnMapping
  ) => {
    const fechaIdx = headers.indexOf(mapping.fecha);
    const horaIdx = headers.indexOf(mapping.hora);
    const pacIdx = headers.indexOf(mapping.paciente);
    const telIdx = headers.indexOf(mapping.telefono);
    const motIdx = headers.indexOf(mapping.motivo);
    const docIdx = headers.indexOf(mapping.doctor);

    const rows: ParsedAppointmentRow[] = data.map((row, idx) => {
      const rawFecha = fechaIdx >= 0 ? row[fechaIdx] : '';
      const rawHora = horaIdx >= 0 ? row[horaIdx] : '';
      const rawPaciente = pacIdx >= 0 ? row[pacIdx] : `Paciente ${idx + 1}`;
      const rawTel = telIdx >= 0 ? row[telIdx] : '';
      const rawMotivo = motIdx >= 0 ? row[motIdx] : 'Consulta General';
      const rawDoc = docIdx >= 0 ? row[docIdx] : 'Dr. Jose';

      const fecha = normalizeDate(rawFecha);
      const hora = normalizeTime(rawHora);
      const cleanPhone = normalizePhone(rawTel);

      let status: 'valid' | 'warning' | 'error' = 'valid';
      let errorMessage = '';

      if (!fecha || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
        status = 'error';
        errorMessage = 'Fecha inválida o no encontrada';
      } else if (!cleanPhone) {
        status = 'warning';
        errorMessage = 'Sin teléfono (no recibirá recordatorios WhatsApp)';
      }

      // Asignar doctor
      let id_trabajador = 1;
      const docLower = rawDoc.toLowerCase();
      if (docLower.includes('manuel') || docLower.includes('ciruj')) {
        id_trabajador = 2;
      }

      return {
        id: `row-${idx}`,
        fecha,
        hora,
        pacienteNombre: rawPaciente.trim() || `Paciente ${idx + 1}`,
        telefono: cleanPhone,
        motivo: rawMotivo.trim() || 'Consulta General',
        doctor: rawDoc.trim() || 'Dr. Jose',
        id_trabajador,
        duracion: 30,
        status,
        errorMessage,
      };
    });

    setParsedRows(rows);
  };

  const handleMappingChange = (field: keyof typeof columnMapping, headerName: string) => {
    const newMapping = { ...columnMapping, [field]: headerName };
    setColumnMapping(newMapping);
    recalculateParsedRows(rawRows, csvHeaders, newMapping);
  };

  // Ejecutar importación en lote
  const handleExecuteImport = async () => {
    const validRows = parsedRows.filter((r) => r.status !== 'error');
    if (validRows.length === 0) {
      alert('No hay citas válidas para importar.');
      return;
    }

    setIsProcessing(true);
    setImportProgress({ current: 0, total: validRows.length });

    let successCount = 0;
    let failedCount = 0;

    for (let i = 0; i < validRows.length; i++) {
      const item = validRows[i];
      try {
        const res = await fetch('/api/citas/manage', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'create',
            pacienteNombre: item.pacienteNombre,
            telefono: item.telefono,
            fecha: item.fecha,
            hora: item.hora,
            tipo: item.motivo,
            doctor: item.doctor,
            id_trabajador: item.id_trabajador,
            duracion: item.duracion,
            notas: `Importada desde archivo (${file?.name || 'CSV'})`,
            estado: 'Pendiente',
          }),
        });
        const data = await res.json();
        if (data.success) {
          successCount++;
        } else {
          failedCount++;
        }
      } catch (err) {
        failedCount++;
      }
      setImportProgress({ current: i + 1, total: validRows.length });
    }

    setIsProcessing(false);
    setImportResult({ success: successCount, failed: failedCount });
    onSuccess();
  };

  const validCount = parsedRows.filter((r) => r.status === 'valid').length;
  const warningCount = parsedRows.filter((r) => r.status === 'warning').length;
  const errorCount = parsedRows.filter((r) => r.status === 'error').length;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 md:p-6 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-4xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh] animate-in fade-in zoom-in-95">
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold text-xl shadow-inner">
              <i className="ri-file-upload-line"></i>
            </div>
            <div>
              <h2 className="text-lg font-bold">Importador Inteligente de Agendas</h2>
              <p className="text-xs text-slate-300">
                Sincroniza citas desde Gesden, Odontonet, Clinic Cloud, Excel CSV o Google Calendar (iCal).
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-xl transition-colors"
          >
            <i className="ri-close-line text-2xl"></i>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Zona de Drop & Carga de Archivo */}
          {!file ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                  processFile(e.dataTransfer.files[0]);
                }
              }}
              className={`border-2 border-dashed rounded-3xl p-8 text-center transition-all cursor-pointer ${
                isDragging
                  ? 'border-emerald-500 bg-emerald-50/50 scale-[0.99]'
                  : 'border-slate-300 hover:border-slate-400 bg-slate-50/70 hover:bg-slate-50'
              }`}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.ics,.txt"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    processFile(e.target.files[0]);
                  }
                }}
              />
              <div className="w-16 h-16 rounded-3xl bg-white shadow-md border border-slate-100 flex items-center justify-center text-emerald-600 text-3xl mx-auto mb-4">
                <i className="ri-upload-cloud-2-line"></i>
              </div>
              <h3 className="text-base font-bold text-slate-800">
                Arrastra tu archivo CSV o iCal aquí
              </h3>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                Exporta la agenda de tu software dental anterior (Gesden, Odontonet, Clinic Cloud o Excel) y suéltala aquí. ClinicNova detectará automáticamente las columnas.
              </p>
              <div className="mt-5 flex items-center justify-center gap-3">
                <button
                  type="button"
                  className="px-4 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs shadow-md hover:bg-slate-800 transition-colors"
                >
                  Examinar archivos
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDownloadTemplate();
                  }}
                  className="px-4 py-2 rounded-xl bg-white border border-slate-300 text-slate-700 font-bold text-xs shadow-2xs hover:bg-slate-100 transition-colors flex items-center gap-1.5"
                >
                  <i className="ri-download-2-line"></i>
                  <span>Descargar Plantilla CSV</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Barra de Archivo Cargado */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-lg">
                    <i className="ri-file-excel-2-line"></i>
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">{file.name}</h4>
                    <p className="text-[11px] text-slate-500">
                      {(file.size / 1024).toFixed(1)} KB · {parsedRows.length} citas detectadas
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setFile(null);
                    setParsedRows([]);
                    setCsvHeaders([]);
                  }}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 border border-rose-200 transition-colors"
                >
                  Cambiar archivo
                </button>
              </div>

              {/* Mapeador de Columnas (Si es CSV) */}
              {csvHeaders.length > 1 && (
                <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                      <i className="ri-equalizer-line text-sky-600"></i> Mapeo Inteligente de Columnas
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Revisa que cada campo coincida con la columna de tu CSV
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                    {[
                      { key: 'fecha', label: 'Fecha *' },
                      { key: 'hora', label: 'Hora *' },
                      { key: 'paciente', label: 'Paciente *' },
                      { key: 'telefono', label: 'Teléfono' },
                      { key: 'motivo', label: 'Motivo' },
                      { key: 'doctor', label: 'Doctor' },
                    ].map((col) => (
                      <div key={col.key}>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                          {col.label}
                        </label>
                        <select
                          value={(columnMapping as any)[col.key]}
                          onChange={(e) =>
                            handleMappingChange(col.key as any, e.target.value)
                          }
                          className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-1.5 font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-sky-500"
                        >
                          <option value="">-- Ignorar --</option>
                          {csvHeaders.map((h) => (
                            <option key={h} value={h}>
                              {h}
                            </option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Resumen Métrico */}
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950 flex items-center gap-3">
                  <i className="ri-checkbox-circle-fill text-emerald-600 text-2xl"></i>
                  <div>
                    <span className="text-lg font-black">{validCount}</span>
                    <p className="text-[11px] font-semibold text-emerald-700">Listas para importar</p>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 flex items-center gap-3">
                  <i className="ri-alert-fill text-amber-500 text-2xl"></i>
                  <div>
                    <span className="text-lg font-black">{warningCount}</span>
                    <p className="text-[11px] font-semibold text-amber-700">Sin WhatsApp (Válidas)</p>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-950 flex items-center gap-3">
                  <i className="ri-close-circle-fill text-rose-500 text-2xl"></i>
                  <div>
                    <span className="text-lg font-black">{errorCount}</span>
                    <p className="text-[11px] font-semibold text-rose-700">Errores (Se omitirán)</p>
                  </div>
                </div>
              </div>

              {/* Vista Previa de Filas */}
              <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white">
                <div className="p-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs font-bold text-slate-700">
                  <span>Vista Previa de Citas ({parsedRows.length})</span>
                  <span className="text-[11px] text-slate-500 font-normal">
                    Mostrando las primeras 15 filas
                  </span>
                </div>
                <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 text-xs">
                  {parsedRows.slice(0, 15).map((row, idx) => (
                    <div
                      key={idx}
                      className="p-3 flex items-center justify-between gap-3 hover:bg-slate-50 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {row.status === 'valid' && (
                          <span className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0"></span>
                        )}
                        {row.status === 'warning' && (
                          <span className="w-2 h-2 rounded-full bg-amber-500 flex-shrink-0" title={row.errorMessage}></span>
                        )}
                        {row.status === 'error' && (
                          <span className="w-2 h-2 rounded-full bg-rose-500 flex-shrink-0" title={row.errorMessage}></span>
                        )}
                        <span className="font-bold text-slate-900 truncate">
                          {row.pacienteNombre}
                        </span>
                        <span className="text-slate-400 font-mono text-[11px]">
                          {row.telefono ? `+${row.telefono}` : '(Sin teléfono)'}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 flex-shrink-0 text-[11px] text-slate-600">
                        <span className="bg-slate-100 px-2 py-0.5 rounded-md font-medium">
                          {row.motivo}
                        </span>
                        <span className="font-semibold text-slate-900">
                          {row.fecha} {row.hora}h
                        </span>
                        <span className="text-slate-500">{row.doctor}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Barra de Progreso durante la importación */}
              {isProcessing && importProgress && (
                <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-sky-900">
                    <span className="flex items-center gap-2">
                      <i className="ri-loader-4-line animate-spin text-base"></i>
                      Importando citas a ClinicNova...
                    </span>
                    <span>
                      {importProgress.current} de {importProgress.total} (
                      {Math.round((importProgress.current / importProgress.total) * 100)}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-sky-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-sky-600 transition-all duration-300 rounded-full"
                      style={{
                        width: `${(importProgress.current / importProgress.total) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Resultado de importación */}
              {importResult && (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <i className="ri-checkbox-circle-fill text-emerald-600 text-2xl"></i>
                    <div>
                      <h4 className="text-xs font-bold text-emerald-950">
                        ¡Importación completada con éxito!
                      </h4>
                      <p className="text-[11px] text-emerald-700">
                        Se han añadido {importResult.success} citas a la agenda de la clínica.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={onClose}
                    className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs shadow-sm hover:bg-emerald-700"
                  >
                    Ver en la Agenda
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 md:p-6 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
          <div className="text-[11px] text-slate-500 hidden sm:flex items-center gap-1.5">
            <i className="ri-shield-check-line text-emerald-600"></i>
            Las citas importadas se sincronizarán en tiempo real con Google Calendar y WhatsApp.
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <button
              onClick={onClose}
              disabled={isProcessing}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-200 transition-colors"
            >
              Cancelar
            </button>
            {file && !importResult && (
              <button
                onClick={handleExecuteImport}
                disabled={isProcessing || validCount + warningCount === 0}
                className="px-6 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white shadow-md flex items-center gap-2 transition-all cursor-pointer"
              >
                {isProcessing ? (
                  <>
                    <i className="ri-loader-4-line animate-spin"></i>
                    <span>Importando...</span>
                  </>
                ) : (
                  <>
                    <i className="ri-file-download-line text-base"></i>
                    <span>Importar {validCount + warningCount} Citas</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
