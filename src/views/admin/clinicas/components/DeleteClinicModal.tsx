import { useState } from 'react';
import { supabase } from '../../../../lib/supabase';

interface Clinica {
  id_clinica: number;
  nombre_clinica: string;
}

interface DeleteClinicModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  clinica: Clinica | null;
}

export default function DeleteClinicModal({ isOpen, onClose, onSuccess, clinica }: DeleteClinicModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleDelete = async () => {
    if (!clinica) return;

    try {
      setLoading(true);
      setError('');

      const { error: deleteError } = await supabase
        .from('clinicas')
        .delete()
        .eq('id_clinica', clinica.id_clinica);

      if (deleteError) throw deleteError;

      onSuccess();
      onClose();
    } catch (err) {
      console.error('Error al eliminar clínica:', err);
      setError('Error al eliminar la clínica. Por favor, intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      setError('');
      onClose();
    }
  };

  if (!isOpen || !clinica) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end md:items-center justify-center z-50 p-0 md:p-4">
      <div className="bg-white rounded-t-2xl md:rounded-xl shadow-2xl w-full md:max-w-md max-h-[95vh] overflow-y-auto">
        {/* Header */}
        <div className="px-4 md:px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center shrink-0">
              <i className="ri-error-warning-line text-2xl text-red-600"></i>
            </div>
            <div className="min-w-0">
              <h2 className="text-lg md:text-xl font-bold text-gray-900">Eliminar Clínica</h2>
              <p className="text-xs md:text-sm text-gray-600">Esta acción no se puede deshacer</p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 md:p-6">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
              <i className="ri-error-warning-line text-red-600 text-lg mt-0.5 shrink-0"></i>
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          <p className="text-gray-700 mb-4 text-sm md:text-base">
            ¿Estás seguro de que deseas eliminar la clínica{' '}
            <span className="font-semibold text-gray-900">{clinica.nombre_clinica}</span>?
          </p>

          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <i className="ri-alert-line text-amber-600 text-xl mt-0.5 shrink-0"></i>
              <div>
                <p className="text-sm font-semibold text-amber-900 mb-1">Advertencia</p>
                <p className="text-sm text-amber-800">
                  Al eliminar esta clínica, se perderán todos los datos asociados. Esta acción es permanente y no se puede revertir.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer - Sticky en móvil */}
        <div className="sticky bottom-0 left-0 right-0 px-4 md:px-6 py-4 bg-gray-50 md:bg-gray-50 rounded-b-2xl md:rounded-b-xl flex flex-col md:flex-row items-stretch md:items-center justify-end gap-3 border-t border-gray-200">
          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            className="w-full md:w-auto px-4 py-3 md:py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 whitespace-nowrap min-h-[44px]"
          >
            Cancelar
          </button>
          <button
            onClick={handleDelete}
            disabled={loading}
            className="w-full md:w-auto px-4 py-3 md:py-2.5 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 whitespace-nowrap min-h-[44px]"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Eliminando...
              </>
            ) : (
              <>
                <i className="ri-delete-bin-line text-lg"></i>
                Eliminar Clínica
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}