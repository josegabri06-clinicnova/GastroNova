import { useState, useMemo, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../../lib/supabase';
import InvoiceTable from './components/InvoiceTable';
import InvoiceDetailModal from './components/InvoiceDetailModal';
import ChangeStatusModal from './components/ChangeStatusModal';
import DeleteInvoiceModal from './components/DeleteInvoiceModal';
import SendToAdvisorModal from './components/SendToAdvisorModal';

interface Factura {
  id: string;
  paciente: string;
  pacienteId: number | null;
  fecha: string;
  fechaVencimiento: string;
  concepto: string;
  baseImponible: number;
  iva: number;
  total: number;
  estado: string;
  metodoPago: string | null;
  notas: string;
  pdfUrl?: string | null;
  _originalId?: number;
}

export default function Facturas() {
  const [facturas, setFacturas] = useState<Factura[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [estadoFilter, setEstadoFilter] = useState('Todos');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [selectedFactura, setSelectedFactura] = useState<any>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [showAdvisorModal, setShowAdvisorModal] = useState(false);

  // Selección múltiple
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [showBulkDeleteModal, setShowBulkDeleteModal] = useState(false);
  const [bulkDeleting, setBulkDeleting] = useState(false);
  const [bulkDeleteError, setBulkDeleteError] = useState<string | null>(null);

  // Cambio de estado masivo
  const [showBulkStatusModal, setShowBulkStatusModal] = useState(false);
  const [bulkStatus, setBulkStatus] = useState('Pagada');
  const [bulkUpdating, setBulkUpdating] = useState(false);
  const [bulkStatusError, setBulkStatusError] = useState<string | null>(null);

  useEffect(() => {
    fetchFacturas();
  }, []);

  const fetchFacturas = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('facturas')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const mappedFacturas: Factura[] = (data || []).map((f: any) => ({
        id: f.numero_factura || `FAC-${f.id_factura}`,
        paciente: f.cliente_nombre || '',
        pacienteId: null,
        fecha: f.fecha_emision || '',
        fechaVencimiento: f.fecha_vencimiento || '',
        concepto: f.concepto || '',
        baseImponible: parseFloat(f.base_imponible) || 0,
        iva: parseFloat(f.importe_iva) || 0,
        total: parseFloat(f.total) || 0,
        estado: f.estado || 'Borrador',
        metodoPago: f.metodo_pago,
        notas: f.notas || '',
        pdfUrl: f.pdf_url || null,
        _originalId: f.id_factura
      }));

      setFacturas(mappedFacturas);
    } catch (error) {
      console.error('Error al cargar facturas:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredFacturas = useMemo(() => {
    return facturas.filter(factura => {
      const matchSearch = factura.paciente.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         factura.id.toLowerCase().includes(searchTerm.toLowerCase());
      const matchEstado = estadoFilter === 'Todos' || factura.estado === estadoFilter;
      const matchDateStart = !dateRange.start || factura.fecha >= dateRange.start;
      const matchDateEnd = !dateRange.end || factura.fecha <= dateRange.end;
      return matchSearch && matchEstado && matchDateStart && matchDateEnd;
    });
  }, [facturas, searchTerm, estadoFilter, dateRange]);

  const stats = useMemo(() => {
    const total = facturas.reduce((sum, f) => sum + f.total, 0);
    const pagadas = facturas.filter(f => f.estado === 'Pagada').reduce((sum, f) => sum + f.total, 0);
    const pendientes = facturas.filter(f => f.estado === 'Emitida').reduce((sum, f) => sum + f.total, 0);
    const borradores = facturas.filter(f => f.estado === 'Borrador').length;
    return { total, pagadas, pendientes, borradores };
  }, [facturas]);

  const handleViewDetail = (factura: any) => {
    setSelectedFactura(factura);
    setShowDetailModal(true);
  };

  const handleChangeStatus = (factura: any) => {
    setSelectedFactura(factura);
    setShowStatusModal(true);
  };

  const handleSaveStatus = async (newStatus: string) => {
    if (selectedFactura) {
      const originalId = (selectedFactura as any)._originalId;
      if (originalId) {
        const { error } = await supabase
          .from('facturas')
          .update({ estado: newStatus, updated_at: new Date().toISOString() })
          .eq('id_factura', originalId);
        if (error) { console.error('Error al actualizar estado:', error); return; }
      }
      setFacturas(prev => prev.map(f =>
        f.id === selectedFactura.id ? { ...f, estado: newStatus } : f
      ));
    }
  };

  const handleDeleteClick = (factura: any) => {
    setSelectedFactura(factura);
    setDeleteError(null);
    setShowDeleteModal(true);
  };

  const deletePdfFromStorage = async (pdfUrl: string) => {
    try {
      const match = pdfUrl.match(/\/storage\/v1\/object\/public\/([^/]+)\/(.+?)(\?.*)?$/);
      if (!match) return;
      const bucket = match[1];
      const path = decodeURIComponent(match[2]);
      await supabase.storage.from(bucket).remove([path]);
    } catch (err) {
      console.warn('No se pudo eliminar el PDF del storage:', err);
    }
  };

  const handleConfirmDelete = async (factura: any) => {
    const originalId = factura._originalId;
    if (!originalId) { setDeleteError('No se pudo identificar la factura.'); return; }

    const { error } = await supabase
      .from('facturas')
      .delete()
      .eq('id_factura', originalId);

    if (error) {
      setDeleteError('Error al eliminar la factura. Inténtalo de nuevo.');
      return;
    }

    if (factura.pdfUrl) {
      await deletePdfFromStorage(factura.pdfUrl);
    }

    setFacturas(prev => prev.filter(f => (f as any)._originalId !== originalId));
    setSelectedIds(prev => prev.filter(id => id !== originalId));
    setShowDeleteModal(false);
    setSelectedFactura(null);
  };

  const handleSelectionChange = useCallback((ids: number[]) => {
    setSelectedIds(ids);
  }, []);

  const handleBulkDelete = async () => {
    setBulkDeleting(true);
    setBulkDeleteError(null);
    try {
      const facturasAEliminar = facturas.filter(f => selectedIds.includes((f as any)._originalId));

      const { error } = await supabase
        .from('facturas')
        .delete()
        .in('id_factura', selectedIds);

      if (error) throw error;

      // Eliminar PDFs del storage en paralelo
      const pdfUrls = facturasAEliminar.map(f => f.pdfUrl).filter(Boolean) as string[];
      await Promise.all(pdfUrls.map(url => deletePdfFromStorage(url)));

      setFacturas(prev => prev.filter(f => !selectedIds.includes((f as any)._originalId)));
      setSelectedIds([]);
      setShowBulkDeleteModal(false);
    } catch (error) {
      console.error('Error al eliminar facturas:', error);
      setBulkDeleteError('Error al eliminar las facturas. Inténtalo de nuevo.');
    } finally {
      setBulkDeleting(false);
    }
  };

  const handleBulkStatusChange = async () => {
    setBulkUpdating(true);
    setBulkStatusError(null);
    try {
      const { error } = await supabase
        .from('facturas')
        .update({ estado: bulkStatus, updated_at: new Date().toISOString() })
        .in('id_factura', selectedIds);

      if (error) throw error;

      setFacturas(prev =>
        prev.map(f =>
          selectedIds.includes((f as any)._originalId) ? { ...f, estado: bulkStatus } : f
        )
      );
      setSelectedIds([]);
      setShowBulkStatusModal(false);
    } catch (error) {
      console.error('Error al actualizar estado:', error);
      setBulkStatusError('Error al actualizar el estado. Inténtalo de nuevo.');
    } finally {
      setBulkUpdating(false);
    }
  };

  // Nombres de las facturas seleccionadas para el modal
  const selectedFacturasInfo = useMemo(() => {
    return facturas.filter(f => selectedIds.includes((f as any)._originalId));
  }, [facturas, selectedIds]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <i className="ri-loader-4-line text-4xl text-teal-600 animate-spin"></i>
          <p className="mt-4 text-gray-600">Cargando facturas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestión de Facturas</h1>
          <p className="text-gray-600 mt-1">Administra las facturas de tu clínica</p>
        </div>
        <div className="flex flex-col md:flex-row gap-2">
          <button
            onClick={() => setShowAdvisorModal(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 md:py-2 bg-white border border-teal-600 text-teal-600 rounded-lg hover:bg-teal-50 transition-colors font-medium text-sm cursor-pointer whitespace-nowrap min-h-[44px]"
          >
            <i className="ri-mail-send-line text-lg"></i>
            <span className="hidden md:inline">Enviar al asesor</span>
            <span className="md:hidden">Asesor</span>
          </button>
          <Link
            to="/admin/procesar-factura"
            className="inline-flex items-center justify-center gap-2 px-4 py-3 md:py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors font-medium text-sm cursor-pointer whitespace-nowrap min-h-[44px]"
          >
            <i className="ri-robot-line text-lg"></i>
            <span className="hidden md:inline">Procesar Factura IA</span>
            <span className="md:hidden">Procesar IA</span>
          </Link>
        </div>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3 md:p-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs md:text-sm text-gray-600 truncate">Total Facturado</p>
              <p className="text-lg md:text-2xl font-bold text-gray-900 mt-1 truncate">{stats.total.toFixed(2)} €</p>
            </div>
            <div className="w-10 h-10 md:w-12 md:h-12 bg-teal-100 rounded-lg flex items-center justify-center shrink-0">
              <i className="ri-money-euro-circle-line text-teal-600 text-xl md:text-2xl"></i>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3 md:p-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs md:text-sm text-gray-600 truncate">Cobrado</p>
              <p className="text-lg md:text-2xl font-bold text-green-600 mt-1 truncate">{stats.pagadas.toFixed(2)} €</p>
            </div>
            <div className="w-10 h-10 md:w-12 md:h-12 bg-green-100 rounded-lg flex items-center justify-center shrink-0">
              <i className="ri-checkbox-circle-line text-green-600 text-xl md:text-2xl"></i>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3 md:p-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs md:text-sm text-gray-600 truncate">Pendiente</p>
              <p className="text-lg md:text-2xl font-bold text-orange-600 mt-1 truncate">{stats.pendientes.toFixed(2)} €</p>
            </div>
            <div className="w-10 h-10 md:w-12 md:h-12 bg-orange-100 rounded-lg flex items-center justify-center shrink-0">
              <i className="ri-time-line text-orange-600 text-xl md:text-2xl"></i>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3 md:p-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs md:text-sm text-gray-600 truncate">Borradores</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{stats.borradores}</p>
            </div>
            <div className="w-10 h-10 md:w-12 md:h-12 bg-gray-100 rounded-lg flex items-center justify-center shrink-0">
              <i className="ri-draft-line text-gray-600 text-2xl md:text-2xl"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Filtros */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <div className="relative">
              <i className="ri-search-line absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
              <input
                type="text"
                placeholder="Buscar por paciente o número..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 md:py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm min-h-[44px]"
              />
            </div>
          </div>
          <div>
            <select
              value={estadoFilter}
              onChange={(e) => setEstadoFilter(e.target.value)}
              className="w-full px-4 py-3 md:py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm cursor-pointer min-h-[44px]"
            >
              <option value="Todos">Todos los estados</option>
              <option value="Borrador">Borrador</option>
              <option value="Emitida">Emitida</option>
              <option value="Pagada">Pagada</option>
              <option value="Cancelada">Cancelada</option>
            </select>
          </div>
          <div className="flex gap-2">
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
              className="flex-1 px-3 py-3 md:py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm min-h-[44px]"
            />
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
              className="flex-1 px-3 py-3 md:py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm min-h-[44px]"
            />
          </div>
        </div>
        {(searchTerm || estadoFilter !== 'Todos' || dateRange.start || dateRange.end) && (
          <div className="mt-3 flex justify-end">
            <button
              onClick={() => { setSearchTerm(''); setEstadoFilter('Todos'); setDateRange({ start: '', end: '' }); }}
              className="text-sm text-teal-600 hover:text-teal-800 font-medium cursor-pointer whitespace-nowrap min-h-[44px] flex items-center"
            >
              <i className="ri-close-circle-line mr-1"></i>
              Limpiar filtros
            </button>
          </div>
        )}
      </div>

      {/* Barra de acciones masivas */}
      {selectedIds.length > 0 && (
        <div className="bg-teal-50 border border-teal-200 rounded-lg px-4 md:px-5 py-3 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 animate-pulse-once">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 flex items-center justify-center bg-teal-100 rounded-full shrink-0">
              <i className="ri-checkbox-multiple-line text-teal-600 text-lg"></i>
            </div>
            <span className="text-sm font-semibold text-teal-800">
              {selectedIds.length} {selectedIds.length === 1 ? 'factura seleccionada' : 'facturas seleccionadas'}
            </span>
          </div>
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2 md:gap-3 w-full md:w-auto">
            <button
              onClick={() => setSelectedIds([])}
              className="text-sm text-teal-600 hover:text-teal-800 font-medium cursor-pointer whitespace-nowrap min-h-[44px] flex items-center justify-center md:justify-start"
            >
              <i className="ri-close-line mr-1"></i>
              Deseleccionar todo
            </button>
            <button
              onClick={() => { setBulkStatusError(null); setBulkStatus('Pagada'); setShowBulkStatusModal(true); }}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 md:py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors font-medium text-sm cursor-pointer whitespace-nowrap min-h-[44px]"
            >
              <i className="ri-refresh-line text-base"></i>
              Cambiar estado
            </button>
            <button
              onClick={() => { setBulkDeleteError(null); setShowBulkDeleteModal(true); }}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 md:py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium text-sm cursor-pointer whitespace-nowrap min-h-[44px]"
            >
              <i className="ri-delete-bin-line text-base"></i>
              <span className="hidden md:inline">Eliminar {selectedIds.length === 1 ? 'factura' : `${selectedIds.length} facturas`}</span>
              <span className="md:hidden">Eliminar ({selectedIds.length})</span>
            </button>
          </div>
        </div>
      )}

      {/* Tabla de facturas */}
      <InvoiceTable
        facturas={filteredFacturas}
        onViewDetail={handleViewDetail}
        onChangeStatus={handleChangeStatus}
        onDelete={handleDeleteClick}
        onSelectionChange={handleSelectionChange}
      />

      {/* Modales individuales */}
      {showDetailModal && (
        <InvoiceDetailModal
          factura={selectedFactura}
          onClose={() => { setShowDetailModal(false); setSelectedFactura(null); }}
        />
      )}
      {showStatusModal && (
        <ChangeStatusModal
          factura={selectedFactura}
          onClose={() => { setShowStatusModal(false); setSelectedFactura(null); }}
          onSave={handleSaveStatus}
        />
      )}
      {showDeleteModal && (
        <DeleteInvoiceModal
          factura={selectedFactura}
          onClose={() => { setShowDeleteModal(false); setSelectedFactura(null); setDeleteError(null); }}
          onConfirm={handleConfirmDelete}
        />
      )}

      {/* Modal cambio de estado masivo */}
      {showBulkStatusModal && (
        <div className="fixed inset-0 bg-black/50 flex items-end md:items-center justify-center z-50 p-0 md:p-4">
          <div className="bg-white rounded-t-2xl md:rounded-xl shadow-xl w-full md:max-w-md max-h-[95vh] overflow-y-auto">
            <div className="p-4 md:p-6">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 flex items-center justify-center bg-teal-100 rounded-full shrink-0">
                  <i className="ri-refresh-line text-teal-600 text-2xl"></i>
                </div>
                <div className="min-w-0">
                  <h3 className="text-lg font-bold text-gray-900">Cambiar estado en masa</h3>
                  <p className="text-sm text-gray-500 truncate">
                    {selectedIds.length} {selectedIds.length === 1 ? 'factura seleccionada' : 'facturas seleccionadas'}
                  </p>
                </div>
              </div>

              <p className="text-sm text-gray-700 mb-3">
                Selecciona el nuevo estado para las facturas marcadas:
              </p>

              {/* Selector de estado */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                {[
                  { value: 'Borrador', icon: 'ri-draft-line', color: 'border-gray-300 text-gray-700', active: 'border-gray-500 bg-gray-100 text-gray-800' },
                  { value: 'Emitida', icon: 'ri-send-plane-line', color: 'border-gray-300 text-gray-700', active: 'border-teal-500 bg-teal-50 text-teal-800' },
                  { value: 'Pagada', icon: 'ri-checkbox-circle-line', color: 'border-gray-300 text-gray-700', active: 'border-green-500 bg-green-50 text-green-800' },
                  { value: 'Cancelada', icon: 'ri-close-circle-line', color: 'border-gray-300 text-gray-700', active: 'border-red-400 bg-red-50 text-red-700' },
                ].map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => setBulkStatus(opt.value)}
                    className={`flex items-center gap-2 px-4 py-3 rounded-lg border-2 text-sm font-medium transition-all cursor-pointer whitespace-nowrap min-h-[56px] ${
                      bulkStatus === opt.value ? opt.active + ' border-2' : opt.color + ' hover:bg-gray-50'
                    }`}
                  >
                    <i className={`${opt.icon} text-base shrink-0`}></i>
                    <span className="truncate">{opt.value}</span>
                    {bulkStatus === opt.value && (
                      <i className="ri-check-line ml-auto text-base shrink-0"></i>
                    )}
                  </button>
                ))}
              </div>

              {/* Lista de facturas afectadas */}
              <div className="bg-gray-50 rounded-lg p-3 mb-4 max-h-36 overflow-y-auto space-y-1">
                {selectedFacturasInfo.map(f => (
                  <li key={f.id} className="text-sm text-gray-700 flex items-center gap-2 list-none">
                    <i className="ri-file-text-line text-gray-400 text-xs shrink-0"></i>
                    <span className="font-medium truncate">{f.id}</span>
                    <span className="text-gray-400 shrink-0">—</span>
                    <span className="truncate">{f.paciente}</span>
                  </li>
                ))}
              </div>

              {bulkStatusError && (
                <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2 mb-4">
                  <i className="ri-error-warning-line mr-1"></i>
                  {bulkStatusError}
                </p>
              )}

              <div className="flex flex-col md:flex-row gap-3 justify-end">
                <button
                  onClick={() => { setShowBulkStatusModal(false); setBulkStatusError(null); }}
                  disabled={bulkUpdating}
                  className="w-full md:w-auto px-4 py-3 md:py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer whitespace-nowrap disabled:opacity-50 min-h-[44px]"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleBulkStatusChange}
                  disabled={bulkUpdating}
                  className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-4 py-3 md:py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors text-sm font-medium cursor-pointer whitespace-nowrap disabled:opacity-70 min-h-[44px]"
                >
                  {bulkUpdating ? (
                    <><i className="ri-loader-4-line animate-spin"></i> Actualizando...</>
                  ) : (
                    <><i className="ri-refresh-line"></i> <span className="hidden md:inline">Aplicar estado: {bulkStatus}</span><span className="md:hidden">Aplicar</span></>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal eliminación masiva */}
      {showBulkDeleteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-end md:items-center justify-center z-50 p-0 md:p-4">
          <div className="bg-white rounded-t-2xl md:rounded-xl shadow-xl w-full md:max-w-md max-h-[95vh] overflow-y-auto">
            <div className="p-4 md:p-6">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 flex items-center justify-center bg-red-100 rounded-full shrink-0">
                  <i className="ri-delete-bin-line text-red-600 text-2xl"></i>
                </div>
                <div className="min-w-0">
                  <h3 className="text-lg font-bold text-gray-900">Eliminar facturas</h3>
                  <p className="text-sm text-gray-500">Esta acción no se puede deshacer</p>
                </div>
              </div>

              <p className="text-sm text-gray-700 mb-3">
                Vas a eliminar <span className="font-semibold text-red-600">{selectedIds.length} {selectedIds.length === 1 ? 'factura' : 'facturas'}</span> de forma permanente:
              </p>

              <ul className="bg-gray-50 rounded-lg p-3 mb-4 max-h-40 overflow-y-auto space-y-1">
                {selectedFacturasInfo.map(f => (
                  <li key={f.id} className="text-sm text-gray-700 flex items-center gap-2">
                    <i className="ri-file-text-line text-gray-400 text-xs shrink-0"></i>
                    <span className="font-medium truncate">{f.id}</span>
                    <span className="text-gray-400 shrink-0">—</span>
                    <span className="truncate">{f.paciente}</span>
                  </li>
                ))}
              </ul>

              {bulkDeleteError && (
                <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2 mb-4">
                  <i className="ri-error-warning-line mr-1"></i>
                  {bulkDeleteError}
                </p>
              )}

              <div className="flex flex-col md:flex-row gap-3 justify-end">
                <button
                  onClick={() => { setShowBulkDeleteModal(false); setBulkDeleteError(null); }}
                  disabled={bulkDeleting}
                  className="w-full md:w-auto px-4 py-3 md:py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer whitespace-nowrap disabled:opacity-50 min-h-[44px]"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleBulkDelete}
                  disabled={bulkDeleting}
                  className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-4 py-3 md:py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium cursor-pointer whitespace-nowrap disabled:opacity-70 min-h-[44px]"
                >
                  {bulkDeleting ? (
                    <><i className="ri-loader-4-line animate-spin"></i> Eliminando...</>
                  ) : (
                    <><i className="ri-delete-bin-line"></i> Confirmar eliminación</>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Enviar al asesor */}
      {showAdvisorModal && (
        <SendToAdvisorModal
          facturas={filteredFacturas}
          onClose={() => setShowAdvisorModal(false)}
        />
      )}
    </div>
  );
}
