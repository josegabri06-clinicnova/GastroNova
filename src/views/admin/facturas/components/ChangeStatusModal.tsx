import { useState } from 'react';

interface Invoice {
  id: string;
  paciente: string;
  estado: string;
}

interface ChangeStatusModalProps {
  factura: Invoice | null;
  onClose: () => void;
  onSave: (newStatus: string) => void;
}

export default function ChangeStatusModal({ factura, onClose, onSave }: ChangeStatusModalProps) {
  const [selectedStatus, setSelectedStatus] = useState(factura?.estado || 'Borrador');

  if (!factura) return null;

  const estados = ['Borrador', 'Emitida', 'Pagada', 'Cancelada'];

  const handleSave = () => {
    onSave(selectedStatus);
    onClose();
  };

  const getEstadoIcon = (estado: string) => {
    const icons = {
      'Borrador': 'ri-draft-line',
      'Emitida': 'ri-file-text-line',
      'Pagada': 'ri-checkbox-circle-line',
      'Cancelada': 'ri-close-circle-line'
    };
    return icons[estado as keyof typeof icons] || 'ri-file-line';
  };

  const getEstadoColor = (estado: string) => {
    const colors = {
      'Borrador': 'text-gray-600',
      'Emitida': 'text-blue-600',
      'Pagada': 'text-green-600',
      'Cancelada': 'text-red-600'
    };
    return colors[estado as keyof typeof colors] || 'text-gray-600';
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end md:items-center justify-center z-50 p-0 md:p-4">
      <div className="bg-white rounded-t-2xl md:rounded-lg shadow-xl w-full md:max-w-md max-h-[95vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-4 md:px-6 py-4 flex items-center justify-between">
          <div className="min-w-0 flex-1">
            <h2 className="text-lg md:text-xl font-bold text-gray-900">Cambiar Estado</h2>
            <p className="text-xs md:text-sm text-gray-600 mt-1 truncate">{factura.id} - {factura.paciente}</p>
          </div>
          <button
            onClick={onClose}
            className="w-11 h-11 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors shrink-0 ml-2"
          >
            <i className="ri-close-line text-2xl"></i>
          </button>
        </div>

        {/* Content */}
        <div className="p-4 md:p-6">
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Selecciona el nuevo estado
          </label>
          <div className="space-y-3">
            {estados.map((estado) => (
              <label
                key={estado}
                className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all min-h-[56px] ${
                  selectedStatus === estado
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <input
                  type="radio"
                  name="estado"
                  value={estado}
                  checked={selectedStatus === estado}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-5 h-5 text-blue-600 cursor-pointer shrink-0"
                />
                <i className={`${getEstadoIcon(estado)} ${getEstadoColor(estado)} text-xl ml-3 mr-2 shrink-0`}></i>
                <span className="text-sm font-medium text-gray-900">{estado}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Footer - Sticky en móvil */}
        <div className="sticky bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 md:px-6 py-4 flex flex-col md:flex-row justify-end gap-3">
          <button
            onClick={onClose}
            className="w-full md:w-auto px-4 py-3 md:py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer whitespace-nowrap min-h-[44px]"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            className="w-full md:w-auto px-4 py-3 md:py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 cursor-pointer whitespace-nowrap min-h-[44px]"
          >
            Guardar Cambios
          </button>
        </div>
      </div>
    </div>
  );
}