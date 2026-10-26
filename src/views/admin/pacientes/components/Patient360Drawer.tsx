import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../../../lib/supabase';
import {
  PatientClinicalRecord,
  ClinicalNote,
  ToothData,
  BodyZoneTreatment,
  PatientDocumentInvoice,
  getPatientClinicalRecord,
  savePatientClinicalRecord,
  addClinicalNote,
  updatePatientAlerts,
  updateToothData,
  upsertBodyZoneTreatment,
  getPatientDocumentsAndInvoices,
  uploadAndRegisterPatientDocument,
} from '../../../../lib/clinical-records';
import OdontogramView from '../../../../components/clinical/OdontogramView';
import BodyMapView from '../../../../components/clinical/BodyMapView';

interface Patient360DrawerProps {
  patient: {
    id_cliente: number;
    nombre: string;
    telefono: string;
    id_clinica?: number;
    created_at?: string;
  };
  onClose: () => void;
  onPatientUpdated?: () => void;
}

type TabType = 'historial' | 'exploracion' | 'facturas' | 'citas' | 'alertas';

export default function Patient360Drawer({
  patient,
  onClose,
  onPatientUpdated,
}: Patient360DrawerProps) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>('historial');
  const [clinicalMode, setClinicalMode] = useState<'dental' | 'estetica'>('dental');

  const [record, setRecord] = useState<PatientClinicalRecord | null>(null);
  const [documents, setDocuments] = useState<PatientDocumentInvoice[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal para nueva nota clínica
  const [showAddNoteModal, setShowAddNoteModal] = useState(false);
  const [savingNote, setSavingNote] = useState(false);
  const [noteForm, setNoteForm] = useState({
    doctor_nombre: 'Dra. García (Odontología)',
    especialidad: 'Odontología General',
    motivo_consulta: 'Revisión y tratamiento',
    diagnostico: '',
    tratamiento_realizado: '',
    prescripcion: '',
    proxima_cita: '',
  });

  // Modal para subir factura o documento
  const [showUploadDocModal, setShowUploadDocModal] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [docFile, setDocFile] = useState<File | null>(null);
  const [docForm, setDocForm] = useState({
    tipo: 'factura' as PatientDocumentInvoice['tipo'],
    titulo: 'Tratamiento Odontológico / Consulta',
    numeroFactura: '',
    importe: 120,
    estadoPago: 'pagada' as 'pagada' | 'pendiente' | 'borrador',
    metodoPago: 'tarjeta' as 'efectivo' | 'tarjeta' | 'transferencia' | 'financiacion',
    notas: '',
  });

  // Estado para editar alertas médicas
  const [alertasEdit, setAlertasEdit] = useState<any>({
    alergiasText: '',
    enfermedadesText: '',
    medicacionText: '',
    fumador: false,
    embarazo: false,
    observaciones: '',
  });
  const [savingAlerts, setSavingAlerts] = useState(false);

  useEffect(() => {
    loadAllPatientData();
  }, [patient.id_cliente]);

  const loadAllPatientData = async () => {
    try {
      setLoading(true);
      const [clinicalRec, docs, apptsRes] = await Promise.all([
        getPatientClinicalRecord(patient.id_cliente),
        getPatientDocumentsAndInvoices(patient.id_cliente, patient.nombre, patient.telefono),
        supabase
          .from('citas_generadas_v2')
          .select('*')
          .or(`id_cliente.eq.${patient.id_cliente},telefono.eq.${patient.telefono}`)
          .order('fecha', { ascending: false }),
      ]);

      setRecord(clinicalRec);
      setDocuments(docs);
      setAppointments(apptsRes.data || []);

      // Si el paciente tiene más zonas corporales que piezas tratadas, sugerir modo estética
      if (
        clinicalRec.zonas_corporales.length > 0 &&
        Object.keys(clinicalRec.odontograma).length === 0
      ) {
        setClinicalMode('estetica');
      }

      // Inicializar formulario de alertas
      setAlertasEdit({
        alergiasText: (clinicalRec.alertas.alergias || []).join(', '),
        enfermedadesText: (clinicalRec.alertas.enfermedades || []).join(', '),
        medicacionText: (clinicalRec.alertas.medicacion || []).join(', '),
        fumador: clinicalRec.alertas.fumador || false,
        embarazo: clinicalRec.alertas.embarazo || false,
        observaciones: clinicalRec.alertas.observaciones_urgentes || '',
      });
    } catch (err) {
      console.error('Error cargando datos 360 del paciente:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddClinicalNoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteForm.diagnostico.trim() || !noteForm.tratamiento_realizado.trim()) return;

    try {
      setSavingNote(true);
      const created = await addClinicalNote(patient.id_cliente, {
        doctor_nombre: noteForm.doctor_nombre,
        especialidad: noteForm.especialidad,
        motivo_consulta: noteForm.motivo_consulta,
        diagnostico: noteForm.diagnostico,
        tratamiento_realizado: noteForm.tratamiento_realizado,
        prescripcion: noteForm.prescripcion || undefined,
        proxima_cita: noteForm.proxima_cita || undefined,
      });

      if (created && record) {
        setRecord({
          ...record,
          evolutivos: [created, ...record.evolutivos],
        });
      }

      setShowAddNoteModal(false);
      setNoteForm({
        doctor_nombre: 'Dra. García (Odontología)',
        especialidad: 'Odontología General',
        motivo_consulta: 'Revisión y tratamiento',
        diagnostico: '',
        tratamiento_realizado: '',
        prescripcion: '',
        proxima_cita: '',
      });
    } catch (err) {
      console.error('Error guardando nota clínica:', err);
    } finally {
      setSavingNote(false);
    }
  };

  const handleUploadDocumentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docFile) {
      alert('Por favor selecciona un archivo PDF o imagen para subir');
      return;
    }

    try {
      setUploadingDoc(true);
      const res = await uploadAndRegisterPatientDocument({
        file: docFile,
        patientId: patient.id_cliente,
        patientName: patient.nombre,
        tipo: docForm.tipo,
        titulo: docForm.titulo,
        numeroFactura: docForm.numeroFactura || undefined,
        importe: docForm.importe ? Number(docForm.importe) : undefined,
        estadoPago: docForm.estadoPago,
        metodoPago: docForm.metodoPago,
        notas: docForm.notas,
        clinicId: patient.id_clinica || 1,
      });

      if (res.success && res.document) {
        setDocuments([res.document, ...documents]);
        setShowUploadDocModal(false);
        setDocFile(null);
      } else {
        alert(res.error || 'Error al subir la factura');
      }
    } catch (err: any) {
      alert('Error en subida: ' + err.message);
    } finally {
      setUploadingDoc(false);
    }
  };

  const handleSaveAlerts = async () => {
    try {
      setSavingAlerts(true);
      const alergias = alertasEdit.alergiasText
        .split(',')
        .map((s: string) => s.trim())
        .filter(Boolean);
      const enfermedades = alertasEdit.enfermedadesText
        .split(',')
        .map((s: string) => s.trim())
        .filter(Boolean);
      const medicacion = alertasEdit.medicacionText
        .split(',')
        .map((s: string) => s.trim())
        .filter(Boolean);

      const ok = await updatePatientAlerts(patient.id_cliente, {
        alergias,
        enfermedades,
        medicacion,
        fumador: alertasEdit.fumador,
        embarazo: alertasEdit.embarazo,
        observaciones_urgentes: alertasEdit.observaciones,
      });

      if (ok && record) {
        setRecord({
          ...record,
          alertas: {
            ...record.alertas,
            alergias,
            enfermedades,
            medicacion,
            fumador: alertasEdit.fumador,
            embarazo: alertasEdit.embarazo,
            observaciones_urgentes: alertasEdit.observaciones,
          },
        });
        alert('Alertas médicas actualizadas correctamente');
      }
    } catch (err) {
      console.error('Error guardando alertas:', err);
    } finally {
      setSavingAlerts(false);
    }
  };

  const handleToothUpdate = async (tooth: ToothData) => {
    if (!record) return;
    const nextOdont = { ...record.odontograma, [tooth.pieza]: tooth };
    setRecord({ ...record, odontograma: nextOdont });
    await updateToothData(patient.id_cliente, tooth);
  };

  const handleAddZone = async (zone: BodyZoneTreatment) => {
    if (!record) return;
    const nextZones = [zone, ...record.zonas_corporales];
    setRecord({ ...record, zonas_corporales: nextZones });
    await upsertBodyZoneTreatment(patient.id_cliente, zone);
  };

  const handleUpdateZone = async (zone: BodyZoneTreatment) => {
    if (!record) return;
    const nextZones = record.zonas_corporales.map((z) => (z.id === zone.id ? zone : z));
    setRecord({ ...record, zonas_corporales: nextZones });
    await upsertBodyZoneTreatment(patient.id_cliente, zone);
  };

  const hasAlergias = (record?.alertas.alergias || []).length > 0;
  const totalFacturado = documents
    .filter((d) => d.tipo === 'factura' && d.estado_pago === 'pagada')
    .reduce((sum, d) => sum + (d.importe || 0), 0);

  const totalPendiente = documents
    .filter((d) => d.tipo === 'factura' && d.estado_pago === 'pendiente')
    .reduce((sum, d) => sum + (d.importe || 0), 0);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/60 backdrop-blur-xs flex justify-end animate-in fade-in duration-200">
      <div className="w-full max-w-4xl bg-slate-50 h-full flex flex-col shadow-2xl border-l border-slate-200 animate-in slide-in-from-right duration-300">
        {/* Cabecera Ficha 360° */}
        <div className="bg-white border-b border-slate-200 p-4 sm:p-6 flex-shrink-0">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-13 h-13 rounded-2xl bg-gradient-to-tr from-teal-600 to-sky-500 text-white font-extrabold text-xl flex items-center justify-center shadow-md flex-shrink-0">
                {patient.nombre ? patient.nombre.charAt(0).toUpperCase() : 'P'}
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900 truncate">
                    {patient.nombre}
                  </h2>
                  <span className="text-xs px-2 py-0.5 rounded-md font-bold bg-slate-100 text-slate-700 border border-slate-200">
                    ID #{patient.id_cliente}
                  </span>

                  {hasAlergias && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-md bg-rose-100 text-rose-700 border border-rose-300 animate-pulse">
                      <i className="ri-error-warning-fill"></i> Alergias registradas
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-600 flex-wrap">
                  <span className="flex items-center gap-1 font-medium">
                    <i className="ri-phone-line text-slate-400"></i>
                    {patient.telefono}
                  </span>
                  <span className="text-slate-300">·</span>
                  <span className="text-emerald-700 font-semibold">
                    {totalFacturado > 0 ? `${totalFacturado.toFixed(2)}€ Facturado` : 'Sin facturación previa'}
                  </span>
                  {totalPendiente > 0 && (
                    <span className="text-amber-700 font-bold bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                      ⚠️ {totalPendiente.toFixed(2)}€ Pendiente de cobro
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Acciones Rápidas del Paciente */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={() => {
                  onClose();
                  navigate(`/admin/chat?phone=${patient.telefono}`);
                }}
                className="p-2 sm:px-3 sm:py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer"
                title="Abrir chat oficial de WhatsApp con el paciente"
              >
                <i className="ri-whatsapp-fill text-base text-emerald-600"></i>
                <span className="hidden sm:inline">WhatsApp</span>
              </button>

              <a
                href={`tel:${patient.telefono}`}
                className="p-2 sm:px-3 sm:py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-all flex items-center gap-1.5 shadow-2xs"
                title="Llamar al teléfono del paciente"
              >
                <i className="ri-phone-line text-base text-slate-600"></i>
                <span className="hidden sm:inline">Llamar</span>
              </a>

              <button
                onClick={onClose}
                className="w-9 h-9 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
                title="Cerrar expediente"
              >
                <i className="ri-close-line text-2xl"></i>
              </button>
            </div>
          </div>

          {/* Alertas Médicas Resumidas si existen */}
          {hasAlergias && (
            <div className="mt-3.5 p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2 font-medium">
              <i className="ri-alarm-warning-line text-rose-600 text-base flex-shrink-0"></i>
              <span>
                <strong>ALERTA MÉDICA:</strong> {record?.alertas.alergias.join(', ')}
              </span>
            </div>
          )}

          {/* Navegación por Pestañas */}
          <div className="flex items-center gap-1 sm:gap-2 mt-4 pt-3 border-t border-slate-100 overflow-x-auto text-xs font-bold">
            <button
              onClick={() => setActiveTab('historial')}
              className={`px-3 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'historial'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <i className="ri-file-list-3-line"></i>
              <span>Historial & Evolutivos</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/20">
                {record?.evolutivos.length || 0}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('exploracion')}
              className={`px-3 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'exploracion'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <i className="ri-stethoscope-line"></i>
              <span>Odontograma & Corporal (Híbrido)</span>
            </button>

            <button
              onClick={() => setActiveTab('facturas')}
              className={`px-3 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'facturas'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <i className="ri-bill-line"></i>
              <span>Facturas & Documentos</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/20">
                {documents.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('citas')}
              className={`px-3 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'citas'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <i className="ri-calendar-line"></i>
              <span>Citas ({appointments.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('alertas')}
              className={`px-3 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'alertas'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <i className="ri-shield-cross-line"></i>
              <span>Alertas Médicas</span>
            </button>
          </div>
        </div>

        {/* Contenido Principal de las Pestañas */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
              <p className="text-xs text-slate-500 font-medium">Cargando expediente 360°...</p>
            </div>
          ) : (
            <>
              {/* PESTAÑA 1: HISTORIAL CLÍNICO Y NOTAS DE EVOLUCIÓN */}
              {activeTab === 'historial' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        Notas Clínicas de Evolución
                      </h3>
                      <p className="text-xs text-slate-500">
                        Registros médicos inmutables guardados con firma de doctor y fecha
                      </p>
                    </div>

                    <button
                      onClick={() => setShowAddNoteModal(true)}
                      className="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
                    >
                      <i className="ri-add-line text-sm"></i>
                      <span>+ Nueva Nota Clínica</span>
                    </button>
                  </div>

                  {record?.evolutivos.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-slate-200 p-6">
                      <div className="w-12 h-12 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center text-2xl mx-auto mb-3">
                        <i className="ri-medicine-bottle-line"></i>
                      </div>
                      <h4 className="text-sm font-bold text-slate-800">
                        Sin notas clínicas registradas
                      </h4>
                      <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                        Añade el primer informe médico o diagnóstico para este paciente con persistencia segura en base de datos.
                      </p>
                      <button
                        onClick={() => setShowAddNoteModal(true)}
                        className="mt-4 px-3 py-1.5 rounded-xl bg-teal-600 text-white text-xs font-semibold hover:bg-teal-700 shadow-2xs"
                      >
                        Crear Primer Registro
                      </button>
                    </div>
                  ) : (
                    <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-200">
                      {record?.evolutivos.map((note) => {
                        const noteDate = new Date(note.fecha).toLocaleDateString('es-ES', {
                          day: '2-digit',
                          month: 'long',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        });

                        return (
                          <div key={note.id} className="relative group">
                            {/* Bullet cronológico */}
                            <div className="absolute -left-6 top-1.5 w-3 h-3 rounded-full bg-teal-600 ring-4 ring-white shadow-2xs"></div>

                            <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs hover:border-slate-300 transition-all">
                              <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
                                <div>
                                  <div className="flex items-center gap-2">
                                    <h4 className="text-sm font-bold text-slate-900">
                                      {note.motivo_consulta}
                                    </h4>
                                    <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-sky-50 text-sky-700 border border-sky-200">
                                      {note.doctor_nombre}
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-slate-400 mt-0.5">{noteDate}</p>
                                </div>
                              </div>

                              <div className="mt-3 space-y-2.5 text-xs text-slate-700">
                                <div>
                                  <span className="font-bold text-slate-900 block mb-0.5">
                                    Diagnóstico:
                                  </span>
                                  <p className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-slate-800">
                                    {note.diagnostico}
                                  </p>
                                </div>

                                <div>
                                  <span className="font-bold text-slate-900 block mb-0.5">
                                    Tratamiento Realizado:
                                  </span>
                                  <p className="bg-teal-50/50 p-2.5 rounded-xl border border-teal-100 text-teal-950 font-medium">
                                    {note.tratamiento_realizado}
                                  </p>
                                </div>

                                {note.prescripcion && (
                                  <div>
                                    <span className="font-bold text-slate-900 block mb-0.5">
                                      Prescripción Farmacológica:
                                    </span>
                                    <p className="bg-amber-50/50 p-2 rounded-lg border border-amber-200 text-amber-900">
                                      💊 {note.prescripcion}
                                    </p>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* PESTAÑA 2: EXPLORACIÓN CLÍNICA HÍBRIDA (ODONTOGRAMA VS MAPA CORPORAL) */}
              {activeTab === 'exploracion' && (
                <div className="space-y-4">
                  {/* Selector Híbrido Superior */}
                  <div className="flex items-center justify-between bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs">
                    <div>
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                        Modo de Visualización Clínica
                      </span>
                      <p className="text-xs text-slate-700 font-semibold">
                        {clinicalMode === 'dental'
                          ? '🦷 Vista Odontológica (Piezas Dentales y Caras)'
                          : '🧘 Vista Estética & Fisioterapia (Protocolos y Bonos)'}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-bold">
                      <button
                        onClick={() => setClinicalMode('dental')}
                        className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                          clinicalMode === 'dental'
                            ? 'bg-white text-teal-800 shadow-2xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        🦷 Dental
                      </button>
                      <button
                        onClick={() => setClinicalMode('estetica')}
                        className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                          clinicalMode === 'estetica'
                            ? 'bg-white text-indigo-800 shadow-2xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        ✨ Estética / Fisio
                      </button>
                    </div>
                  </div>

                  {clinicalMode === 'dental' ? (
                    <OdontogramView
                      odontograma={record?.odontograma || {}}
                      onChangeTooth={handleToothUpdate}
                    />
                  ) : (
                    <BodyMapView
                      zonas={record?.zonas_corporales || []}
                      onAddZone={handleAddZone}
                      onUpdateZone={handleUpdateZone}
                    />
                  )}
                </div>
              )}

              {/* PESTAÑA 3: FACTURAS Y DOCUMENTOS (SUBIDA Y GESTIÓN) */}
              {activeTab === 'facturas' && (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-2 border-b border-slate-200 gap-3">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        Facturación y Documentación del Paciente
                      </h3>
                      <p className="text-xs text-slate-500">
                        Sube facturas en PDF/imagen, consentimientos informados y controla el estado de cobro
                      </p>
                    </div>

                    <button
                      onClick={() => setShowUploadDocModal(true)}
                      className="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1.5 self-start sm:self-auto"
                    >
                      <i className="ri-upload-cloud-line text-sm"></i>
                      <span>+ Subir Factura / Documento</span>
                    </button>
                  </div>

                  {/* Resumen Financiero Rápido */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
                      <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                        Total Cobrado
                      </span>
                      <p className="text-lg font-extrabold text-emerald-600 mt-0.5">
                        {totalFacturado.toFixed(2)}€
                      </p>
                    </div>
                    <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
                      <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                        Pendiente de Cobro
                      </span>
                      <p className="text-lg font-extrabold text-amber-600 mt-0.5">
                        {totalPendiente.toFixed(2)}€
                      </p>
                    </div>
                    <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs col-span-2 sm:col-span-1">
                      <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                        Documentos Registrados
                      </span>
                      <p className="text-lg font-extrabold text-slate-800 mt-0.5">
                        {documents.length} archivos
                      </p>
                    </div>
                  </div>

                  {/* Lista de Documentos y Facturas */}
                  {documents.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-slate-200 p-6">
                      <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center text-2xl mx-auto mb-3">
                        <i className="ri-file-upload-line"></i>
                      </div>
                      <h4 className="text-sm font-bold text-slate-800">
                        Sin facturas o documentos adjuntos
                      </h4>
                      <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                        Sube facturas emitidas, presupuestos aceptados o consentimientos firmados para asociarlos a su expediente.
                      </p>
                      <button
                        onClick={() => setShowUploadDocModal(true)}
                        className="mt-4 px-3 py-1.5 rounded-xl bg-teal-600 text-white text-xs font-semibold hover:bg-teal-700 shadow-2xs"
                      >
                        Subir Primera Factura
                      </button>
                    </div>
                  ) : (
                    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs divide-y divide-slate-100">
                      {documents.map((doc) => {
                        const docDate = new Date(doc.fecha).toLocaleDateString('es-ES', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        });

                        return (
                          <div
                            key={doc.id}
                            className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
                          >
                            <div className="flex items-start gap-3 min-w-0">
                              <div className="w-10 h-10 rounded-xl bg-slate-100 text-teal-600 flex items-center justify-center text-xl flex-shrink-0">
                                <i
                                  className={
                                    doc.tipo === 'factura'
                                      ? 'ri-file-text-line'
                                      : doc.tipo === 'presupuesto'
                                      ? 'ri-file-list-3-line'
                                      : 'ri-file-shield-line'
                                  }
                                ></i>
                              </div>

                              <div className="min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <h4 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                                    {doc.titulo}
                                  </h4>
                                  {doc.numero_factura && (
                                    <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                                      {doc.numero_factura}
                                    </span>
                                  )}
                                  <span
                                    className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border ${
                                      doc.estado_pago === 'pagada'
                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                        : doc.estado_pago === 'pendiente'
                                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                                        : 'bg-slate-50 text-slate-700 border-slate-200'
                                    }`}
                                  >
                                    {doc.estado_pago || 'Documento'}
                                  </span>
                                </div>

                                <div className="flex items-center gap-2 mt-1 text-xs text-slate-500">
                                  <span>{docDate}</span>
                                  {doc.metodo_pago && (
                                    <>
                                      <span>·</span>
                                      <span className="capitalize">{doc.metodo_pago}</span>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center justify-between sm:justify-end gap-3 flex-shrink-0">
                              {doc.importe !== undefined && (
                                <span className="text-sm font-extrabold text-slate-900">
                                  {doc.importe.toFixed(2)}€
                                </span>
                              )}

                              {doc.url ? (
                                <a
                                  href={doc.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all flex items-center gap-1 shadow-2xs"
                                >
                                  <i className="ri-download-line text-xs"></i>
                                  <span>Ver / Descargar</span>
                                </a>
                              ) : (
                                <span className="text-xs text-slate-400">Sin archivo adjunto</span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* PESTAÑA 4: CITAS DEL PACIENTE */}
              {activeTab === 'citas' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                    <h3 className="text-base font-bold text-slate-900">
                      Historial de Citas ({appointments.length})
                    </h3>
                  </div>

                  {appointments.length === 0 ? (
                    <div className="text-center py-10 bg-white rounded-2xl border border-dashed border-slate-200 p-6">
                      <p className="text-xs text-slate-500">No hay citas registradas para este paciente.</p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {appointments.map((appt) => {
                        const apptDate = appt.fecha ? new Date(appt.fecha) : null;
                        const dateFormatted = apptDate
                          ? apptDate.toLocaleDateString('es-ES', {
                              weekday: 'short',
                              day: '2-digit',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                          : 'Fecha no definida';

                        return (
                          <div
                            key={appt.id_cita}
                            className="bg-white p-3.5 rounded-xl border border-slate-200 flex items-center justify-between gap-3 shadow-2xs"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center text-lg flex-shrink-0">
                                <i className="ri-calendar-check-line"></i>
                              </div>
                              <div>
                                <h4 className="text-xs font-bold text-slate-900">
                                  {appt.motivo || 'Consulta'}
                                </h4>
                                <p className="text-[11px] text-slate-500">{dateFormatted}</p>
                              </div>
                            </div>

                            <span
                              className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md border ${
                                appt.estado?.toLowerCase() === 'confirmada'
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : appt.estado?.toLowerCase() === 'cancelada'
                                  ? 'bg-rose-50 text-rose-700 border-rose-200'
                                  : 'bg-amber-50 text-amber-700 border-amber-200'
                              }`}
                            >
                              {appt.estado || 'Pendiente'}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* PESTAÑA 5: ALERTAS MÉDICAS */}
              {activeTab === 'alertas' && (
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        Alertas y Antecedentes Médicos
                      </h3>
                      <p className="text-xs text-slate-500">
                        Información médica crítica de seguridad previa a cualquier intervención
                      </p>
                    </div>

                    <button
                      onClick={handleSaveAlerts}
                      disabled={savingAlerts}
                      className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition-all shadow-xs disabled:opacity-50 cursor-pointer"
                    >
                      {savingAlerts ? 'Guardando...' : 'Guardar Alertas'}
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-rose-700 mb-1 flex items-center gap-1">
                        <i className="ri-alarm-warning-line"></i> Alergias Medicamentosas / Contacto (Separar por comas)
                      </label>
                      <input
                        type="text"
                        placeholder="Ej: Penicilina, Látex, AINEs, Ibuprofeno..."
                        value={alertasEdit.alergiasText}
                        onChange={(e) => setAlertasEdit({ ...alertasEdit, alergiasText: e.target.value })}
                        className="w-full text-xs border border-rose-300 rounded-xl px-3 py-2 bg-rose-50/30 focus:ring-2 focus:ring-rose-500 font-semibold text-rose-950"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Patologías Sistémicas / Enfermedades Crónicas (Separar por comas)
                      </label>
                      <input
                        type="text"
                        placeholder="Ej: Diabetes Tipo II, Hipertensión, Cardiopatía, Asma..."
                        value={alertasEdit.enfermedadesText}
                        onChange={(e) => setAlertasEdit({ ...alertasEdit, enfermedadesText: e.target.value })}
                        className="w-full text-xs border border-slate-300 rounded-xl px-3 py-2 bg-white focus:ring-2 focus:ring-teal-500 font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Medicación Habitual (Separar por comas)
                      </label>
                      <input
                        type="text"
                        placeholder="Ej: Sintrom, Adiro, Insulina, Metformina..."
                        value={alertasEdit.medicacionText}
                        onChange={(e) => setAlertasEdit({ ...alertasEdit, medicacionText: e.target.value })}
                        className="w-full text-xs border border-slate-300 rounded-xl px-3 py-2 bg-white focus:ring-2 focus:ring-teal-500 font-medium"
                      />
                    </div>

                    <div className="flex items-center gap-6 pt-2">
                      <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
                        <input
                          type="checkbox"
                          checked={alertasEdit.fumador}
                          onChange={(e) => setAlertasEdit({ ...alertasEdit, fumador: e.target.checked })}
                          className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500"
                        />
                        <span>Fumador / Consumo tabaco</span>
                      </label>

                      <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
                        <input
                          type="checkbox"
                          checked={alertasEdit.embarazo}
                          onChange={(e) => setAlertasEdit({ ...alertasEdit, embarazo: e.target.checked })}
                          className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500"
                        />
                        <span>Embarazo / Lactancia</span>
                      </label>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Observaciones Médicas Urgentes
                      </label>
                      <textarea
                        rows={2}
                        placeholder="Notas especiales a tener en cuenta en el gabinete..."
                        value={alertasEdit.observaciones}
                        onChange={(e) => setAlertasEdit({ ...alertasEdit, observaciones: e.target.value })}
                        className="w-full text-xs border border-slate-300 rounded-xl px-3 py-2 bg-white focus:ring-2 focus:ring-teal-500 font-medium"
                      ></textarea>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* MODAL PARA NUEVA NOTA CLÍNICA */}
        {showAddNoteModal && (
          <div className="fixed inset-0 z-60 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 animate-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                <h3 className="text-base font-bold text-slate-900">
                  Registrar Nota Clínica de Evolución
                </h3>
                <button
                  onClick={() => setShowAddNoteModal(false)}
                  className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>

              <form onSubmit={handleAddClinicalNoteSubmit} className="space-y-3.5">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Doctor / Especialista</label>
                    <input
                      type="text"
                      required
                      value={noteForm.doctor_nombre}
                      onChange={(e) => setNoteForm({ ...noteForm, doctor_nombre: e.target.value })}
                      className="w-full text-xs border border-slate-300 rounded-xl px-3 py-2 bg-white focus:ring-2 focus:ring-teal-500 font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Especialidad</label>
                    <input
                      type="text"
                      value={noteForm.especialidad}
                      onChange={(e) => setNoteForm({ ...noteForm, especialidad: e.target.value })}
                      className="w-full text-xs border border-slate-300 rounded-xl px-3 py-2 bg-white focus:ring-2 focus:ring-teal-500 font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Motivo de Consulta</label>
                  <input
                    type="text"
                    required
                    value={noteForm.motivo_consulta}
                    onChange={(e) => setNoteForm({ ...noteForm, motivo_consulta: e.target.value })}
                    className="w-full text-xs border border-slate-300 rounded-xl px-3 py-2 bg-white focus:ring-2 focus:ring-teal-500 font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Diagnóstico Clínico</label>
                  <textarea
                    rows={2}
                    required
                    placeholder="Descripción diagnóstica del estado del paciente..."
                    value={noteForm.diagnostico}
                    onChange={(e) => setNoteForm({ ...noteForm, diagnostico: e.target.value })}
                    className="w-full text-xs border border-slate-300 rounded-xl px-3 py-2 bg-white focus:ring-2 focus:ring-teal-500 font-medium"
                  ></textarea>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Tratamiento Realizado</label>
                  <textarea
                    rows={2}
                    required
                    placeholder="Procedimiento ejecutado, materiales y anestesia..."
                    value={noteForm.tratamiento_realizado}
                    onChange={(e) => setNoteForm({ ...noteForm, tratamiento_realizado: e.target.value })}
                    className="w-full text-xs border border-slate-300 rounded-xl px-3 py-2 bg-white focus:ring-2 focus:ring-teal-500 font-medium"
                  ></textarea>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Prescripción Farmacológica (Opcional)</label>
                  <input
                    type="text"
                    placeholder="Ej: Amoxicilina 750mg c/8h 7 días, Ibuprofeno 600mg si dolor..."
                    value={noteForm.prescripcion}
                    onChange={(e) => setNoteForm({ ...noteForm, prescripcion: e.target.value })}
                    className="w-full text-xs border border-slate-300 rounded-xl px-3 py-2 bg-white focus:ring-2 focus:ring-teal-500 font-medium"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowAddNoteModal(false)}
                    className="px-3 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={savingNote}
                    className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-xs transition-colors disabled:opacity-50"
                  >
                    {savingNote ? 'Guardando en BD...' : 'Guardar Registro Inmutable'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL PARA SUBIR FACTURA O DOCUMENTO */}
        {showUploadDocModal && (
          <div className="fixed inset-0 z-60 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 animate-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center text-lg">
                    <i className="ri-upload-cloud-line"></i>
                  </div>
                  <h3 className="text-base font-bold text-slate-900">
                    Subir Factura o Documento
                  </h3>
                </div>
                <button
                  onClick={() => setShowUploadDocModal(false)}
                  className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>

              <form onSubmit={handleUploadDocumentSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Archivo de la Factura (PDF, JPG, PNG)
                  </label>
                  <input
                    type="file"
                    required
                    accept=".pdf,.png,.jpg,.jpeg"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        setDocFile(e.target.files[0]);
                      }
                    }}
                    className="w-full text-xs border border-slate-300 rounded-xl p-2 bg-slate-50 focus:ring-2 focus:ring-teal-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-teal-600 file:text-white hover:file:bg-teal-700 cursor-pointer"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Tipo de Documento</label>
                    <select
                      value={docForm.tipo}
                      onChange={(e) => setDocForm({ ...docForm, tipo: e.target.value as any })}
                      className="w-full text-xs border border-slate-300 rounded-xl px-3 py-2 bg-white focus:ring-2 focus:ring-teal-500 font-medium"
                    >
                      <option value="factura">Factura Oficial</option>
                      <option value="presupuesto">Presupuesto Clínico</option>
                      <option value="consentimiento">Consentimiento Informado</option>
                      <option value="receta">Receta Médica</option>
                      <option value="radiografia">Radiografía / Imagen</option>
                      <option value="otro">Otro Documento</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Número de Factura</label>
                    <input
                      type="text"
                      placeholder="Ej: F-2026-0042"
                      value={docForm.numeroFactura}
                      onChange={(e) => setDocForm({ ...docForm, numeroFactura: e.target.value })}
                      className="w-full text-xs border border-slate-300 rounded-xl px-3 py-2 bg-white focus:ring-2 focus:ring-teal-500 font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Concepto / Título</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej: Tratamiento Ortodoncia Invisible, Limpieza dental, Sesión Fisioterapia..."
                    value={docForm.titulo}
                    onChange={(e) => setDocForm({ ...docForm, titulo: e.target.value })}
                    className="w-full text-xs border border-slate-300 rounded-xl px-3 py-2 bg-white focus:ring-2 focus:ring-teal-500 font-medium"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Importe Total (€)</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={docForm.importe}
                      onChange={(e) => setDocForm({ ...docForm, importe: Number(e.target.value) })}
                      className="w-full text-xs border border-slate-300 rounded-xl px-3 py-2 bg-white focus:ring-2 focus:ring-teal-500 font-bold text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Estado de Pago</label>
                    <select
                      value={docForm.estadoPago}
                      onChange={(e) => setDocForm({ ...docForm, estadoPago: e.target.value as any })}
                      className="w-full text-xs border border-slate-300 rounded-xl px-3 py-2 bg-white focus:ring-2 focus:ring-teal-500 font-medium"
                    >
                      <option value="pagada">Pagada ✓</option>
                      <option value="pendiente">Pendiente de cobro</option>
                      <option value="borrador">Borrador</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Método de Pago</label>
                    <select
                      value={docForm.metodoPago}
                      onChange={(e) => setDocForm({ ...docForm, metodoPago: e.target.value as any })}
                      className="w-full text-xs border border-slate-300 rounded-xl px-3 py-2 bg-white focus:ring-2 focus:ring-teal-500 font-medium"
                    >
                      <option value="tarjeta">Tarjeta TPV</option>
                      <option value="efectivo">Efectivo</option>
                      <option value="transferencia">Transferencia</option>
                      <option value="financiacion">Financiación</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Notas Internas</label>
                  <textarea
                    rows={2}
                    placeholder="Detalles sobre el cobro o condiciones..."
                    value={docForm.notas}
                    onChange={(e) => setDocForm({ ...docForm, notas: e.target.value })}
                    className="w-full text-xs border border-slate-300 rounded-xl px-3 py-2 bg-white focus:ring-2 focus:ring-teal-500 font-medium"
                  ></textarea>
                </div>

                <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowUploadDocModal(false)}
                    className="px-3 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={uploadingDoc}
                    className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-xs transition-colors disabled:opacity-50 flex items-center gap-1.5"
                  >
                    <i className="ri-upload-2-line"></i>
                    <span>{uploadingDoc ? 'Subiendo a Storage...' : 'Subir y Registrar Factura'}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
