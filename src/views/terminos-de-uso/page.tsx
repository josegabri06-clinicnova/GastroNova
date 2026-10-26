import { useEffect, lazy, Suspense } from 'react';
import Navbar from '../home/components/Navbar';
import { generateTerminosDeUsoSchema } from '../../utils/seo';

const Footer = lazy(() => import('../home/components/Footer'));

export default function TerminosDeUso() {
  useEffect(() => {
    document.title = 'Términos de Uso - ClinicNova | Gestión de Clínicas Sanitarias';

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

    const title = 'Términos de Uso - ClinicNova | Gestión de Clínicas Sanitarias';
    const description = 'Términos de uso de ClinicNova, software SaaS de gestión de clínicas sanitarias. Condiciones generales, derechos y obligaciones de usuarios de la plataforma de automatización médica.';
    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com';
    const ogImage = 'https://static.readdy.ai/image/0b264fabe3cbe6b589542eff2ec9fe25/621b1759ed850cfcc672c9512ba17789.png';

    document.title = title;
    setMetaTag('description', description);
    setMetaTag('keywords', 'términos uso ClinicNova, condiciones contratación software clínicas, condiciones plataforma gestión sanitaria');
    setMetaTag('robots', 'index, follow');
    setMetaTag('og:title', title, true);
    setMetaTag('og:description', description, true);
    setMetaTag('og:url', `${siteUrl}/terminos-de-uso`, true);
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
    canonicalLink.href = `${(process.env.NEXT_PUBLIC_SITE_URL || 'https://clinic-nova.com') || 'https://clinic-nova.com'}/terminos-de-uso`;

    const schema = generateTerminosDeUsoSchema();
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.async = true;
    script.text = JSON.stringify(schema);
    script.id = 'terminos-schema';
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
            Términos de Uso
          </h1>

          <p className="text-base text-[#6B7280] mb-8">
            Última actualización: {new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>

          <div className="space-y-8 text-[#374151]">

            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">1. Objeto y Aceptación</h2>
              <p className="text-base leading-relaxed mb-3">
                Los presentes Términos de Uso regulan el acceso y la utilización de la plataforma <strong>ClinicNova</strong>, titularidad de <strong>ClinicNova</strong>, con domicilio en Murcia, España (en adelante, «el Prestador»).
              </p>
              <p className="text-base leading-relaxed mb-3">
                El acceso, la navegación o el uso de la plataforma atribuye la condición de usuario e implica la aceptación plena y sin reservas de todas y cada una de las disposiciones incluidas en estos Términos de Uso. Si no está de acuerdo con ellos, deberá abstenerse de utilizar la plataforma.
              </p>
              <p className="text-base leading-relaxed">
                ClinicNova es una plataforma de software especializada en la digitalización de clínicas, centros médicos y consultorios sanitarios en España. A través de estos Términos de Uso se establecen las reglas que rigen la relación entre el Prestador y los usuarios profesionales del sector sanitario que utilizan nuestras herramientas de gestión de clínicas, automatización de citas mediante WhatsApp, facturación electrónica y panel de administración multiusuario. La plataforma está diseñada para dentistas, médicos estéticos, médicos generales y administradores de centros de salud que desean optimizar la gestión de su clínica mediante tecnología avanzada. El mero acceso a la plataforma, incluso sin contratación de servicios de pago, implica la aceptación de las condiciones aquí establecidas.
              </p>
            </section>

            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">2. Descripción del Servicio</h2>
              <p className="text-base leading-relaxed mb-3">
                ClinicNova es una plataforma SaaS (Software as a Service) orientada a clínicas y centros de salud que ofrece, entre otras, las siguientes funcionalidades:
              </p>
              <p className="text-base leading-relaxed mb-3">
                La plataforma se ha desarrollado específicamente para cubrir las necesidades de digitalización del sector sanitario en España, prestando especial atención al cumplimiento de la normativa local en materia de protección de datos de pacientes, facturación electrónica y registros sanitarios. Todos los servicios se ofrecen bajo el modelo de software en la nube, lo que permite a los usuarios acceder a sus herramientas de gestión desde cualquier dispositivo con conexión a internet, sin necesidad de instalar software local ni realizar mantenimiento técnico.
              </p>
              <p className="text-base leading-relaxed mb-3">
                La automatización de citas mediante WhatsApp utiliza inteligencia artificial para interactuar con los pacientes de forma natural, confirmando citas, enviando recordatorios y gestionando cancelaciones sin intervención manual del personal de la clínica. El sistema de facturación electrónica genera documentos conforme a la normativa VERI*FACTU y permite el envío automático de facturas al asesor contable de la clínica. El panel de administración multiusuario permite asignar diferentes roles y permisos a los trabajadores de la clínica, garantizando que cada usuario solo acceda a la información relevante para su función.
              </p>
              <ul className="list-disc pl-6 space-y-2 text-base">
                <li>Automatización de la atención al paciente mediante WhatsApp e inteligencia artificial.</li>
                <li>Gestión de citas, pacientes, historiales médicos y facturación electrónica.</li>
                <li>Generación de informes fiscales y envío de facturas al asesor contable.</li>
                <li>Panel de administración multiusuario con control de acceso por roles.</li>
              </ul>
              <p className="text-base leading-relaxed mt-3">
                El Prestador se reserva el derecho a ampliar, modificar o descontinuar funcionalidades con el fin de mejorar la plataforma y adaptarla a las necesidades del sector sanitario. Los cambios significativos serán comunicados a los usuarios con antelación razonable.
              </p>
            </section>

            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">3. Registro y Acceso</h2>
              <p className="text-base leading-relaxed mb-3">
                El acceso a determinadas funcionalidades requiere el registro previo mediante la creación de una cuenta. El usuario se compromete a:
              </p>
              <p className="text-base leading-relaxed mb-3">
                El proceso de registro en ClinicNova está diseñado para ser rápido y seguro, recopilando únicamente la información necesaria para la prestación de los servicios de gestión de clínicas. Los datos proporcionados durante el registro se utilizan para crear el perfil de la clínica, configurar el acceso al panel de administración y habilitar las funcionalidades contratadas. Es responsabilidad del usuario mantener la información de su cuenta actualizada, especialmente los datos de contacto, que se utilizan para enviar notificaciones importantes sobre el servicio, facturación y seguridad de la cuenta.
              </p>
              <p className="text-base leading-relaxed mb-3">
                El sistema de autenticación de ClinicNova utiliza tecnología de última generación para garantizar la seguridad del acceso. Las contraseñas deben cumplir con requisitos mínimos de complejidad y se almacenan de forma cifrada. Se recomienda encarecidamente el uso de contraseñas únicas que no se utilicen en otros servicios, y la activación de cualquier medida de autenticación adicional que el Prestador ponga a disposición.
              </p>
              <ul className="list-disc pl-6 space-y-2 text-base">
                <li>Facilitar información veraz, exacta y actualizada durante el proceso de registro.</li>
                <li>Mantener la confidencialidad de sus credenciales de acceso (usuario y contraseña).</li>
                <li>Notificar de inmediato al Prestador ante cualquier acceso no autorizado o uso indebido de su cuenta.</li>
                <li>No ceder, compartir ni transferir su cuenta a terceros sin autorización expresa.</li>
              </ul>
              <p className="text-base leading-relaxed mt-3">
                El Prestador no será responsable de los daños o perjuicios derivados del incumplimiento de esta obligación por parte del usuario. Cualquier actividad realizada desde una cuenta registrada se presumirá realizada por el titular de dicha cuenta, salvo que este haya notificado previamente el acceso no autorizado.
              </p>
              <p className="text-base leading-relaxed mt-3">
                El usuario puede cancelar su cuenta en cualquier momento desde el panel de configuración de su cuenta. La cancelación no exime al usuario de las obligaciones de pago pendientes derivadas de servicios ya prestados.
              </p>
            </section>

            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">4. Condiciones de Uso Aceptable</h2>
              <p className="text-base leading-relaxed mb-3">
                El usuario se obliga a hacer un uso lícito, diligente y correcto de la plataforma. Queda expresamente prohibido:
              </p>
              <p className="text-base leading-relaxed mb-3">
                La plataforma ClinicNova está destinada exclusivamente al uso profesional por parte de clínicas, centros médicos y profesionales sanitarios. El uso de la plataforma para fines ajenos a la gestión de clínicas, la atención al paciente o la administración de centros de salud constituye un incumplimiento de estos Términos. El usuario se compromete a utilizar la plataforma de forma que no dañe, inutilice o sobrecargue los servidores o las redes de ClinicNova, ni interfiera con el uso y disfrute de la plataforma por parte de otros usuarios.
              </p>
              <p className="text-base leading-relaxed mb-3">
                El contenido generado por los usuarios dentro de la plataforma, incluyendo datos de pacientes, historiales médicos, notas de citas y documentos de facturación, es responsabilidad exclusiva de la clínica titular. ClinicNova actúa como mero prestador de servicios tecnológicos y no asume responsabilidad sobre la exactitud, legalidad o idoneidad de dichos contenidos. El usuario garantiza que tiene todos los derechos necesarios para introducir dichos datos en la plataforma y que su tratamiento cumple con la normativa sanitaria y de protección de datos aplicable.
              </p>
              <ul className="list-disc pl-6 space-y-2 text-base">
                <li>Utilizar la plataforma con fines fraudulentos, ilegales o contrarios a la buena fe.</li>
                <li>Introducir, almacenar o transmitir contenidos que vulneren derechos de terceros o la normativa vigente.</li>
                <li>Realizar ingeniería inversa, descompilación o desensamblar el software.</li>
                <li>Intentar acceder a sistemas, redes o servidores relacionados con la plataforma de forma no autorizada.</li>
                <li>Utilizar robots, scrapers u otras herramientas automatizadas para acceder al servicio sin permiso.</li>
                <li>Revender, sublicenciar o explotar comercialmente el servicio sin autorización escrita del Prestador.</li>
              </ul>
              <p className="text-base leading-relaxed mt-3">
                El incumplimiento de cualquiera de estas obligaciones podrá dar lugar a la suspensión inmediata de la cuenta del usuario, sin perjuicio de las acciones legales que el Prestador pudiera emprender por la defensa de sus legítimos intereses.
              </p>
            </section>

            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">5. Propiedad Intelectual e Industrial</h2>
              <p className="text-base leading-relaxed mb-3">
                Todos los derechos de propiedad intelectual e industrial sobre la plataforma ClinicNova —incluyendo, sin carácter limitativo, el código fuente, diseños, logotipos, textos, imágenes y bases de datos— son titularidad del Prestador o de sus licenciantes.
              </p>
              <p className="text-base leading-relaxed mb-3">
                El software, los algoritmos de inteligencia artificial, los sistemas de integración con WhatsApp, los módulos de facturación electrónica y todas las herramientas de gestión de clínicas que componen la plataforma ClinicNova son obras protegidas por la legislación de propiedad intelectual. El diseño gráfico, la estructura de navegación, la arquitectura de la información y los elementos visuales de la plataforma están protegidos como obras creativas. Las marcas, nombres comerciales, signos distintivos y logotipos de ClinicNova están registrados y protegidos por la legislación de propiedad industrial.
              </p>
              <p className="text-base leading-relaxed mb-3">
                El usuario reconoce y acepta que la plataforma, sus componentes y su documentación constituyen secretos empresariales de ClinicNova. El usuario se compromete a mantener la confidencialidad de cualquier información técnica o comercial a la que tenga acceso en el marco de la utilización de la plataforma, y a no divulgarla a terceros ni utilizarla para fines distintos a los previstos en estos Términos.
              </p>
              <p className="text-base leading-relaxed">
                Se concede al usuario una licencia de uso limitada, no exclusiva, intransferible y revocable para acceder y utilizar la plataforma exclusivamente para los fines previstos en estos Términos. Queda prohibida cualquier reproducción, distribución, comunicación pública o transformación sin autorización previa y por escrito del Prestador.
              </p>
            </section>

            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">6. Condiciones Económicas y Facturación</h2>
              <p className="text-base leading-relaxed mb-3">
                El acceso a los planes de pago se rige por los precios y condiciones publicados en la página web en el momento de la contratación. El Prestador se reserva el derecho a modificar los precios con un preaviso mínimo de 30 días.
              </p>
              <p className="text-base leading-relaxed mb-3">
                ClinicNova ofrece diferentes planes de suscripción diseñados para adaptarse a las necesidades de distintos tipos de clínicas: desde consultorios individuales hasta grupos de clínicas con múltiples especialidades y sedes. Los precios de cada plan se publican de forma transparente en la página web y se especifican en el momento de la contratación. Todos los precios incluyen el Impuesto sobre el Valor Añadido (IVA) conforme a la normativa fiscal española vigente. El Prestador se reserva el derecho a modificar los precios de los planes, notificando a los usuarios con un preaviso mínimo de 30 días naturales antes de que la modificación entre en vigor.
              </p>
              <p className="text-base leading-relaxed mb-3">
                La facturación se realiza de forma automática según la periodicidad del plan contratado. Las facturas se emiten en formato electrónico y se ponen a disposición del usuario en el panel de administración. El usuario puede descargar sus facturas en formato PDF y recibir copias por correo electrónico si así lo configura. En caso de impago, el Prestador enviará recordatorios de pago y, transcurrido un plazo razonable, podrá suspender el acceso al servicio hasta la regularización de la situación.
              </p>
              <ul className="list-disc pl-6 space-y-2 text-base">
                <li>Los pagos se realizan por adelantado según la periodicidad del plan contratado (mensual o anual).</li>
                <li>Salvo disposición legal en contrario, los importes abonados no son reembolsables.</li>
                <li>En caso de impago, el Prestador podrá suspender o cancelar el acceso al servicio.</li>
                <li>Todos los precios incluyen IVA según la normativa española aplicable.</li>
              </ul>
              <p className="text-base leading-relaxed mt-3">
                El usuario puede cambiar de plan en cualquier momento desde el panel de configuración. Los cambios a un plan superior se aplican de forma inmediata, generando un prorrateo del importe correspondiente. Los cambios a un plan inferior se aplicarán al inicio del siguiente período de facturación.
              </p>
            </section>

            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">7. Disponibilidad y Mantenimiento</h2>
              <p className="text-base leading-relaxed mb-3">
                El Prestador realizará sus mejores esfuerzos para garantizar la disponibilidad continua de la plataforma. Sin embargo, no garantiza un funcionamiento ininterrumpido y se reserva el derecho a:
              </p>
              <p className="text-base leading-relaxed mb-3">
                La plataforma ClinicNova está alojada en infraestructuras cloud de alta disponibilidad con redundancia geográfica, copias de seguridad automáticas y sistemas de monitoreo continuo. El Prestador se compromete a mantener un nivel de disponibilidad del 99% mensual, excluyendo los períodos de mantenimiento programado. Las interrupciones por causas de fuerza mayor, fallos en redes de telecomunicaciones ajenas al control del Prestador o actuaciones de terceros no se computan en el cálculo de disponibilidad.
              </p>
              <p className="text-base leading-relaxed mb-3">
                El mantenimiento programado se realizará preferentemente en horarios de baja actividad para minimizar el impacto en la operativa de las clínicas. Cuando el mantenimiento requiera una interrupcción del servicio, el Prestador notificará a los usuarios con al menos 48 horas de antelación, salvo en casos de emergencia de seguridad donde la notificación podrá realizarse en el momento más oportuno. El mantenimiento de emergencia se reserva para la aplicación de parches de seguridad críticos, la corrección de vulnerabilidades o la resolución de incidencias que comprometan la integridad de los datos.
              </p>
              <ul className="list-disc pl-6 space-y-2 text-base">
                <li>Realizar tareas de mantenimiento programado, notificando a los usuarios con antelación razonable.</li>
                <li>Interrumpir el servicio de forma temporal por causas técnicas o de seguridad.</li>
                <li>Modificar, actualizar o descontinuar funcionalidades con previo aviso.</li>
              </ul>
              <p className="text-base leading-relaxed mt-3">
                El Prestador no será responsable de los daños o perjuicios derivados de la indisponibilidad temporal del servicio cuando dicha indisponibilidad se deba a causas de fuerza mayor, fallos en la red de internet, actuaciones de terceros o cualquier otra causa ajena al control del Prestador.
              </p>
            </section>

            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">8. Protección de Datos</h2>
              <p className="text-base leading-relaxed mb-3">
                El tratamiento de datos personales se realiza conforme al Reglamento (UE) 2016/679 (RGPD) y la Ley Orgánica 3/2018 (LOPDGDD). Para información detallada sobre el tratamiento de sus datos, consulte nuestra{' '}
                <a href="/politica-de-privacidad" className="text-[#14B8A6] hover:underline font-medium">Política de Privacidad</a>.
              </p>
              <p className="text-base leading-relaxed mb-3">
                En el contexto de la plataforma ClinicNova, el Prestador actúa como responsable del tratamiento de los datos personales de los usuarios registrados y como encargado del tratamiento en relación con los datos de pacientes que los profesionales sanitarios introducen en el sistema. Esta doble condición se gestiona mediante contratos de encargado del tratamiento que garantizan el cumplimiento del RGPD en todas las operaciones de procesamiento de datos médicos.
              </p>
              <p className="text-base leading-relaxed mb-3">
                La plataforma implementa medidas de seguridad técnicas y organizativas de alta solidez, incluyendo cifrado de datos en tránsito y en reposo, autenticación segura, control de acceso basado en roles, auditorías de seguridad periódicas y planes de respuesta ante incidentes. Los datos de pacientes se almacenan de forma segregada, garantizando que cada clínica solo pueda acceder a la información de sus propios pacientes. Las copias de seguridad se realizan de forma automática y periódica, permitiendo la recuperación de datos en caso de incidencia.
              </p>
              <p className="text-base leading-relaxed">
                El usuario, como responsable del tratamiento de los datos de sus pacientes, se compromete a utilizar la plataforma de forma que cumpla con la normativa sanitaria vigente, incluyendo la Ley General de Sanidad, la normativa de protección de datos de carácter personal y la regulación específica de cada especialidad médica. ClinicNova proporciona herramientas y documentación para facilitar este cumplimiento, pero la responsabilidad final sobre la correcta introducción y gestión de datos de pacientes recae en la clínica titular.
              </p>
            </section>

            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">9. Limitación de Responsabilidad</h2>
              <p className="text-base leading-relaxed mb-3">
                En la máxima medida permitida por la ley, el Prestador no será responsable de:
              </p>
              <p className="text-base leading-relaxed mb-3">
                La plataforma ClinicNova se proporciona «tal cual» y «según disponibilidad», sin garantías expresas o implícitas de ningún tipo. El Prestador no garantiza que la plataforma sea completamente libre de errores, interrupciones o vulnerabilidades, aunque realiza los mejores esfuerzos para mantener la calidad y seguridad del servicio. El usuario reconoce que el software, por su propia naturaleza, puede contener defectos ocasionales que serán corregidos en la medida de lo posible.
              </p>
              <p className="text-base leading-relaxed mb-3">
                El Prestador no asume responsabilidad alguna por los contenidos introducidos por los usuarios en la plataforma, incluyendo datos de pacientes, historiales médicos, notas de citas y documentos de facturación. El usuario es el único responsable de la exactitud, legalidad, actualidad y idoneidad de dichos contenidos, así como de obtener las autorizaciones necesarias para su tratamiento conforme a la normativa de protección de datos y la legislación sanitaria.
              </p>
              <ul className="list-disc pl-6 space-y-2 text-base">
                <li>Daños indirectos, incidentales, especiales o consecuentes derivados del uso o la imposibilidad de uso de la plataforma.</li>
                <li>Pérdida de datos, lucro cesante o interrupción del negocio.</li>
                <li>Fallos en la red, el hardware o el software ajenos al control del Prestador.</li>
                <li>Contenidos o conductas de terceros dentro de la plataforma.</li>
              </ul>
              <p className="text-base leading-relaxed mt-3">
                La responsabilidad máxima del Prestador, en cualquier caso, no excederá del importe abonado por el usuario en los tres (3) meses anteriores al hecho que origina la reclamación.
              </p>
              <p className="text-base leading-relaxed mt-3">
                Esta limitación de responsabilidad se aplica independientemente de que el Prestador haya sido advertido de la posibilidad de dichos daños y perjuicios, y sin perjuicio de los derechos que asisten al usuario como consumidor conforme a la legislación aplicable.
              </p>
            </section>

            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">10. Suspensión y Cancelación</h2>
              <p className="text-base leading-relaxed mb-3">
                El Prestador podrá suspender o cancelar el acceso del usuario, sin necesidad de preaviso, en los siguientes supuestos:
              </p>
              <p className="text-base leading-relaxed mb-3">
                La suspensión o cancelación de una cuenta implica la revocación inmediata de la licencia de uso concedida al usuario. En caso de suspensión por impago, el usuario podrá recuperar el acceso una vez regularizada la situación. En caso de cancelación por incumplimiento grave o solicitud expresa, los datos de la cuenta se conservarán durante los plazos legalmente establecidos y posteriormente se eliminarán de forma segura, salvo que el usuario solicite previamente la exportación de su información.
              </p>
              <p className="text-base leading-relaxed mb-3">
                El Prestador se compromete a notificar al usuario la causa de la suspensión o cancelación, salvo cuando la notificación pueda comprometer la seguridad de la plataforma, dificultar investigaciones sobre fraudes o violaciones, o cuando el usuario haya proporcionado datos de contacto inexactos.
              </p>
              <ul className="list-disc pl-6 space-y-2 text-base">
                <li>Incumplimiento de los presentes Términos de Uso.</li>
                <li>Impago de las cuotas correspondientes.</li>
                <li>Uso fraudulento, abusivo o ilegal de la plataforma.</li>
                <li>Solicitud expresa del propio usuario.</li>
              </ul>
              <p className="text-base leading-relaxed mt-3">
                El usuario podrá cancelar su suscripción en cualquier momento desde el panel de configuración de su cuenta. La cancelación tendrá efecto al final del período de facturación en curso.
              </p>
              <p className="text-base leading-relaxed mt-3">
                Tras la cancelación, el usuario podrá solicitar la exportación de sus datos en los formatos estándar proporcionados por la plataforma. El Prestador conservará los datos durante los plazos legalmente establecidos para cumplir con obligaciones fiscales, contables y regulatorias, y posteriormente los eliminará de forma segura.
              </p>
            </section>

            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">11. Modificaciones de los Términos</h2>
              <p className="text-base leading-relaxed mb-3">
                El Prestador se reserva el derecho a modificar los presentes Términos de Uso en cualquier momento. Las modificaciones serán notificadas al usuario mediante correo electrónico o aviso destacado en la plataforma con un mínimo de 15 días de antelación. El uso continuado de la plataforma tras dicho plazo implicará la aceptación de los nuevos Términos.
              </p>
              <p className="text-base leading-relaxed mb-3">
                Las modificaciones de los Términos de Uso pueden responder a cambios en la legislación aplicable, actualizaciones en los servicios ofrecidos, mejoras en la seguridad de la plataforma, cambios en las políticas de privacidad o necesidades derivadas de la evolución del mercado de software para la gestión de clínicas. El Prestador se compromete a notificar de forma clara y visible cualquier modificación sustancial, destacando los cambios más relevantes para facilitar su comprensión por parte del usuario.
              </p>
              <p className="text-base leading-relaxed">
                Si el usuario no está de acuerdo con las modificaciones introducidas, podrá cancelar su suscripción antes de que las nuevas condiciones entren en vigor. La continuación del uso de la plataforma tras el período de notificación se entenderá como aceptación plena de los Términos modificados.
              </p>
            </section>

            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">12. Legislación Aplicable y Jurisdicción</h2>
              <p className="text-base leading-relaxed mb-3">
                Los presentes Términos de Uso se rigen por la legislación española. Para la resolución de cualquier controversia derivada de su interpretación o ejecución, las partes se someten, con renuncia expresa a cualquier otro fuero, a los Juzgados y Tribunales de la ciudad de Murcia, salvo que la normativa aplicable establezca un fuero imperativo distinto.
              </p>
              <p className="text-base leading-relaxed mb-3">
                Ante cualquier controversia o conflicto derivado de la interpretación, ejecución o incumplimiento de estos Términos de Uso, las partes se comprometen a intentar resolverlo de forma amistosa mediante negociación directa en un plazo de 30 días naturales desde la notificación del conflicto. Si la negociación no resultara exitosa, cualquiera de las partes podrá solicitar la mediación de un tercero neutral antes de recurrir a la vía judicial.
              </p>
              <p className="text-base leading-relaxed mb-3">
                Para los usuarios que actúen en calidad de consumidores, se aplicarán las disposiciones imperativas de la legislación de protección de consumidores, incluyendo el fuero correspondiente al domicilio del consumidor. La renuncia a fuero establecida en este apartado no será aplicable a los usuarios que tengan la condición de consumidores en los términos previstos por la normativa vigente.
              </p>
              <p className="text-base leading-relaxed">
                La nulidad o ineficacia de cualquier cláusula de estos Términos no afectará a la validez del resto de disposiciones, que continuarán siendo plenamente vigentes y eficaces. Las partes se comprometen a sustituir la cláusula afectada por otra que sea válida y que se aproxime lo más posible a la intención original de las partes.
              </p>
            </section>

            <section className="content-visibility-auto">
              <h2 className="text-2xl font-semibold text-[#0A0F1A] mb-4">13. Contacto</h2>
              <p className="text-base leading-relaxed mb-3">
                Para cualquier consulta relacionada con estos Términos de Uso, puede contactar con nosotros a través de:
              </p>
              <p className="text-base leading-relaxed mb-3">
                Nuestro equipo de atención al usuario está a su disposición para resolver cualquier duda sobre el funcionamiento de la plataforma, la interpretación de estos Términos de Uso, la gestión de su suscripción, la facturación de servicios o cualquier otra cuestión relacionada con el uso de ClinicNova. Nos comprometemos a responder a todas las consultas en el plazo máximo de 48 horas hábiles. Para una atención más rápida, le recomendamos incluir en su mensaje el nombre de su clínica, el email de registro y una descripción detallada de su consulta.
              </p>
              <p className="text-base leading-relaxed mb-4">
                Además del correo electrónico, puede contactarnos por teléfono durante el horario de atención al cliente. Para consultas de carácter técnico relacionadas con el panel de administración, la automatización de citas o la facturación electrónica, disponemos de documentación de ayuda y guías de uso accesibles desde la propia plataforma.
              </p>
              <div className="p-6 bg-[#F9FAFB] rounded-lg">
                <p className="text-base mb-2"><strong>Empresa:</strong> ClinicNova</p>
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