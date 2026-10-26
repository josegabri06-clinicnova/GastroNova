interface Invoice {
  id: string;
  paciente: string;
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
}

interface InvoiceDetailModalProps {
  factura: Invoice | null;
  onClose: () => void;
}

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

export default function InvoiceDetailModal({ factura, onClose }: InvoiceDetailModalProps) {
  if (!factura) return null;

  const getEstadoBadge = (estado: string) => {
    const styles = {
      'Borrador': 'bg-gray-100 text-gray-700',
      'Emitida': 'bg-blue-100 text-blue-700',
      'Pagada': 'bg-green-100 text-green-700',
      'Cancelada': 'bg-red-100 text-red-700'
    };
    return styles[estado as keyof typeof styles] || 'bg-gray-100 text-gray-700';
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end md:items-center justify-center z-50 p-0 md:p-4">
      <div className="bg-white rounded-t-2xl md:rounded-lg shadow-xl w-full md:max-w-2xl max-h-[95vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-4 md:px-6 py-4 flex items-center justify-between">
          <div className="min-w-0 flex-1">
            <h2 className="text-lg md:text-2xl font-bold text-gray-900 truncate">Detalle de Factura</h2>
            <p className="text-xs md:text-sm text-gray-600 mt-1 truncate">{factura.id}</p>
          </div>
          <button
            onClick={onClose}
            className="w-11 h-11 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors shrink-0 ml-2"
          >
            <i className="ri-close-line text-2xl"></i>
          </button>
        </div>

        {/* Content */}
        <div className="p-4 md:p-6 space-y-6">
          {/* Estado */}
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-600">Estado:</span>
            <span className={`px-4 py-2 inline-flex text-sm font-semibold rounded-full ${getEstadoBadge(factura.estado)}`}>
              {factura.estado}
            </span>
          </div>

          {/* Información del paciente */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Información del Paciente</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Nombre:</span>
                <span className="text-sm font-medium text-gray-900">{factura.paciente}</span>
              </div>
            </div>
          </div>

          {/* Fechas */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-600">Fecha de emisión</label>
              <p className="text-sm text-gray-900 mt-1">
                {new Date(factura.fecha).toLocaleDateString('es-ES', { 
                  day: '2-digit', 
                  month: 'long', 
                  year: 'numeric' 
                })}
              </p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-600">Fecha de vencimiento</label>
              <p className="text-sm text-gray-900 mt-1">
                {new Date(factura.fechaVencimiento).toLocaleDateString('es-ES', { 
                  day: '2-digit', 
                  month: 'long', 
                  year: 'numeric' 
                })}
              </p>
            </div>
          </div>

          {/* Concepto */}
          <div>
            <label className="text-sm font-medium text-gray-600">Concepto</label>
            <p className="text-sm text-gray-900 mt-1">{factura.concepto}</p>
          </div>

          {/* Desglose económico */}
          <div className="bg-blue-50 rounded-lg p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Desglose Económico</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Base imponible:</span>
                <span className="text-sm font-medium text-gray-900">{factura.baseImponible.toFixed(2)} €</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">IVA (21%):</span>
                <span className="text-sm font-medium text-gray-900">{factura.iva.toFixed(2)} €</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-blue-200">
                <span className="text-base font-semibold text-gray-900">Total:</span>
                <span className="text-base font-bold text-blue-600">{factura.total.toFixed(2)} €</span>
              </div>
            </div>
          </div>

          {/* Método de pago */}
          {factura.metodoPago && (
            <div>
              <label className="text-sm font-medium text-gray-600">Método de pago</label>
              <p className="text-sm text-gray-900 mt-1">{factura.metodoPago}</p>
            </div>
          )}

          {/* Notas */}
          {factura.notas && (
            <div>
              <label className="text-sm font-medium text-gray-600">Notas</label>
              <p className="text-sm text-gray-900 mt-1">{factura.notas}</p>
            </div>
          )}
        </div>

        {/* Footer - Sticky en móvil */}
        <div className="sticky bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 md:px-6 py-4 flex flex-col md:flex-row justify-end gap-3">
          <button
            onClick={onClose}
            className="w-full md:w-auto px-4 py-3 md:py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer whitespace-nowrap min-h-[44px]"
          >
            Cerrar
          </button>
          {factura?.pdfUrl ? (
            <>
              <a
                href={factura.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full md:w-auto px-4 py-3 md:py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 cursor-pointer whitespace-nowrap flex items-center justify-center gap-2 min-h-[44px]"
              >
                <i className="ri-external-link-line"></i>
                Ver PDF
              </a>
              <button
                onClick={() => triggerDownload(factura.pdfUrl!, `${factura.id}.pdf`)}
                className="w-full md:w-auto px-4 py-3 md:py-2 bg-teal-600 text-white rounded-lg text-sm font-medium hover:bg-teal-700 cursor-pointer whitespace-nowrap flex items-center justify-center gap-2 min-h-[44px]"
              >
                <i className="ri-download-line"></i>
                Descargar PDF
              </button>
            </>
          ) : (
            <button
              disabled
              className="w-full md:w-auto px-4 py-3 md:py-2 bg-gray-100 text-gray-400 rounded-lg text-sm font-medium cursor-not-allowed whitespace-nowrap flex items-center justify-center gap-2 min-h-[44px]"
            >
              <i className="ri-file-pdf-2-line"></i>
              PDF no disponible
            </button>
          )}
        </div>
      </div>
    </div>
  );
}