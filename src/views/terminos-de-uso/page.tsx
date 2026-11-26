import { useEffect, lazy, Suspense } from 'react';
import Navbar from '../home/components/Navbar';
import { generateTerminosDeUsoSchema } from '../../utils/seo';

const Footer = lazy(() => import('../home/components/Footer'));

export default function TerminosDeUso() {
  useEffect(() => {
    document.title = 'Términos de Uso - GastroNova | Software de Hostelería e IA';
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify(generateTerminosDeUsoSchema());
    script.id = 'terms-schema';
    document.head.appendChild(script);
    return () => {
      script.parentNode?.removeChild(script);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#FBFBFA]">
      <Navbar isScrolled={true} />
      <main className="pt-32 pb-20 px-6">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-[#18181B] mb-4">Términos de Uso</h1>
          <p className="text-sm text-[#71717A] mb-8">
            Condiciones generales de contratación y uso de GastroNova SaaS B2B
          </p>

          <div className="space-y-8 text-[#3F3F46] leading-relaxed">
            <section>
              <h2 className="text-xl font-semibold text-[#18181B] mb-3">
                1. Objeto de la Licencia SaaS
              </h2>
              <p>
                GastroNova concede al establecimiento suscrito una licencia no exclusiva de acceso a
                la plataforma web y panel de administración para gestión de reservas WhatsApp,
                sala, lectura automática de albaranes/facturas con IA, caja, TPV, P&amp;G,
                escandallos y control horario conforme al plan contratado (Starter, Pro o Grupo
                Multi-local).
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-[#18181B] mb-3">
                2. Cuotas Mensuales de Procesamiento IA
              </h2>
              <p>
                Cada suscripción incluye una cuota mensual de lectura automática de documentos con
                IA por restaurante (150 en Starter, 400 en Pro y 1.200 en Multi-local). Al
                alcanzarse el límite mensual, los módulos operativos siguen funcionando con
                normalidad y los nuevos documentos pueden introducirse manualmente o ampliar el
                plan contratado.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-[#18181B] mb-3">
                3. Supervisión Contable y Fiscal
              </h2>
              <p>
                Aunque GastroNova aplica reglas de reconciliación matemática y extracción
                automática de importes y tipos de IVA, la revisión final previa a la presentación de
                impuestos (Modelo 303 u otros) corresponde siempre al restaurante y a su asesoría
                fiscal.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-[#18181B] mb-3">
                4. Soporte y Baja
              </h2>
              <p>
                La suscripción carece de permanencia obligatoria salvo acuerdo específico. Para
                incidencias o bajas puedes contactar en xtechconsultantit@gmail.com o en el +34 683
                258 693.
              </p>
            </section>
          </div>
        </div>
      </main>
      <Suspense fallback={null}>
        <Footer />
      </Suspense>
    </div>
  );
}
