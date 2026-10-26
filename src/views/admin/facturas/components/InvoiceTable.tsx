import { useState, useEffect } from 'react';
import { supabase } from '../../../../lib/supabase';

const triggerDownload = (url: string, filename: string) => {
  const downloadUrl = `${url}${url.includes('?') ? '&' : '?'}download=${encodeURIComponent(filename)}`;
  const a = document.createElement('a');
  a.href = downloadUrl;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
};

interface Invoice {
  id: string;
  paciente: string;
  fecha: string;
  iva: number;
  total: number;
  estado: string;
  pdfUrl?: string | null;
  _originalId?: number;
}

interface InvoiceTableProps {
  facturas: Invoice[];
  onViewDetail: (factura: Invoice) => void;
  onChangeStatus: (factura: Invoice) => void;
  onDelete: (factura: Invoice) => void;
  onSelectionChange?: (selectedIds: number[]) => void;
}

export default function InvoiceTable({ facturas, onViewDetail, onChangeStatus, onDelete, onSelectionChange }: InvoiceTableProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());

  const totalPages = Math.ceil(facturas.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentFacturas = facturas.slice(startIndex, endIndex);

  // Notificar al padre cuando cambia la selección
  useEffect(() => {
    onSelectionChange?.(Array.from(selectedIds));
  }, [selectedIds, onSelectionChange]);

  // Limpiar selección cuando cambian las facturas (ej: tras eliminar)
  useEffect(() => {
    setSelectedIds(new Set());
  }, [facturas.length]);

  const currentPageOriginalIds = currentFacturas
    .map(f => (f as any)._originalId as number)
    .filter(Boolean);

  const allCurrentSelected =
    currentPageOriginalIds.length > 0 &&
    currentPageOriginalIds.every(id => selectedIds.has(id));

  const someCurrentSelected =
    currentPageOriginalIds.some(id => selectedIds.has(id)) && !allCurrentSelected;

  const handleSelectAll = () => {
    if (allCurrentSelected) {
      setSelectedIds(prev => {
        const next = new Set(prev);
        currentPageOriginalIds.forEach(id => next.delete(id));
        return next;
      });
    } else {
      setSelectedIds(prev => {
        const next = new Set(prev);
        currentPageOriginalIds.forEach(id => next.add(id));
        return next;
      });
    }
  };

  const handleSelectOne = (originalId: number) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(originalId)) {
        next.delete(originalId);
      } else {
        next.add(originalId);
      }
      return next;
    });
  };

  const getStatusColor = (status: string) => {
    const statusLower = status.toLowerCase();
    switch (statusLower) {
      case 'pagada': return 'bg-green-100 text-green-700 border-green-200';
      case 'emitida': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'cancelada': return 'bg-red-100 text-red-700 border-red-200';
      case 'borrador': return 'bg-gray-100 text-gray-700 border-gray-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getStatusBadge = (status: string) => {
    const statusLower = status.toLowerCase();
    switch (statusLower) {
      case 'pagada': return { color: 'bg-green-100 text-green-700', icon: 'ri-checkbox-circle-fill', label: 'Pagada' };
      case 'emitida': return { color: 'bg-blue-100 text-blue-700', icon: 'ri-file-text-fill', label: 'Emitida' };
      case 'cancelada': return { color: 'bg-red-100 text-red-700', icon: 'ri-close-circle-fill', label: 'Cancelada' };
      case 'borrador': return { color: 'bg-gray-100 text-gray-700', icon: 'ri-draft-fill', label: 'Borrador' };
      default: return { color: 'bg-gray-100 text-gray-700', icon: 'ri-file-line', label: status };
    }
  };

  const handleStatusChange = async (factura: Invoice, newStatus: string) => {
    const originalId = (factura as any)._originalId;
    if (!originalId) return;

    setUpdatingStatus(factura.id);
    try {
      const { error } = await supabase
        .from('facturas')
        .update({ estado: newStatus, updated_at: new Date().toISOString() })
        .eq('id_factura', originalId);

      if (error) throw error;
      window.location.reload();
    } catch (error) {
      console.error('Error al actualizar estado:', error);
    } finally {
      setUpdatingStatus(null);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      {/* Vista de tabla para desktop */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 w-10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <input
                    type="checkbox"
                    checked={allCurrentSelected}
                    ref={el => { if (el) el.indeterminate = someCurrentSelected; }}
                    onChange={handleSelectAll}
                    className="w-4 h-4 rounded border-gray-300 text-teal-600 cursor-pointer accent-teal-600"
                    title="Seleccionar todos"
                  />
                </div>
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nº Factura</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Paciente</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden lg:table-cell">Fecha</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden lg:table-cell">IVA</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
              <th className="sticky right-0 bg-gray-50 px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider border-l border-gray-200 shadow-[-4px_0_8px_-2px_rgba(0,0,0,0.06)]">Acciones</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {currentFacturas.map((factura) => {
              const originalId = (factura as any)._originalId as number;
              const isSelected = selectedIds.has(originalId);
              return (
                <tr
                  key={factura.id}
                  className={`hover:bg-gray-50 transition-colors ${isSelected ? 'bg-teal-50' : ''}`}
                >
                  <td className="px-4 py-4 w-10">
                    <div className="w-5 h-5 flex items-center justify-center">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleSelectOne(originalId)}
                        className="w-4 h-4 rounded border-gray-300 text-teal-600 cursor-pointer accent-teal-600"
                      />
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{factura.id}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{factura.paciente}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 hidden lg:table-cell">
                    {new Date(factura.fecha).toLocaleDateString('es-ES')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                    {factura.total.toFixed(2)} €
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 hidden lg:table-cell">
                    {factura.iva.toFixed(2)} €
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <select
                      value={factura.estado.toLowerCase()}
                      onChange={(e) => handleStatusChange(factura, e.target.value)}
                      disabled={updatingStatus === factura.id}
                      className={`text-xs font-medium px-3 py-1.5 rounded-full border cursor-pointer transition-all ${getStatusColor(factura.estado)} ${
                        updatingStatus === factura.id ? 'opacity-50 cursor-wait' : 'hover:shadow-sm'
                      }`}
                    >
                      <option value="borrador">Borrador</option>
                      <option value="emitida">Emitida</option>
                      <option value="pagada">Pagada</option>
                      <option value="cancelada">Cancelada</option>
                    </select>
                  </td>
                  <td className={`sticky right-0 px-4 py-4 whitespace-nowrap text-right text-sm font-medium border-l border-gray-200 shadow-[-4px_0_8px_-2px_rgba(0,0,0,0.06)] ${isSelected ? 'bg-teal-50' : 'bg-white'}`}>
                    <button
                      onClick={() => factura.pdfUrl ? window.open(factura.pdfUrl, '_blank', 'noopener,noreferrer') : undefined}
                      className={`mr-3 ${factura.pdfUrl ? 'text-gray-500 hover:text-gray-800 cursor-pointer' : 'text-gray-300 cursor-not-allowed'}`}
                      title={factura.pdfUrl ? 'Ver factura' : 'PDF no disponible'}
                    >
                      <i className="ri-eye-line text-lg"></i>
                    </button>
                    {factura.pdfUrl ? (
                      <button
                        onClick={() => triggerDownload(factura.pdfUrl!, `${factura.id}.pdf`)}
                        className="text-gray-500 hover:text-gray-800 mr-3 cursor-pointer"
                        title="Descargar PDF"
                      >
                        <i className="ri-download-line text-lg"></i>
                      </button>
                    ) : (
                      <button
                        disabled
                        className="text-gray-300 mr-3 cursor-not-allowed"
                        title="PDF no disponible"
                      >
                        <i className="ri-download-line text-lg"></i>
                      </button>
                    )}
                    <button
                      onClick={() => onDelete(factura)}
                      className="text-red-400 hover:text-red-600 cursor-pointer"
                      title="Eliminar factura"
                    >
                      <i className="ri-delete-bin-line text-lg"></i>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Vista de tarjetas para móvil */}
      <div className="md:hidden p-4 space-y-3">
        {currentFacturas.map((factura) => {
          const originalId = (factura as any)._originalId as number;
          const isSelected = selectedIds.has(originalId);
          const statusBadge = getStatusBadge(factura.estado);
          
          return (
            <div
              key={factura.id}
              className={`border rounded-lg p-4 transition-all ${
                isSelected ? 'bg-teal-50 border-teal-300' : 'bg-white border-gray-200 hover:shadow-md'
              }`}
            >
              <div className="flex items-start gap-3 mb-3">
                <div className="w-11 h-11 flex items-center justify-center flex-shrink-0 pt-1">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => handleSelectOne(originalId)}
                    className="w-5 h-5 rounded border-gray-300 text-teal-600 cursor-pointer accent-teal-600"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 text-base mb-1">
                    Factura {factura.id}
                  </h3>
                  <p className="text-sm text-gray-600 truncate">{factura.paciente}</p>
                </div>
                <div className="flex gap-1 flex-shrink-0">
                  <button
                    onClick={() => factura.pdfUrl ? window.open(factura.pdfUrl, '_blank', 'noopener,noreferrer') : onViewDetail(factura)}
                    className="w-11 h-11 flex items-center justify-center text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                    title={factura.pdfUrl ? 'Ver PDF' : 'Ver detalle'}
                  >
                    <i className="ri-eye-line text-xl"></i>
                  </button>
                  <button
                    onClick={() => onDelete(factura)}
                    className="w-11 h-11 flex items-center justify-center text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                    title="Eliminar"
                  >
                    <i className="ri-delete-bin-line text-xl"></i>
                  </button>
                </div>
              </div>
              
              <div className="space-y-2 text-sm mb-3">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 flex items-center gap-1">
                    <i className="ri-calendar-line text-gray-400"></i>
                    {new Date(factura.fecha).toLocaleDateString('es-ES')}
                  </span>
                  <span className="font-semibold text-gray-900 text-base">
                    {factura.total.toFixed(2)} €
                  </span>
                </div>
                <div className="flex items-center justify-between text-gray-600">
                  <span>IVA</span>
                  <span>{factura.iva.toFixed(2)} €</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                <span className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium ${statusBadge.color}`}>
                  <i className={statusBadge.icon}></i>
                  {statusBadge.label}
                </span>
                <button
                  onClick={() => onChangeStatus(factura)}
                  className="text-sm text-teal-600 hover:text-teal-700 font-medium cursor-pointer whitespace-nowrap"
                >
                  Cambiar estado
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Paginación adaptada a móvil */}
      {totalPages > 1 && (
        <div className="px-4 lg:px-6 py-4 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-sm text-gray-600 order-2 sm:order-1">
            Mostrando {startIndex + 1} - {Math.min(endIndex, facturas.length)} de {facturas.length}
          </div>
          <div className="flex items-center gap-2 order-1 sm:order-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="px-4 py-2.5 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap min-h-[44px] flex items-center gap-1"
            >
              <i className="ri-arrow-left-s-line"></i>
              <span className="hidden sm:inline">Anterior</span>
            </button>
            
            {/* Páginas en desktop */}
            <div className="hidden sm:flex gap-2">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`w-10 h-10 flex items-center justify-center border rounded-md text-sm font-medium cursor-pointer ${
                    currentPage === page
                      ? 'bg-teal-600 text-white border-teal-600'
                      : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {page}
                </button>
              ))}
            </div>

            {/* Indicador de página en móvil */}
            <div className="sm:hidden text-sm text-gray-600 font-medium px-3">
              {currentPage} / {totalPages}
            </div>

            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="px-4 py-2.5 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap min-h-[44px] flex items-center gap-1"
            >
              <span className="hidden sm:inline">Siguiente</span>
              <i className="ri-arrow-right-s-line"></i>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}