import { useEffect, lazy, Suspense } from 'react';
import Navbar from '../home/components/Navbar';
import { generateLegalNoticeSchema } from '../../utils/seo';

const Footer = lazy(() => import('../home/components/Footer'));

export default function LegalNotice() {
  useEffect(() => {
    document.title = 'Aviso Legal - ClinicNova | Plataforma SaaS para Clínicas';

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

    const title = 'Aviso Legal - ClinicNova | Plataforma SaaS para Clínicas';
    const description = 'Aviso legal de ClinicNova, plataforma SaaS de gestión de clínicas. Información legal sobre el uso del sitio web, condiciones generales y datos identificativos del prestador de servicios.';
    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';
    const ogImage = 'https://static.readdy.ai/image/0b264fabe3cbe6b589542eff2ec9fe25/621b1759ed850cfcc672c9512ba17789.png';

    document.title = title;
    setMetaTag('description', description);
    setMetaTag('keywords', 'aviso legal ClinicNova, información legal software clínicas, condiciones uso plataforma sanitaria');
    setMetaTag('robots', 'index, follow');
    setMetaTag('og:title', title, true);
    setMetaTag('og:description', description, true);
    setMetaTag('og:url', `${siteUrl}/aviso-legal`, true);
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
    canonicalLink.href = `${(process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com'}/aviso-legal`;

    const schema = generateLegalNoticeSchema();
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify(schema);
    script.id = 'legal-schema';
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
            Aviso Legal
          </h1>
          
          <p className="text-base text-[#6B7280] mb-8">
            Última actualización: {new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>

          <div className="space-y-8 text-[#374151]">
            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">
                1. Datos Identificativos
              </h2>
              <p className="text-base leading-relaxed mb-4">
                En cumplimiento del artículo 10 de la Ley 34/2002, de 11 de julio, de Servicios de la Sociedad de la Información y Comercio Electrónico (LSSI-CE), se informa de los datos identificativos del titular del sitio web:
              </p>
              <p className="text-base leading-relaxed mb-4">
                ClinicNova opera como una plataforma tecnológica especializada en la digitalización de clínicas, centros médicos y consultorios sanitarios en España. Nuestros servicios incluyen la automatización de la atención al paciente mediante WhatsApp, gestión inteligente de citas, facturación electrónica y herramientas de gestión para clínicas dentales, médicas y estéticas. Toda la información contenida en este sitio web tiene como finalidad informar a los usuarios sobre los servicios que ofrecemos y las condiciones legales que regulan su uso.
              </p>
              <div className="bg-[#F9FAFB] p-6 rounded-lg space-y-2">
                <p className="text-base"><strong>Denominación social:</strong> ClinicNova</p>
                <p className="text-base"><strong>Domicilio social:</strong> Murcia, España</p>
                <p className="text-base"><strong>Correo electrónico:</strong> xtechconsultantit@gmail.com</p>
                <p className="text-base"><strong>Teléfono:</strong> +34 683 258 693</p>
                <p className="text-base"><strong>Sitio web:</strong> www.clinic-nova.com</p>
              </div>
              <p className="text-base leading-relaxed mt-4">
                El presente aviso legal se aplica a todos los usuarios que accedan, naveguen o utilicen cualquier servicio disponible a través de www.clinic-nova.com, incluyendo tanto el sitio web informativo como el panel de administración y las herramientas de gestión para clínicas.
              </p>
            </section>

            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">
                2. Objeto
              </h2>
              <p className="text-base leading-relaxed">
                El presente Aviso Legal regula el uso y utilización del sitio web www.clinic-nova.com, del que es titular ClinicNova. La navegación por el sitio web atribuye la condición de usuario del mismo e implica la aceptación plena y sin reservas de todas y cada una de las disposiciones incluidas en este Aviso Legal, que pueden sufrir modificaciones.
              </p>
              <p className="text-base leading-relaxed mt-4">
                A través de este sitio web, ClinicNova ofrece información sobre sus servicios de digitalización y automatización para clínicas, incluyendo la gestión de citas médicas, atención al paciente mediante WhatsApp, facturación electrónica, generación de informes fiscales y herramientas de administración para clínicas dentales, médicas y estéticas. El acceso al sitio web es gratuito, salvo en lo relativo al coste de la conexión a través de la red de telecomunicaciones suministrada por el proveedor de acceso contratado por el usuario. El usuario se compromete a utilizar el sitio web y sus servicios de conformidad con la ley, la moral, el orden público y las presentes condiciones de uso.
              </p>
            </section>

            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">
                3. Condiciones de Uso
              </h2>
              <p className="text-base leading-relaxed mb-4">
                El usuario se compromete a utilizar el sitio web, sus servicios y contenidos de conformidad con la legislación vigente, el presente Aviso Legal, las buenas costumbres y el orden público. Queda prohibido el uso del sitio web con fines ilícitos o lesivos contra ClinicNova o terceros, o que de cualquier forma puedan causar perjuicio o impedir el normal funcionamiento del sitio web.
              </p>
              <p className="text-base leading-relaxed mb-4">
                ClinicNova pone a disposición de los usuarios una plataforma de software diseñada específicamente para profesionales sanitarios y centros de salud. El uso de la plataforma debe realizarse con fines legítimos relacionados con la gestión de clínicas, la atención al paciente y la administración de centros médicos. Cualquier uso que contravenga estos fines, incluyendo actividades de spam, ingeniería inversa o explotación comercial no autorizada, será considerado un incumplimiento grave de las presentes condiciones.
              </p>
              <p className="text-base leading-relaxed mb-4">
                En particular, el usuario se compromete a no realizar las siguientes acciones:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-base">
                <li>Reproducir, copiar, distribuir, poner a disposición o comunicar públicamente los contenidos sin autorización</li>
                <li>Suprimir, manipular o modificar los contenidos</li>
                <li>Utilizar los contenidos de forma contraria a las normas de ordenación del comercio electrónico</li>
                <li>Emplear los contenidos y servicios para incurrir en actividades ilícitas o contrarias a la buena fe</li>
                <li>Provocar daños en los sistemas físicos y lógicos del sitio web o de terceros</li>
                <li>Introducir o difundir virus informáticos o cualquier otro sistema que pueda causar daños</li>
              </ul>
              <p className="text-base leading-relaxed mt-4">
                El usuario es responsable de mantener la confidencialidad de sus credenciales de acceso al panel de administración de ClinicNova. Cualquier actividad realizada desde su cuenta será considerada como realizada por el usuario titular de dicha cuenta.
              </p>
            </section>

            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">
                4. Propiedad Intelectual e Industrial
              </h2>
              <p className="text-base leading-relaxed mb-4">
                Todos los contenidos del sitio web, incluyendo sin carácter limitativo, textos, fotografías, gráficos, imágenes, iconos, tecnología, software, links y demás contenidos audiovisuales o sonoros, así como su diseño gráfico y códigos fuente, son propiedad intelectual de ClinicNova o de terceros, sin que puedan entenderse cedidos al usuario ninguno de los derechos de explotación reconocidos por la normativa vigente en materia de propiedad intelectual sobre los mismos.
              </p>
              <p className="text-base leading-relaxed mb-4">
                La plataforma ClinicNova, su código fuente, la arquitectura del software, las interfaces de usuario, los algoritmos de automatización de citas y los sistemas de integración con WhatsApp constituyen obras protegidas por la legislación española e internacional sobre propiedad intelectual. El diseño gráfico, los logotipos, las marcas y los signos distintivos que aparecen en el sitio web son titularidad de ClinicNova o de sus licenciantes, y están protegidos por la legislación de propiedad industrial.
              </p>
              <p className="text-base leading-relaxed mb-4">
                Las marcas, nombres comerciales o signos distintivos son titularidad de ClinicNova o de terceros, sin que pueda entenderse que el acceso al sitio web atribuye ningún derecho sobre las mismas.
              </p>
              <p className="text-base leading-relaxed">
                Queda prohibida la reproducción, distribución, comunicación pública, transformación o cualquier otra forma de explotación de los contenidos del sitio web sin la autorización expresa y por escrito de ClinicNova. El usuario se compromete a respetar los derechos de propiedad intelectual e industrial titularidad de ClinicNova y de terceros, y a no realizar actos que puedan vulnerar dichos derechos.
              </p>
            </section>

            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">
                5. Exclusión de Garantías y Responsabilidad
              </h2>
              <p className="text-base leading-relaxed mb-4">
                ClinicNova no se hace responsable, en ningún caso, de los daños y perjuicios de cualquier naturaleza que pudieran ocasionar, a título enunciativo:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-base">
                <li>Errores u omisiones en los contenidos</li>
                <li>Falta de disponibilidad del sitio web o transmisión de virus o programas maliciosos</li>
                <li>Ausencia de veracidad, exactitud, exhaustividad y actualidad de los contenidos</li>
                <li>Uso inadecuado del sitio web</li>
                <li>Contenidos de sitios web de terceros enlazados</li>
              </ul>
              <p className="text-base leading-relaxed mt-4">
                ClinicNova se reserva el derecho a suspender temporalmente, y sin previo aviso, la accesibilidad al sitio web con motivo de operaciones de mantenimiento, reparación, actualización o mejora. No obstante, realizaremos los mejores esfuerzos para mantener la disponibilidad continua de la plataforma, garantizando que las interrupciones sean mínimas y comunicadas con antelación cuando sea posible.
              </p>
              <p className="text-base leading-relaxed mt-4">
                La información publicada en el sitio web tiene carácter meramente informativo y no constituye asesoramiento legal, fiscal o médico. Los profesionales sanitarios que utilizan la plataforma son los únicos responsables del cumplimiento de la normativa aplicable a su actividad, incluyendo la Ley General de Sanidad, la normativa de protección de datos de pacientes y la regulación sectorial de cada especialidad médica.
              </p>
            </section>

            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">
                6. Enlaces Externos
              </h2>
              <p className="text-base leading-relaxed">
                El sitio web puede contener enlaces a sitios web de terceros. ClinicNova no asume ninguna responsabilidad por el contenido, información o servicios que pudieran aparecer en dichos sitios, que tendrán exclusivamente carácter informativo y que en ningún caso implican relación alguna entre ClinicNova y las personas o entidades titulares de tales contenidos o titulares de los sitios donde se encuentren.
              </p>
              <p className="text-base leading-relaxed mt-4">
                Los enlaces externos pueden dirigir a sitios web de proveedores tecnológicos, autoridades sanitarias, organismos reguladores o recursos de interés para el sector clínico. La inclusión de estos enlaces no implica necesariamente la recomendación o aprobación de dichos sitios por parte de ClinicNova, ni la existencia de acuerdos comerciales con los titulares de dichos sitios.
              </p>
            </section>

            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">
                7. Protección de Datos
              </h2>
              <p className="text-base leading-relaxed">
                ClinicNova cumple con las directrices del Reglamento General de Protección de Datos (RGPD) de la Unión Europea y la Ley Orgánica 3/2018, de 5 de diciembre, de Protección de Datos Personales y garantía de los derechos digitales (LOPDGDD). Para más información, consulte nuestra Política de Privacidad.
              </p>
              <p className="text-base leading-relaxed mt-4">
                El tratamiento de datos personales en el contexto de los servicios de ClinicNova se realiza con la máxima diligencia, implementando medidas técnicas y organizativas apropiadas para garantizar la seguridad de la información. Esto incluye el cifrado de datos sensibles, controles de acceso basados en roles, auditorías de seguridad periódicas y cumplimiento de los estándares de la industria para el sector sanitario. La información de pacientes y datos médicos se maneja con el nivel de protección más estricto, conforme a la legislación sanitaria vigente.
              </p>
            </section>

            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">
                8. Cookies
              </h2>
              <p className="text-base leading-relaxed">
                Este sitio web utiliza cookies propias y de terceros para mejorar la experiencia de navegación y ofrecer contenidos de interés. Si continúa navegando, consideramos que acepta su uso. Para más información sobre las cookies utilizadas y su gestión, consulte nuestra Política de Cookies.
              </p>
              <p className="text-base leading-relaxed mt-4">
                Las cookies utilizadas en ClinicNova se clasifican en: cookies técnicas y esenciales necesarias para el funcionamiento del panel de administración, cookies analíticas que nos permiten medir el tráfico y mejorar la experiencia de usuario, y cookies de marketing utilizadas para medir la efectividad de nuestras campañas publicitarias. El usuario puede gestionar sus preferencias de cookies en cualquier momento a través del panel de configuración disponible en el sitio web.
              </p>
            </section>

            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">
                9. Condiciones de Contratación
              </h2>
              <p className="text-base leading-relaxed mb-4">
                La contratación de servicios a través del sitio web se regirá por las condiciones particulares que se establezcan en cada caso, que deberán ser aceptadas expresamente por el usuario antes de formalizar la contratación.
              </p>
              <p className="text-base leading-relaxed mb-4">
                ClinicNova ofrece diferentes planes de suscripción adaptados a las necesidades de cada clínica, desde centros médicos individuales hasta grupos de clínicas con múltiples especialidades. Los servicios contratados pueden incluir la automatización de citas mediante WhatsApp, la gestión de pacientes, la facturación electrónica con formato VERI*FACTU, la generación de informes fiscales y el acceso al panel de administración multiusuario. Las condiciones específicas de cada plan, incluyendo precios, funcionalidades incluidas y límites de uso, se detallan en la página de precios y en el contrato de servicios correspondiente.
              </p>
              <p className="text-base leading-relaxed">
                Los precios publicados incluyen el IVA cuando corresponda y pueden ser modificados sin previo aviso. Las condiciones de pago, entrega y garantías se especificarán en las condiciones particulares de cada servicio.
              </p>
            </section>

            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">
                10. Derecho de Desistimiento
              </h2>
              <p className="text-base leading-relaxed">
                De conformidad con la Ley General para la Defensa de los Consumidores y Usuarios, el usuario que actúe como consumidor tiene derecho a desistir del contrato durante un plazo de 14 días naturales sin necesidad de justificación. El plazo de desistimiento expirará a los 14 días naturales del día de la celebración del contrato de prestación de servicios.
              </p>
              <p className="text-base leading-relaxed mt-4">
                Para ejercer el derecho de desistimiento, el usuario deberá notificar su decisión a ClinicNova mediante una declaración expresa enviada a la dirección de correo electrónico xtechconsultantit@gmail.com. Se recomienda incluir en dicha comunicación el número de pedido o suscripción, la fecha de contratación y los datos de contacto del usuario. Una vez recibida la notificación, ClinicNova procederá al reembolso del importe correspondiente en un plazo máximo de 14 días calendario, utilizando el mismo medio de pago empleado en la transacción inicial.
              </p>
              <p className="text-base leading-relaxed mt-4">
                El derecho de desistimiento no será aplicable cuando el servicio haya sido completamente prestado con el consentimiento previo del usuario y con el reconocimiento por su parte de que pierde su derecho de desistimiento una vez que el contrato haya sido completamente ejecutado por ClinicNova.
              </p>
            </section>

            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">
                11. Modificaciones
              </h2>
              <p className="text-base leading-relaxed">
                ClinicNova se reserva el derecho de efectuar sin previo aviso las modificaciones que considere oportunas en su sitio web, pudiendo cambiar, suprimir o añadir tanto los contenidos y servicios que se presten a través de la misma como la forma en la que éstos aparezcan presentados o localizados.
              </p>
              <p className="text-base leading-relaxed mt-4">
                Las modificaciones del presente Aviso Legal serán publicadas en esta misma página y entrarán en vigor desde el momento de su publicación. Es responsabilidad del usuario revisar periódicamente el contenido de este Aviso Legal para mantenerse informado de las posibles actualizaciones. El uso continuado del sitio web tras la publicación de cualquier modificación implicará la aceptación de dichos cambios.
              </p>
            </section>

            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">
                12. Legislación Aplicable y Jurisdicción
              </h2>
              <p className="text-base leading-relaxed mb-4">
                Las presentes condiciones se rigen por la legislación española vigente. Para la resolución de cualquier controversia que pudiera surgir en relación con el sitio web o las actividades en él desarrolladas, ClinicNova y el usuario acuerdan someterse a los Juzgados y Tribunales del domicilio del usuario si éste tiene la condición de consumidor.
              </p>
              <p className="text-base leading-relaxed">
                En caso de que el usuario no tenga la condición de consumidor, las partes se someten, con renuncia expresa a cualquier otro fuero, a los Juzgados y Tribunales de Murcia, España.
              </p>
              <p className="text-base leading-relaxed mt-4">
                Ante cualquier conflicto o discrepancia, las partes se comprometen a intentar resolverlo de forma amistosa mediante negociación directa antes de iniciar cualquier procedimiento judicial. Si la negociación no resulta exitosa en un plazo de 30 días naturales desde la notificación del conflicto, cualquiera de las partes podrá solicitar la mediación de un tercero neutral o recurrir a la jurisdicción competente conforme a lo establecido en este apartado.
              </p>
            </section>

            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">
                13. Contacto
              </h2>
              <p className="text-base leading-relaxed mb-4">
                Para cualquier consulta, sugerencia o reclamación relacionada con el sitio web o sus servicios, puede contactar con nosotros a través de:
              </p>
              <p className="text-base leading-relaxed mb-4">
                Nuestro equipo de atención al cliente está disponible para resolver cualquier duda sobre el funcionamiento de la plataforma, el uso de las herramientas de gestión de clínicas, la configuración de la automatización de citas o cualquier otra incidencia relacionada con los servicios de ClinicNova. Nos comprometemos a responder a todas las consultas en un plazo máximo de 48 horas hábiles.
              </p>
              <div className="bg-[#F9FAFB] p-6 rounded-lg">
                <p className="text-base mb-2"><strong>Email:</strong> xtechconsultantit@gmail.com</p>
                <p className="text-base mb-2"><strong>Teléfono:</strong> +34 683 258 693</p>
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