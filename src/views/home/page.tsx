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

export default function HomePage() {
  const [isScrolled, setIsScrolled] = useState(false);
  const navigate = useNavigate();

  // Detectar tokens de Supabase en la URL (reset de contraseña)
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

  // Set document title and SEO schema
  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.title = "GastroNova | Gestión de reservas y control de sala para restaurantes";

    const schema = {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'GastroNova',
      applicationCategory: 'HospitalityApplication',
      operatingSystem: 'Web, Tablet, Mobile',
      description: 'Gestión de reservas de WhatsApp, confirmación automática de llegadas y organización de mesas en sala para restaurantes.',
      offers: {
        '@type': 'Offer',
        price: '149',
        priceCurrency: 'EUR',
      },
    };

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify(schema);
    script.id = 'gastronova-schema';
    document.head.appendChild(script);

    return () => {
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#FBFBFA] text-[#18181B] font-sans selection:bg-[#183B6B] selection:text-white antialiased">
      {/* 1. Header GastroNova */}
      <Navbar isScrolled={isScrolled} />

      {/* 2. Hero con demostración amplia de producto */}
      <Hero />

      {/* 3. Recorrido de una reserva y comparativa de modelo */}
      <Benefits />

      {/* 4. Capacidades operativas de sala */}
      <SpecialtiesAndProof />

      {/* 5. Tarifas fijas transparentes */}
      <Pricing />

      {/* 6. Preguntas frecuentes de hostelería */}
      <FAQ />

      {/* 7. Demostración y contacto */}
      <FinalCTA />

      {/* 8. Footer */}
      <Footer />
    </div>
  );
}