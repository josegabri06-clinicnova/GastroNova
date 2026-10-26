import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';
import Patient360Drawer from './components/Patient360Drawer';

interface Paciente {
  id_cliente: number;
  nombre: string;
  telefono: string;
  id_clinica: number;
  created_at: string;
  updated_at: string;
}

export default function PacientesPage() {
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPaciente, setEditingPaciente] = useState<Paciente | null>(null);
  const [selectedPatient360, setSelectedPatient360] = useState<Paciente | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const [formData, setFormData] = useState({
    nombre: '',
    telefono: ''
  });

  useEffect(() => {
    cargarPacientes();
  }, []);

  const cargarPacientes = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('clientes')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPacientes(data || []);
    } catch (error) {
      console.error('Error al cargar pacientes:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredPacientes = pacientes.filter(paciente => {
    const matchesSearch = 
      paciente.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      paciente.telefono.includes(searchTerm);
    
    return matchesSearch;
  });

  const totalPages = Math.ceil(filteredPacientes.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedPacientes = filteredPacientes.slice(startIndex, startIndex + itemsPerPage);

  const handleOpenModal = (paciente?: Paciente) => {
    if (paciente) {
      setEditingPaciente(paciente);
      setFormData({
        nombre: paciente.nombre,
        telefono: paciente.telefono
      });
    } else {
      setEditingPaciente(null);
      setFormData({
        nombre: '',
        telefono: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingPaciente(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingPaciente) {
        const { error } = await supabase
          .from('clientes')
          .update({
            nombre: formData.nombre,
            telefono: formData.telefono,
            updated_at: new Date().toISOString()
          })
          .eq('id_cliente', editingPaciente.id_cliente);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('clientes')
          .insert([{
            nombre: formData.nombre,
            telefono: formData.telefono,
            id_clinica: 1
          }]);

        if (error) throw error;
      }

      await cargarPacientes();
      handleCloseModal();
    } catch (error) {
      console.error('Error al guardar paciente:', error);
      alert('Error al guardar el paciente. Por favor, intenta de nuevo.');
    }
  };

  const formatearFecha = (fecha: string) => {
    return new Date(fecha).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="p-6 lg:p-8 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-sky-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando pacientes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-8">
      <div className="mb-6 lg:mb-8">
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">Gestión de Pacientes</h1>
        <p className="text-sm lg:text-base text-gray-600">Administra la información de tus pacientes</p>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 lg:p-6 mb-6">
        <div className="flex flex-col lg:flex-row gap-3 lg:gap-4 mb-4 lg:mb-6">
          <div className="flex-1 relative">
            <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg"></i>
            <input
              type="text"
              placeholder="Buscar por nombre o teléfono..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent text-sm"
            />
          </div>
          
          <button
            onClick={() => handleOpenModal()}
            className="px-6 py-2.5 bg-sky-500 text-white rounded-lg hover:bg-sky-600 transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer min-h-[44px]"
          >
            <i className="ri-add-line text-lg"></i>
            <span className="hidden sm:inline">Nuevo Paciente</span>
            <span className="sm:hidden">Nuevo</span>
          </button>
        </div>

        <div className="text-sm text-gray-600 mb-4">
          Mostrando {paginatedPacientes.length} de {filteredPacientes.length} pacientes
        </div>

        {/* Vista de tabla para desktop */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Paciente</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Teléfono</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Fecha de Registro</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Última Actualización</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {paginatedPacientes.map((paciente) => (
                <tr key={paciente.id_cliente} className="border-b border-gray-100 hover:bg-slate-50 transition-colors">
                  <td className="py-4 px-4 cursor-pointer" onClick={() => setSelectedPatient360(paciente)}>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center font-bold text-sm border border-teal-200 shadow-2xs">
                        {paciente.nombre ? paciente.nombre.charAt(0).toUpperCase() : 'P'}
                      </div>
                      <div>
                        <div className="font-bold text-gray-900 text-sm hover:text-teal-600 transition-colors flex items-center gap-1.5">
                          <span>{paciente.nombre}</span>
                          <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded bg-teal-100 text-teal-800">
                            Ficha 360°
                          </span>
                        </div>
                        <div className="text-xs text-gray-500">ID: #{paciente.id_cliente}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="text-sm font-medium text-gray-900">{paciente.telefono}</div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="text-sm text-gray-600">{formatearFecha(paciente.created_at)}</div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="text-sm text-gray-600">{formatearFecha(paciente.updated_at)}</div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setSelectedPatient360(paciente)}
                        className="px-2.5 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-xs font-bold transition-all shadow-2xs flex items-center gap-1 cursor-pointer"
                        title="Abrir Ficha 360°: Odontograma, Historial Clínico, Facturas y Documentos"
                      >
                        <i className="ri-user-heart-line text-sm text-teal-600"></i>
                        <span>Ficha 360°</span>
                      </button>

                      <button
                        onClick={() => handleOpenModal(paciente)}
                        className="w-8 h-8 flex items-center justify-center text-gray-600 hover:text-sky-600 hover:bg-sky-50 rounded-lg transition-colors cursor-pointer"
                        title="Editar datos de contacto"
                      >
                        <i className="ri-edit-line text-lg"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Vista de tarjetas para móvil */}
        <div className="md:hidden space-y-3">
          {paginatedPacientes.map((paciente) => (
            <div
              key={paciente.id_cliente}
              className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start gap-3 mb-3">
                <div className="w-12 h-12 rounded-full bg-sky-100 flex items-center justify-center flex-shrink-0">
                  <i className="ri-user-line text-sky-600 text-xl"></i>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 text-base truncate">
                    {paciente.nombre}
                  </h3>
                  <p className="text-sm text-gray-500">ID: {paciente.id_cliente}</p>
                </div>
                <button
                  onClick={() => handleOpenModal(paciente)}
                  className="w-11 h-11 flex items-center justify-center text-gray-600 hover:text-sky-600 hover:bg-sky-50 rounded-lg transition-colors cursor-pointer flex-shrink-0"
                  title="Editar"
                >
                  <i className="ri-edit-line text-xl"></i>
                </button>
              </div>
              
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-gray-700">
                  <i className="ri-phone-line text-gray-400"></i>
                  <span>{paciente.telefono}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <i className="ri-calendar-line text-gray-400"></i>
                  <span>Registro: {formatearFecha(paciente.created_at)}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <i className="ri-time-line text-gray-400"></i>
                  <span>Actualizado: {formatearFecha(paciente.updated_at)}</span>
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-2">
                <button
                  onClick={() => setSelectedPatient360(paciente)}
                  className="flex-1 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <i className="ri-user-heart-line text-sm"></i>
                  <span>Ver Ficha 360° / Facturas</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        {paginatedPacientes.length === 0 && (
          <div className="text-center py-12">
            <i className="ri-user-search-line text-6xl text-gray-300 mb-4"></i>
            <p className="text-gray-500 text-lg">No se encontraron pacientes</p>
            <p className="text-gray-400 text-sm mt-2">
              {searchTerm ? 'Intenta con otros términos de búsqueda' : 'Comienza agregando tu primer paciente'}
            </p>
          </div>
        )}

        {/* Paginación adaptada a móvil */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200">
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="px-4 py-2.5 text-sm text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap min-h-[44px] flex items-center gap-1"
            >
              <i className="ri-arrow-left-s-line"></i>
              <span className="hidden sm:inline">Anterior</span>
            </button>
            
            {/* Páginas en desktop */}
            <div className="hidden sm:flex items-center gap-2">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`w-10 h-10 flex items-center justify-center rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    currentPage === page
                      ? 'bg-sky-500 text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {page}
                </button>
              ))}
            </div>

            {/* Indicador de página en móvil */}
            <div className="sm:hidden text-sm text-gray-600 font-medium">
              Página {currentPage} de {totalPages}
            </div>

            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="px-4 py-2.5 text-sm text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap min-h-[44px] flex items-center gap-1"
            >
              <span className="hidden sm:inline">Siguiente</span>
              <i className="ri-arrow-right-s-line"></i>
            </button>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">
                {editingPaciente ? 'Editar Paciente' : 'Nuevo Paciente'}
              </h2>
              <button
                onClick={handleCloseModal}
                className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
              >
                <i className="ri-close-line text-xl"></i>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nombre <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.nombre}
                    onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent text-sm min-h-[44px]"
                    placeholder="Nombre completo del paciente"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Teléfono <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.telefono}
                    onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent text-sm min-h-[44px]"
                    placeholder="+34 600 000 000"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer whitespace-nowrap min-h-[44px]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-sm font-medium text-white bg-sky-500 rounded-lg hover:bg-sky-600 transition-colors cursor-pointer whitespace-nowrap min-h-[44px]"
                >
                  {editingPaciente ? 'Guardar Cambios' : 'Crear Paciente'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Drawer Ficha 360° Completa del Paciente */}
      {selectedPatient360 && (
        <Patient360Drawer
          patient={selectedPatient360}
          onClose={() => setSelectedPatient360(null)}
          onPatientUpdated={cargarPacientes}
        />
      )}
    </div>
  );
}
