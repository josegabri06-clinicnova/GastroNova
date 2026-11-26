import { useEffect, lazy, Suspense } from 'react';
import Navbar from '../home/components/Navbar';
import { GASTRONOVA_SITE_URL, generateLegalNoticeSchema } from '../../utils/seo';

const Footer = lazy(() => import('../home/components/Footer'));

export default function LegalNotice() {
  useEffect(() => {
    const title = 'Aviso Legal - GastroNova | Software para Restaurantes con IA';
    const description =
      'Aviso legal de GastroNova, plataforma SaaS de gestión para hostelería y restauración conforme a la LSSI-CE.';

    document.title = title;
    const setMetaTag = (name: string, content: string, isProperty = false) => {
      const attribute = isProperty ? 'property' : 'name';
      let element = document.querySelector(`meta[${attribute}="${name}"]`);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attribute, name);
        document.head.appendChild(element);
      }
      element.setAttribute('content', content);
    };

    setMetaTag('description', description);
    setMetaTag('robots', 'index, follow');
    setMetaTag('og:title', title, true);
    setMetaTag('og:description', description, true);
    setMetaTag('og:url', `${GASTRONOVA_SITE_URL}/aviso-legal`, true);
    setMetaTag('og:type', 'website', true);

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify(generateLegalNoticeSchema());
    script.id = 'legal-schema';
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
          <h1 className="text-4xl font-bold text-[#18181B] mb-4">Aviso Legal</h1>
          <p className="text-sm text-[#71717A] mb-8">
            Última actualización:{' '}
            {new Date().toLocaleDateString('es-ES', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>

          <div className="space-y-8 text-[#3F3F46] leading-relaxed">
            <section>
              <h2 className="text-xl font-semibold text-[#18181B] mb-3">
                1. Datos Identificativos (LSSI-CE)
              </h2>
              <p className="mb-4">
                En cumplimiento del artículo 10 de la Ley 34/2002 (LSSI-CE), GastroNova es una
                plataforma SaaS especializada en digitalización de restaurantes y grupos de
                hostelería: automatización de reservas por WhatsApp, digitalización de albaranes y
                facturas con IA, control de caja, escandallos, P&amp;G y fichajes de equipo.
              </p>
              <div className="bg-white border border-[#E5E7EB] p-5 rounded-xl space-y-1.5 text-sm">
                <p><strong>Denominación:</strong> GastroNova (XTech Consultant IT)</p>
                <p><strong>Ubicación:</strong> España</p>
                <p><strong>Correo electrónico:</strong> xtechconsultantit@gmail.com</p>
                <p><strong>Teléfono de soporte:</strong> +34 683 258 693</p>
                <p><strong>Sitio web:</strong> {GASTRONOVA_SITE_URL}</p>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-[#18181B] mb-3">
                2. Objeto y Acceso al Servicio
              </h2>
              <p>
                El acceso al área de administración requiere credenciales autenticadas y asignación
                autorizada al restaurante correspondiente. Queda prohibido todo intento de acceso
                no autorizado a datos de terceros establecimientos, scraping automatizado o uso
                ilícito de la infraestructura de IA y mensajería.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-[#18181B] mb-3">
                3. Propiedad Intelectual e Industrial
              </h2>
              <p>
                El código fuente, diseño, logotipos, interfaces, flujos de IA y documentación de
                GastroNova pertenecen a su titular. Los documentos contables, albaranes, cartas y
                datos operativos subidos por cada restaurante siguen siendo propiedad exclusiva del
                cliente correspondiente.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-[#18181B] mb-3">
                4. Legislación Aplicable
              </h2>
              <p>
                El presente aviso legal se rige por la legislación española y europea vigente,
                incluyendo el RGPD (UE 2016/679) y la LOPDGDD (Ley Orgánica 3/2018).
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
