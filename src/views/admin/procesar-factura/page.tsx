import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';

interface DatosFactura {
  proveedor: string;
  nif_proveedor: string;
  cliente: string;
  fecha_factura: string;
  numero_factura: string;
  base_imponible: number;
  importe_iva: number;
  total: number;
  moneda: string;
}

interface Factura {
  id_factura: number;
  numero_factura: string;
  fecha_emision: string;
  cliente_nombre: string;
  cliente_nif: string;
  base_imponible: number;
  total: number;
  estado: string;
  datos_extraidos: DatosFactura;
  created_at: string;
}

export default function ProcesarFacturaPage() {
  const [archivo, setArchivo] = useState<File | null>(null);
  const [procesando, setProcesando] = useState(false);
  const [datosExtraidos, setDatosExtraidos] = useState<DatosFactura | null>(null);
  const [error, setError] = useState<string>('');
  const [exito, setExito] = useState(false);
  const [facturas, setFacturas] = useState<Factura[]>([]);
  const [cargandoFacturas, setCargandoFacturas] = useState(false);
  const [facturaSeleccionada, setFacturaSeleccionada] = useState<Factura | null>(null);
  const [userId, setUserId] = useState<string>('');
  const [isDragging, setIsDragging] = useState(false);

  // Obtener el user_id del usuario autenticado
  useEffect(() => {
    const getUserId = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user?.id) {
        setUserId(session.user.id);
      }
    };
    getUserId();
    cargarFacturas();
  }, []);

  const handleArchivoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      validarYSetearArchivo(file);
    }
  };

  const validarYSetearArchivo = (file: File) => {
    if (file.type !== 'application/pdf') {
      setError('Solo se permiten archivos PDF');
      setArchivo(null);
      return;
    }
    setArchivo(file);
    setError('');
    setDatosExtraidos(null);
    setExito(false);
  };

  // Drag and Drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files?.[0];
    if (file) {
      validarYSetearArchivo(file);
    }
  };

  const uploadPdfToStorage = async (file: File, clinicaId: number): Promise<string | null> => {
    try {
      const ext = file.name.split('.').pop() || 'pdf';
      const fileName = `facturas-pdf/${clinicaId}/${Date.now()}.${ext}`;
      const { data, error } = await supabase.storage
        .from('facturas')
        .upload(fileName, file, { contentType: 'application/pdf', upsert: false });

      if (error) {
        console.error('Error subiendo PDF a Storage:', error);
        return null;
      }
      const { data: urlData } = supabase.storage.from('facturas').getPublicUrl(data.path);
      return urlData.publicUrl || null;
    } catch (err) {
      console.error('Excepción subiendo PDF:', err);
      return null;
    }
  };

  const guardarEnSupabase = async (datos: DatosFactura, pdfUrl?: string | null) => {
    try {
      // Obtener la clínica asociada al usuario autenticado
      const { data: { session } } = await supabase.auth.getSession();
      const uid = session?.user?.id;

      const { data: ucData } = await supabase
        .from('usuarios_clinica')
        .select('id_clinica')
        .eq('user_id', uid)
        .limit(1)
        .maybeSingle();

      const clinicaId = ucData?.id_clinica ?? null;

      if (!clinicaId) {
        console.error('No se encontró clínica asociada al usuario');
        return { success: false, clinicaId: null };
      }

      const { error: insertError } = await supabase
        .from('facturas')
        .insert({
          numero_factura: datos.numero_factura || `FAC-${Date.now()}`,
          fecha_emision: datos.fecha_factura || new Date().toISOString().split('T')[0],
          cliente_nombre: datos.cliente || datos.proveedor || '',
          cliente_nif: datos.nif_proveedor || '',
          base_imponible: datos.base_imponible || 0,
          importe_iva: datos.importe_iva || 0,
          total: datos.total || 0,
          estado: 'Borrador',
          datos_extraidos: datos,
          id_clinica: clinicaId,
          pdf_url: pdfUrl || null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });

      if (insertError) {
        console.error('Error al guardar en Supabase:', insertError);
        return { success: false, clinicaId };
      }
      return { success: true, clinicaId };
    } catch (err) {
      console.error('Error inesperado al guardar:', err);
      return { success: false, clinicaId: null };
    }
  };

  const procesarFactura = async () => {
    if (!archivo) {
      setError('Por favor, selecciona un archivo PDF');
      return;
    }

    if (!userId) {
      setError('No se pudo obtener el ID del usuario. Por favor, inicia sesión nuevamente.');
      return;
    }

    setProcesando(true);
    setError('');
    setDatosExtraidos(null);
    setExito(false);

    try {
      const formData = new FormData();
      formData.append('file', archivo);

      // URL DE PRODUCCIÓN
      const url = `https://clinicnova.shop/webhook/procesar_factura?user_id=${userId}`;

      const response = await fetch(url, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Error al procesar la factura. Código: ' + response.status);
      }

      const datos: DatosFactura = await response.json();
      setDatosExtraidos(datos);

      // Obtener clinicaId para subir el PDF
      const { data: { session } } = await supabase.auth.getSession();
      const uid = session?.user?.id;
      const { data: ucData } = await supabase
        .from('usuarios_clinica')
        .select('id_clinica')
        .eq('user_id', uid)
        .limit(1)
        .maybeSingle();
      const clinicaId = ucData?.id_clinica ?? null;

      // Subir PDF a Storage
      let pdfUrl: string | null = null;
      if (clinicaId) {
        pdfUrl = await uploadPdfToStorage(archivo, clinicaId);
      }

      // Guardar en Supabase con la URL del PDF
      const resultado = await guardarEnSupabase(datos, pdfUrl);

      if (resultado.success) {
        setExito(true);
        setTimeout(() => cargarFacturas(), 500);
      } else {
        setExito(true);
        setError('Los datos se extrajeron correctamente pero hubo un problema al guardarlos. Verifica la configuración de Supabase.');
        setTimeout(() => cargarFacturas(), 500);
      }

      setArchivo(null);
      const fileInput = document.getElementById('file-input') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
      
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('El servidor está tardando más de lo esperado. Por favor, espera...');
      }
    } finally {
      setProcesando(false);
    }
  };

  const cargarFacturas = async () => {
    setCargandoFacturas(true);
    try {
      const { data, error: supabaseError } = await supabase
        .from('facturas')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20);

      if (supabaseError) throw supabaseError;
      setFacturas(data || []);
    } catch (err) {
      console.error('Error al cargar facturas:', err);
    } finally {
      setCargandoFacturas(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6 md:mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Procesar Factura con IA</h1>
          <p className="text-sm md:text-base text-gray-600">Sube un PDF y la IA extraerá automáticamente todos los datos</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
          {/* Panel de Subida */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 md:p-6">
            <div className="flex items-center gap-3 mb-4 md:mb-6">
              <div className="w-10 h-10 md:w-12 md:h-12 bg-teal-100 rounded-lg flex items-center justify-center shrink-0">
                <i className="ri-file-pdf-line text-xl md:text-2xl text-teal-600"></i>
              </div>
              <div className="min-w-0">
                <h2 className="text-lg md:text-xl font-semibold text-gray-900 truncate">Subir Factura</h2>
                <p className="text-xs md:text-sm text-gray-500">Formato PDF únicamente</p>
              </div>
            </div>

            {/* Input de Archivo con Drag & Drop */}
            <div className="mb-4 md:mb-6">
              <label className="block w-full">
                <div 
                  className={`border-2 border-dashed rounded-lg p-6 md:p-8 text-center transition-all cursor-pointer min-h-[200px] flex flex-col items-center justify-center ${
                    isDragging 
                      ? 'border-teal-500 bg-teal-50' 
                      : archivo 
                        ? 'border-teal-400 bg-teal-50/50' 
                        : 'border-gray-300 hover:border-teal-400 hover:bg-gray-50'
                  }`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  {archivo ? (
                    <>
                      <i className="ri-file-pdf-fill text-4xl md:text-5xl text-teal-600 mb-3"></i>
                      <p className="text-sm md:text-base text-gray-900 font-medium mb-1 truncate max-w-full px-4">{archivo.name}</p>
                      <p className="text-xs md:text-sm text-gray-500">
                        {(archivo.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                      <p className="text-xs text-teal-600 mt-2">Haz clic para cambiar el archivo</p>
                    </>
                  ) : (
                    <>
                      <i className="ri-upload-cloud-2-line text-4xl md:text-5xl text-gray-400 mb-3"></i>
                      <p className="text-sm md:text-base text-gray-700 font-medium mb-1">
                        Haz clic para seleccionar un PDF
                      </p>
                      <p className="text-xs md:text-sm text-gray-500">o arrastra y suelta aquí</p>
                    </>
                  )}
                </div>
                <input
                  id="file-input"
                  type="file"
                  accept=".pdf"
                  onChange={handleArchivoChange}
                  className="hidden"
                />
              </label>
            </div>

            {/* Botón de Procesar */}
            <button
              onClick={procesarFactura}
              disabled={!archivo || procesando}
              className="w-full bg-teal-600 text-white py-3 md:py-3 px-6 rounded-lg font-medium hover:bg-teal-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 whitespace-nowrap min-h-[48px]"
            >
              {procesando ? (
                <>
                  <i className="ri-loader-4-line animate-spin text-xl"></i>
                  Procesando con IA...
                </>
              ) : (
                <>
                  <i className="ri-sparkling-line text-xl"></i>
                  Procesar Factura
                </>
              )}
            </button>

            {/* Mensajes de Error */}
            {error && (
              <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-3 md:p-4 flex items-start gap-3">
                <i className="ri-error-warning-line text-lg md:text-xl text-red-600 mt-0.5 shrink-0"></i>
                <p className="text-red-800 text-xs md:text-sm">{error}</p>
              </div>
            )}
          </div>

          {/* Panel de Resultados */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 md:p-6">
            <div className="flex items-center gap-3 mb-4 md:mb-6">
              <div className="w-10 h-10 md:w-12 md:h-12 bg-blue-100 rounded-lg flex items-center justify-center shrink-0">
                <i className="ri-file-list-3-line text-xl md:text-2xl text-blue-600"></i>
              </div>
              <div className="min-w-0">
                <h2 className="text-lg md:text-xl font-semibold text-gray-900 truncate">Datos Extraídos</h2>
                <p className="text-xs md:text-sm text-gray-500">Información procesada por IA</p>
              </div>
            </div>

            {!datosExtraidos && !exito && (
              <div className="text-center py-8 md:py-12">
                <i className="ri-file-search-line text-5xl md:text-6xl text-gray-300 mb-4"></i>
                <p className="text-sm md:text-base text-gray-500">Los datos extraídos aparecerán aquí</p>
              </div>
            )}

            {datosExtraidos && (
              <div className="space-y-4">
                {/* Mensaje de Éxito */}
                {exito && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3 md:p-4 flex items-start gap-3 mb-4">
                    <i className="ri-checkbox-circle-line text-lg md:text-xl text-green-600 mt-0.5 shrink-0"></i>
                    <div className="min-w-0">
                      <p className="text-sm md:text-base text-green-800 font-medium">✅ Factura procesada y guardada</p>
                      <p className="text-xs md:text-sm text-green-700 mt-1">Los datos se han guardado correctamente en la sección de Facturas</p>
                    </div>
                  </div>
                )}

                {/* Datos de la Factura */}
                <div className="bg-gray-50 rounded-lg p-3 md:p-4 space-y-3">
                  <h3 className="text-sm md:text-base font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <i className="ri-information-line text-teal-600"></i>
                    DATOS DE LA FACTURA
                  </h3>
                  
                  <div className="grid grid-cols-1 gap-3">
                    <div className="flex justify-between items-start gap-2">
                      <span className="text-xs md:text-sm text-gray-600 shrink-0">Proveedor:</span>
                      <span className="text-xs md:text-sm text-gray-900 font-medium text-right break-words">{datosExtraidos.proveedor}</span>
                    </div>
                    
                    <div className="flex justify-between items-start gap-2">
                      <span className="text-xs md:text-sm text-gray-600 shrink-0">NIF Proveedor:</span>
                      <span className="text-xs md:text-sm text-gray-900 font-medium">{datosExtraidos.nif_proveedor}</span>
                    </div>
                    
                    <div className="flex justify-between items-start gap-2">
                      <span className="text-xs md:text-sm text-gray-600 shrink-0">Cliente:</span>
                      <span className="text-xs md:text-sm text-gray-900 font-medium text-right break-words">{datosExtraidos.cliente}</span>
                    </div>
                    
                    <div className="flex justify-between items-start gap-2">
                      <span className="text-xs md:text-sm text-gray-600 shrink-0">Fecha:</span>
                      <span className="text-xs md:text-sm text-gray-900 font-medium">{datosExtraidos.fecha_factura}</span>
                    </div>
                    
                    <div className="flex justify-between items-start gap-2">
                      <span className="text-xs md:text-sm text-gray-600 shrink-0">Número de Factura:</span>
                      <span className="text-xs md:text-sm text-gray-900 font-medium">{datosExtraidos.numero_factura}</span>
                    </div>
                    
                    <div className="border-t border-gray-200 pt-3 mt-2">
                      <div className="flex justify-between items-start mb-2 gap-2">
                        <span className="text-xs md:text-sm text-gray-600 shrink-0">Base Imponible:</span>
                        <span className="text-xs md:text-sm text-gray-900 font-medium">{datosExtraidos.base_imponible?.toFixed(2)} {datosExtraidos.moneda}</span>
                      </div>
                      
                      <div className="flex justify-between items-start mb-3 gap-2">
                        <span className="text-xs md:text-sm text-gray-600 shrink-0">IVA:</span>
                        <span className="text-xs md:text-sm text-gray-900 font-medium">{datosExtraidos.importe_iva?.toFixed(2) || '0.00'} {datosExtraidos.moneda}</span>
                      </div>
                      
                      <div className="flex justify-between items-center bg-teal-50 rounded-lg p-3 gap-2">
                        <span className="text-sm md:text-base text-teal-900 font-semibold">TOTAL:</span>
                        <span className="text-base md:text-lg text-teal-900 font-bold">{datosExtraidos.total?.toFixed(2) || '0.00'} {datosExtraidos.moneda}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Tabla de Facturas Procesadas */}
        <div className="mt-6 md:mt-8 bg-white rounded-xl shadow-sm border border-gray-200 p-4 md:p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4 md:mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 md:w-12 md:h-12 bg-purple-100 rounded-lg flex items-center justify-center shrink-0">
                <i className="ri-file-list-line text-xl md:text-2xl text-purple-600"></i>
              </div>
              <div className="min-w-0">
                <h2 className="text-lg md:text-xl font-semibold text-gray-900 truncate">Facturas Procesadas</h2>
                <p className="text-xs md:text-sm text-gray-500 hidden md:block">Historial de facturas procesadas con IA</p>
              </div>
            </div>
            <button
              onClick={cargarFacturas}
              disabled={cargandoFacturas}
              className="px-4 py-3 md:py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer min-h-[44px]"
            >
              <i className={`ri-refresh-line ${cargandoFacturas ? 'animate-spin' : ''}`}></i>
              <span className="hidden md:inline">Actualizar</span>
            </button>
          </div>

          {cargandoFacturas ? (
            <div className="text-center py-8 md:py-12">
              <i className="ri-loader-4-line animate-spin text-3xl md:text-4xl text-gray-400 mb-3"></i>
              <p className="text-sm md:text-base text-gray-500">Cargando facturas...</p>
            </div>
          ) : facturas.length === 0 ? (
            <div className="text-center py-8 md:py-12">
              <i className="ri-file-list-line text-5xl md:text-6xl text-gray-300 mb-4"></i>
              <p className="text-sm md:text-base text-gray-500">No hay facturas procesadas aún</p>
            </div>
          ) : (
            <div className="overflow-x-auto -mx-4 md:mx-0">
              <table className="w-full min-w-[640px]">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-xs md:text-sm font-semibold text-gray-700">Número</th>
                    <th className="text-left py-3 px-4 text-xs md:text-sm font-semibold text-gray-700">Cliente</th>
                    <th className="text-left py-3 px-4 text-xs md:text-sm font-semibold text-gray-700 hidden md:table-cell">NIF</th>
                    <th className="text-left py-3 px-4 text-xs md:text-sm font-semibold text-gray-700 hidden md:table-cell">Fecha</th>
                    <th className="text-right py-3 px-4 text-xs md:text-sm font-semibold text-gray-700 hidden md:table-cell">Base</th>
                    <th className="text-right py-3 px-4 text-xs md:text-sm font-semibold text-gray-700">Total</th>
                    <th className="text-center py-3 px-4 text-xs md:text-sm font-semibold text-gray-700">Estado</th>
                    <th className="text-center py-3 px-4 text-xs md:text-sm font-semibold text-gray-700">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {facturas.map((factura) => (
                    <tr key={factura.id_factura} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                      <td className="py-3 px-4 text-xs md:text-sm text-gray-900 font-medium">{factura.numero_factura}</td>
                      <td className="py-3 px-4 text-xs md:text-sm text-gray-900">{factura.cliente_nombre}</td>
                      <td className="py-3 px-4 text-xs md:text-sm text-gray-600 hidden md:table-cell">{factura.cliente_nif}</td>
                      <td className="py-3 px-4 text-xs md:text-sm text-gray-600 hidden md:table-cell">
                        {factura.fecha_emision ? new Date(factura.fecha_emision).toLocaleDateString('es-ES') : '-'}
                      </td>
                      <td className="py-3 px-4 text-xs md:text-sm text-gray-900 text-right hidden md:table-cell">
                        {factura.base_imponible ? `${Number(factura.base_imponible).toFixed(2)} €` : '-'}
                      </td>
                      <td className="py-3 px-4 text-xs md:text-sm text-gray-900 font-semibold text-right">
                        {factura.total ? `${Number(factura.total).toFixed(2)} €` : '-'}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className={`inline-flex items-center px-2 md:px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                          factura.estado === 'Pagada' || factura.estado === 'pagada' ? 'bg-green-100 text-green-800' :
                          factura.estado === 'Emitida' || factura.estado === 'emitida' ? 'bg-blue-100 text-blue-800' :
                          factura.estado === 'Cancelada' || factura.estado === 'cancelada' ? 'bg-red-100 text-red-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {factura.estado || 'Borrador'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button
                          onClick={() => setFacturaSeleccionada(factura)}
                          className="w-9 h-9 md:w-8 md:h-8 flex items-center justify-center text-gray-600 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-colors cursor-pointer mx-auto"
                          title="Ver detalles"
                        >
                          <i className="ri-eye-line text-base md:text-lg"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modal de Detalles */}
      {facturaSeleccionada && (
        <div className="fixed inset-0 bg-black/50 flex items-end md:items-center justify-center z-50 p-0 md:p-4">
          <div className="bg-white rounded-t-2xl md:rounded-xl shadow-xl w-full md:max-w-2xl max-h-[95vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-4 md:p-6 flex items-center justify-between">
              <h3 className="text-lg md:text-xl font-semibold text-gray-900 truncate">Detalles de la Factura</h3>
              <button
                onClick={() => setFacturaSeleccionada(null)}
                className="w-11 h-11 md:w-8 md:h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer shrink-0 ml-2"
              >
                <i className="ri-close-line text-2xl md:text-xl"></i>
              </button>
            </div>
            
            <div className="p-4 md:p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs md:text-sm text-gray-600">Número de Factura</label>
                  <p className="text-sm md:text-base text-gray-900 font-medium mt-1">{facturaSeleccionada.numero_factura}</p>
                </div>
                <div>
                  <label className="text-xs md:text-sm text-gray-600">Fecha de Emisión</label>
                  <p className="text-sm md:text-base text-gray-900 font-medium mt-1">
                    {facturaSeleccionada.fecha_emision ? new Date(facturaSeleccionada.fecha_emision).toLocaleDateString('es-ES') : '-'}
                  </p>
                </div>
                <div>
                  <label className="text-xs md:text-sm text-gray-600">Cliente</label>
                  <p className="text-sm md:text-base text-gray-900 font-medium mt-1">{facturaSeleccionada.cliente_nombre}</p>
                </div>
                <div>
                  <label className="text-xs md:text-sm text-gray-600">NIF Cliente</label>
                  <p className="text-sm md:text-base text-gray-900 font-medium mt-1">{facturaSeleccionada.cliente_nif}</p>
                </div>
                <div>
                  <label className="text-xs md:text-sm text-gray-600">Base Imponible</label>
                  <p className="text-sm md:text-base text-gray-900 font-medium mt-1">
                    {facturaSeleccionada.base_imponible ? `${Number(facturaSeleccionada.base_imponible).toFixed(2)} €` : '-'}
                  </p>
                </div>
                <div>
                  <label className="text-xs md:text-sm text-gray-600">Total</label>
                  <p className="text-base md:text-lg text-gray-900 font-bold mt-1">
                    {facturaSeleccionada.total ? `${Number(facturaSeleccionada.total).toFixed(2)} €` : '-'}
                  </p>
                </div>
              </div>
              {facturaSeleccionada.datos_extraidos && (
                <div className="mt-6 bg-gray-50 rounded-lg p-3 md:p-4">
                  <h4 className="text-sm md:text-base font-semibold text-gray-900 mb-3">Datos Extraídos por IA</h4>
                  <pre className="text-xs text-gray-700 overflow-x-auto">
                    {JSON.stringify(facturaSeleccionada.datos_extraidos, null, 2)}
                  </pre>
                </div>
              )}
            </div>
            
            <div className="sticky bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 md:p-6">
              <button
                onClick={() => setFacturaSeleccionada(null)}
                className="w-full px-4 py-3 md:py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors font-medium cursor-pointer min-h-[44px]"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
