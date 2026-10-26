
import { useState } from 'react';
import { supabase } from '../../../../lib/supabase';

interface CreateInvoiceModalProps {
  onClose: () => void;
  onSave: () => void;
}

export default function CreateInvoiceModal({ onClose, onSave }: CreateInvoiceModalProps) {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      setUploadError('Solo se permiten archivos PDF');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setUploadError('El archivo no puede superar 10MB');
      return;
    }

    setUploadError('');
    setPdfFile(file);
    setIsUploading(true);

    try {
      // Subir PDF a Supabase Storage
      const fileName = `invoice_${Date.now()}_${file.name}`;
      const { error: uploadError } = await supabase.storage
        .from('facturas')
        .upload(fileName, file);

      if (uploadError) {
        console.error('Error de Supabase Storage:', uploadError);
        
        // Mensajes de error más específicos
        if (uploadError.message.includes('3F000') || uploadError.message.includes('not found')) {
          throw new Error('El almacenamiento de facturas no está configurado. Contacta al administrador.');
        } else if (uploadError.message.includes('policy')) {
          throw new Error('No tienes permisos para subir archivos. Verifica tu sesión.');
        } else {
          throw new Error(`Error al subir el archivo: ${uploadError.message}`);
        }
      }

      // Éxito - n8n se encargará del resto
      setUploadSuccess(true);
      setUploadError('');

    } catch (error: any) {
      console.error('Error al subir PDF:', error);
      setUploadError(error.message || 'Error al subir el archivo. Intenta de nuevo.');
      setPdfFile(null);
    } finally {
      setIsUploading(false);
    }
  };

  const handleClose = () => {
    if (uploadSuccess) {
      onSave(); // Refrescar la lista de facturas
    }
    onClose();
  };

  const handleUploadAnother = () => {
    setUploadSuccess(false);
    setPdfFile(null);
    setUploadError('');
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-lg w-full">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">Nueva Factura</h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 cursor-pointer"
          >
            <i className="ri-close-line text-2xl"></i>
          </button>
        </div>

        <div className="p-6">
          {!uploadSuccess ? (
            /* Subir PDF */
            <div className="bg-gradient-to-r from-teal-50 to-emerald-50 border-2 border-dashed border-teal-300 rounded-lg p-8">
              <div className="flex items-center justify-center mb-4">
                <div className="w-16 h-16 bg-teal-600 rounded-full flex items-center justify-center">
                  <i className="ri-file-pdf-line text-3xl text-white"></i>
                </div>
              </div>
              <h3 className="text-center text-xl font-semibold text-gray-900 mb-2">
                Sube tu factura en PDF
              </h3>
              <p className="text-center text-sm text-gray-600 mb-6">
                El sistema procesará automáticamente los datos de la factura
              </p>
              <label className="block max-w-xs mx-auto">
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={handleFileChange}
                  disabled={isUploading}
                  className="hidden"
                />
                <div className="flex items-center justify-center gap-2 px-6 py-3 bg-teal-600 text-white rounded-lg font-medium hover:bg-teal-700 cursor-pointer whitespace-nowrap transition-colors">
                  {isUploading ? (
                    <>
                      <i className="ri-loader-4-line animate-spin"></i>
                      Subiendo...
                    </>
                  ) : (
                    <>
                      <i className="ri-upload-cloud-line text-xl"></i>
                      Seleccionar PDF
                    </>
                  )}
                </div>
              </label>
              {pdfFile && isUploading && (
                <div className="mt-4 flex items-center justify-center gap-2 text-sm text-teal-700">
                  <span>Subiendo: {pdfFile.name}</span>
                </div>
              )}
              {uploadError && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-start gap-2 text-sm text-red-700">
                    <i className="ri-error-warning-line text-lg mt-0.5"></i>
                    <div>
                      <p className="font-medium">{uploadError}</p>
                      {uploadError.includes('almacenamiento') && (
                        <p className="text-xs mt-1">
                          El bucket de Supabase Storage necesita ser creado. Revisa la consola.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}
              <p className="text-xs text-gray-500 text-center mt-4">
                Máximo 10MB • Solo archivos PDF
              </p>
            </div>
          ) : (
            /* Confirmación de subida */
            <div className="text-center py-4">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="ri-checkbox-circle-fill text-4xl text-green-600"></i>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                ¡Factura subida correctamente!
              </h3>
              <p className="text-gray-600 mb-2">
                {pdfFile?.name}
              </p>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4 mb-6">
                <div className="flex items-center justify-center gap-2 text-blue-700">
                  <i className="ri-robot-line text-xl"></i>
                  <span className="text-sm font-medium">
                    El sistema está procesando la factura
                  </span>
                </div>
                <p className="text-xs text-blue-600 mt-1">
                  Los datos aparecerán en la lista en unos segundos
                </p>
              </div>

              <div className="flex gap-3 justify-center">
                <button
                  onClick={handleUploadAnother}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer whitespace-nowrap"
                >
                  <i className="ri-add-line mr-1"></i>
                  Subir otra
                </button>
                <button
                  onClick={handleClose}
                  className="px-6 py-2 bg-teal-600 text-white rounded-lg text-sm font-medium hover:bg-teal-700 cursor-pointer whitespace-nowrap"
                >
                  Cerrar
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
