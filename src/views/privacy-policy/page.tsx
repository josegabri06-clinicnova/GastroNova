import { useEffect, lazy, Suspense } from 'react';
import Navbar from '../home/components/Navbar';
import { generatePrivacyPolicySchema } from '../../utils/seo';
import { Link } from 'react-router-dom';

const Footer = lazy(() => import('../home/components/Footer'));

export default function PrivacyPolicy() {
  useEffect(() => {
    document.title = 'Política de Privacidad - ClinicNova';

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

    const title = 'Política de Privacidad - ClinicNova | Protección de Datos RGPD';
    const description = 'Política de privacidad de ClinicNova, plataforma de gestión de clínicas. Tratamiento de datos personales, derechos RGPD, seguridad de datos médicos y cumplimiento de la LOPDGDD.';
    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';
    const ogImage = 'https://static.readdy.ai/image/0b264fabe3cbe6b589542eff2ec9fe25/621b1759ed850cfcc672c9512ba17789.png';

    document.title = title;
    setMetaTag('description', description);
    setMetaTag('keywords', 'política privacidad ClinicNova, RGPD software clínicas, protección datos pacientes, LOPDGDD gestión sanitaria');
    setMetaTag('robots', 'index, follow');
    setMetaTag('og:title', title, true);
    setMetaTag('og:description', description, true);
    setMetaTag('og:url', `${siteUrl}/politica-de-privacidad`, true);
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
    canonicalLink.href = `${(process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com'}/politica-de-privacidad`;

    const schema = generatePrivacyPolicySchema();
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.async = true;
    script.text = JSON.stringify(schema);
    script.id = 'privacy-schema';
    document.head.appendChild(script);

    return () => {
      script.parentNode?.removeChild(script);
    };
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <Navbar isScrolled={true} />
      
      <div className="pt-32 pb-20 px-6">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold text-[#0A0F1A] mb-6">
            Política de Privacidad
          </h1>
          
          <p className="text-base text-[#6B7280] mb-8">
            Última actualización: {new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>

          <div className="space-y-8 text-[#374151]">
            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">
                1. Responsable del Tratamiento
              </h2>
              <p className="text-base leading-relaxed mb-3">
                <strong>Identidad:</strong> ClinicNova
              </p>
              <p className="text-base leading-relaxed mb-3">
                <strong>Dirección:</strong> Murcia, España
              </p>
              <p className="text-base leading-relaxed mb-3">
                <strong>Correo electrónico:</strong> xtechconsultantit@gmail.com
              </p>
              <p className="text-base leading-relaxed mb-3">
                <strong>Teléfono:</strong> +34 683 258 693
              </p>
              <p className="text-base leading-relaxed mt-4">
                ClinicNova es una plataforma tecnológica especializada en la digitalización y automatización de procesos para clínicas, centros médicos y consultorios sanitarios en España. Como responsable del tratamiento, garantizamos el cumplimiento de la normativa de protección de datos en todos nuestros procesos de gestión de clínicas, incluyendo la automatización de citas mediante WhatsApp, la facturación electrónica y el panel de administración multiusuario. Nuestro compromiso con la privacidad de los datos de pacientes y profesionales sanitarios es absoluto.
              </p>
              <p className="text-base leading-relaxed mt-4">
                Si tiene cualquier duda sobre el tratamiento de sus datos personales, puede contactar con nuestro responsable de protección de datos a través de la dirección de correo electrónico indicada. Nos comprometemos a responder a todas las consultas en el plazo máximo de 48 horas hábiles.
              </p>
            </section>

            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">
                2. Información que Recopilamos
              </h2>
              <p className="text-base leading-relaxed mb-4">
                Recopilamos y procesamos la siguiente información personal cuando utiliza nuestros servicios:
              </p>
              <p className="text-base leading-relaxed mb-4">
                La información recopilada varía en función de la relación que mantenga con ClinicNova. Los usuarios anónimos que visitan nuestro sitio web proporcionan únicamente datos de navegación. Los usuarios registrados que contratan nuestros servicios de gestión de clínicas proporcionan datos de identificación, contacto y empresariales necesarios para la prestación del servicio. Los profesionales sanitarios que operan dentro de la plataforma pueden introducir datos de pacientes, que están sujetos a un régimen de protección especial conforme a la normativa sanitaria vigente.
              </p>
              <p className="text-base leading-relaxed mb-4">
                Es importante destacar que ClinicNova actúa como encargado del tratamiento en relación con los datos de pacientes que los profesionales sanitarios introducen en la plataforma. Los datos de pacientes son propiedad de la clínica titular y su tratamiento se realiza exclusivamente conforme a las instrucciones de la clínica y en cumplimiento de la Ley General de Sanidad y el RGPD.
              </p>
              <ul className="list-disc pl-6 space-y-2 text-base">
                <li><strong>Datos de identificación:</strong> Nombre, apellidos, DNI/NIF</li>
                <li><strong>Datos de contacto:</strong> Dirección de correo electrónico, número de teléfono, dirección postal</li>
                <li><strong>Datos de la empresa:</strong> Nombre de la clínica, CIF, dirección del establecimiento</li>
                <li><strong>Datos de navegación:</strong> Dirección IP, tipo de navegador, páginas visitadas, tiempo de permanencia</li>
                <li><strong>Datos de uso del servicio:</strong> Información sobre cómo utiliza nuestra plataforma y servicios</li>
              </ul>
              <p className="text-base leading-relaxed mt-4">
                Los datos de navegación se recopilan de forma automática cuando visita nuestro sitio web y se utilizan exclusivamente para fines estadísticos y de seguridad. No vinculamos estos datos de navegación con información personal identificable sin su consentimiento expreso.
              </p>
            </section>

            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">
                3. Finalidad del Tratamiento
              </h2>
              <p className="text-base leading-relaxed mb-4">
                Utilizamos sus datos personales para las siguientes finalidades:
              </p>
              <p className="text-base leading-relaxed mb-4">
                Cada finalidad del tratamiento está claramente definida y limitada a lo estrictamente necesario para la prestación de nuestros servicios de gestión de clínicas. No utilizamos sus datos personales para fines incompatibles con los aquí descritos, ni cedemos su información a terceros para fines comerciales sin su consentimiento previo e informado.
              </p>
              <ul className="list-disc pl-6 space-y-2 text-base">
                <li>Gestionar su registro y acceso a nuestros servicios</li>
                <li>Prestar los servicios de automatización y gestión de clínicas contratados</li>
                <li>Procesar pagos y gestionar facturación</li>
                <li>Enviar comunicaciones relacionadas con el servicio</li>
                <li>Mejorar nuestros servicios y desarrollar nuevas funcionalidades</li>
                <li>Cumplir con obligaciones legales y regulatorias</li>
                <li>Enviar comunicaciones comerciales (solo con su consentimiento previo)</li>
              </ul>
              <p className="text-base leading-relaxed mt-4">
                La gestión de citas médicas, la automatización de atención al paciente mediante WhatsApp y la facturación electrónica requieren el tratamiento de datos personales para funcionar correctamente. Los datos de pacientes se procesan exclusivamente conforme a las instrucciones de la clínica titular y bajo estrictas medidas de seguridad. La comunicación comercial solo se realiza cuando el usuario ha otorgado su consentimiento explícito, y puede retirarse en cualquier momento.
              </p>
            </section>

            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">
                4. Base Legal del Tratamiento
              </h2>
              <p className="text-base leading-relaxed mb-4">
                El tratamiento de sus datos se basa en:
              </p>
              <p className="text-base leading-relaxed mb-4">
                La selección de la base legal adecuada para cada tratamiento es fundamental para garantizar el cumplimiento del RGPD. En ClinicNova hemos realizado un análisis detallado de cada finalidad de tratamiento para determinar la base legal correcta. El interés legítimo se aplica exclusivamente a actividades que no afectan negativamente a los derechos y libertades fundamentales del usuario, como la prevención de fraudes y la mejora de la seguridad del sistema.
              </p>
              <ul className="list-disc pl-6 space-y-2 text-base">
                <li><strong>Ejecución de contrato:</strong> Para prestar los servicios solicitados</li>
                <li><strong>Consentimiento:</strong> Para enviar comunicaciones comerciales</li>
                <li><strong>Interés legítimo:</strong> Para mejorar nuestros servicios y prevenir fraudes</li>
                <li><strong>Obligación legal:</strong> Para cumplir con requisitos legales y fiscales</li>
              </ul>
              <p className="text-base leading-relaxed mt-4">
                El tratamiento de datos de pacientes dentro de la plataforma se basa en el cumplimiento de obligaciones legales en materia sanitaria y en las instrucciones de la clínica titular como responsable del tratamiento. ClinicNova actúa en este caso como encargado del tratamiento, garantizando la confidencialidad y seguridad de la información médica conforme a la normativa aplicable.
              </p>
            </section>

            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">
                5. Conservación de Datos
              </h2>
              <p className="text-base leading-relaxed">
                Conservaremos sus datos personales durante el tiempo necesario para cumplir con las finalidades para las que fueron recogidos. Una vez finalizada la relación contractual, conservaremos sus datos debidamente bloqueados durante los plazos legalmente establecidos (generalmente 6 años según la normativa fiscal y mercantil española).
              </p>
              <p className="text-base leading-relaxed mt-4">
                Los datos de pacientes introducidos en la plataforma se conservan durante el tiempo que la clínica titular mantenga activa su cuenta, salvo que exista una obligación legal de conservación superior. Los datos de navegación se conservan durante un período máximo de 12 meses, tras el cual se anonimizan o eliminan. Los datos de facturación se conservan durante 6 años conforme a la normativa fiscal española. Una vez expirados los plazos de conservación, los datos se eliminan de forma segura o se anonimizan para fines estadísticos.
              </p>
              <p className="text-base leading-relaxed mt-4">
                En caso de cancelación de la cuenta, la clínica titular puede solicitar la exportación de sus datos antes de la eliminación definitiva. ClinicNova facilita herramientas para la exportación de datos de pacientes, citas y facturación en formatos estándar.
              </p>
            </section>

            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">
                6. Destinatarios de los Datos
              </h2>
              <p className="text-base leading-relaxed mb-4">
                Sus datos podrán ser comunicados a:
              </p>
              <p className="text-base leading-relaxed mb-4">
                Todos los destinatarios de datos están debidamente cualificados y cumplen con los estándares de seguridad y privacidad exigidos por el RGPD. Los proveedores tecnológicos que alojan nuestra plataforma de gestión de clínicas o procesan datos en nuestro nombre han suscrito contratos de encargado del tratamiento que garantizan la confidencialidad, integridad y disponibilidad de la información. Los datos de pacientes no se comunican a terceros salvo instrucción expresa de la clínica titular o requerimiento legal.
              </p>
              <ul className="list-disc pl-6 space-y-2 text-base">
                <li>Proveedores de servicios tecnológicos (hosting, email, CRM)</li>
                <li>Entidades financieras para la gestión de pagos</li>
                <li>Administraciones públicas cuando exista obligación legal</li>
                <li>Asesores legales y fiscales</li>
              </ul>
              <p className="text-base leading-relaxed mt-4">
                Todos nuestros proveedores están obligados contractualmente a mantener la confidencialidad y seguridad de sus datos. En particular, los servicios de alojamiento web y bases de datos utilizados por ClinicNova están ubicados en infraestructuras de la Unión Europea, garantizando el cumplimiento de las normativas de protección de datos europeas.
              </p>
              <p className="text-base leading-relaxed mt-4">
                En ningún caso vendemos, alquilamos ni cedemos sus datos personales a terceros para fines comerciales. La comunicación de datos a terceros se limita estrictamente a los supuestos legalmente permitidos o a los necesarios para la prestación de los servicios contratados.
              </p>
            </section>

            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">
                7. Transferencias Internacionales
              </h2>
              <p className="text-base leading-relaxed">
                Algunos de nuestros proveedores de servicios pueden estar ubicados fuera del Espacio Económico Europeo. En estos casos, garantizamos que se aplican las medidas de seguridad adecuadas mediante cláusulas contractuales tipo aprobadas por la Comisión Europea o certificaciones de adecuación.
              </p>
              <p className="text-base leading-relaxed mt-4">
                Los principales proveedores internacionales que utilizamos incluyen servicios de análisis web (Google Analytics) y publicidad (Meta). Ambos están certificados bajo el marco de Privacy Shield y aplican las cláusulas contractuales tipo de la Comisión Europea para garantizar un nivel adecuado de protección de datos. En ningún caso transferimos datos de pacientes ni información médica sensible fuera de la Unión Europea.
              </p>
              <p className="text-base leading-relaxed mt-4">
                Si en el futuro fuera necesario realizar transferencias internacionales de datos que no estén cubiertas por las salvaguardas actuales, ClinicNova informará previamente a los usuarios afectados y adoptará las medidas adicionales necesarias para garantizar el cumplimiento del RGPD.
              </p>
            </section>

            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">
                8. Sus Derechos
              </h2>
              <p className="text-base leading-relaxed mb-4">
                Puede ejercer los siguientes derechos en cualquier momento:
              </p>
              <p className="text-base leading-relaxed mb-4">
                El RGPD reconoce un conjunto completo de derechos que garantizan el control del usuario sobre sus datos personales. En ClinicNova facilitamos el ejercicio de estos derechos mediante procedimientos sencillos y accesibles. El derecho de acceso permite conocer exactamente qué datos tratamos y cómo los utilizamos. El derecho de rectificación garantiza que la información sea exacta y actualizada. El derecho de supresión permite solicitar la eliminación de datos cuando ya no sean necesarios para las finalidades para las que fueron recogidos.
              </p>
              <ul className="list-disc pl-6 space-y-2 text-base">
                <li><strong>Acceso:</strong> Conocer qué datos personales tenemos sobre usted</li>
                <li><strong>Rectificación:</strong> Corregir datos inexactos o incompletos</li>
                <li><strong>Supresión:</strong> Solicitar la eliminación de sus datos</li>
                <li><strong>Oposición:</strong> Oponerse al tratamiento de sus datos</li>
                <li><strong>Limitación:</strong> Solicitar la limitación del tratamiento</li>
                <li><strong>Portabilidad:</strong> Recibir sus datos en formato estructurado</li>
                <li><strong>Revocación del consentimiento:</strong> Retirar el consentimiento en cualquier momento</li>
              </ul>
              <p className="text-base leading-relaxed mt-4">
                Para ejercer estos derechos, puede contactarnos en: xtechconsultantit@gmail.com
              </p>
              <p className="text-base leading-relaxed mt-3">
                También tiene derecho a presentar una reclamación ante la Agencia Española de Protección de Datos (www.aepd.es).
              </p>
              <p className="text-base leading-relaxed mt-4">
                El ejercicio de los derechos es gratuito y puede realizarse en cualquier momento. Responderemos a su solicitud en el plazo máximo de un mes, prorrogable a dos meses en casos de complejidad particular. Si no estuviera satisfecho con nuestra respuesta, puede presentar una reclamación ante la AEPD, la autoridad de control competente en materia de protección de datos en España.
              </p>
            </section>

            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">
                9. Seguridad de los Datos
              </h2>
              <p className="text-base leading-relaxed">
                Hemos implementado medidas técnicas y organizativas apropiadas para proteger sus datos personales contra acceso no autorizado, pérdida, destrucción o alteración. Utilizamos cifrado SSL/TLS, controles de acceso, copias de seguridad regulares y auditorías de seguridad periódicas.
              </p>
              <p className="text-base leading-relaxed mt-4">
                La seguridad de los datos es una prioridad absoluta en ClinicNova, especialmente en lo que respecta a la información médica de pacientes y los datos de facturación de clínicas. Nuestra plataforma utiliza cifrado de extremo a extremo para todas las comunicaciones, autenticación multifactor opcional para accesos sensibles, y segregación de datos que garantiza que cada clínica solo pueda acceder a su propia información. Realizamos auditorías de seguridad periódicas y mantenemos un plan de respuesta ante incidentes para actuar de forma inmediata ante cualquier brecha de seguridad.
              </p>
              <p className="text-base leading-relaxed mt-4">
                Los datos se almacenan en infraestructuras cloud de alta disponibilidad con redundancia geográfica, copias de seguridad automáticas y monitoreo continuo. El acceso a los datos está limitado exclusivamente al personal autorizado de ClinicNova y a los usuarios de la clínica titular con los permisos correspondientes.
              </p>
            </section>

            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">
                10. Cookies
              </h2>
              <p className="text-base leading-relaxed mb-4">
                Utilizamos cookies y tecnologías similares para mejorar su experiencia de navegación, analizar el uso de nuestro sitio web y personalizar el contenido y los anuncios.
              </p>
              <p className="text-base leading-relaxed mb-4">
                Las cookies utilizadas en ClinicNova se clasifican en cuatro categorías: cookies técnicas y esenciales necesarias para el funcionamiento del panel de administración de clínicas, cookies analíticas que nos permiten medir el tráfico y mejorar la experiencia de usuario, cookies de marketing utilizadas para medir la efectividad de nuestras campañas de comunicación dirigidas a profesionales sanitarios, y cookies de terceros establecidas por servicios externos integrados en nuestra plataforma.
              </p>
              
              <h3 className="text-xl font-semibold text-[#0A0F1A] mb-3 mt-6">
                Base Legal del Uso de Cookies
              </h3>
              <p className="text-base leading-relaxed mb-4">
                El uso de cookies se basa en las siguientes bases legales según el Reglamento General de Protección de Datos (RGPD):
              </p>
              <p className="text-base leading-relaxed mb-4">
                La AEPD y la Comisión Europea han establecido directrices claras sobre el uso de cookies. Las cookies esenciales para el funcionamiento del servicio se instalan sobre la base del interés legítimo del prestador, mientras que las cookies analíticas y de marketing requieren el consentimiento previo e informado del usuario. En ClinicNova cumplimos estrictamente con estas directrices, ofreciendo un panel de configuración donde el usuario puede gestionar sus preferencias de cookies de forma granular.
              </p>
              <ul className="list-disc pl-6 space-y-2 text-base mb-4">
                <li><strong>Artículo 6.1.f RGPD (Interés legítimo):</strong> Para cookies estrictamente necesarias que permiten el funcionamiento básico del sitio web</li>
                <li><strong>Artículo 6.1.a RGPD (Consentimiento):</strong> Para cookies analíticas y de marketing que requieren su autorización expresa</li>
              </ul>

              <h3 className="text-xl font-semibold text-[#0A0F1A] mb-3 mt-6">
                Categorías de Cookies Utilizadas
              </h3>
              <div className="space-y-4 mb-4">
                <div className="border-l-4 border-[#14B8A6] pl-4">
                  <h4 className="font-semibold text-[#0A0F1A] mb-2">1. Cookies Esenciales (Técnicas)</h4>
                  <p className="text-base leading-relaxed">
                    Necesarias para el funcionamiento básico del sitio web. Incluyen cookies de sesión, gestión de consentimiento y protección CSRF. No requieren consentimiento previo. Son indispensables para el acceso al panel de administración de clínicas y el mantenimiento de la sesión de usuario.
                  </p>
                </div>

                <div className="border-l-4 border-[#14B8A6] pl-4">
                  <h4 className="font-semibold text-[#0A0F1A] mb-2">2. Cookies Analíticas</h4>
                  <p className="text-base leading-relaxed">
                    Nos permiten analizar el uso del sitio web y medir su rendimiento. Utilizamos Google Analytics para recopilar información anónima sobre las visitas de profesionales sanitarios interesados en nuestros servicios de digitalización de clínicas. Requieren su consentimiento.
                  </p>
                </div>

                <div className="border-l-4 border-[#14B8A6] pl-4">
                  <h4 className="font-semibold text-[#0A0F1A] mb-2">3. Cookies de Marketing</h4>
                  <p className="text-base leading-relaxed">
                    Utilizadas para mostrar publicidad relevante a dentistas, médicos estéticos y administradores de clínicas que podrían beneficiarse de la automatización de citas y la gestión de pacientes de ClinicNova. Pueden ser establecidas por nuestros socios publicitarios. Requieren su consentimiento.
                  </p>
                </div>

                <div className="border-l-4 border-[#14B8A6] pl-4">
                  <h4 className="font-semibold text-[#0A0F1A] mb-2">4. Cookies de Terceros</h4>
                  <p className="text-base leading-relaxed">
                    Servicios externos como Google Maps, YouTube y redes sociales pueden establecer sus propias cookies cuando utiliza sus funcionalidades integradas en nuestro sitio. Estos terceros tienen sus propias políticas de privacidad que recomendamos consultar.
                  </p>
                </div>
              </div>

              <h3 className="text-xl font-semibold text-[#0A0F1A] mb-3 mt-6">
                Duración de Conservación
              </h3>
              <p className="text-base leading-relaxed mb-4">
                Las cookies pueden ser de sesión (se eliminan al cerrar el navegador) o persistentes (permanecen durante un período específico):
              </p>
              <ul className="list-disc pl-6 space-y-2 text-base mb-4">
                <li><strong>Cookies de sesión:</strong> Se eliminan automáticamente al cerrar el navegador</li>
                <li><strong>Cookies esenciales persistentes:</strong> Hasta 1 año (ej. preferencias de cookies)</li>
                <li><strong>Cookies analíticas:</strong> Entre 1 minuto y 2 años según el tipo</li>
                <li><strong>Cookies de marketing:</strong> Entre 3 meses y 1 año</li>
              </ul>
              <p className="text-base leading-relaxed mb-4">
                El período de conservación de cada cookie se establece en función de su finalidad. Las cookies de sesión son necesarias para la seguridad del sistema de gestión de clínicas. Las cookies persistentes de preferencias garantizan que no tenga que volver a configurar sus elecciones en cada visita. Las cookies analíticas y de marketing se conservan durante el tiempo mínimo necesario para cumplir su propósito estadístico o publicitario.
              </p>

              <h3 className="text-xl font-semibold text-[#0A0F1A] mb-3 mt-6">
                Cómo Gestionar y Retirar el Consentimiento
              </h3>
              <p className="text-base leading-relaxed mb-4">
                Puede gestionar sus preferencias de cookies y retirar su consentimiento en cualquier momento de las siguientes formas:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-base mb-4">
                <li><strong>Panel de preferencias:</strong> Utilice nuestro panel de configuración de cookies disponible en el banner inicial o en la página de Política de Cookies</li>
                <li><strong>Configuración del navegador:</strong> Configure su navegador para bloquear o eliminar cookies</li>
                <li><strong>Herramientas de terceros:</strong> Utilice herramientas como Your Online Choices o Network Advertising Initiative para gestionar cookies publicitarias</li>
              </ul>
              <p className="text-base leading-relaxed mb-4">
                La retirada del consentimiento no afectará a la licitud del tratamiento basado en el consentimiento previo a su retirada. Puede modificar sus preferencias en cualquier momento sin que ello afecte a la navegación básica del sitio ni al acceso a información general sobre nuestros servicios de gestión de clínicas.
              </p>

              <div className="bg-[#F0F9FF] border-l-4 border-[#14B8A6] p-6 rounded-lg mt-6">
                <p className="text-base leading-relaxed mb-4">
                  <strong>Para información detallada sobre cada cookie que utilizamos, su finalidad, duración y cómo gestionarlas, consulte nuestra:</strong>
                </p>
                <Link 
                  to="/politica-de-cookies"
                  className="inline-flex items-center px-6 py-3 bg-[#14B8A6] text-white rounded-lg font-medium hover:bg-[#0F9B8E] transition-colors whitespace-nowrap cursor-pointer"
                >
                  Política de Cookies Completa
                  <i className="ri-arrow-right-line ml-2"></i>
                </Link>
              </div>
            </section>

            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">
                11. Menores de Edad
              </h2>
              <p className="text-base leading-relaxed">
                Nuestros servicios están dirigidos a empresas y profesionales. No recopilamos intencionadamente datos de menores de 18 años. Si tiene conocimiento de que un menor ha proporcionado datos personales, por favor contáctenos inmediatamente.
              </p>
              <p className="text-base leading-relaxed mt-4">
                La plataforma ClinicNova está diseñada exclusivamente para profesionales sanitarios, administradores de clínicas y empresas del sector de la salud. No está dirigida a menores de edad ni recopilamos conscientemente información de personas menores de 18 años. Si detectáramos que un menor ha proporcionado datos personales a través de nuestro sitio web, procederíamos a eliminar dicha información de forma inmediata y a tomar las medidas necesarias para evitar que se repita la situación.
              </p>
              <p className="text-base leading-relaxed mt-4">
                Los padres o tutores legales que tengan conocimiento de que un menor ha proporcionado datos a ClinicNova pueden contactarnos para solicitar la supresión de dichos datos. El procedimiento de eliminación se realizará en el plazo más breve posible, una vez verificada la identidad del solicitante y la existencia de los datos del menor.
              </p>
            </section>

            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">
                12. Modificaciones
              </h2>
              <p className="text-base leading-relaxed">
                Nos reservamos el derecho a modificar esta Política de Privacidad en cualquier momento. Las modificaciones entrarán en vigor desde su publicación en el sitio web. Le recomendamos revisar periódicamente esta política.
              </p>
              <p className="text-base leading-relaxed mt-4">
                Las modificaciones de esta política pueden responder a cambios en la legislación de protección de datos, incorporación de nuevas funcionalidades en la plataforma de gestión de clínicas, cambios en nuestros proveedores tecnológicos o mejoras en nuestras prácticas de privacidad. Cuando realicemos cambios significativos que afecten a los derechos del usuario, notificaremos a los usuarios registrados mediante correo electrónico y publicaremos un aviso destacado en la plataforma.
              </p>
              <p className="text-base leading-relaxed mt-4">
                La fecha de "Última actualización" que aparece al inicio de este documento le permite identificar cuándo se realizó la última modificación. Si continúa utilizando nuestros servicios tras la publicación de cambios, se entenderá que acepta la nueva política de privacidad.
              </p>
            </section>

            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">
                13. Contacto
              </h2>
              <p className="text-base leading-relaxed">
                Para cualquier consulta sobre esta Política de Privacidad o sobre el tratamiento de sus datos personales, puede contactarnos en:
              </p>
              <p className="text-base leading-relaxed mt-4">
                Nuestro equipo de atención al usuario y protección de datos está a su disposición para resolver cualquier duda sobre el tratamiento de información en nuestra plataforma de gestión de clínicas. Puede contactarnos para ejercer sus derechos RGPD, solicitar aclaraciones sobre la seguridad de los datos de pacientes, o recibir información sobre cómo configurar la plataforma para cumplir con la normativa sanitaria aplicable a su clínica. Nos comprometemos a responder a todas las consultas en el plazo máximo de 48 horas hábiles.
              </p>
              <div className="mt-4 p-6 bg-[#F9FAFB] rounded-lg">
                <p className="text-base mb-2"><strong>Email:</strong> xtechconsultantit@gmail.com</p>
                <p className="text-base mb-2"><strong>Teléfono:</strong> +34 683 258 693</p>
                <p className="text-base"><strong>Dirección:</strong> Murcia, España</p>
              </div>
              <p className="text-base leading-relaxed mt-4">
                Si no está satisfecho con nuestra respuesta o considera que sus derechos no se han respetado, tiene derecho a presentar una reclamación ante la Agencia Española de Protección de Datos (AEPD), con sede en Madrid, a través de su sitio web www.aepd.es o en sus oficinas.
              </p>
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