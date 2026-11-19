import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Menu, X, Search, Sparkles, GlassWater } from 'lucide-react';
import { useCart } from '../context/CartContext';

export const Navbar: React.FC = () => {
  const { totalItems, toggleCart } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [trackModalOpen, setTrackModalOpen] = useState(false);
  const [trackCode, setTrackCode] = useState('');
  const navigate = useNavigate();

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const code = trackCode.trim().toUpperCase();
    if (!code) return;

    setTrackModalOpen(false);
    setTrackCode('');

    if (code.startsWith('EVT') || code.includes('EVT')) {
      navigate(`/evento/${encodeURIComponent(code)}`);
    } else {
      navigate(`/pedido/${encodeURIComponent(code)}`);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full glass-panel border-b border-purple-500/20 bg-[#09090e]/90 backdrop-blur-md transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Logo & Brand */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-purple-500/30 group-hover:border-purple-400 shadow-glow-lilac transition-all duration-300">
              <img
                src="/logo.jpeg"
                alt="Tragos Corralito Logo"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            <div>
              <span className="font-extrabold text-xl tracking-wider text-white flex items-center gap-1.5 font-['Plus_Jakarta_Sans']">
                TRAGOS <span className="text-purple-400">CORRALITO</span>
              </span>
              <span className="block text-[10px] tracking-widest text-purple-300/70 uppercase font-medium">
                Coctelería & Barras Móviles
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
            <Link to="/" className="text-zinc-300 hover:text-purple-400 transition-colors">
              Inicio
            </Link>
            <Link to="/catalogo" className="text-zinc-300 hover:text-purple-400 transition-colors">
              Catálogo
            </Link>
            <a href="/#categorias" className="text-zinc-300 hover:text-purple-400 transition-colors">
              Categorías
            </a>
            <Link
              to="/eventos"
              className="text-purple-300 hover:text-purple-200 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-purple-950/40 border border-purple-500/30 hover:border-purple-400 transition-all shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              Bar para Eventos
            </Link>
            <a href="/#contacto" className="text-zinc-300 hover:text-purple-400 transition-colors">
              Contacto
            </a>
          </nav>

          {/* Action buttons */}
          <div className="flex items-center gap-4">
            {/* Order/Event Tracker Button */}
            <button
              onClick={() => setTrackModalOpen(true)}
              className="hidden sm:flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-purple-300 py-1.5 px-3 rounded-lg border border-zinc-800 hover:border-purple-500/40 bg-zinc-900/60 transition-all"
              title="Consultar estado de pedido o solicitud de evento"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Rastrear pedido</span>
            </button>

            {/* Cart Button */}
            <button
              onClick={toggleCart}
              className="relative p-2.5 rounded-xl bg-purple-950/40 border border-purple-500/30 hover:border-purple-400 text-purple-300 hover:text-white transition-all shadow-glow-lilac hover:shadow-glow-lilac-lg active:scale-95"
              aria-label="Abrir carrito de compras"
            >
              <ShoppingBag className="w-5 h-5 text-purple-400" />
              {totalItems > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-gradient-to-r from-purple-500 to-indigo-500 text-white text-[11px] font-black w-5 h-5 rounded-full flex items-center justify-center shadow-md animate-pulse-subtle">
                  {totalItems}
                </span>
              )}
            </button>

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
              aria-label="Menú principal"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden glass-panel border-b border-purple-500/20 px-4 pt-4 pb-6 space-y-4 animate-in fade-in slide-in-from-top-2">
            <nav className="flex flex-col space-y-3 font-medium">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg text-zinc-200 hover:bg-purple-950/40 hover:text-purple-400"
              >
                Inicio
              </Link>
              <Link
                to="/catalogo"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg text-zinc-200 hover:bg-purple-950/40 hover:text-purple-400"
              >
                Catálogo de Tragos
              </Link>
              <a
                href="/#categorias"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg text-zinc-200 hover:bg-purple-950/40 hover:text-purple-400"
              >
                Categorías
              </a>
              <Link
                to="/eventos"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg text-purple-300 font-semibold bg-purple-950/60 border border-purple-500/30 flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-purple-400" />
                Solicitar Barra para Eventos
              </Link>
              <a
                href="/#contacto"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg text-zinc-200 hover:bg-purple-950/40 hover:text-purple-400"
              >
                Contacto
              </a>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setTrackModalOpen(true);
                }}
                className="text-left px-3 py-2 rounded-lg text-zinc-400 hover:text-purple-300 flex items-center gap-2"
              >
                <Search className="w-4 h-4" />
                Rastrear Pedido / Evento
              </button>
            </nav>
          </div>
        )}
      </header>

      {/* Track Code Lookup Modal */}
      {trackModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-[#12121c] border border-purple-500/30 rounded-2xl w-full max-w-md p-6 shadow-glow-lilac">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Search className="w-5 h-5 text-purple-400" />
                Consultar Estado de Pedido o Evento
              </h3>
              <button
                onClick={() => setTrackModalOpen(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-zinc-400 mb-4">
              Ingresá tu número de pedido (ej: <span className="text-purple-300 font-mono">TC-2026-1001</span>) o código de evento (ej: <span className="text-purple-300 font-mono">EVT-CORRALITO-01</span>).
            </p>
            <form onSubmit={handleTrackSubmit} className="space-y-4">
              <div>
                <input
                  type="text"
                  required
                  placeholder="Código de pedido o evento..."
                  value={trackCode}
                  onChange={(e) => setTrackCode(e.target.value)}
                  className="w-full bg-[#181824] border border-zinc-700 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 rounded-xl px-4 py-3 text-white placeholder-zinc-500 text-sm outline-none transition"
                />
              </div>
              <div className="flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={() => setTrackModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-zinc-400 hover:text-white text-sm"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-medium text-sm transition shadow-glow-lilac"
                >
                  Buscar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
