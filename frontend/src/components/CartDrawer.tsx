import React from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';

export const CartDrawer: React.FC = () => {
  const { items, isCartOpen, closeCart, updateQuantity, removeFromCart, subtotal, totalItems } = useCart();
  const navigate = useNavigate();

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden animate-in fade-in duration-200">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/75 backdrop-blur-sm transition-opacity"
        onClick={closeCart}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#0e0e16] border-l border-purple-500/20 shadow-2xl flex flex-col">
          
          {/* Header */}
          <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-purple-950/60 border border-purple-500/30 text-purple-400">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">Tu Carrito</h2>
                <span className="text-xs text-zinc-400">
                  {totalItems} {totalItems === 1 ? 'producto seleccionado' : 'productos seleccionados'}
                </span>
              </div>
            </div>
            <button
              onClick={closeCart}
              className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
              aria-label="Cerrar carrito"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Item List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <div className="w-20 h-20 rounded-full bg-purple-950/30 border border-purple-500/20 flex items-center justify-center mb-4">
                  <ShoppingBag className="w-10 h-10 text-purple-400/50" />
                </div>
                <h3 className="text-base font-semibold text-white mb-1">Tu carrito está vacío</h3>
                <p className="text-xs text-zinc-400 max-w-xs mb-6">
                  Descubrí nuestros tragos de autor, clásicos y combos para armar tu pedido.
                </p>
                <button
                  onClick={() => {
                    closeCart();
                    navigate('/catalogo');
                  }}
                  className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-medium text-xs transition shadow-glow-lilac"
                >
                  Ver Catálogo de Tragos
                </button>
              </div>
            ) : (
              items.map(({ product, quantity }) => (
                <div
                  key={product.id}
                  className="flex gap-4 p-3 rounded-xl bg-[#141420] border border-zinc-800/80 hover:border-purple-500/30 transition"
                >
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-20 h-20 rounded-lg object-cover bg-zinc-900 border border-zinc-800"
                  />
                  <div className="flex-1 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-sm font-semibold text-white leading-tight">
                        {product.name}
                      </h4>
                      <button
                        onClick={() => removeFromCart(product.id)}
                        className="text-zinc-500 hover:text-red-400 p-1 transition"
                        title="Eliminar producto"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="text-xs text-purple-300 font-bold">
                      ${product.price.toLocaleString('es-AR')}
                    </div>

                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-zinc-800/60">
                      {/* Quantity Stepper */}
                      <div className="flex items-center gap-1 bg-[#1a1a28] rounded-lg border border-zinc-700/60 p-0.5">
                        <button
                          onClick={() => updateQuantity(product.id, quantity - 1)}
                          className="p-1 rounded text-zinc-400 hover:text-white hover:bg-zinc-700/60 transition"
                          aria-label="Disminuir"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-7 text-center text-xs font-semibold text-white">
                          {quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(product.id, quantity + 1)}
                          className="p-1 rounded text-zinc-400 hover:text-white hover:bg-zinc-700/60 transition"
                          aria-label="Aumentar"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Subtotal */}
                      <span className="text-xs font-bold text-zinc-200">
                        ${(product.price * quantity).toLocaleString('es-AR')}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer with Subtotal & Checkout */}
          {items.length > 0 && (
            <div className="p-6 border-t border-zinc-800 bg-[#0b0b12] space-y-4">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-zinc-400">
                  <span>Subtotal productos</span>
                  <span>${subtotal.toLocaleString('es-AR')}</span>
                </div>
                <div className="flex justify-between text-xs text-zinc-400">
                  <span>Envío</span>
                  <span className="text-purple-300">Se calcula en el checkout</span>
                </div>
                <div className="flex justify-between text-base font-extrabold text-white pt-2 border-t border-zinc-800">
                  <span>Total estimado</span>
                  <span className="text-purple-400">${subtotal.toLocaleString('es-AR')}</span>
                </div>
              </div>

              <button
                onClick={() => {
                  closeCart();
                  navigate('/checkout');
                }}
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-sm tracking-wide shadow-glow-lilac transition duration-200 active:scale-[0.99]"
              >
                <span>Finalizar Pedido</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
