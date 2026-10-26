import { useState, useMemo } from 'react';
import { supabase } from '../../../../lib/supabase';

interface Factura {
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
  _originalId?: number;
}

interface SendToAdvisorModalProps {
  facturas: Factura[];
  onClose: () => void;
}

type SendState = 'idle' | 'sending' | 'success' | 'error';

/** Convierte un ArrayBuffer a base64 usando FileReader (más eficiente) */
function arrayBufferToBase64(buffer: ArrayBuffer): Promise<string> {
  return new Promise((resolve, reject) => {
    const blob = new Blob([buffer]);
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // result es "data:application/octet-stream;base64,XXXXX"
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/** Descarga el PDF con múltiples estrategias */
async function downloadPdfAsBase64(pdfUrl: string): Promise<string | null> {
  console.log('[PDF] Intentando descargar:', pdfUrl);

  // Estrategia 1: Fetch directo (funciona si el bucket es público)
  try {
    const res = await fetch(pdfUrl);
    if (res.ok) {
      const buf = await res.arrayBuffer();
      const bytes = new Uint8Array(buf);
      if (bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46) {
        console.log('[PDF] Estrategia 1 (fetch directo) OK —', buf.byteLength, 'bytes');
        return arrayBufferToBase64(buf);
      }
      console.warn('[PDF] Estrategia 1: respuesta OK pero no es PDF. Content-Type:', res.headers.get('content-type'));
    } else {
      console.warn('[PDF] Estrategia 1: fetch directo falló, status:', res.status);
    }
  } catch (e) {
    console.warn('[PDF] Estrategia 1: excepción en fetch directo:', e);
  }

  // Estrategia 2: Fetch con token de sesión
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.access_token) {
      const res = await fetch(pdfUrl, {
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      if (res.ok) {
        const buf = await res.arrayBuffer();
        const bytes = new Uint8Array(buf);
        if (bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46) {
          console.log('[PDF] Estrategia 2 (fetch con auth) OK —', buf.byteLength, 'bytes');
          return arrayBufferToBase64(buf);
        }
        console.warn('[PDF] Estrategia 2: respuesta OK pero no es PDF');
      } else {
        console.warn('[PDF] Estrategia 2: fetch con auth falló, status:', res.status);
      }
    }
  } catch (e) {
    console.warn('[PDF] Estrategia 2: excepción:', e);
  }

  // Estrategia 3: Supabase Storage API (extrae bucket + path de la URL)
  try {
    const cleanUrl = pdfUrl.split('?')[0];
    // Soporta /public/, /authenticated/, /sign/ y sin prefijo
    const match = cleanUrl.match(/\/storage\/v1\/object\/(?:(?:public|authenticated|sign)\/)?([^/]+?)\/(.+)$/);
    if (match) {
      const bucket = match[1];
      const path = match[2];
      console.log('[PDF] Estrategia 3: bucket=', bucket, 'path=', path);
      const { data, error } = await supabase.storage.from(bucket).download(path);
      if (error) {
        console.warn('[PDF] Estrategia 3: error de Storage API:', error.message);
      } else if (data) {
        const buf = await data.arrayBuffer();
        const bytes = new Uint8Array(buf);
        if (bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46) {
          console.log('[PDF] Estrategia 3 (Storage API) OK —', buf.byteLength, 'bytes');
          return arrayBufferToBase64(buf);
        }
        console.warn('[PDF] Estrategia 3: descargado pero no es PDF');
      }
    } else {
      console.warn('[PDF] Estrategia 3: no se pudo extraer bucket/path de la URL:', cleanUrl);
    }
  } catch (e) {
    console.warn('[PDF] Estrategia 3: excepción:', e);
  }

  console.error('[PDF] Todas las estrategias fallaron para:', pdfUrl);
  return null;
}

export default function SendToAdvisorModal({ facturas, onClose }: SendToAdvisorModalProps) {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set(facturas.map(f => f.id)));
  const [sendState, setSendState] = useState<SendState>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [downloadProgress, setDownloadProgress] = useState('');

  const filteredFacturas = useMemo(() => {
    if (!searchTerm) return facturas;
    const lower = searchTerm.toLowerCase();
    return facturas.filter(
      f =>
        f.id.toLowerCase().includes(lower) ||
        f.paciente.toLowerCase().includes(lower)
    );
  }, [facturas, searchTerm]);

  const allSelected = filteredFacturas.length > 0 && filteredFacturas.every(f => selectedIds.has(f.id));
  const someSelected = filteredFacturas.some(f => selectedIds.has(f.id)) && !allSelected;

  const toggleAll = () => {
    if (allSelected) {
      setSelectedIds(prev => {
        const next = new Set(prev);
        filteredFacturas.forEach(f => next.delete(f.id));
        return next;
      });
    } else {
      setSelectedIds(prev => {
        const next = new Set(prev);
        filteredFacturas.forEach(f => next.add(f.id));
        return next;
      });
    }
  };

  const toggleOne = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectedFacturas = facturas.filter(f => selectedIds.has(f.id));

  const validateEmail = (val: string) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(val);
  };

  const handleSend = async () => {
    setEmailError('');
    setErrorMsg('');

    if (!email.trim()) {
      setEmailError('Introduce el correo del asesor');
      return;
    }
    if (!validateEmail(email)) {
      setEmailError('El correo no es válido');
      return;
    }
    if (selectedFacturas.length === 0) {
      setErrorMsg('Selecciona al menos una factura');
      return;
    }

    setSendState('sending');
    setDownloadProgress('Preparando PDFs...');

    try {
      // Descargar PDFs desde el navegador (tiene sesión activa, siempre funciona)
      const facturasConPdf = await Promise.all(
        selectedFacturas.map(async (f) => {
          let pdfBase64: string | null = null;
          if (f.pdfUrl) {
            setDownloadProgress(`Descargando PDF de ${f.id}...`);
            pdfBase64 = await downloadPdfAsBase64(f.pdfUrl);
          }
          return {
            id: f.id,
            paciente: f.paciente,
            fecha: f.fecha,
            fechaVencimiento: f.fechaVencimiento,
            concepto: f.concepto,
            baseImponible: f.baseImponible,
            iva: f.iva,
            total: f.total,
            estado: f.estado,
            metodoPago: f.metodoPago || '',
            notas: f.notas,
            pdfUrl: f.pdfUrl || null,
            pdfBase64,
          };
        })
      );

      setDownloadProgress('Enviando correo...');

      const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://fgsxxowrwpbrotmwedrs.supabase.co') as string;
      const supabaseAnonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_BtMhTCH2nJQbriicNp5dcA_SVrXRtHD') as string;
      const functionUrl = `${supabaseUrl}/functions/v1/send-facturas-asesor`;

      const payload = {
        asesorEmail: email,
        facturas: facturasConPdf,
      };

      const response = await fetch(functionUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': supabaseAnonKey,
          'Authorization': `Bearer ${supabaseAnonKey}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => ({})) as {
        success?: boolean;
        error?: string;
        hint?: string;
        detail?: unknown;
      };

      if (!response.ok) {
        let msg = data.error || 'Error al enviar';
        if (data.hint) msg += `. ${data.hint}`;
        throw new Error(msg);
      }

      setSendState('success');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error al enviar. Inténtalo de nuevo.';
      setErrorMsg(message);
      setSendState('error');
    } finally {
      setDownloadProgress('');
    }
  };

  const getStatusColor = (estado: string) => {
    switch (estado.toLowerCase()) {
      case 'pagada': return 'bg-green-100 text-green-700';
      case 'emitida': return 'bg-teal-100 text-teal-700';
      case 'cancelada': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end md:items-center justify-center z-50 p-0 md:p-4">
      <div className="bg-white rounded-t-2xl md:rounded-xl w-full md:max-w-2xl max-h-[95vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 flex items-center justify-center bg-teal-100 rounded-lg">
              <i className="ri-mail-send-line text-teal-600 text-xl"></i>
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Enviar al asesor</h2>
              <p className="text-xs text-gray-500">Se enviará un ZIP con las facturas y un Excel</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
          >
            <i className="ri-close-line text-xl"></i>
          </button>
        </div>

        {sendState === 'success' ? (
          /* Estado éxito */
          <div className="flex flex-col items-center justify-center py-16 px-6 text-center gap-4">
            <div className="w-16 h-16 flex items-center justify-center bg-green-100 rounded-full">
              <i className="ri-checkbox-circle-line text-green-600 text-3xl"></i>
            </div>
            <h3 className="text-xl font-bold text-gray-900">¡Enviado correctamente!</h3>
            <p className="text-gray-600 max-w-sm">
              El asesor recibirá en breve un correo con el archivo ZIP con{' '}
              <span className="font-semibold text-teal-700">{selectedFacturas.length} facturas</span> y el Excel.
            </p>
            <button
              onClick={onClose}
              className="mt-2 px-6 py-2 bg-teal-600 text-white rounded-lg text-sm font-medium hover:bg-teal-700 cursor-pointer whitespace-nowrap"
            >
              Cerrar
            </button>
          </div>
        ) : (
          <>
            {/* Cuerpo */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {/* Campo email */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Correo del asesor <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <i className="ri-mail-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
                  <input
                    type="email"
                    placeholder="asesor@ejemplo.com"
                    value={email}
                    onChange={e => { setEmail(e.target.value); setEmailError(''); }}
                    className={`w-full pl-9 pr-4 py-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:border-transparent ${
                      emailError ? 'border-red-400 bg-red-50' : 'border-gray-300'
                    }`}
                  />
                </div>
                {emailError && (
                  <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                    <i className="ri-error-warning-line"></i>
                    {emailError}
                  </p>
                )}
              </div>

              {/* Selección de facturas */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-gray-700">
                    Facturas a incluir
                    <span className="ml-2 text-xs font-normal text-gray-500">
                      ({selectedFacturas.length} de {facturas.length} seleccionadas)
                    </span>
                  </label>
                </div>

                {/* Buscador dentro del modal */}
                <div className="relative mb-3">
                  <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
                  <input
                    type="text"
                    placeholder="Buscar factura o paciente..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  />
                </div>

                {/* Lista de facturas */}
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  {/* Cabecera con "Seleccionar todas" */}
                  <div className="flex items-center gap-3 px-4 py-2.5 bg-gray-50 border-b border-gray-200">
                    <div className="w-5 h-5 flex items-center justify-center">
                      <input
                        type="checkbox"
                        checked={allSelected}
                        ref={el => { if (el) el.indeterminate = someSelected; }}
                        onChange={toggleAll}
                        className="w-4 h-4 rounded border-gray-300 text-teal-600 cursor-pointer accent-teal-600"
                      />
                    </div>
                    <span className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Seleccionar todas ({filteredFacturas.length})
                    </span>
                  </div>

                  {/* Filas */}
                  <div className="max-h-60 overflow-y-auto divide-y divide-gray-100">
                    {filteredFacturas.length === 0 ? (
                      <div className="py-8 text-center text-sm text-gray-500">
                        <i className="ri-file-search-line text-2xl text-gray-300 block mb-2"></i>
                        No se encontraron facturas
                      </div>
                    ) : (
                      filteredFacturas.map(factura => {
                        const isChecked = selectedIds.has(factura.id);
                        return (
                          <label
                            key={factura.id}
                            className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors hover:bg-gray-50 ${
                              isChecked ? 'bg-teal-50' : ''
                            }`}
                          >
                            <div className="w-5 h-5 flex items-center justify-center flex-shrink-0">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => toggleOne(factura.id)}
                                className="w-4 h-4 rounded border-gray-300 text-teal-600 cursor-pointer accent-teal-600"
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-semibold text-gray-900">{factura.id}</span>
                                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getStatusColor(factura.estado)}`}>
                                  {factura.estado}
                                </span>
                              </div>
                              <p className="text-xs text-gray-500 truncate mt-0.5">{factura.paciente}</p>
                            </div>
                            <div className="text-right flex-shrink-0">
                              <p className="text-sm font-semibold text-gray-800">{factura.total.toFixed(2)} €</p>
                              <p className="text-xs text-gray-400">
                                {new Date(factura.fecha).toLocaleDateString('es-ES')}
                              </p>
                            </div>
                          </label>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>

              {/* Resumen */}
              {selectedFacturas.length > 0 && (
                <div className="bg-teal-50 border border-teal-100 rounded-lg px-4 py-3 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2 text-sm text-teal-800">
                    <i className="ri-archive-line text-teal-600"></i>
                    <span>
                      ZIP con <strong>{selectedFacturas.length} facturas</strong> + Excel
                    </span>
                  </div>
                  <div className="text-sm font-bold text-teal-700">
                    Total:{' '}
                    {selectedFacturas.reduce((s, f) => s + f.total, 0).toFixed(2)} €
                  </div>
                </div>
              )}

              {errorMsg && (
                <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700 flex items-center gap-2">
                  <i className="ri-error-warning-line flex-shrink-0"></i>
                  <span>{errorMsg}</span>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-5 py-4 border-t border-gray-200 flex flex-col md:flex-row gap-3 justify-end flex-shrink-0">
              <button
                onClick={onClose}
                disabled={sendState === 'sending'}
                className="w-full md:w-auto px-5 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer whitespace-nowrap disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                onClick={handleSend}
                disabled={sendState === 'sending' || selectedFacturas.length === 0}
                className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-teal-600 text-white rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
              >
                {sendState === 'sending' ? (
                  <><i className="ri-loader-4-line animate-spin"></i> {downloadProgress || 'Enviando...'}</>
                ) : (
                  <><i className="ri-mail-send-line"></i> Enviar al asesor</>
                )}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
