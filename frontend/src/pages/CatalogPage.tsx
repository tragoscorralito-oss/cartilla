import React, { useState, useEffect } from 'react';
import { Search, Filter, Sparkles, ArrowUpDown, Plus, FileDown, Loader2 } from 'lucide-react';
import { api } from '../services/api';
import { Product, Category } from '../types';
import { useCart } from '../context/CartContext';
import { CocktailModal } from '../components/CocktailModal';
import { generateCatalogPdf } from '../utils/generateCatalogPdf';

export const CatalogPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('popular');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [generatingPdf, setGeneratingPdf] = useState(false);

  const { addToCart } = useCart();

  const handleDownloadPdf = async () => {
    if (generatingPdf || products.length === 0) return;
    try {
      setGeneratingPdf(true);
      const settingsRes = await api.getPublicSettings().catch(() => null);
      await generateCatalogPdf({
        products,
        categories,
        settings: settingsRes?.business || {},
        paymentMethods: settingsRes?.paymentMethods || [],
        includeInactive: false,
        includeOutOfStock: false,
        showIngredients: true,
        showDescriptions: true,
        selectedCategoryId: selectedCategory,
        fileName: 'Catalogo-Tragos-Corralito.pdf',
      });
    } catch (err) {
      console.error('Error al generar catálogo PDF:', err);
    } finally {
      setGeneratingPdf(false);
    }
  };

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [catsRes, prodsRes] = await Promise.all([
          api.getCategories(),
          api.getProducts({ all: false, sort: sortBy }),
        ]);

        if (catsRes.success) setCategories(catsRes.data);
        if (prodsRes.success) setProducts(prodsRes.data);
      } catch (err) {
        console.error('Error cargando catálogo:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [sortBy]);

  const filteredProducts = products.filter((p) => {
    const matchesCategory = selectedCategory === 'all' || p.categoryId === selectedCategory;
    const matchesSearch = !searchQuery.trim() ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.ingredients && p.ingredients.toLowerCase().includes(searchQuery.toLowerCase()));

    let matchesTag = true;
    if (selectedTag !== 'all') {
      matchesTag = p.tags ? p.tags.includes(selectedTag) : false;
    }

    return matchesCategory && matchesSearch && matchesTag;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="border-b border-zinc-800 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-purple-400">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Carta Completa</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Catálogo Digital de Tragos
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-2xl">
            Seleccioná tus cócteles favoritos. Todos nuestros tragos se despachan con hielo macizo cristalino en bolsa térmica y vasos descartables incluidos.
          </p>
        </div>

        <button
          onClick={handleDownloadPdf}
          disabled={generatingPdf || loading || products.length === 0}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#161624] hover:bg-purple-950/60 border border-purple-500/40 hover:border-purple-400 text-purple-200 hover:text-white font-semibold text-xs tracking-wide transition shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
          title="Descargar carta imprimible en PDF"
        >
          {generatingPdf ? (
            <Loader2 className="w-4 h-4 animate-spin text-purple-400" />
          ) : (
            <FileDown className="w-4 h-4 text-purple-400" />
          )}
          <span>{generatingPdf ? 'Generando PDF...' : 'Descargar Carta PDF'}</span>
        </button>
      </div>

      {/* Filters & Search Toolbar */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-[#101018] p-4 rounded-2xl border border-zinc-800/80">
        
        {/* Search */}
        <div className="md:col-span-4 relative">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por nombre o ingrediente..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#181824] border border-zinc-700/60 focus:border-purple-500 text-xs text-white placeholder-zinc-500 outline-none transition"
          />
        </div>

        {/* Category Select */}
        <div className="md:col-span-3">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#181824] border border-zinc-700/60 text-xs text-zinc-200 outline-none focus:border-purple-500 transition"
          >
            <option value="all">Todas las categorías</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        {/* Tag Filter */}
        <div className="md:col-span-2">
          <select
            value={selectedTag}
            onChange={(e) => setSelectedTag(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#181824] border border-zinc-700/60 text-xs text-zinc-200 outline-none focus:border-purple-500 transition"
          >
            <option value="all">Todas las etiquetas</option>
            <option value="Más vendido">Más vendidos</option>
            <option value="Recomendado">Recomendados</option>
            <option value="Nuevo">Novedades</option>
          </select>
        </div>

        {/* Sort */}
        <div className="md:col-span-3 flex items-center gap-2">
          <ArrowUpDown className="w-4 h-4 text-purple-400 shrink-0" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#181824] border border-zinc-700/60 text-xs text-zinc-200 outline-none focus:border-purple-500 transition"
          >
            <option value="popular">Más populares</option>
            <option value="price_asc">Precio: Menor a mayor</option>
            <option value="price_desc">Precio: Mayor a menor</option>
            <option value="newest">Más recientes</option>
          </select>
        </div>
      </div>

      {/* Grid of Cocktails */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div key={n} className="h-80 rounded-2xl bg-zinc-900 animate-pulse" />
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="p-12 text-center bg-[#11111a] border border-zinc-800 rounded-2xl">
          <p className="text-zinc-400 text-sm mb-4">No se encontraron productos que coincidan con los filtros.</p>
          <button
            onClick={() => {
              setSelectedCategory('all');
              setSelectedTag('all');
              setSearchQuery('');
            }}
            className="px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-semibold hover:bg-purple-500 transition"
          >
            Limpiar filtros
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
                <div
                  className="relative aspect-[4/3] bg-zinc-900 overflow-hidden cursor-pointer"
                  onClick={() => setSelectedProduct(product)}
                >
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#11111a] via-transparent to-transparent" />
                  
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
                        <Plus className="w-3.5 h-3.5" />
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

      {selectedProduct && (
        <CocktailModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
      )}
    </div>
  );
};
