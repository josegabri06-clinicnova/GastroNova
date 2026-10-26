import { useState, useMemo, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';

interface Factura {
  id: string;
  fecha: string;
  paciente: string;
  concepto: string;
  baseImponible: number;
  tipoIva: number;
  iva: number;
  total: number;
  estado: string;
}

// Normaliza cualquier formato de fecha a YYYY-MM-DD
function normalizeDate(dateStr: string | null | undefined): string {
  if (!dateStr) return '';
  const s = dateStr.trim();
  // Ya en formato YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.substring(0, 10);
  // Formato DD/MM/YYYY
  if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(s)) {
    const [d, m, y] = s.split('/');
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }
  // Formato DD-MM-YYYY
  if (/^\d{1,2}-\d{1,2}-\d{4}$/.test(s)) {
    const [d, m, y] = s.split('-');
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }
  // Intentar parseo genérico
  const parsed = new Date(s);
  if (!isNaN(parsed.getTime())) return parsed.toISOString().split('T')[0];
  return '';
}

// Devuelve el último día real del mes
function lastDayOfMonth(year: number, month: number): string {
  const d = new Date(year, month, 0); // día 0 del mes siguiente = último del actual
  return `${year}-${String(month).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getQuarterDates(year: number, quarter: number) {
  const startMonth = (quarter - 1) * 3 + 1;
  const endMonth = startMonth + 2;
  const start = `${year}-${String(startMonth).padStart(2, '0')}-01`;
  const end = lastDayOfMonth(year, endMonth);
  return { start, end };
}

export default function InformesFiscales() {
  const currentYear = new Date().getFullYear();
  const currentQuarter = Math.ceil((new Date().getMonth() + 1) / 3);

  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [selectedQuarter, setSelectedQuarter] = useState(currentQuarter);
  const [facturas, setFacturas] = useState<Factura[]>([]);
  const [loading, setLoading] = useState(true);

  const availableYears = Array.from({ length: 5 }, (_, i) => currentYear - i);

  useEffect(() => {
    const loadFacturas = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('facturas')
          .select('*')
          .order('fecha_emision', { ascending: false });

        if (error) throw error;

        const facturasTransformadas = (data || []).map((f: any) => {
          const base = parseFloat(f.base_imponible || 0);
          const ivaImporte = parseFloat(f.importe_iva || 0);
          const total = parseFloat(f.total || 0);
          // Calcular tipo IVA real a partir de los importes
          const tipoIva = base > 0 ? Math.round((ivaImporte / base) * 100) : 0;

          // Usar la fecha de la factura (NO la de subida):
          // 1º → fecha_emision del registro (fecha real de la factura)
          // 2º → fecha_factura dentro de datos_extraidos (extraída por IA del PDF)
          // Nunca usar created_at (fecha de subida a la plataforma)
          const fechaNormalizada =
            normalizeDate(f.fecha_emision) ||
            normalizeDate(f.datos_extraidos?.fecha_factura) ||
            '';

          return {
            id: f.numero_factura || f.id_factura || f.id,
            fecha: fechaNormalizada,
            paciente: f.cliente_nombre || 'Sin nombre',
            concepto: f.concepto || 'Sin concepto',
            baseImponible: base,
            tipoIva,
            iva: ivaImporte,
            total,
            estado: f.estado || 'Emitida',
          };
        });

        setFacturas(facturasTransformadas);
      } catch (err) {
        console.error('Error al cargar facturas:', err);
      } finally {
        setLoading(false);
      }
    };

    loadFacturas();
  }, []);

  const quarterInvoices = useMemo(() => {
    const { start, end } = getQuarterDates(selectedYear, selectedQuarter);
    return facturas.filter(f => {
      const fecha = f.fecha;
      return (
        fecha >= start &&
        fecha <= end &&
        f.estado !== 'Cancelada' &&
        f.estado !== 'Borrador'
      );
    });
  }, [selectedYear, selectedQuarter, facturas]);

  const fiscalSummary = useMemo(() => {
    const baseTotal = quarterInvoices.reduce((s, f) => s + f.baseImponible, 0);
    const ivaTotal = quarterInvoices.reduce((s, f) => s + f.iva, 0);
    const totalFacturado = quarterInvoices.reduce((s, f) => s + f.total, 0);
    const pagadas = quarterInvoices.filter(f => f.estado === 'Pagada').length;
    const pendientes = quarterInvoices.filter(f => f.estado === 'Emitida').length;

    // Desglose por tipo de IVA
    const exentas = quarterInvoices.filter(f => f.tipoIva === 0);
    const gravadas10 = quarterInvoices.filter(f => f.tipoIva === 10);
    const gravadas21 = quarterInvoices.filter(f => f.tipoIva === 21);
    const otrasIva = quarterInvoices.filter(f => f.tipoIva !== 0 && f.tipoIva !== 10 && f.tipoIva !== 21);

    const baseExenta = exentas.reduce((s, f) => s + f.baseImponible, 0);
    const base10 = gravadas10.reduce((s, f) => s + f.baseImponible, 0);
    const iva10 = gravadas10.reduce((s, f) => s + f.iva, 0);
    const base21 = gravadas21.reduce((s, f) => s + f.baseImponible, 0);
    const iva21 = gravadas21.reduce((s, f) => s + f.iva, 0);
    const baseOtras = otrasIva.reduce((s, f) => s + f.baseImponible, 0);
    const ivaOtras = otrasIva.reduce((s, f) => s + f.iva, 0);

    return {
      baseTotal, ivaTotal, totalFacturado,
      pagadas, pendientes, totalFacturas: quarterInvoices.length,
      baseExenta, base10, iva10, base21, iva21, baseOtras, ivaOtras,
    };
  }, [quarterInvoices]);

  // Exportar CSV real
  const handleExportCSV = () => {
    const { start, end } = getQuarterDates(selectedYear, selectedQuarter);
    const headers = ['Número', 'Fecha', 'Paciente', 'Concepto', 'Base Imponible (€)', 'Tipo IVA (%)', 'Cuota IVA (€)', 'Total (€)', 'Estado'];
    const rows = quarterInvoices.map(f => [
      f.id,
      new Date(f.fecha).toLocaleDateString('es-ES'),
      f.paciente,
      `"${f.concepto.replace(/"/g, '""')}"`,
      f.baseImponible.toFixed(2),
      f.tipoIva === 0 ? 'Exento' : `${f.tipoIva}%`,
      f.iva.toFixed(2),
      f.total.toFixed(2),
      f.estado,
    ]);

    const csvContent = [headers.join(';'), ...rows.map(r => r.join(';'))].join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `informe-fiscal-${selectedYear}-T${selectedQuarter}-${start}-${end}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Imprimir / guardar como PDF desde el navegador
  const handlePrint = () => {
    window.print();
  };

  const getQuarterName = (q: number) =>
    ['Primer Trimestre', 'Segundo Trimestre', 'Tercer Trimestre', 'Cuarto Trimestre'][q - 1];

  const getQuarterMonths = (q: number) =>
    ['Enero – Marzo', 'Abril – Junio', 'Julio – Septiembre', 'Octubre – Diciembre'][q - 1];

  const getModeloDeclaracion = (q: number) => {
    const modelos: Record<number, string> = {
      1: 'Modelo 303 – Presentación: hasta el 20 de abril',
      2: 'Modelo 303 – Presentación: hasta el 20 de julio',
      3: 'Modelo 303 – Presentación: hasta el 20 de octubre',
      4: 'Modelo 303 + Modelo 390 – Presentación: hasta el 30 de enero del año siguiente',
    };
    return modelos[q];
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <i className="ri-loader-4-line text-4xl text-teal-600 animate-spin"></i>
          <p className="text-gray-600 mt-4">Cargando informes fiscales...</p>
        </div>
      </div>
    );
  }

  const { start, end } = getQuarterDates(selectedYear, selectedQuarter);

  return (
    <div className="space-y-6 print:space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Informes Fiscales</h1>
          <p className="text-gray-600 mt-1">Resumen trimestral de facturación e IVA · Filtrado por <strong>fecha de la factura</strong></p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleExportCSV}
            className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <i className="ri-file-excel-2-line text-lg"></i>
            Exportar CSV
          </button>
          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-gray-700 text-white rounded-lg text-sm font-medium hover:bg-gray-800 flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <i className="ri-printer-line text-lg"></i>
            Imprimir / PDF
          </button>
        </div>
      </div>

      {/* Selector de periodo */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 print:hidden">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Seleccionar Periodo</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Año fiscal</label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent cursor-pointer"
            >
              {availableYears.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Trimestre</label>
            <select
              value={selectedQuarter}
              onChange={(e) => setSelectedQuarter(Number(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent cursor-pointer"
            >
              {[1, 2, 3, 4].map(q => (
                <option key={q} value={q}>
                  T{q} – {getQuarterName(q)} ({getQuarterMonths(q)})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Periodo + modelo a presentar */}
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="p-4 bg-teal-50 rounded-lg border border-teal-200">
            <div className="flex items-center gap-2">
              <i className="ri-calendar-line text-teal-600 text-xl"></i>
              <div>
                <p className="text-sm font-semibold text-teal-900">
                  T{selectedQuarter} – {getQuarterName(selectedQuarter)} {selectedYear}
                </p>
                <p className="text-xs text-teal-700 mt-0.5">
                  {start} al {end}
                </p>
              </div>
            </div>
          </div>
          <div className="p-4 bg-amber-50 rounded-lg border border-amber-200">
            <div className="flex items-center gap-2">
              <i className="ri-government-line text-amber-600 text-xl"></i>
              <div>
                <p className="text-xs font-semibold text-amber-900">Declaración AEAT</p>
                <p className="text-xs text-amber-700 mt-0.5">{getModeloDeclaracion(selectedQuarter)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Resumen fiscal principal */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-gray-600">Base Imponible Total</h3>
            <div className="w-10 h-10 bg-teal-100 rounded-lg flex items-center justify-center">
              <i className="ri-calculator-line text-teal-600 text-xl"></i>
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">{fiscalSummary.baseTotal.toFixed(2)} €</p>
          <p className="text-xs text-gray-500 mt-2">Suma de bases imponibles del periodo</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-gray-600">Cuota IVA Repercutido</h3>
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <i className="ri-percent-line text-orange-600 text-xl"></i>
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">{fiscalSummary.ivaTotal.toFixed(2)} €</p>
          <p className="text-xs text-gray-500 mt-2">IVA a ingresar en Hacienda (Mod. 303)</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-gray-600">Total Facturado</h3>
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <i className="ri-money-euro-circle-line text-green-600 text-xl"></i>
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">{fiscalSummary.totalFacturado.toFixed(2)} €</p>
          <p className="text-xs text-gray-500 mt-2">Base imponible + cuota IVA</p>
        </div>
      </div>

      {/* Desglose por tipo de IVA */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-1">Desglose por Tipo de IVA</h2>
        <p className="text-xs text-gray-500 mb-4">
          Los servicios sanitarios prestados por profesionales médicos están exentos de IVA según el Art. 20.1.3º LIVA.
          Solo tributan los servicios no sanitarios (estética, nutrición sin prescripción médica, etc.).
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Tipo</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Régimen</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Base Imponible</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Cuota IVA</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {/* Exento */}
              <tr className="hover:bg-gray-50">
                <td className="px-4 py-3">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                    Exento (0%)
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-600 text-xs">Servicios sanitarios – Art. 20.1.3º LIVA</td>
                <td className="px-4 py-3 text-right font-medium text-gray-900">{fiscalSummary.baseExenta.toFixed(2)} €</td>
                <td className="px-4 py-3 text-right text-gray-500">0,00 €</td>
                <td className="px-4 py-3 text-right font-medium text-gray-900">{fiscalSummary.baseExenta.toFixed(2)} €</td>
              </tr>
              {/* 10% */}
              {fiscalSummary.base10 > 0 && (
                <tr className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
                      Reducido (10%)
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600 text-xs">Tipo reducido – Art. 91 LIVA</td>
                  <td className="px-4 py-3 text-right font-medium text-gray-900">{fiscalSummary.base10.toFixed(2)} €</td>
                  <td className="px-4 py-3 text-right text-orange-600 font-medium">{fiscalSummary.iva10.toFixed(2)} €</td>
                  <td className="px-4 py-3 text-right font-medium text-gray-900">{(fiscalSummary.base10 + fiscalSummary.iva10).toFixed(2)} €</td>
                </tr>
              )}
              {/* 21% */}
              {fiscalSummary.base21 > 0 && (
                <tr className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700">
                      General (21%)
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600 text-xs">Tipo general – Art. 90 LIVA (servicios no sanitarios)</td>
                  <td className="px-4 py-3 text-right font-medium text-gray-900">{fiscalSummary.base21.toFixed(2)} €</td>
                  <td className="px-4 py-3 text-right text-red-600 font-medium">{fiscalSummary.iva21.toFixed(2)} €</td>
                  <td className="px-4 py-3 text-right font-medium text-gray-900">{(fiscalSummary.base21 + fiscalSummary.iva21).toFixed(2)} €</td>
                </tr>
              )}
              {/* Otros */}
              {fiscalSummary.baseOtras > 0 && (
                <tr className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                      Otros tipos
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600 text-xs">Revisar con asesor fiscal</td>
                  <td className="px-4 py-3 text-right font-medium text-gray-900">{fiscalSummary.baseOtras.toFixed(2)} €</td>
                  <td className="px-4 py-3 text-right text-gray-600 font-medium">{fiscalSummary.ivaOtras.toFixed(2)} €</td>
                  <td className="px-4 py-3 text-right font-medium text-gray-900">{(fiscalSummary.baseOtras + fiscalSummary.ivaOtras).toFixed(2)} €</td>
                </tr>
              )}
              {/* Total */}
              <tr className="bg-gray-50 font-semibold border-t-2 border-gray-300">
                <td className="px-4 py-3 text-gray-900" colSpan={2}>TOTAL</td>
                <td className="px-4 py-3 text-right text-gray-900">{fiscalSummary.baseTotal.toFixed(2)} €</td>
                <td className="px-4 py-3 text-right text-gray-900">{fiscalSummary.ivaTotal.toFixed(2)} €</td>
                <td className="px-4 py-3 text-right text-gray-900">{fiscalSummary.totalFacturado.toFixed(2)} €</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Estadísticas de facturas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
              <i className="ri-file-list-3-line text-gray-600 text-2xl"></i>
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Facturas</p>
              <p className="text-2xl font-bold text-gray-900">{fiscalSummary.totalFacturas}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <i className="ri-checkbox-circle-line text-green-600 text-2xl"></i>
            </div>
            <div>
              <p className="text-sm text-gray-600">Facturas Cobradas</p>
              <p className="text-2xl font-bold text-green-600">{fiscalSummary.pagadas}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <i className="ri-time-line text-orange-600 text-2xl"></i>
            </div>
            <div>
              <p className="text-sm text-gray-600">Facturas Pendientes de Cobro</p>
              <p className="text-2xl font-bold text-orange-600">{fiscalSummary.pendientes}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabla de facturas del periodo */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Facturas del Periodo</h2>
          <p className="text-sm text-gray-600 mt-1">
            {quarterInvoices.length} facturas · Filtradas por <strong>fecha de emisión de la factura</strong> · Excluye borradores y canceladas
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Nº Factura</th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Fecha</th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Paciente</th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Concepto</th>
                <th className="px-5 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Base Imp.</th>
                <th className="px-5 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Tipo IVA</th>
                <th className="px-5 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Cuota IVA</th>
                <th className="px-5 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Total</th>
                <th className="px-5 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Estado</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {quarterInvoices.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center justify-center">
                      <i className="ri-file-list-3-line text-gray-300 text-5xl mb-3"></i>
                      <p className="text-gray-500 font-medium">No hay facturas en este periodo</p>
                      <p className="text-sm text-gray-400 mt-1">Selecciona otro trimestre o año</p>
                    </div>
                  </td>
                </tr>
              ) : (
                quarterInvoices.map((factura) => (
                  <tr key={factura.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{factura.id}</td>
                    <td className="px-5 py-4 whitespace-nowrap text-sm text-gray-600">
                      {new Date(factura.fecha).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap text-sm text-gray-900">{factura.paciente}</td>
                    <td className="px-5 py-4 text-sm text-gray-600 max-w-xs truncate">{factura.concepto}</td>
                    <td className="px-5 py-4 whitespace-nowrap text-right text-sm font-medium text-gray-900">
                      {factura.baseImponible.toFixed(2)} €
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap text-center">
                      {factura.tipoIva === 0 ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">Exento</span>
                      ) : factura.tipoIva === 10 ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700">10%</span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700">{factura.tipoIva}%</span>
                      )}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap text-right text-sm text-gray-600">
                      {factura.iva.toFixed(2)} €
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap text-right text-sm font-bold text-gray-900">
                      {factura.total.toFixed(2)} €
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap text-center">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        factura.estado === 'Pagada' ? 'bg-green-100 text-green-800' :
                        factura.estado === 'Emitida' ? 'bg-orange-100 text-orange-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {factura.estado === 'Pagada' && <i className="ri-checkbox-circle-fill mr-1"></i>}
                        {factura.estado === 'Emitida' && <i className="ri-time-fill mr-1"></i>}
                        {factura.estado}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Aviso legal */}
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
        <div className="flex gap-3">
          <i className="ri-alert-line text-amber-600 text-xl flex-shrink-0 mt-0.5"></i>
          <div>
            <h3 className="text-sm font-semibold text-amber-900">Aviso importante</h3>
            <ul className="text-sm text-amber-800 mt-1 space-y-1 list-disc list-inside">
              <li>
                Los servicios sanitarios prestados por médicos, dentistas, psicólogos y otros profesionales sanitarios están <strong>exentos de IVA</strong> (Art. 20.1.3º LIVA). Verifica que cada factura tenga el tipo correcto.
              </li>
              <li>
                Solo tributan al 21% los servicios no sanitarios (estética sin prescripción médica, venta de productos, etc.).
              </li>
              <li>
                Este informe es orientativo. <strong>Consulta siempre con tu asesor fiscal</strong> antes de presentar cualquier declaración ante la AEAT.
              </li>
              <li>
                Las facturas en estado "Borrador" o "Cancelada" no se incluyen en los cálculos.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
