import { useEffect, lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../home/components/Navbar';
import { generateCookiePolicySchema } from '../../utils/seo';

const Footer = lazy(() => import('../home/components/Footer'));

export default function CookiePolicy() {
  useEffect(() => {
    document.title = 'Política de Cookies - GastroNova';
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify(generateCookiePolicySchema());
    script.id = 'cookies-schema';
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
          <h1 className="text-4xl font-bold text-[#18181B] mb-4">Política de Cookies</h1>
          <p className="text-sm text-[#71717A] mb-8">
            Información transparente sobre cookies técnicas y almacenamiento local en GastroNova
          </p>

          <div className="space-y-8 text-[#3F3F46] leading-relaxed">
            <section>
              <h2 className="text-xl font-semibold text-[#18181B] mb-3">
                1. Cookies Técnicas Necesarias
              </h2>
              <p>
                GastroNova utiliza almacenamiento de sesión autenticado (Supabase Auth) y
                preferencias locales estrictamente necesarias para mantener tu sesión de trabajo en
                el panel del restaurante, recordar el local activo y gestionar el cambio rápido de
                operario mediante PIN en tablets compartidas.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-[#18181B] mb-3">
                2. Sin Seguimiento Publicitario de Terceros
              </h2>
              <p>
                El panel privado de administración (`/admin/*`) bloquea su indexación en buscadores
                y no utiliza cookies publicitarias ni comparte documentos contables o datos de
                comensales con redes publicitarias externas.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-[#18181B] mb-3">
                3. Gestión y Contacto
              </h2>
              <p>
                Puedes borrar o bloquear el almacenamiento local desde la configuración de tu
                navegador. Para más detalles consulta nuestra{' '}
                <Link to="/politica-de-privacidad" className="text-[#183B6B] underline">
                  Política de Privacidad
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
