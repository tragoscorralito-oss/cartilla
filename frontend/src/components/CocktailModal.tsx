import React from 'react';
import { X, Plus, Sparkles, Check, AlertCircle } from 'lucide-react';
import { Product } from '../types';
import { useCart } from '../context/CartContext';

interface CocktailModalProps {
  product: Product | null;
  onClose: () => void;
}

export const CocktailModal: React.FC<CocktailModalProps> = ({ product, onClose }) => {
  const { addToCart } = useCart();
  const [quantity, setQuantity] = React.useState(1);

  if (!product) return null;

  let tagsArray: string[] = [];
  try {
    if (product.tags) {
      tagsArray = typeof product.tags === 'string' && product.tags.startsWith('[')
        ? JSON.parse(product.tags)
        : [product.tags];
    }
  } catch {
    tagsArray = [];
  }

  const isAvailable = product.isAvailable === 1 && product.isActive === 1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-2xl bg-[#0f0f18] border border-purple-500/30 rounded-2xl shadow-glow-lilac overflow-hidden flex flex-col md:flex-row max-h-[90vh]">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/60 text-zinc-300 hover:text-white hover:bg-black/90 transition"
          aria-label="Cerrar modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Image column */}
        <div className="w-full md:w-1/2 h-64 md:h-auto relative bg-zinc-900 shrink-0">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f18] via-transparent to-transparent md:hidden" />
          
          {/* Availability badge */}
          <div className="absolute top-4 left-4 flex flex-wrap gap-1.5">
            {!isAvailable && (
              <span className="px-2.5 py-1 rounded-full bg-red-950/80 border border-red-500/40 text-red-300 text-[11px] font-bold">
                Sin Stock
              </span>
            )}
            {tagsArray.map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-1 rounded-full bg-purple-950/80 border border-purple-400/40 text-purple-200 text-[11px] font-semibold flex items-center gap-1 shadow-sm"
              >
                <Sparkles className="w-3 h-3 text-purple-400" />
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Content column */}
        <div className="p-6 md:p-8 flex-1 flex flex-col justify-between overflow-y-auto">
          <div className="space-y-4">
            <div>
              <h2 className="text-xl md:text-2xl font-extrabold text-white mb-2 leading-tight">
                {product.name}
              </h2>
              <div className="text-2xl font-black text-purple-400">
                ${product.price.toLocaleString('es-AR')}
              </div>
            </div>

            <p className="text-sm text-zinc-300 leading-relaxed">
              {product.description}
            </p>

            {product.ingredients && (
              <div className="p-3.5 rounded-xl bg-purple-950/20 border border-purple-500/20">
                <h4 className="text-xs font-bold uppercase tracking-wider text-purple-300 mb-1.5 flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-purple-400" /> Ingredientes & Preparación
                </h4>
                <p className="text-xs text-zinc-300">
                  {product.ingredients}
                </p>
              </div>
            )}
          </div>

          {/* Action section */}
          <div className="pt-6 mt-6 border-t border-zinc-800 space-y-4">
            {isAvailable ? (
              <div className="flex items-center gap-4">
                {/* Quantity */}
                <div className="flex items-center bg-[#181824] rounded-xl border border-zinc-700 p-1">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-8 h-8 flex items-center justify-center text-zinc-400 hover:text-white rounded-lg transition"
                  >
                    -
                  </button>
                  <span className="w-8 text-center text-sm font-bold text-white">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity((q) => q + 1)}
                    className="w-8 h-8 flex items-center justify-center text-zinc-400 hover:text-white rounded-lg transition"
                  >
                    +
                  </button>
                </div>

                {/* Add to Cart */}
                <button
                  onClick={() => {
                    addToCart(product, quantity);
                    onClose();
                  }}
                  className="flex-1 flex items-center justify-center gap-2 py-3 px-6 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-sm tracking-wide shadow-glow-lilac transition duration-200"
                >
                  <Plus className="w-4 h-4" />
                  Agregar al Carrito • ${(product.price * quantity).toLocaleString('es-AR')}
                </button>
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-zinc-800/80 text-zinc-400 text-center text-xs font-medium flex items-center justify-center gap-2">
                <AlertCircle className="w-4 h-4 text-amber-400" />
                Este trago no se encuentra disponible temporalmente.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
