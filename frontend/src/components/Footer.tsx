import React from 'react';
import { Link } from 'react-router-dom';
import { GlassWater, Phone, Mail, MapPin, Instagram, ShieldCheck, Heart } from 'lucide-react';

export const Footer: React.FC<{ settings?: Record<string, string> }> = ({ settings = {} }) => {
  const currentYear = new Date().getFullYear();
  const phone = settings.business_phone || '+54 9 351 234-5678';
  const whatsapp = settings.business_whatsapp || '5493512345678';
  const email = settings.business_email || 'contacto@tragoscorralito.com';
  const address = settings.business_address || 'Av. Rafael Núñez 4200, Cerro de las Rosas, Córdoba';
  const instagram = settings.business_instagram || '@tragoscorralito';
  const hours = settings.opening_hours || 'Jueves a Domingos de 19:00 a 03:00 hs';

  return (
    <footer id="contacto" className="bg-[#050508] border-t border-purple-950/40 text-zinc-400 pt-16 pb-12 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          
          {/* Brand & Slogan */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-3">
              <img src="/logo.jpeg" alt="Logo" className="w-10 h-10 rounded-xl object-cover border border-purple-500/30" />
              <span className="font-extrabold text-xl text-white tracking-wider">
                TRAGOS <span className="text-purple-400">CORRALITO</span>
              </span>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Experiencia nocturna, coctelería de autor y el mejor servicio de barra móvil para hacer de tu evento un momento inolvidable.
            </p>
            <div className="pt-2">
              <span className="inline-block text-[11px] px-3 py-1 rounded-full bg-purple-950/60 border border-purple-500/20 text-purple-300">
                📍 Córdoba Capital, Argentina
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4 border-l-2 border-purple-500 pl-2">
              Navegación
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/" className="hover:text-purple-300 transition-colors">Inicio</Link>
              </li>
              <li>
                <Link to="/catalogo" className="hover:text-purple-300 transition-colors">Catálogo de Tragos</Link>
              </li>
              <li>
                <Link to="/eventos" className="text-purple-400 font-semibold hover:text-purple-300 transition-colors">
                  Barra para Eventos
                </Link>
              </li>
              <li>
                <a href="#categorias" className="hover:text-purple-300 transition-colors">Categorías</a>
              </li>
              <li>
                <Link to="/admin/login" className="text-zinc-500 hover:text-purple-400 transition-colors flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> Acceso Administrativo
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4 border-l-2 border-purple-500 pl-2">
              Atención & Pedidos
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" className="hover:text-purple-300">
                  {phone}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                <a href={`mailto:${email}`} className="hover:text-purple-300">
                  {email}
                </a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-purple-400 shrink-0 mt-0.5" />
                <span>{address}</span>
              </li>
              <li className="text-[11px] text-zinc-500 pt-1">
                ⏰ {hours}
              </li>
            </ul>
          </div>

          {/* Social & Booking CTA */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4 border-l-2 border-purple-500 pl-2">
              Redes & Presupuestos
            </h4>
            <p className="text-xs text-zinc-400 mb-3">
              ¿Tenés un cumpleaños, casamiento o fiesta privada? Cotizá tu barra online en 1 minuto.
            </p>
            <Link
              to="/eventos"
              className="inline-block w-full text-center px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs tracking-wide transition shadow-glow-lilac mb-4"
            >
              Pedir Presupuesto para Evento
            </Link>
            <div className="flex items-center gap-3">
              <a
                href={`https://instagram.com/${instagram.replace('@', '')}`}
                target="_blank"
                rel="noreferrer"
                className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-purple-400 hover:border-purple-500/40 transition"
                aria-label="Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <span className="text-xs text-zinc-400 font-medium">{instagram}</span>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 mt-8 border-t border-zinc-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <p>© {currentYear} TRAGOS CORRALITO. Todos los derechos reservados.</p>
          <p className="flex items-center gap-1 text-[11px]">
            Coctelería Premium elaborada con pasión <Heart className="w-3 h-3 text-purple-500 inline fill-purple-500" />
          </p>
        </div>
      </div>
    </footer>
  );
};
