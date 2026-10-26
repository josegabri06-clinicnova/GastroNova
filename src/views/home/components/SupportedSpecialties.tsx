import { useEffect, useRef, useState } from 'react';

const specialties = [
  { icon: 'ri-tooth-line', label: 'Dental' },
  { icon: 'ri-heart-pulse-line', label: 'Médica' },
  { icon: 'ri-body-scan-line', label: 'Estética' },
  { icon: 'ri-run-line', label: 'Fisioterapia' },
  { icon: 'ri-footprint-line', label: 'Podología' },
  { icon: 'ri-eye-line', label: 'Oftalmología' },
  { icon: 'ri-chat-voice-line', label: 'Logopedia' },
  { icon: 'ri-hand-heart-line', label: 'Rehabilitación' },
];

export default function SupportedSpecialties() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={ref} className="bg-white py-10 md:py-14 border-b border-[#E8EDF3]">
      <div className="max-w-6xl mx-auto px-6 text-center">
        <p className="text-xs md:text-sm font-semibold text-[#7A8A9E] uppercase tracking-[0.15em] mb-6 md:mb-8">
          ClinicNova funciona para cualquier especialidad
        </p>

        <div className="grid grid-cols-4 sm:grid-cols-8 gap-6 md:gap-8">
          {specialties.map((s, i) => (
            <div
              key={s.label}
              className={`flex flex-col items-center gap-2 transition-all duration-500 ${
                visible
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 translate-y-4'
              }`}
              style={{ transitionDelay: `${i * 60}ms` }}
            >
              <div className="w-14 h-14 md:w-16 md:h-16 bg-[#F0F7FF] rounded-2xl flex items-center justify-center hover:bg-[#2B7FFF] hover:text-white transition-colors duration-300 group cursor-default">
                <i
                  className={`${s.icon} text-xl md:text-2xl text-[#2B7FFF] group-hover:text-white transition-colors duration-300`}
                ></i>
              </div>
              <span className="text-xs md:text-sm font-medium text-[#2D3748]">
                {s.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}