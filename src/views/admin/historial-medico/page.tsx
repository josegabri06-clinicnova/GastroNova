import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';
import {
  PatientClinicalRecord,
  ClinicalNote,
  getPatientClinicalRecord,
  addClinicalNote,
} from '../../../lib/clinical-records';
import Patient360Drawer from '../pacientes/components/Patient360Drawer';

interface Patient {
  id_cliente: number;
  nombre: string;
  telefono: string;
  id_clinica: number;
  created_at: string;
}

export default function HistorialMedicoPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showPatientList, setShowPatientList] = useState(false);
  const [clinicalRecord, setClinicalRecord] = useState<PatientClinicalRecord | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [show360Drawer, setShow360Drawer] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [savingRecord, setSavingRecord] = useState(false);

  const [newRecord, setNewRecord] = useState({
    type: 'Revisión y Tratamiento',
    motivo_consulta: 'Revisión periódica',
    diagnostico: '',
    tratamiento_realizado: '',
    doctor: 'Dra. García (Odontología)',
    prescripcion: '',
  });

  useEffect(() => {
    loadPatients();
  }, []);

  const loadPatients = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('clientes')
        .select('*')
        .order('nombre', { ascending: true });

      if (error) throw error;
      setPatients(data || []);
    } catch (error) {
      console.error('Error al cargar pacientes:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredPatients = patients.filter((patient) =>
    patient.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.telefono.includes(searchTerm)
  );

  const handleSelectPatient = async (patient: Patient) => {
    setSelectedPatient(patient);
    setShowPatientList(false);
    setSearchTerm('');
    try {
      setLoadingRecords(true);
      const rec = await getPatientClinicalRecord(patient.id_cliente);
      setClinicalRecord(rec);
    } catch (err) {
      console.error('Error cargando notas clínicas:', err);
    } finally {
      setLoadingRecords(false);
    }
  };

  const handleAddRecord = async () => {
    if (!selectedPatient || !newRecord.diagnostico.trim() || !newRecord.tratamiento_realizado.trim()) return;

    try {
      setSavingRecord(true);
      const note = await addClinicalNote(selectedPatient.id_cliente, {
        doctor_nombre: newRecord.doctor,
        motivo_consulta: newRecord.motivo_consulta,
        diagnostico: newRecord.diagnostico,
        tratamiento_realizado: newRecord.tratamiento_realizado,
        prescripcion: newRecord.prescripcion || undefined,
      });

      if (note && clinicalRecord) {
        setClinicalRecord({
          ...clinicalRecord,
          evolutivos: [note, ...clinicalRecord.evolutivos],
        });
      }

      setNewRecord({
        type: 'Revisión y Tratamiento',
        motivo_consulta: 'Revisión periódica',
        diagnostico: '',
        tratamiento_realizado: '',
        doctor: 'Dra. García (Odontología)',
        prescripcion: '',
      });
      setShowAddModal(false);
    } catch (err) {
      console.error('Error guardando nota clínica:', err);
    } finally {
      setSavingRecord(false);
    }
  };

  const medicalAlerts = clinicalRecord?.alertas;
  const hasAlergias = (medicalAlerts?.alergias || []).length > 0;

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
            Historial Médico y Evolutivos Clínicos
          </h1>
          <p className="text-xs sm:text-sm text-gray-600">
            Consulta y registra notas médicas inmutables con firma de doctor y persistencia en tiempo real
          </p>
        </div>

        {selectedPatient && (
          <button
            onClick={() => setShow360Drawer(true)}
            className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs sm:text-sm font-bold transition-all shadow-xs flex items-center gap-2 cursor-pointer self-start sm:self-auto"
          >
            <i className="ri-user-heart-line text-base"></i>
            <span>Abrir Ficha 360° (Odontograma & Facturas)</span>
          </button>
        )}
      </div>

      {/* Buscador de Pacientes */}
      <div className="bg-white rounded-2xl shadow-xs border border-gray-200 p-4 sm:p-6">
        <label className="block text-xs font-bold text-gray-700 mb-2">
          Buscar Paciente en Base de Datos
        </label>
        <div className="relative">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setShowPatientList(true);
            }}
            onFocus={() => setShowPatientList(true)}
            placeholder="Buscar por nombre, teléfono..."
            className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-teal-500 focus:border-transparent font-medium"
          />
          <i className="ri-search-line absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg"></i>

          {/* Lista desplegable de Pacientes */}
          {showPatientList && searchTerm && (
            <div className="absolute z-20 w-full mt-2 bg-white border border-gray-200 rounded-xl shadow-xl max-h-80 overflow-y-auto divide-y divide-gray-100">
              {loading ? (
                <div className="p-4 text-center text-gray-500">
                  <i className="ri-loader-4-line animate-spin text-xl"></i>
                  <p className="text-xs mt-2">Cargando pacientes...</p>
                </div>
              ) : filteredPatients.length > 0 ? (
                filteredPatients.map((patient) => (
                  <button
                    key={patient.id_cliente}
                    onClick={() => handleSelectPatient(patient)}
                    className="w-full px-4 py-3 text-left hover:bg-slate-50 transition-colors flex items-center justify-between cursor-pointer"
                  >
                    <div>
                      <div className="font-bold text-gray-900 text-sm">{patient.nombre}</div>
                      <div className="text-xs text-gray-500">{patient.telefono}</div>
                    </div>
                    <span className="text-xs text-teal-600 font-semibold">Seleccionar →</span>
                  </button>
                ))
              ) : (
                <div className="p-6 text-center text-gray-500">
                  <i className="ri-user-search-line text-2xl mb-1 text-gray-400"></i>
                  <p className="text-xs font-medium">No se encontraron pacientes</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Información y Evolutivos del Paciente Seleccionado */}
      {selectedPatient ? (
        <>
          <div className="bg-white rounded-2xl shadow-xs border border-gray-200 p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
              <div className="flex items-center gap-3.5">
                <div className="w-14 h-14 bg-teal-50 text-teal-700 border border-teal-200 rounded-2xl flex items-center justify-center font-extrabold text-xl shadow-2xs flex-shrink-0">
                  {selectedPatient.nombre ? selectedPatient.nombre.charAt(0).toUpperCase() : 'P'}
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-lg sm:text-xl font-bold text-gray-900">
                      {selectedPatient.nombre}
                    </h2>
                    <span className="text-xs px-2 py-0.5 rounded-md font-semibold bg-slate-100 text-slate-700">
                      ID #{selectedPatient.id_cliente}
                    </span>
                    {hasAlergias && (
                      <span className="text-xs font-bold px-2 py-0.5 rounded bg-rose-100 text-rose-700 border border-rose-300 animate-pulse">
                        ⚠️ Alergias registradas
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Tel: {selectedPatient.telefono} · Registrado el{' '}
                    {new Date(selectedPatient.created_at).toLocaleDateString('es-ES')}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShow360Drawer(true)}
                  className="px-3 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-xs font-bold transition-all shadow-2xs flex items-center gap-1 cursor-pointer"
                >
                  <i className="ri-user-heart-line text-sm text-teal-600"></i>
                  <span>Ficha 360° / Facturas</span>
                </button>
                <button
                  onClick={() => setSelectedPatient(null)}
                  className="w-8 h-8 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 flex items-center justify-center transition-colors cursor-pointer"
                  title="Cerrar selección"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
            </div>

            {/* Alertas Médicas Destacadas */}
            {hasAlergias && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900 flex items-center gap-2 font-medium mb-4">
                <i className="ri-alarm-warning-line text-rose-600 text-lg flex-shrink-0"></i>
                <span>
                  <strong>ALERGIAS DEL PACIENTE:</strong> {medicalAlerts?.alergias.join(', ')}
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-100">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <p className="text-[11px] font-bold text-gray-500 uppercase">Evolutivos Guardados</p>
                <p className="text-base font-extrabold text-gray-900 mt-0.5">
                  {clinicalRecord?.evolutivos.length || 0} notas
                </p>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <p className="text-[11px] font-bold text-gray-500 uppercase">Patologías / Alergias</p>
                <p className="text-base font-extrabold text-gray-900 mt-0.5">
                  {(medicalAlerts?.alergias.length || 0) + (medicalAlerts?.enfermedades.length || 0)} registradas
                </p>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <p className="text-[11px] font-bold text-gray-500 uppercase">Exploración Clínica</p>
                <p className="text-base font-extrabold text-teal-700 mt-0.5">
                  {Object.keys(clinicalRecord?.odontograma || {}).length > 0
                    ? `${Object.keys(clinicalRecord?.odontograma || {}).length} piezas dentales`
                    : `${clinicalRecord?.zonas_corporales.length || 0} zonas estéticas/fisio`}
                </p>
              </div>
            </div>
          </div>

          {/* Historial Médico Cronológico */}
          <div className="bg-white rounded-2xl shadow-xs border border-gray-200 overflow-hidden">
            <div className="p-4 sm:p-6 border-b border-gray-200 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-gray-900">
                  Notas de Evolución Médica
                </h3>
                <p className="text-xs text-gray-500">
                  Registro cronológico persistido en Supabase
                </p>
              </div>

              <button
                onClick={() => setShowAddModal(true)}
                className="px-3.5 py-2 bg-teal-600 text-white rounded-xl text-xs font-bold hover:bg-teal-700 transition-colors whitespace-nowrap flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <i className="ri-add-line text-sm"></i>
                <span>Añadir Registro</span>
              </button>
            </div>

            <div className="p-4 sm:p-6">
              {loadingRecords ? (
                <div className="flex flex-col items-center justify-center py-12 gap-2">
                  <div className="animate-spin rounded-full h-7 w-7 border-b-2 border-teal-600"></div>
                  <p className="text-xs text-gray-400">Cargando expediente...</p>
                </div>
              ) : (clinicalRecord?.evolutivos || []).length > 0 ? (
                <div className="space-y-4">
                  {clinicalRecord?.evolutivos.map((record) => (
                    <div
                      key={record.id}
                      className="border border-gray-200 rounded-xl p-4 sm:p-5 hover:border-teal-300 transition-all bg-slate-50/40"
                    >
                      <div className="flex items-start justify-between gap-3 mb-2.5 pb-2.5 border-b border-slate-100">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 bg-teal-100 text-teal-700 rounded-xl flex items-center justify-center text-lg flex-shrink-0">
                            <i className="ri-medicine-bottle-line"></i>
                          </div>
                          <div>
                            <h4 className="font-bold text-sm text-gray-900">
                              {record.motivo_consulta}
                            </h4>
                            <p className="text-xs text-gray-500">
                              {new Date(record.fecha).toLocaleDateString('es-ES', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </p>
                          </div>
                        </div>

                        <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700">
                          {record.doctor_nombre}
                        </span>
                      </div>

                      <div className="space-y-2 text-xs text-gray-700">
                        <div>
                          <strong className="text-gray-900 block mb-0.5">Diagnóstico:</strong>
                          <p className="bg-white p-2.5 rounded-lg border border-gray-100">
                            {record.diagnostico}
                          </p>
                        </div>
                        <div>
                          <strong className="text-gray-900 block mb-0.5">Tratamiento Realizado:</strong>
                          <p className="bg-teal-50/60 p-2.5 rounded-lg border border-teal-100 text-teal-950 font-medium">
                            {record.tratamiento_realizado}
                          </p>
                        </div>
                        {record.prescripcion && (
                          <div>
                            <strong className="text-gray-900 block mb-0.5">Prescripción:</strong>
                            <p className="bg-amber-50 p-2 rounded-lg border border-amber-200 text-amber-900">
                              💊 {record.prescripcion}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="w-14 h-14 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3 text-gray-400 text-2xl">
                    <i className="ri-file-list-line"></i>
                  </div>
                  <h3 className="text-base font-bold text-gray-900 mb-1">Sin registros médicos</h3>
                  <p className="text-xs text-gray-500 mb-4 max-w-sm mx-auto">
                    Este paciente aún no tiene notas clínicas guardadas.
                  </p>
                  <button
                    onClick={() => setShowAddModal(true)}
                    className="px-4 py-2 bg-teal-600 text-white rounded-xl text-xs font-bold hover:bg-teal-700 shadow-xs cursor-pointer"
                  >
                    + Agregar Primer Registro
                  </button>
                </div>
              )}
            </div>
          </div>
        </>
      ) : (
        <div className="bg-white rounded-2xl shadow-xs border border-gray-200 p-12 text-center">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3 text-slate-400 text-2xl">
            <i className="ri-user-search-line"></i>
          </div>
          <h3 className="text-base font-bold text-gray-900 mb-1">Selecciona un paciente</h3>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">
            Utiliza el buscador superior para acceder a su expediente clínico persistente, odontograma y facturas.
          </p>
        </div>
      )}

      {/* Modal Agregar Registro */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-200">
            <div className="p-5 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white">
              <h3 className="text-base font-bold text-gray-900">
                Añadir Registro Clínico Inmutable
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg"
              >
                <i className="ri-close-line text-xl"></i>
              </button>
            </div>

            <div className="p-5 space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Médico Responsable</label>
                <input
                  type="text"
                  value={newRecord.doctor}
                  onChange={(e) => setNewRecord({ ...newRecord, doctor: e.target.value })}
                  placeholder="Dra. García (Odontología)"
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-teal-500 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Motivo de Consulta</label>
                <input
                  type="text"
                  value={newRecord.motivo_consulta}
                  onChange={(e) => setNewRecord({ ...newRecord, motivo_consulta: e.target.value })}
                  placeholder="Ej: Dolor pieza 26, Sesión 3 Depilación Láser..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-teal-500 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Diagnóstico Clínico</label>
                <textarea
                  value={newRecord.diagnostico}
                  onChange={(e) => setNewRecord({ ...newRecord, diagnostico: e.target.value })}
                  rows={2}
                  placeholder="Diagnóstico emitido tras la exploración..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-teal-500 resize-none font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Tratamiento Realizado</label>
                <textarea
                  value={newRecord.tratamiento_realizado}
                  onChange={(e) => setNewRecord({ ...newRecord, tratamiento_realizado: e.target.value })}
                  rows={3}
                  placeholder="Procedimientos, anestesia, biomateriales o pautas aplicadas..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-teal-500 resize-none font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Prescripción / Medicación (Opcional)</label>
                <input
                  type="text"
                  value={newRecord.prescripcion}
                  onChange={(e) => setNewRecord({ ...newRecord, prescripcion: e.target.value })}
                  placeholder="Pauta antibiótica / analgésica recomendada..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-teal-500 font-medium"
                />
              </div>
            </div>

            <div className="p-4 border-t border-gray-200 flex gap-2 justify-end bg-slate-50 rounded-b-2xl">
              <button
                onClick={() => setShowAddModal(false)}
                className="px-3 py-2 border border-gray-300 text-gray-700 rounded-xl text-xs font-medium hover:bg-gray-100"
              >
                Cancelar
              </button>
              <button
                onClick={handleAddRecord}
                disabled={savingRecord || !newRecord.diagnostico || !newRecord.tratamiento_realizado}
                className="px-4 py-2 bg-teal-600 text-white rounded-xl text-xs font-bold hover:bg-teal-700 disabled:opacity-50 flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <span>{savingRecord ? 'Guardando en BD...' : 'Guardar en Base de Datos'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Drawer 360° Completo */}
      {show360Drawer && selectedPatient && (
        <Patient360Drawer
          patient={selectedPatient}
          onClose={() => setShow360Drawer(false)}
          onPatientUpdated={() => handleSelectPatient(selectedPatient)}
        />
      )}
    </div>
  );
}