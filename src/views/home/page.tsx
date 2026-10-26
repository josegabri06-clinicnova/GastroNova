import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Benefits from './components/Benefits';
import SpecialtiesAndProof from './components/SpecialtiesAndProof';
import Pricing from './components/Pricing';
import FAQ from './components/FAQ';
import FinalCTA from './components/FinalCTA';
import Footer from './components/Footer';
import {
  generateOrganizationSchema,
  generateWebPageSchema,
  generateSoftwareApplicationSchema,
  generateLocalBusinessSchema,
  generateFAQSchema,
  generateBreadcrumbSchema,
  generateServiceSchema,
  generateWebSiteSchema
} from '../../utils/seo';

export default function HomePage() {
  const [isScrolled, setIsScrolled] = useState(false);
  const navigate = useNavigate();

  // Detectar tokens de Supabase en la URL (reset de contraseña / invitación)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const hash = window.location.hash;
    if (hash && (hash.includes('type=recovery') || hash.includes('type=invite'))) {
      navigate('/admin/nueva-contrasena' + hash, { replace: true });
    }
  }, [navigate]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Update document head with SEO meta tags
  useEffect(() => {
    if (typeof document === 'undefined') return;
    
    const schemas = [
      generateOrganizationSchema(),
      generateWebPageSchema(),
      generateSoftwareApplicationSchema(),
      generateLocalBusinessSchema(),
      generateFAQSchema(),
      generateBreadcrumbSchema(),
      generateServiceSchema(),
      generateWebSiteSchema()
    ];

    const scriptElements: HTMLScriptElement[] = [];

    schemas.forEach((schema, index) => {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.text = JSON.stringify(schema);
      script.id = `schema-${index}`;
      document.head.appendChild(script);
      scriptElements.push(script);
    });

    return () => {
      scriptElements.forEach(script => {
        if (script.parentNode) {
          script.parentNode.removeChild(script);
        }
      });
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#000000] text-neutral-100 font-sans selection:bg-blue-600 selection:text-white antialiased">
      {/* 1. Header con efecto glassmorphism */}
      <Navbar isScrolled={isScrolled} />

      {/* 2. Hero limpio y de alto impacto con Demostración en vivo */}
      <Hero />

      {/* 3. Tres Pilares de Valor (Atención 24/7, Rescate de Cancelaciones, Sincronización) */}
      <Benefits />

      {/* 4. Especialidades Adaptadas y Prueba Social de Directores Médicos */}
      <SpecialtiesAndProof />

      {/* 5. Tarifas Claras y Retorno de Inversión */}
      <Pricing />

      {/* 6. Preguntas Frecuentes y Resolución de Dudas */}
      <FAQ />

      {/* 7. Llamada a la Acción Final y Contacto Directo */}
      <FinalCTA />

      {/* 8. Pie de Página */}
      <Footer />
    </div>
  );
}