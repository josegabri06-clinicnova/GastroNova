import { useState } from 'react';

interface Invoice {
  id: string;
  paciente: string;
  total: number;
  _originalId?: number;
}

interface DeleteInvoiceModalProps {
  factura: Invoice | null;
  onClose: () => void;
  onConfirm: (factura: Invoice) => Promise<void>;
}

export default function DeleteInvoiceModal({ factura, onClose, onConfirm }: DeleteInvoiceModalProps) {
  const [loading, setLoading] = useState(false);

  if (!factura) return null;

  const handleConfirm = async () => {
    setLoading(true);
    await onConfirm(factura);
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end md:items-center justify-center z-50 p-0 md:p-4">
      <div className="bg-white rounded-t-2xl md:rounded-lg shadow-xl w-full md:max-w-md max-h-[95vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-4 md:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center shrink-0">
              <i className="ri-delete-bin-line text-red-600 text-xl"></i>
            </div>
            <h2 className="text-lg md:text-xl font-bold text-gray-900 truncate">Eliminar Factura</h2>
          </div>
          <button
            onClick={onClose}
            disabled={loading}
            className="w-11 h-11 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer disabled:opacity-50 shrink-0 ml-2"
          >
            <i className="ri-close-line text-2xl"></i>
          </button>
        </div>

        {/* Content */}
        <div className="p-4 md:p-6">
          <p className="text-gray-700 text-sm leading-relaxed mb-4">
            ¿Estás seguro de que quieres eliminar la factura{' '}
            <span className="font-semibold text-gray-900">{factura.id}</span> de{' '}
            <span className="font-semibold text-gray-900">{factura.paciente}</span>?
          </p>
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-2">
            <i className="ri-error-warning-line text-red-500 text-base mt-0.5 shrink-0"></i>
            <p className="text-xs text-red-700">
              Esta acción es <strong>irreversible</strong>. La factura y todos sus datos serán eliminados permanentemente de la base de datos.
            </p>
          </div>
        </div>

        {/* Footer - Sticky en móvil */}
        <div className="sticky bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 md:px-6 py-4 flex flex-col md:flex-row justify-end gap-3">
          <button
            onClick={onClose}
            disabled={loading}
            className="w-full md:w-auto px-4 py-3 md:py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer whitespace-nowrap disabled:opacity-50 min-h-[44px]"
          >
            Cancelar
          </button>
          <button
            onClick={handleConfirm}
            disabled={loading}
            className="w-full md:w-auto px-4 py-3 md:py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 cursor-pointer whitespace-nowrap disabled:opacity-50 flex items-center justify-center gap-2 min-h-[44px]"
          >
            {loading ? (
              <>
                <i className="ri-loader-4-line animate-spin"></i>
                Eliminando...
              </>
            ) : (
              <>
                <i className="ri-delete-bin-line"></i>
                Sí, eliminar
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}