import React, { useState } from 'react';
import { Instagram, X, ChevronUp, MessageCircle } from 'lucide-react';

interface FloatingActionsProps {
  whatsapp?: string;
  instagram?: string;
}

export const FloatingActions: React.FC<FloatingActionsProps> = ({
  whatsapp = '3571691305',
  instagram = 'Tragos.corralito',
}) => {
  const [isCardVisible, setIsCardVisible] = useState(true);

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
    <aside aria-label="Contacto y redes sociales flotantes" className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3 pointer-events-none select-none">
      
      {/* 1. Botón Pill Instagram (Se oculta también al cerrar el mensaje) */}
      {isCardVisible && (
        <a
          href={instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Seguinos en Instagram @Tragos.corralito"
          className="pointer-events-auto flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-950/90 hover:bg-slate-900 border border-purple-500/40 shadow-xl backdrop-blur-md transition-all duration-300 transform hover:scale-105 active:scale-95 text-xs text-white group animate-in fade-in slide-in-from-bottom-2"
        >
          <div className="w-5 h-5 rounded-full flex items-center justify-center bg-gradient-to-tr from-[#833AB4] via-[#FD1D1D] to-[#F77737] text-white shadow-sm">
            <Instagram className="w-3.5 h-3.5 stroke-[2.2]" />
          </div>
          <span className="font-semibold text-slate-200 group-hover:text-purple-300 transition-colors">
            @{cleanIg}
          </span>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-sm">
            Seguinos
          </span>
        </a>
      )}

      {/* 2. Contenedor de WhatsApp: Card de Mensaje + Botón Flotante */}
      <div className="flex items-end gap-3 pointer-events-auto">
        
        {/* Card de Mensaje de WhatsApp (Abierta) */}
        {isCardVisible ? (
          <div className="relative flex items-center gap-3 p-3.5 rounded-2xl bg-slate-950/95 border border-emerald-500/30 shadow-2xl backdrop-blur-xl transition-all duration-300 animate-in fade-in slide-in-from-bottom-2 max-w-[280px] sm:max-w-[320px]">
            {/* Botón cerrar X */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsCardVisible(false);
              }}
              title="Cerrar mensaje"
              aria-label="Cerrar mensaje de WhatsApp"
              className="absolute top-2 right-2 text-slate-400 hover:text-white hover:bg-slate-800/80 rounded-full p-1 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>

            {/* Avatar con indicador en línea */}
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="relative shrink-0 flex items-center justify-center w-10 h-10 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-[#25D366] hover:scale-105 transition-transform"
            >
              <MessageCircle className="w-5 h-5 fill-current" />
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-slate-950 animate-pulse" />
            </a>

            {/* Texto y llamada a la acción */}
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 pr-4 text-left group"
            >
              <div className="flex items-center gap-1.5 leading-none mb-1">
                <span className="text-xs font-bold text-slate-100 group-hover:text-emerald-400 transition-colors">
                  Tragos Corralito
                </span>
                <span className="text-[10px] text-emerald-400 font-medium">
                  • Activo
                </span>
              </div>
              <p className="text-[11px] text-slate-300 leading-tight mb-1">
                ¿Consultas por pedidos o barras para eventos?
              </p>
              <span className="inline-block text-[11px] font-bold text-emerald-400 group-hover:underline">
                3571 69-1305
              </span>
            </a>
          </div>
        ) : (
          /* Pestaña / Flechita para volver a visualizar (Cuando se cierra la card) */
          <button
            onClick={() => setIsCardVisible(true)}
            title="Volver a ver mensaje"
            aria-label="Mostrar mensaje de atención"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-950/90 hover:bg-slate-900 border border-emerald-500/40 shadow-xl backdrop-blur-md transition-all duration-300 transform hover:scale-105 text-xs text-emerald-400 font-semibold group animate-in fade-in"
          >
            <ChevronUp className="w-3.5 h-3.5 text-emerald-400 transition-transform group-hover:-translate-y-0.5" />
            <span>Ver mensaje</span>
          </button>
        )}

        {/* 3. Botón Flotante Principal de WhatsApp */}
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Contactar por WhatsApp al 3571691305"
          className="relative shrink-0 w-14 h-14 rounded-full flex items-center justify-center text-white shadow-2xl transition-all duration-300 transform hover:scale-110 active:scale-95 bg-[#25D366] hover:bg-[#20ba5a] hover:shadow-[0_0_25px_rgba(37,211,102,0.6)] border-2 border-white/30"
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
