import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, Eye, EyeOff, Check, X, Upload, Wine, Sparkles, FileDown, Loader2 } from 'lucide-react';
import { api } from '../../services/api';
import { Product, Category } from '../../types';
import { generateCatalogPdf } from '../../utils/generateCatalogPdf';

export const AdminProductsPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [generatingPdf, setGeneratingPdf] = useState(false);

  // Modal form state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formName, setFormName] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formImageUrl, setFormImageUrl] = useState('');
  const [formPrice, setFormPrice] = useState<number>(5000);
  const [formCategoryId, setFormCategoryId] = useState('');
  const [formIngredients, setFormIngredients] = useState('');
  const [formTags, setFormTags] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const [prodsRes, catsRes] = await Promise.all([
        api.getProducts({ all: true }),
        api.getCategories(true),
      ]);
      if (prodsRes.success) setProducts(prodsRes.data);
      if (catsRes.success) {
        setCategories(catsRes.data);
        if (catsRes.data.length > 0 && !formCategoryId) {
          setFormCategoryId(catsRes.data[0].id);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreateModal = () => {
    setEditingProduct(null);
    setFormName('');
    setFormDescription('');
    setFormImageUrl('https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=800&q=80');
    setFormPrice(5500);
    setFormCategoryId(categories[0]?.id || '');
    setFormIngredients('');
    setFormTags(['Recomendado']);
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (p: Product) => {
    setEditingProduct(p);
    setFormName(p.name);
    setFormDescription(p.description);
    setFormImageUrl(p.imageUrl);
    setFormPrice(p.price);
    setFormCategoryId(p.categoryId);
    setFormIngredients(p.ingredients || '');
    try {
      setFormTags(p.tags ? JSON.parse(p.tags) : []);
    } catch {
      setFormTags(p.tags ? [p.tags] : []);
    }
    setFormError(null);
    setModalOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploading(true);
      const formData = new FormData();
      formData.append('image', file);
      const res = await api.uploadImage(formData);
      if (res.success && res.url) {
        setFormImageUrl(res.url);
      }
    } catch (err: any) {
      setFormError(err.message || 'Error al subir la imagen');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formDescription || !formImageUrl || !formCategoryId) {
      setFormError('Por favor completá todos los campos obligatorios');
      return;
    }

    try {
      const payload = {
        name: formName,
        description: formDescription,
        imageUrl: formImageUrl,
        price: Number(formPrice),
        categoryId: formCategoryId,
        ingredients: formIngredients,
        tags: formTags,
      };

      if (editingProduct) {
        await api.updateProduct(editingProduct.id, payload);
      } else {
        await api.createProduct(payload);
      }

      setModalOpen(false);
      loadData();
    } catch (err: any) {
      setFormError(err.message || 'Error guardando producto');
    }
  };

  const handleToggleActive = async (id: string) => {
    try {
      await api.toggleProductActive(id);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleAvailable = async (id: string) => {
    try {
      await api.toggleProductAvailable(id);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('¿Seguro que deseas desactivar este producto del catálogo?')) {
      try {
        await api.deleteProduct(id);
        loadData();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleDownloadPdf = async () => {
    if (generatingPdf || products.length === 0) return;
    try {
      setGeneratingPdf(true);
      const settingsRes = await api.getPublicSettings().catch(() => null);
      const activeCat = selectedCategory !== 'all' ? categories.find((c) => c.id === selectedCategory) : null;
      const fileName = activeCat
        ? `Catalogo-Tragos-Corralito-${activeCat.slug}.pdf`
        : 'Catalogo-Tragos-Corralito.pdf';

      await generateCatalogPdf({
        products,
        categories,
        settings: settingsRes?.business || {},
        paymentMethods: settingsRes?.paymentMethods || [],
        includeInactive: false,
        includeOutOfStock: true,
        showIngredients: true,
        showDescriptions: true,
        selectedCategoryId: selectedCategory,
        fileName,
      });
    } catch (err) {
      console.error('Error al generar el catálogo PDF:', err);
      alert('No se pudo generar el PDF del catálogo. Intentá nuevamente.');
    } finally {
      setGeneratingPdf(false);
    }
  };

  const filtered = products.filter((p) => {
    const matchesCat = selectedCategory === 'all' || p.categoryId === selectedCategory;
    const matchesSearch = !search.trim() ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">Catálogo de Tragos</h1>
          <p className="text-xs text-zinc-400 mt-0.5">
            Administrá los cócteles disponibles, precios, fotografías y disponibilidad de stock.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleDownloadPdf}
            disabled={generatingPdf || loading || products.length === 0}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#181826] hover:bg-purple-950/60 border border-purple-500/40 hover:border-purple-400 text-purple-200 hover:text-white font-bold text-xs tracking-wide transition disabled:opacity-50 disabled:cursor-not-allowed"
            title="Descargar versión imprimible del catálogo en PDF"
          >
            {generatingPdf ? (
              <Loader2 className="w-4 h-4 animate-spin text-purple-400" />
            ) : (
              <FileDown className="w-4 h-4 text-purple-400" />
            )}
            <span>{generatingPdf ? 'Generando PDF...' : 'Descargar Catálogo PDF'}</span>
          </button>

          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs tracking-wide shadow-glow-lilac transition"
          >
            <Plus className="w-4 h-4" />
            <span>Nuevo Trago</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-[#11111a] p-4 rounded-2xl border border-zinc-800">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por nombre o descripción..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#181824] border border-zinc-700/60 text-xs text-white placeholder-zinc-500 focus:border-purple-500 outline-none"
          />
        </div>

        <div className="w-full sm:w-64">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[#181824] border border-zinc-700/60 text-xs text-white focus:border-purple-500 outline-none"
          >
            <option value="all">Todas las categorías</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-[#11111a] border border-zinc-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#181824] text-zinc-400 uppercase tracking-wider text-[10px] border-b border-zinc-800">
              <tr>
                <th className="py-3.5 px-4">Trago</th>
                <th className="py-3.5 px-4">Categoría</th>
                <th className="py-3.5 px-4">Precio</th>
                <th className="py-3.5 px-4">Stock</th>
                <th className="py-3.5 px-4">Estado</th>
                <th className="py-3.5 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-zinc-500">
                    Cargando catálogo...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-zinc-500">
                    No se encontraron productos.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => {
                  const cat = categories.find((c) => c.id === p.categoryId);
                  return (
                    <tr key={p.id} className="hover:bg-zinc-800/30 transition">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.imageUrl}
                            alt={p.name}
                            className="w-10 h-10 rounded-xl object-cover border border-zinc-700"
                          />
                          <div>
                            <span className="font-bold text-white block">{p.name}</span>
                            <span className="text-[11px] text-zinc-400 line-clamp-1 max-w-xs">{p.description}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-zinc-300">
                        {cat?.name || 'General'}
                      </td>
                      <td className="py-3.5 px-4 font-black text-white">
                        ${p.price.toLocaleString('es-AR')}
                      </td>
                      <td className="py-3.5 px-4">
                        <button
                          onClick={() => handleToggleAvailable(p.id)}
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold border transition ${
                            p.isAvailable === 1
                              ? 'bg-emerald-950/80 border-emerald-500/40 text-emerald-300'
                              : 'bg-red-950/80 border-red-500/40 text-red-300'
                          }`}
                        >
                          {p.isAvailable === 1 ? 'Disponible' : 'Sin Stock'}
                        </button>
                      </td>
                      <td className="py-3.5 px-4">
                        <button
                          onClick={() => handleToggleActive(p.id)}
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold border transition ${
                            p.isActive === 1
                              ? 'bg-purple-950/80 border-purple-500/40 text-purple-300'
                              : 'bg-zinc-800 border-zinc-700 text-zinc-400'
                          }`}
                        >
                          {p.isActive === 1 ? 'Activo' : 'Oculto'}
                        </button>
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-2">
                        <button
                          onClick={() => openEditModal(p)}
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-purple-400 hover:bg-zinc-800 transition"
                          title="Editar"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(p.id)}
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-zinc-800 transition"
                          title="Desactivar"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-[#12121e] border border-purple-500/30 rounded-2xl w-full max-w-lg p-6 shadow-glow-lilac max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800 mb-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Wine className="w-4 h-4 text-purple-400" />
                {editingProduct ? 'Editar Trago' : 'Nuevo Trago'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="p-3 mb-4 rounded-xl bg-red-950/60 border border-red-500/40 text-red-200 text-xs">
                {formError}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Nombre del Trago *</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Ej: Gin Tonic London Dry"
                  className="w-full px-3.5 py-2 rounded-xl bg-[#181824] border border-zinc-700/80 text-xs text-white focus:border-purple-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Categoría *</label>
                  <select
                    value={formCategoryId}
                    onChange={(e) => setFormCategoryId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#181824] border border-zinc-700/80 text-xs text-white focus:border-purple-500 outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Precio ($ ARS) *</label>
                  <input
                    type="number"
                    required
                    value={formPrice}
                    onChange={(e) => setFormPrice(Number(e.target.value))}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#181824] border border-zinc-700/80 text-xs text-white focus:border-purple-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Descripción Breve *</label>
                <textarea
                  required
                  rows={2}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Copa balón con doble shot, rodaja de lima..."
                  className="w-full px-3.5 py-2 rounded-xl bg-[#181824] border border-zinc-700/80 text-xs text-white focus:border-purple-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Ingredientes & Notas</label>
                <input
                  type="text"
                  value={formIngredients}
                  onChange={(e) => setFormIngredients(e.target.value)}
                  placeholder="Gin, agua tónica, bayas de enebro..."
                  className="w-full px-3.5 py-2 rounded-xl bg-[#181824] border border-zinc-700/80 text-xs text-white focus:border-purple-500 outline-none"
                />
              </div>

              {/* Image URL & Upload */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-zinc-300">Fotografía del Producto *</label>
                <div className="flex gap-2 items-center">
                  <input
                    type="text"
                    required
                    value={formImageUrl}
                    onChange={(e) => setFormImageUrl(e.target.value)}
                    placeholder="URL de la imagen o subir archivo"
                    className="flex-1 px-3.5 py-2 rounded-xl bg-[#181824] border border-zinc-700/80 text-xs text-white focus:border-purple-500 outline-none"
                  />
                  <label className="px-3 py-2 rounded-xl bg-purple-950/60 border border-purple-500/40 text-purple-300 hover:text-white cursor-pointer text-xs font-semibold flex items-center gap-1 transition">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isUploading ? 'Subiendo...' : 'Subir'}</span>
                    <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                  </label>
                </div>
                {formImageUrl && (
                  <div className="w-16 h-16 rounded-xl overflow-hidden border border-zinc-700 mt-2">
                    <img src={formImageUrl} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>

              {/* Tags Selector */}
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Etiquetas Comerciales</label>
                <div className="flex flex-wrap gap-2">
                  {['Más vendido', 'Recomendado', 'Nuevo'].map((tag) => {
                    const selected = formTags.includes(tag);
                    return (
                      <button
                        type="button"
                        key={tag}
                        onClick={() => {
                          setFormTags((prev) =>
                            selected ? prev.filter((t) => t !== tag) : [...prev, tag]
                          );
                        }}
                        className={`px-3 py-1 rounded-full text-xs font-semibold border transition ${
                          selected
                            ? 'bg-purple-600 border-purple-400 text-white'
                            : 'bg-zinc-800 border-zinc-700 text-zinc-400'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-800 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-zinc-400 hover:text-white text-xs font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-glow-lilac transition"
                >
                  Guardar Trago
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
