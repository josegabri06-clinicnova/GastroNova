import { useEffect, lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../home/components/Navbar';
import { generateCookiePolicySchema } from '../../utils/seo';

const Footer = lazy(() => import('../home/components/Footer'));

export default function CookiePolicy() {
  useEffect(() => {
    document.title = 'Política de Cookies - ClinicNova';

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

    const title = 'Política de Cookies - ClinicNova | Gestión Cookies RGPD';
    const description = 'Política de cookies de ClinicNova, software gestión clínicas. Información detallada sobre cookies utilizadas, su finalidad, duración y cómo gestionarlas según el RGPD y la LSSI.';
    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';
    const ogImage = 'https://static.readdy.ai/image/0b264fabe3cbe6b589542eff2ec9fe25/621b1759ed850cfcc672c9512ba17789.png';

    document.title = title;
    setMetaTag('description', description);
    setMetaTag('keywords', 'política cookies ClinicNova, gestión cookies software médico, cookies RGPD plataforma clínicas');
    setMetaTag('robots', 'index, follow');
    setMetaTag('og:title', title, true);
    setMetaTag('og:description', description, true);
    setMetaTag('og:url', `${siteUrl}/politica-de-cookies`, true);
    setMetaTag('og:type', 'website', true);
    setMetaTag('og:image', ogImage, true);
    setMetaTag('twitter:card', 'summary');
    setMetaTag('twitter:title', title);
    setMetaTag('twitter:description', description);

    let canonicalLink = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.rel = 'canonical';
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.href = `${(process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com'}/politica-de-cookies`;

    const schema = generateCookiePolicySchema();
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.async = true;
    script.text = JSON.stringify(schema);
    script.id = 'cookie-policy-schema';
    document.head.appendChild(script);

    return () => {
      script.parentNode?.removeChild(script);
    };
  }, []);

  const handleReopenCookiePanel = () => {
    localStorage.removeItem('cookie-consent');
    localStorage.removeItem('cookie-consent-date');
    localStorage.removeItem('cookie-consent-prefs');
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar isScrolled={true} />

      <div className="pt-32 pb-20 px-6">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold text-[#0A0F1A] mb-6">
            Política de Cookies
          </h1>

          <p className="text-base text-[#6B7280] mb-8">
            Última actualización: {new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>

          <div className="space-y-8 text-[#374151]">

            {/* ¿Qué son las cookies? */}
            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">¿Qué son las cookies?</h2>
              <p className="text-base leading-relaxed mb-4">
                Las cookies son pequeños archivos de texto que se almacenan en su dispositivo (ordenador, tablet o móvil) cuando visita un sitio web. Permiten que el sitio reconozca su dispositivo y recuerde información sobre su visita, como sus preferencias o el estado de su sesión.
              </p>
              <p className="text-base leading-relaxed mb-4">
                Son esenciales para el funcionamiento de muchos sitios web modernos y mejoran significativamente la experiencia de navegación al hacer los sitios más rápidos, seguros y personalizados.
              </p>
              <p className="text-base leading-relaxed">
                En el contexto de la plataforma ClinicNova, las cookies desempeñan un papel fundamental para garantizar el correcto funcionamiento de las herramientas de gestión de clínicas, el panel de administración multiusuario, la automatización de citas médicas y la facturación electrónica. Sin las cookies esenciales, no sería posible mantener la sesión de usuario activa ni acceder a las funcionalidades protegidas del sistema de gestión para clínicas dentales, médicas y estéticas.
              </p>
            </section>

            {/* ¿Cómo las usamos? */}
            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">¿Cómo utilizamos las cookies?</h2>
              <p className="text-base leading-relaxed mb-4">
                En <strong>ClinicNova</strong> utilizamos únicamente las cookies necesarias para el correcto funcionamiento del sitio, el análisis de uso y la medición de campañas publicitarias. A continuación detallamos exactamente qué cookies instalamos y con qué finalidad.
              </p>
              <p className="text-base leading-relaxed mb-4">
                Nuestra plataforma de gestión de clínicas utiliza cookies de forma responsable y transparente, siempre en cumplimiento del Reglamento General de Protección de Datos (RGPD) y la Ley de Servicios de la Sociedad de la Información (LSSI). Las cookies analíticas nos permiten comprender cómo los profesionales sanitarios utilizan nuestras herramientas de automatización de citas, gestión de pacientes y facturación electrónica, lo que nos ayuda a mejorar continuamente la experiencia de usuario y a desarrollar nuevas funcionalidades adaptadas a las necesidades reales de clínicas y centros médicos en España.
              </p>
              <p className="text-base leading-relaxed">
                Las cookies de marketing se utilizan exclusivamente para medir la efectividad de nuestras campañas de comunicación dirigidas a profesionales del sector sanitario, dentistas, médicos estéticos y administradores de clínicas que puedan beneficiarse de nuestros servicios de digitalización. En ningún caso utilizamos cookies para rastrear actividad médica sensible o datos de pacientes.
              </p>
            </section>

            {/* Tipos de cookies */}
            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-6">Cookies que utilizamos</h2>
              <p className="text-base leading-relaxed mb-6">
                A continuación presentamos un inventario detallado de todas las cookies que utilizamos en www.clinic-nova.com, clasificadas por categoría, finalidad, proveedor y duración. Esta información se actualiza periódicamente para reflejar cualquier cambio en las cookies utilizadas por nuestros servicios de gestión de clínicas y sus proveedores tecnológicos.
              </p>
              <p className="text-base leading-relaxed mb-6">
                Es importante destacar que las cookies de autenticación relacionadas con Supabase son imprescindibles para el acceso al panel de administración de clínicas, donde los usuarios gestionan citas, pacientes, historiales médicos, facturas y configuraciones. La desactivación de estas cookies impedirá el acceso a las funcionalidades principales de la plataforma ClinicNova.
              </p>

              <div className="space-y-6">

                {/* 1. Esenciales */}
                <div className="border border-[#E5E7EB] rounded-xl p-6">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="w-8 h-8 flex items-center justify-center bg-[#DCFCE7] rounded-full text-[#16a34a] font-bold text-sm">1</span>
                    <h3 className="text-xl font-semibold text-[#0A0F1A]">Cookies Esenciales (Técnicas)</h3>
                    <span className="ml-auto px-3 py-1 bg-[#DCFCE7] text-[#16a34a] text-xs font-bold rounded-full">Siempre activas</span>
                  </div>
                  <p className="text-base leading-relaxed mb-4 text-[#6B7280]">
                    Estrictamente necesarias para el funcionamiento del sitio. No pueden desactivarse. Sin ellas, el sitio no funcionaría correctamente.
                  </p>
                  <p className="text-base leading-relaxed mb-4 text-[#6B7280]">
                    Estas cookies son fundamentales para el acceso al panel de administración de ClinicNova, la gestión de sesiones de usuario, la protección contra ataques de seguridad y el mantenimiento de las preferencias de configuración del sistema. Incluyen tokens de autenticación de Supabase, que garantizan que solo los usuarios autorizados puedan acceder a datos de pacientes, citas médicas y facturación de su clínica.
                  </p>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-[#F9FAFB]">
                        <tr>
                          <th className="px-4 py-3 text-left font-semibold text-[#0A0F1A]">Cookie</th>
                          <th className="px-4 py-3 text-left font-semibold text-[#0A0F1A]">Proveedor</th>
                          <th className="px-4 py-3 text-left font-semibold text-[#0A0F1A]">Finalidad</th>
                          <th className="px-4 py-3 text-left font-semibold text-[#0A0F1A]">Duración</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5E7EB]">
                        <tr>
                          <td className="px-4 py-3 font-mono text-xs text-[#0A0F1A]">cookie-consent</td>
                          <td className="px-4 py-3">ClinicNova</td>
                          <td className="px-4 py-3">Almacena la decisión del usuario sobre el uso de cookies (aceptadas, rechazadas o personalizadas)</td>
                          <td className="px-4 py-3">1 año</td>
                        </tr>
                        <tr>
                          <td className="px-4 py-3 font-mono text-xs text-[#0A0F1A]">cookie-consent-date</td>
                          <td className="px-4 py-3">ClinicNova</td>
                          <td className="px-4 py-3">Registra la fecha y hora en que el usuario otorgó o modificó su consentimiento</td>
                          <td className="px-4 py-3">1 año</td>
                        </tr>
                        <tr>
                          <td className="px-4 py-3 font-mono text-xs text-[#0A0F1A]">cookie-consent-prefs</td>
                          <td className="px-4 py-3">ClinicNova</td>
                          <td className="px-4 py-3">Guarda las preferencias detalladas de cookies cuando el usuario personaliza su elección (analíticas y marketing)</td>
                          <td className="px-4 py-3">1 año</td>
                        </tr>
                        <tr>
                          <td className="px-4 py-3 font-mono text-xs text-[#0A0F1A]">sb-access-token</td>
                          <td className="px-4 py-3">Supabase</td>
                          <td className="px-4 py-3">Token de acceso para autenticar al usuario en el panel de administración de la clínica</td>
                          <td className="px-4 py-3">1 hora</td>
                        </tr>
                        <tr>
                          <td className="px-4 py-3 font-mono text-xs text-[#0A0F1A]">sb-refresh-token</td>
                          <td className="px-4 py-3">Supabase</td>
                          <td className="px-4 py-3">Token de renovación de sesión para mantener al usuario autenticado sin necesidad de volver a iniciar sesión</td>
                          <td className="px-4 py-3">60 días</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <p className="text-sm text-[#9CA3AF] mt-3">
                    Estas cookies no recopilan información personal identificable ni se utilizan para fines publicitarios. Su única finalidad es garantizar la seguridad y funcionalidad del sistema de gestión de clínicas.
                  </p>
                </div>

                {/* 2. Analíticas */}
                <div className="border border-[#E5E7EB] rounded-xl p-6">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="w-8 h-8 flex items-center justify-center bg-[#EFF6FF] rounded-full text-[#2563EB] font-bold text-sm">2</span>
                    <h3 className="text-xl font-semibold text-[#0A0F1A]">Cookies Analíticas</h3>
                    <span className="ml-auto px-3 py-1 bg-[#EFF6FF] text-[#2563EB] text-xs font-bold rounded-full">Requieren consentimiento</span>
                  </div>
                  <p className="text-base leading-relaxed mb-4 text-[#6B7280]">
                    Nos permiten medir el tráfico y analizar el comportamiento de los visitantes de forma anónima y agregada, para mejorar el rendimiento y los contenidos del sitio. Son instaladas por <strong>Google Analytics</strong>.
                  </p>
                  <p className="text-base leading-relaxed mb-4 text-[#6B7280]">
                    Google Analytics nos proporciona información agregada y anónima sobre cómo los profesionales sanitarios navegan por nuestro sitio web, qué páginas visitan con más frecuencia, cuánto tiempo permanecen en cada sección y desde qué dispositivos acceden. Esta información es fundamental para optimizar la experiencia de usuario de nuestra plataforma de gestión de clínicas y para entender qué funcionalidades generan más interés entre dentistas, médicos estéticos y administradores de centros médicos.
                  </p>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-[#F9FAFB]">
                        <tr>
                          <th className="px-4 py-3 text-left font-semibold text-[#0A0F1A]">Cookie</th>
                          <th className="px-4 py-3 text-left font-semibold text-[#0A0F1A]">Proveedor</th>
                          <th className="px-4 py-3 text-left font-semibold text-[#0A0F1A]">Finalidad</th>
                          <th className="px-4 py-3 text-left font-semibold text-[#0A0F1A]">Duración</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5E7EB]">
                        <tr>
                          <td className="px-4 py-3 font-mono text-xs text-[#0A0F1A]">_ga</td>
                          <td className="px-4 py-3">Google Analytics</td>
                          <td className="px-4 py-3">Distinguir usuarios únicos</td>
                          <td className="px-4 py-3">2 años</td>
                        </tr>
                        <tr>
                          <td className="px-4 py-3 font-mono text-xs text-[#0A0F1A]">_gid</td>
                          <td className="px-4 py-3">Google Analytics</td>
                          <td className="px-4 py-3">Distinguir usuarios únicos</td>
                          <td className="px-4 py-3">24 horas</td>
                        </tr>
                        <tr>
                          <td className="px-4 py-3 font-mono text-xs text-[#0A0F1A]">_gat_UA-*</td>
                          <td className="px-4 py-3">Google Analytics</td>
                          <td className="px-4 py-3">Limitar la tasa de solicitudes</td>
                          <td className="px-4 py-3">1 minuto</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <p className="text-xs text-[#9CA3AF] mt-3">
                    Política de privacidad de Google Analytics: <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer nofollow" className="text-[#14B8A6] hover:underline">policies.google.com/privacy</a>
                  </p>
                  <p className="text-xs text-[#9CA3AF] mt-2">
                    Google Analytics puede transferir datos a servidores ubicados en Estados Unidos. Google está certificado bajo el Privacy Shield y aplica las cláusulas contractuales tipo de la Comisión Europea para garantizar un nivel adecuado de protección de datos.
                  </p>
                </div>

                {/* 3. Marketing */}
                <div className="border border-[#E5E7EB] rounded-xl p-6">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="w-8 h-8 flex items-center justify-center bg-[#FFF7ED] rounded-full text-[#EA580C] font-bold text-sm">3</span>
                    <h3 className="text-xl font-semibold text-[#0A0F1A]">Cookies de Marketing y Publicidad</h3>
                    <span className="ml-auto px-3 py-1 bg-[#FFF7ED] text-[#EA580C] text-xs font-bold rounded-full">Requieren consentimiento</span>
                  </div>
                  <p className="text-base leading-relaxed mb-4 text-[#6B7280]">
                    Se utilizan para medir la efectividad de nuestras campañas publicitarias en redes sociales y para mostrar anuncios relevantes a usuarios que han visitado previamente el sitio (remarketing). Son instaladas por <strong>Meta (Facebook/Instagram)</strong>.
                  </p>
                  <p className="text-base leading-relaxed mb-4 text-[#6B7280]">
                    Las cookies de marketing nos permiten llegar a profesionales del sector sanitario que podrían beneficiarse de los servicios de digitalización de ClinicNova, como la automatización de citas mediante WhatsApp, la gestión de pacientes y la facturación electrónica para clínicas. El remarketing nos permite mostrar anuncios relevantes sobre nuestra plataforma de gestión de clínicas a usuarios que ya han mostrado interés en nuestros servicios, de forma que puedan completar su registro o solicitar una demostración personalizada.
                  </p>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-[#F9FAFB]">
                        <tr>
                          <th className="px-4 py-3 text-left font-semibold text-[#0A0F1A]">Cookie</th>
                          <th className="px-4 py-3 text-left font-semibold text-[#0A0F1A]">Proveedor</th>
                          <th className="px-4 py-3 text-left font-semibold text-[#0A0F1A]">Finalidad</th>
                          <th className="px-4 py-3 text-left font-semibold text-[#0A0F1A]">Duración</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5E7EB]">
                        <tr>
                          <td className="px-4 py-3 font-mono text-xs text-[#0A0F1A]">_fbp</td>
                          <td className="px-4 py-3">Meta (Facebook)</td>
                          <td className="px-4 py-3">Seguimiento de conversiones y remarketing</td>
                          <td className="px-4 py-3">3 meses</td>
                        </tr>
                        <tr>
                          <td className="px-4 py-3 font-mono text-xs text-[#0A0F1A]">fr</td>
                          <td className="px-4 py-3">Meta (Facebook)</td>
                          <td className="px-4 py-3">Publicidad dirigida</td>
                          <td className="px-4 py-3">3 meses</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <p className="text-xs text-[#9CA3AF] mt-3">
                    Política de privacidad de Meta: <a href="https://www.facebook.com/privacy/policy/" target="_blank" rel="noopener noreferrer nofollow" className="text-[#14B8A6] hover:underline">facebook.com/privacy/policy</a>
                  </p>
                  <p className="text-xs text-[#9CA3AF] mt-2">
                    Meta Platforms, Inc. está certificada bajo el Privacy Shield y aplica salvaguardas apropiadas para las transferencias internacionales de datos conforme al RGPD.
                  </p>
                </div>

              </div>
            </section>

            {/* Base legal */}
            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">Base legal para el uso de cookies</h2>
              <p className="text-base leading-relaxed mb-4">
                El uso de cookies se fundamenta en las siguientes bases legales del Reglamento General de Protección de Datos (RGPD) y la Ley 34/2002 de Servicios de la Sociedad de la Información (LSSI):
              </p>
              <p className="text-base leading-relaxed mb-4">
                El tratamiento de datos personales mediante cookies está sujeto a un régimen específico dentro del marco normativo europeo y español. La Comisión Europea y la Agencia Española de Protección de Datos (AEPD) han establecido directrices claras sobre qué tipo de cookies requieren consentimiento previo y cuáles pueden instalarse sobre la base del interés legítimo del prestador de servicios. En ClinicNova seguimos estrictamente estas directrices para garantizar el cumplimiento normativo y la transparencia con nuestros usuarios.
              </p>
              <div className="space-y-3">
                <div className="flex gap-3 p-4 bg-[#F9FAFB] rounded-lg">
                  <span className="w-6 h-6 flex items-center justify-center bg-[#DCFCE7] rounded-full text-[#16a34a] text-xs font-bold flex-shrink-0 mt-0.5">✓</span>
                  <div>
                    <p className="font-semibold text-[#0A0F1A] text-sm">Cookies esenciales</p>
                    <p className="text-sm text-[#6B7280]">Interés legítimo (Art. 6.1.f RGPD) — necesarias para prestar el servicio solicitado. No requieren consentimiento previo.</p>
                  </div>
                </div>
                <div className="flex gap-3 p-4 bg-[#F9FAFB] rounded-lg">
                  <span className="w-6 h-6 flex items-center justify-center bg-[#EFF6FF] rounded-full text-[#2563EB] text-xs font-bold flex-shrink-0 mt-0.5">!</span>
                  <div>
                    <p className="font-semibold text-[#0A0F1A] text-sm">Cookies analíticas</p>
                    <p className="text-sm text-[#6B7280]">Consentimiento expreso (Art. 6.1.a RGPD) — solo se activan si el usuario acepta su uso mediante el banner de cookies.</p>
                  </div>
                </div>
                <div className="flex gap-3 p-4 bg-[#F9FAFB] rounded-lg">
                  <span className="w-6 h-6 flex items-center justify-center bg-[#FFF7ED] rounded-full text-[#EA580C] text-xs font-bold flex-shrink-0 mt-0.5">!</span>
                  <div>
                    <p className="font-semibold text-[#0A0F1A] text-sm">Cookies de marketing</p>
                    <p className="text-sm text-[#6B7280]">Consentimiento expreso (Art. 6.1.a RGPD) — solo se activan si el usuario acepta su uso mediante el banner de cookies.</p>
                  </div>
                </div>
              </div>
              <p className="text-base leading-relaxed mt-4">
                La AEPD ha publicado una guía específica sobre el uso de cookies que puede consultar en su sitio web oficial. En ClinicNova mantenemos nuestro sistema de gestión de cookies actualizado conforme a las últimas directrices de la autoridad de control.
              </p>
            </section>

            {/* Gestión */}
            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">Cómo gestionar las cookies</h2>
              <p className="text-base leading-relaxed mb-4">
                Puede gestionar sus preferencias de cookies de las siguientes maneras:
              </p>
              <p className="text-base leading-relaxed mb-4">
                La gestión de cookies es un derecho fundamental del usuario conforme al RGPD. En ClinicNova ponemos a su disposición múltiples mecanismos para controlar qué cookies se instalan en su dispositivo, garantizando que siempre pueda ejercer su derecho a la oposición y a la retirada del consentimiento cuando lo desee. Es importante que entienda que desactivar ciertas cookies puede afectar al funcionamiento de algunas funcionalidades de nuestra plataforma de gestión de clínicas, especialmente aquellas relacionadas con la autenticación y el acceso al panel de administración.
              </p>

              <div className="bg-[#F0FDF4] border border-[#BBF7D0] rounded-xl p-6 mb-6">
                <h3 className="text-lg font-semibold text-[#0A0F1A] mb-2">Panel de preferencias de ClinicNova</h3>
                <p className="text-base leading-relaxed mb-4 text-[#6B7280]">
                  Puede cambiar o retirar su consentimiento en cualquier momento haciendo clic en el botón siguiente. Se recargará la página y aparecerá de nuevo el panel de cookies.
                </p>
                <button
                  onClick={handleReopenCookiePanel}
                  className="px-6 py-3 bg-[#16a34a] text-white rounded-lg font-medium hover:bg-[#15803d] transition-colors whitespace-nowrap cursor-pointer"
                >
                  Gestionar mis preferencias de cookies
                </button>
              </div>

              <h3 className="text-lg font-semibold text-[#0A0F1A] mb-3">Configuración del navegador</h3>
              <p className="text-base leading-relaxed mb-4">
                También puede bloquear o eliminar cookies directamente desde su navegador:
              </p>
              <p className="text-base leading-relaxed mb-4">
                Todos los navegadores modernos permiten gestionar las cookies de forma granular. Puede configurar su navegador para que bloquee todas las cookies, solo las de terceros, o para que le pregunte antes de instalar cada cookie. Tenga en cuenta que una configuración muy restrictiva puede impedir el acceso a ciertas funcionalidades de la plataforma ClinicNova, especialmente el panel de administración de clínicas y las herramientas de gestión de citas y pacientes.
              </p>

              <div className="space-y-4">
                {[
                  {
                    name: 'Google Chrome',
                    path: 'Configuración → Privacidad y seguridad → Cookies y otros datos de sitios',
                    url: 'https://support.google.com/chrome/answer/95647',
                  },
                  {
                    name: 'Mozilla Firefox',
                    path: 'Opciones → Privacidad y seguridad → Cookies y datos del sitio',
                    url: 'https://support.mozilla.org/es/kb/habilitar-y-deshabilitar-cookies-sitios-web-rastrear-preferencias',
                  },
                  {
                    name: 'Safari',
                    path: 'Preferencias → Privacidad → Gestionar datos de sitios web',
                    url: 'https://support.apple.com/es-es/guide/safari/sfri11471/mac',
                  },
                  {
                    name: 'Microsoft Edge',
                    path: 'Configuración → Cookies y permisos del sitio → Administrar y eliminar cookies',
                    url: 'https://support.microsoft.com/es-es/microsoft-edge/eliminar-las-cookies-en-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09',
                  },
                ].map((browser) => (
                  <div key={browser.name} className="border-l-4 border-[#14B8A6] pl-4">
                    <h4 className="font-semibold text-[#0A0F1A] mb-1">{browser.name}</h4>
                    <p className="text-sm text-[#6B7280] mb-1">{browser.path}</p>
                    <a href={browser.url} target="_blank" rel="noopener noreferrer nofollow" className="text-[#14B8A6] hover:underline text-sm cursor-pointer">
                      Más información →
                    </a>
                  </div>
                ))}
              </div>

              <div className="mt-6 p-4 bg-[#FEF3C7] border-l-4 border-[#F59E0B] rounded-lg">
                <p className="text-sm text-[#92400E]">
                  <strong>Importante:</strong> Si desactiva todas las cookies, algunas funcionalidades del sitio (como el acceso al panel de administración) pueden dejar de funcionar correctamente. Le recomendamos mantener activas las cookies esenciales para garantizar el correcto funcionamiento de la plataforma de gestión de clínicas.
                </p>
              </div>
            </section>

            {/* Duración */}
            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">Duración de las cookies</h2>
              <p className="text-base leading-relaxed mb-4">
                Las cookies pueden clasificarse según el tiempo que permanecen activas en el dispositivo del usuario. Esta clasificación es importante para entender cuánto tiempo se conserva la información y qué implicaciones tiene para la privacidad del usuario. En ClinicNova utilizamos tanto cookies de sesión como cookies persistentes, siempre con el mínimo tiempo de conservación necesario para cumplir la finalidad para la que fueron instaladas.
              </p>
              <ul className="list-disc pl-6 space-y-2 text-base">
                <li><strong>Cookies de sesión:</strong> Se eliminan automáticamente al cerrar el navegador (p. ej. tokens de acceso de corta duración).</li>
                <li><strong>Cookies persistentes:</strong> Permanecen en su dispositivo durante el período indicado en la tabla o hasta que las elimine manualmente (p. ej. preferencias de consentimiento, identificadores de análisis).</li>
              </ul>
              <p className="text-base leading-relaxed mt-4">
                Las cookies de sesión son fundamentales para el funcionamiento del panel de administración de ClinicNova, ya que garantizan que los datos de pacientes, citas y facturas se mantengan protegidos durante la navegación. Las cookies persistentes se utilizan para recordar sus preferencias de consentimiento y para proporcionar análisis estadísticos de uso de la plataforma.
              </p>
            </section>

            {/* Derechos RGPD */}
            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">Sus derechos según el RGPD</h2>
              <p className="text-base leading-relaxed mb-4">
                En relación con el uso de cookies y el tratamiento de sus datos personales, usted tiene los siguientes derechos:
              </p>
              <p className="text-base leading-relaxed mb-4">
                El Reglamento General de Protección de Datos (RGPD) establece un marco de derechos robusto para los ciudadanos de la Unión Europea. Como usuario de la plataforma ClinicNova, estos derechos se aplican a todos los datos personales que tratamos, incluyendo aquellos relacionados con el uso de cookies, la navegación por nuestro sitio web y la interacción con nuestras herramientas de gestión de clínicas. Nuestro equipo de protección de datos está especializado en resolver consultas relacionadas con el ejercicio de estos derechos en el contexto del sector sanitario.
              </p>
              <ul className="list-disc pl-6 space-y-2 text-base">
                <li><strong>Acceso:</strong> Conocer qué cookies utilizamos y qué datos recopilamos.</li>
                <li><strong>Rectificación:</strong> Corregir cualquier información inexacta.</li>
                <li><strong>Supresión:</strong> Solicitar la eliminación de sus datos personales.</li>
                <li><strong>Oposición:</strong> Oponerse al uso de cookies no esenciales en cualquier momento.</li>
                <li><strong>Retirada del consentimiento:</strong> Puede retirar su consentimiento en cualquier momento sin que ello afecte a la licitud del tratamiento previo.</li>
                <li><strong>Portabilidad:</strong> Recibir sus datos en un formato estructurado y de uso común.</li>
                <li><strong>Reclamación:</strong> Presentar una reclamación ante la Agencia Española de Protección de Datos (AEPD) en <a href="https://www.aepd.es" target="_blank" rel="noopener noreferrer nofollow" className="text-[#14B8A6] hover:underline">www.aepd.es</a>.</li>
              </ul>
              <p className="text-base leading-relaxed mt-4">
                Para ejercer estos derechos, contáctenos en: <a href="mailto:xtechconsultantit@gmail.com" className="text-[#14B8A6] hover:underline cursor-pointer">xtechconsultantit@gmail.com</a>
              </p>
              <p className="text-base leading-relaxed mt-4">
                El ejercicio de estos derechos es gratuito y puede realizarse en cualquier momento. Responderemos a todas las solicitudes en el plazo máximo de un mes, prorrogable a dos meses en caso de solicitudes particularmente complejas. Si no estuviera satisfecho con nuestra respuesta, tiene derecho a presentar una reclamación ante la AEPD.
              </p>
            </section>

            {/* Actualizaciones */}
            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">Actualizaciones de esta política</h2>
              <p className="text-base leading-relaxed">
                Podemos actualizar esta Política de Cookies periódicamente para reflejar cambios en las cookies que utilizamos o por razones operativas, legales o regulatorias. Le recomendamos revisar esta página regularmente. Cuando realicemos cambios significativos, actualizaremos la fecha de "Última actualización" que aparece al inicio de este documento.
              </p>
              <p className="text-base leading-relaxed mt-4">
                Las actualizaciones de esta política pueden responder a cambios en la legislación de protección de datos, modificaciones en los servicios de terceros que utilizamos (como Google Analytics o Meta), incorporación de nuevas funcionalidades en la plataforma de gestión de clínicas o mejoras en nuestras prácticas de privacidad. En caso de cambios sustanciales que afecten a los derechos del usuario, notificaremos a los usuarios registrados mediante correo electrónico y publicaremos un aviso destacado en la página de inicio de la plataforma.
              </p>
            </section>

            {/* Más información */}
            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">Más información</h2>
              <p className="text-base leading-relaxed mb-4">
                Para obtener más información sobre cómo tratamos sus datos personales, consulte nuestra Política de Privacidad:
              </p>
              <p className="text-base leading-relaxed mb-4">
                La Política de Privacidad de ClinicNova complementa esta Política de Cookies y proporciona información detallada sobre el tratamiento de datos personales en el contexto de nuestros servicios de gestión de clínicas. Incluye descripciones exhaustivas sobre los datos que recopilamos, las finalidades del tratamiento, la base legal, los destinatarios de los datos, las transferencias internacionales y los derechos del usuario. Recomendamos leer ambos documentos conjuntamente para obtener una visión completa de nuestras prácticas de privacidad y protección de datos.
              </p>
              <Link
                to="/politica-de-privacidad"
                className="inline-flex items-center px-6 py-3 bg-[#0A0F1A] text-white rounded-lg font-medium hover:bg-[#1a2332] transition-colors whitespace-nowrap cursor-pointer"
              >
                Política de Privacidad
                <i className="ri-arrow-right-line ml-2"></i>
              </Link>
            </section>

            {/* Contacto */}
            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">Contacto</h2>
              <p className="text-base leading-relaxed mb-4">
                Si tiene alguna pregunta sobre nuestra Política de Cookies, puede contactarnos en:
              </p>
              <p className="text-base leading-relaxed mb-4">
                Nuestro equipo de atención al usuario está a su disposición para resolver cualquier duda sobre el uso de cookies en nuestra plataforma de gestión de clínicas. Puede contactarnos para solicitar información adicional sobre cookies específicas, para solicitar la eliminación de cookies de su cuenta, o para recibir orientación sobre cómo configurar su navegador para gestionar las cookies de forma más restrictiva. También puede consultar la guía sobre cookies publicada por la AEPD en su sitio web oficial.
              </p>
              <div className="p-6 bg-[#F9FAFB] rounded-xl">
                <p className="text-base mb-2"><strong>Responsable:</strong> ClinicNova</p>
                <p className="text-base mb-2"><strong>Email:</strong> <a href="mailto:xtechconsultantit@gmail.com" className="text-[#14B8A6] hover:underline cursor-pointer">xtechconsultantit@gmail.com</a></p>
                <p className="text-base mb-2"><strong>Teléfono:</strong> <a href="tel:+34683258693" className="text-[#14B8A6] hover:underline cursor-pointer">+34 683 258 693</a></p>
                <p className="text-base"><strong>Dirección:</strong> Murcia, España</p>
              </div>
            </section>

          </div>
        </div>
      </div>

      <Suspense fallback={null}>
        <Footer />
      </Suspense>
    </div>
  );
}