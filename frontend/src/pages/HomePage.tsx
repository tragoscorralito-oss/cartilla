import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight, GlassWater, ShieldCheck, Clock, Flame, Star, CheckCircle, Search } from 'lucide-react';
import { api } from '../services/api';
import { Product, Category } from '../types';
import { useCart } from '../context/CartContext';
import { CocktailModal } from '../components/CocktailModal';

export const HomePage: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  const { addToCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [catsRes, prodsRes] = await Promise.all([
          api.getCategories(),
          api.getProducts({ all: false }),
        ]);

        if (catsRes.success) setCategories(catsRes.data);
        if (prodsRes.success) setFeaturedProducts(prodsRes.data);
      } catch (err) {
        console.error('Error cargando catálogo:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const filteredProducts = featuredProducts.filter((p) => {
    const matchesCat = selectedCategory === 'all' || p.categoryId === selectedCategory;
    const matchesSearch = !searchQuery.trim() ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.ingredients && p.ingredients.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCat && matchesSearch;
  });

  return (
    <div className="space-y-20 pb-20">
      
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden pt-12 md:pt-20 pb-16 md:pb-28">
        {/* Glow ambient backgrounds */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-purple-600/15 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute top-1/3 right-10 w-80 h-80 bg-indigo-600/10 blur-[100px] rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Column: Headlines & CTAs */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-950/60 border border-purple-500/30 text-purple-300 text-xs font-semibold tracking-wide shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                <span>Coctelería de Diseño, Clásicos & Barras Móviles en Corralito</span>
              </div>

              <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-[1.1] font-['Plus_Jakarta_Sans']">
                Elevá tu noche con la mejor{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-fuchsia-300 to-indigo-300 glow-text-lilac">
                  experiencia en tragos.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-zinc-300 max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal">
                Pedí tus tragos favoritos listos para disfrutar con hielo y vasos térmicos, o reservá nuestra exclusiva barra de eventos con bartenders profesionales para tu fiesta o celebración.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <a
                  href="#catalogo"
                  className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold text-sm tracking-wide shadow-glow-lilac hover:shadow-glow-lilac-lg transition duration-200 text-center"
                >
                  Ver Catálogo de Tragos
                </a>
                <Link
                  to="/eventos"
                  className="w-full sm:w-auto px-7 py-4 rounded-xl bg-zinc-900/90 hover:bg-zinc-800 text-purple-300 hover:text-white border border-purple-500/30 hover:border-purple-400 font-bold text-sm tracking-wide transition duration-200 text-center flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  Solicitar Barra para Eventos
                </Link>
              </div>

              {/* Trust Badges */}
              <div className="pt-6 grid grid-cols-3 gap-4 border-t border-zinc-800/80 max-w-lg mx-auto lg:mx-0 text-left">
                <div>
                  <div className="text-xl sm:text-2xl font-black text-white">100%</div>
                  <div className="text-[11px] text-zinc-400 font-medium">Bebidas originales</div>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-black text-purple-400">45 min</div>
                  <div className="text-[11px] text-zinc-400 font-medium">Entrega estimada</div>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-black text-white">+500</div>
                  <div className="text-[11px] text-zinc-400 font-medium">Eventos realizados</div>
                </div>
              </div>
            </div>

            {/* Right Column: Hero Visual Card */}
            <div className="lg:col-span-5 relative flex justify-center">
              <div className="relative w-full max-w-md aspect-[4/5] rounded-3xl overflow-hidden border border-purple-500/30 shadow-glow-lilac bg-zinc-900 group">
                <img
                  src="https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=1000&q=80"
                  alt="Tragos Corralito Signature"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#09090e] via-[#09090e]/30 to-transparent" />
                
                {/* Floating pill highlight */}
                <div className="absolute bottom-6 left-6 right-6 p-4 rounded-2xl glass-panel border border-purple-500/30">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-purple-400">
                      Recomendado de la casa
                    </span>
                    <span className="text-xs font-black text-white bg-purple-900/60 px-2 py-0.5 rounded-full border border-purple-500/30">
                      $6.500
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white leading-tight">
                    Fernet Branca Clásico 1L
                  </h3>
                  <p className="text-[11px] text-zinc-300 mt-1 line-clamp-1">
                    Proporción 70/30 perfecta, Coca-Cola original y hielo frappé.
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. VALUE PROPOSITIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-[#11111a] border border-zinc-800/80 hover:border-purple-500/30 transition shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-xl bg-purple-950/60 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <Flame className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white">Coctelería Premium & Autor</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Recetas equilibradas al milímetro elaboradas con espirituosas de primera línea, almíbares artesanales y cítricos frescos.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-[#11111a] border border-zinc-800/80 hover:border-purple-500/30 transition shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-xl bg-purple-950/60 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white">Envíos Rápidos en el Acto</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Despachos exprés en bolsa térmica con abundante hielo macizo y vasos descartables de calidad para que sólo te preocupes por brindar.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-[#11111a] border border-purple-500/30 bg-gradient-to-br from-[#131122] to-[#11111a] hover:border-purple-400 transition shadow-glow-lilac space-y-3">
            <div className="w-12 h-12 rounded-xl bg-purple-600/30 border border-purple-400/40 flex items-center justify-center text-purple-300">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white">Barras Móviles para Eventos</h3>
            <p className="text-xs text-zinc-300 leading-relaxed">
              Montaje integral para casamientos, cumpleaños y eventos corporativos con cartas personalizadas y bartenders especializados.
            </p>
          </div>
        </div>
      </section>

      {/* 3. CATEGORIES SECTION */}
      <section id="categorias" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-purple-400">
              Explorá por variedad
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Categorías de Tragos
            </h2>
          </div>
          <Link to="/catalogo" className="text-xs font-semibold text-purple-400 hover:text-purple-300 flex items-center gap-1">
            Ver todas las opciones <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Categories Pills & Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 sm:gap-4">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`p-3.5 rounded-2xl border text-center transition flex flex-col items-center justify-center gap-2 ${
              selectedCategory === 'all'
                ? 'bg-purple-600 text-white border-purple-400 shadow-glow-lilac font-bold'
                : 'bg-[#12121c] text-zinc-400 border-zinc-800 hover:border-purple-500/30 hover:text-white'
            }`}
          >
            <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center font-bold text-xs">
              ✨
            </div>
            <span className="text-xs font-semibold">Todos</span>
          </button>

          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`p-3.5 rounded-2xl border text-center transition flex flex-col items-center justify-center gap-2 ${
                selectedCategory === cat.id
                  ? 'bg-purple-600 text-white border-purple-400 shadow-glow-lilac font-bold'
                  : 'bg-[#12121c] text-zinc-400 border-zinc-800 hover:border-purple-500/30 hover:text-white'
              }`}
            >
              <div className="w-10 h-10 rounded-full overflow-hidden border border-zinc-700/50">
                <img
                  src={cat.imageUrl || '/logo.jpeg'}
                  alt={cat.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="text-xs font-semibold truncate w-full">{cat.name}</span>
            </button>
          ))}
        </div>
      </section>

      {/* 4. PRODUCTS CATALOG SHOWCASE */}
      <section id="catalogo" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-purple-400">
              Nuestra Carta
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Catálogo de Tragos Listos para Tomar
            </h2>
          </div>

          {/* Search bar */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar trago o ingrediente..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#12121c] border border-zinc-800 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 text-xs text-white placeholder-zinc-500 outline-none transition"
            />
          </div>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-80 rounded-2xl bg-zinc-900 animate-pulse" />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-16 bg-[#11111a] rounded-2xl border border-zinc-800">
            <p className="text-zinc-400 text-sm mb-2">No se encontraron tragos con el filtro seleccionado.</p>
            <button
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
              }}
              className="text-xs text-purple-400 hover:underline font-semibold"
            >
              Restablecer filtros
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => {
              let tags: string[] = [];
              try {
                if (product.tags) {
                  tags = typeof product.tags === 'string' && product.tags.startsWith('[')
                    ? JSON.parse(product.tags)
                    : [product.tags];
                }
              } catch {
                tags = [];
              }
              const isAvailable = product.isAvailable === 1 && product.isActive === 1;

              return (
                <div
                  key={product.id}
                  className="rounded-2xl bg-[#11111a] border border-zinc-800/80 hover:border-purple-500/40 transition-all duration-300 overflow-hidden flex flex-col justify-between group shadow-sm hover:shadow-glow-lilac"
                >
                  <div className="relative aspect-[4/3] bg-zinc-900 overflow-hidden cursor-pointer" onClick={() => setSelectedProduct(product)}>
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#11111a] via-transparent to-transparent" />
                    
                    {/* Tags */}
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1">
                      {!isAvailable && (
                        <span className="px-2 py-0.5 rounded-full bg-red-950/90 border border-red-500/50 text-red-200 text-[10px] font-bold">
                          Sin Stock
                        </span>
                      )}
                      {tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 rounded-full bg-purple-950/80 border border-purple-500/30 text-purple-200 text-[10px] font-bold backdrop-blur-sm"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <h3
                        onClick={() => setSelectedProduct(product)}
                        className="text-base font-bold text-white group-hover:text-purple-300 transition-colors cursor-pointer leading-snug line-clamp-1"
                      >
                        {product.name}
                      </h3>
                      <p className="text-xs text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
                        {product.description}
                      </p>
                    </div>

                    <div className="pt-2 flex items-center justify-between border-t border-zinc-800/80">
                      <div>
                        <span className="text-[10px] text-zinc-500 uppercase tracking-wider block">Precio</span>
                        <span className="text-lg font-black text-white">
                          ${product.price.toLocaleString('es-AR')}
                        </span>
                      </div>

                      {isAvailable ? (
                        <button
                          onClick={() => addToCart(product, 1)}
                          className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs transition duration-200 shadow-glow-lilac active:scale-95 flex items-center gap-1.5"
                        >
                          <span>Agregar</span>
                        </button>
                      ) : (
                        <span className="text-[11px] text-zinc-500 font-medium">Agotado</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 5. SPOTLIGHT BARRA PARA EVENTOS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl overflow-hidden border border-purple-500/30 bg-gradient-to-r from-[#170e2b] via-[#100e1f] to-[#0c0c16] p-8 md:p-14 shadow-glow-lilac">
          <div className="relative z-10 max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-900/50 border border-purple-400/30 text-purple-300 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              Servicio Exclusivo para Fiestas
            </div>

            <h2 className="text-3xl md:text-5xl font-black text-white tracking-tight leading-tight">
              ¿Tenés un evento? <br />
              <span className="text-purple-400">Llevamos la mejor barra a tu fiesta.</span>
            </h2>

            <p className="text-sm md:text-base text-zinc-300 leading-relaxed">
              Cumpleaños, casamientos, despedidas y eventos corporativos. Ofrecemos barra libre con coctelería clásica y de autor, bartenders profesionales uniformados, insumos premium y cristalería.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-4 pt-2">
              <Link
                to="/eventos"
                className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-sm tracking-wide shadow-glow-lilac hover:shadow-glow-lilac-lg transition duration-200 text-center"
              >
                Solicitar Cotización de Barra
              </Link>
              <Link
                to="/evento/track"
                className="w-full sm:w-auto px-6 py-4 rounded-xl bg-zinc-900/80 hover:bg-zinc-800 text-zinc-300 border border-zinc-700 text-xs font-semibold transition text-center"
              >
                Consultar Estado de Reserva
              </Link>
            </div>
          </div>

          {/* Decorative Background Icon */}
          <div className="absolute right-6 -bottom-10 opacity-10 pointer-events-none hidden lg:block">
            <GlassWater className="w-96 h-96 text-purple-400" />
          </div>
        </div>
      </section>

      {/* Cocktail detail modal */}
      {selectedProduct && (
        <CocktailModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
      )}
    </div>
  );
};
