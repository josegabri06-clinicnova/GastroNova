import { useEffect, lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../home/components/Navbar';
import { GASTRONOVA_SITE_URL, generatePrivacyPolicySchema } from '../../utils/seo';

const Footer = lazy(() => import('../home/components/Footer'));

export default function PrivacyPolicy() {
  useEffect(() => {
    const title = 'Política de Privacidad - GastroNova | Protección de Datos RGPD';
    document.title = title;
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify(generatePrivacyPolicySchema());
    script.id = 'privacy-schema';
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
          <h1 className="text-4xl font-bold text-[#18181B] mb-4">Política de Privacidad</h1>
          <p className="text-sm text-[#71717A] mb-8">
            Sitio oficial: {GASTRONOVA_SITE_URL}
          </p>

          <div className="space-y-8 text-[#3F3F46] leading-relaxed">
            <section>
              <h2 className="text-xl font-semibold text-[#18181B] mb-3">
                1. Responsable y Tratamiento Multi-Restaurante
              </h2>
              <p>
                GastroNova actúa como Encargado del Tratamiento respecto a las reservas de
                comensales, conversaciones de WhatsApp, albaranes/facturas de proveedores y
                registros de equipo cargados por cada restaurante cliente. Cada establecimiento
                disfruta de aislamiento estricto por identificador de restaurante (RLS) y acceso
                controlado mediante autenticación y roles.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-[#18181B] mb-3">
                2. Datos Tratados y Finalidad
              </h2>
              <ul className="list-disc pl-6 space-y-2">
                <li>Datos de cuenta y personal del restaurante (nombre, correo, rol y fichajes).</li>
                <li>Datos de reservas y mensajería WhatsApp para confirmación y atención en sala.</li>
                <li>Documentos de compra (albaranes y facturas en PDF/imagen) custodiados en almacenamiento privado cifrado para conciliación contable y exportación fiscal.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-[#18181B] mb-3">
                3. Seguridad y Conservación
              </h2>
              <p>
                Todos los ficheros originales de albaranes se almacenan en buckets privados
                inaccesibles públicamente y servidos únicamente tras validación de sesión y
                pertenencia al restaurante. Las credenciales y pines de operario permanecen ocultos
                en respuestas API y protegidos mediante límite de intentos.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-[#18181B] mb-3">
                4. Derechos RGPD
              </h2>
              <p>
                Puedes ejercer tus derechos de acceso, rectificación, supresión, limitación y
                portabilidad escribiendo a{' '}
                <a href="mailto:xtechconsultantit@gmail.com" className="text-[#183B6B] underline">
                  xtechconsultantit@gmail.com
                </a>
                . Consulta también nuestra{' '}
                <Link to="/politica-de-cookies" className="text-[#183B6B] underline">
                  Política de Cookies
                </Link>
                .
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
