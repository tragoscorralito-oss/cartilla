import React, { useState } from 'react';
import { Instagram } from 'lucide-react';

interface FloatingActionsProps {
  whatsapp?: string;
  instagram?: string;
}

export const FloatingActions: React.FC<FloatingActionsProps> = ({
  whatsapp = '3571691305',
  instagram = 'Tragos.corralito',
}) => {
  const [hovered, setHovered] = useState<'wsp' | 'ig' | null>(null);

  // Clean numbers for international wa.me format
  const cleanPhone = whatsapp.replace(/\D/g, '');
  const formattedPhone = cleanPhone.startsWith('54') ? cleanPhone : `549${cleanPhone}`;
  const whatsappUrl = `https://wa.me/${formattedPhone}?text=${encodeURIComponent(
    '¡Hola Tragos Corralito! Quería hacerles una consulta sobre los tragos y barras móviles.'
  )}`;

  // Clean handle for Instagram
  const cleanIg = instagram.replace(/^@/, '').trim();
  const instagramUrl = `https://instagram.com/${cleanIg}`;

  return (
    <aside aria-label="Contacto y redes sociales flotantes" className="fixed bottom-6 right-5 z-40 flex flex-col items-end gap-3 pointer-events-none">
      {/* Botón Instagram */}
      <div className="relative flex items-center pointer-events-auto group">
        <span
          className={`absolute right-14 px-3 py-1.5 rounded-full text-xs font-semibold tracking-wide text-white bg-slate-900/95 border border-purple-500/30 shadow-lg backdrop-blur-md transition-all duration-300 whitespace-nowrap ${
            hovered === 'ig'
              ? 'opacity-100 translate-x-0'
              : 'opacity-0 translate-x-3 pointer-events-none group-hover:opacity-100 group-hover:translate-x-0'
          }`}
        >
          📸 Seguinos en Instagram
        </span>
        <a
          href={instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          onMouseEnter={() => setHovered('ig')}
          onMouseLeave={() => setHovered(null)}
          className="w-12 h-12 rounded-full flex items-center justify-center text-white shadow-xl transition-all duration-300 transform hover:scale-110 active:scale-95 bg-gradient-to-tr from-[#833AB4] via-[#FD1D1D] to-[#F77737] hover:shadow-[0_0_20px_rgba(253,29,29,0.5)] border border-white/20"
          aria-label="Seguinos en Instagram @Tragos.corralito"
        >
          <Instagram className="w-6 h-6 stroke-[2]" />
        </a>
      </div>

      {/* Botón WhatsApp */}
      <div className="relative flex items-center pointer-events-auto group">
        <span
          className={`absolute right-14 px-3 py-1.5 rounded-full text-xs font-semibold tracking-wide text-white bg-slate-900/95 border border-emerald-500/30 shadow-lg backdrop-blur-md transition-all duration-300 whitespace-nowrap ${
            hovered === 'wsp'
              ? 'opacity-100 translate-x-0'
              : 'opacity-0 translate-x-3 pointer-events-none group-hover:opacity-100 group-hover:translate-x-0'
          }`}
        >
          💬 Chateá por WhatsApp
        </span>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          onMouseEnter={() => setHovered('wsp')}
          onMouseLeave={() => setHovered(null)}
          className="relative w-14 h-14 rounded-full flex items-center justify-center text-white shadow-2xl transition-all duration-300 transform hover:scale-110 active:scale-95 bg-[#25D366] hover:bg-[#20ba5a] hover:shadow-[0_0_25px_rgba(37,211,102,0.6)] border-2 border-white/30"
          aria-label="Contactar por WhatsApp al 3571691305"
        >
          {/* Subtle pulse ring */}
          <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-30 animate-ping -z-10" />

          {/* WhatsApp SVG Icon */}
          <svg
            className="w-7 h-7 fill-current"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
          </svg>
        </a>
      </div>
    </aside>
  );
};
