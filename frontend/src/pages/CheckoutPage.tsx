import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import confetti from 'canvas-confetti';
import { ShoppingBag, ArrowLeft, CheckCircle, Truck, Store, CreditCard, Banknote, ShieldCheck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { api } from '../services/api';
import { DeliverySetting, PaymentMethod } from '../types';

const checkoutSchema = z.object({
  customerName: z.string().min(2, 'Ingresá tu nombre y apellido'),
  customerPhone: z.string().min(6, 'Ingresá un teléfono válido para coordinar el envío'),
  customerEmail: z.string().email('Email inválido').optional().or(z.literal('')),
  deliveryType: z.enum(['delivery', 'pickup']),
  deliveryAddress: z.string().optional(),
  paymentMethod: z.enum(['transfer', 'cash', 'mercadopago']),
  notes: z.string().optional(),
});

type CheckoutFormData = z.infer<typeof checkoutSchema>;

export const CheckoutPage: React.FC = () => {
  const { items, subtotal, clearCart } = useCart();
  const navigate = useNavigate();

  const [deliverySettings, setDeliverySettings] = useState<DeliverySetting[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [businessData, setBusinessData] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      deliveryType: 'delivery',
      paymentMethod: 'transfer',
    },
  });

  const selectedDeliveryType = watch('deliveryType');
  const selectedPaymentMethod = watch('paymentMethod');

  useEffect(() => {
    async function loadConfig() {
      try {
        const res = await api.getPublicSettings();
        if (res.success) {
          setDeliverySettings(res.deliverySettings || []);
          setPaymentMethods(res.paymentMethods || []);
          setBusinessData(res.business || {});
        }
      } catch (err) {
        console.error('Error cargando configuración pública:', err);
      }
    }
    loadConfig();
  }, []);

  // Compute delivery cost
  const activeDeliveryConfig = deliverySettings.find((d) => d.type === selectedDeliveryType);
  const deliveryCost = activeDeliveryConfig ? activeDeliveryConfig.price : 0;
  const total = subtotal + deliveryCost;

  // If cart is empty, redirect
  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center space-y-6">
        <div className="w-20 h-20 rounded-full bg-purple-950/40 border border-purple-500/20 flex items-center justify-center mx-auto text-purple-400">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-bold text-white">Tu carrito está vacío</h2>
        <p className="text-xs text-zinc-400">
          Agregá tragos a tu pedido antes de proceder con el checkout.
        </p>
        <Link
          to="/catalogo"
          className="inline-block px-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs tracking-wide shadow-glow-lilac transition"
        >
          Explorar Catálogo de Tragos
        </Link>
      </div>
    );
  }

  const onSubmit = async (data: CheckoutFormData) => {
    try {
      setIsSubmitting(true);
      setSubmitError(null);

      // Validate address for delivery
      if (data.deliveryType === 'delivery' && (!data.deliveryAddress || data.deliveryAddress.trim() === '')) {
        setSubmitError('La dirección de entrega es obligatoria para envíos a domicilio.');
        setIsSubmitting(false);
        return;
      }

      // Check min order amount
      if (activeDeliveryConfig && subtotal < activeDeliveryConfig.minOrderAmount) {
        setSubmitError(`El monto mínimo de compra es de $${activeDeliveryConfig.minOrderAmount.toLocaleString('es-AR')}`);
        setIsSubmitting(false);
        return;
      }

      const payload = {
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        customerEmail: data.customerEmail || undefined,
        deliveryType: data.deliveryType,
        deliveryAddress: data.deliveryAddress || undefined,
        paymentMethod: data.paymentMethod,
        notes: data.notes || undefined,
        items: items.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
        })),
      };

      const res = await api.createOrder(payload);

      if (res.success && res.order) {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#A855F7', '#C084FC', '#7E22CE', '#ffffff'],
        });
        clearCart();
        navigate(`/pedido/${encodeURIComponent(res.order.orderNumber)}`);
      } else {
        setSubmitError(res.message || 'Error al procesar el pedido');
      }
    } catch (err: any) {
      setSubmitError(err.message || 'Error de conexión al procesar el pedido');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top breadcrumb */}
      <div>
        <Link to="/catalogo" className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-purple-300 transition">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Volver al catálogo</span>
        </Link>
        <h1 className="text-3xl font-extrabold text-white tracking-tight mt-2">
          Finalizar Pedido
        </h1>
      </div>

      {submitError && (
        <div className="p-4 rounded-xl bg-red-950/60 border border-red-500/50 text-red-200 text-xs">
          {submitError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left: Customer Data & Options */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* 1. Contact Information */}
          <div className="p-6 rounded-2xl bg-[#11111a] border border-zinc-800 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider border-l-2 border-purple-500 pl-2">
              1. Tus Datos
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Nombre y Apellido *</label>
                <input
                  {...register('customerName')}
                  placeholder="Ej: Marcos Rodríguez"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#181824] border border-zinc-700/80 text-xs text-white placeholder-zinc-500 focus:border-purple-500 outline-none transition"
                />
                {errors.customerName && <span className="text-[11px] text-red-400 mt-1 block">{errors.customerName.message}</span>}
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Teléfono de Contacto *</label>
                <input
                  {...register('customerPhone')}
                  placeholder="Ej: +54 9 351 123-4567"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#181824] border border-zinc-700/80 text-xs text-white placeholder-zinc-500 focus:border-purple-500 outline-none transition"
                />
                {errors.customerPhone && <span className="text-[11px] text-red-400 mt-1 block">{errors.customerPhone.message}</span>}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-zinc-300 mb-1">Correo Electrónico (Opcional)</label>
                <input
                  {...register('customerEmail')}
                  type="email"
                  placeholder="marcos@gmail.com"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#181824] border border-zinc-700/80 text-xs text-white placeholder-zinc-500 focus:border-purple-500 outline-none transition"
                />
                {errors.customerEmail && <span className="text-[11px] text-red-400 mt-1 block">{errors.customerEmail.message}</span>}
              </div>
            </div>
          </div>

          {/* 2. Delivery Options */}
          <div className="p-6 rounded-2xl bg-[#11111a] border border-zinc-800 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider border-l-2 border-purple-500 pl-2">
              2. Modalidad de Entrega
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label
                onClick={() => setValue('deliveryType', 'delivery')}
                className={`p-4 rounded-xl border cursor-pointer transition flex items-start gap-3 ${
                  selectedDeliveryType === 'delivery'
                    ? 'bg-purple-950/40 border-purple-500 text-white shadow-glow-lilac'
                    : 'bg-[#181824] border-zinc-700/60 text-zinc-400 hover:border-zinc-600'
                }`}
              >
                <Truck className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold text-white">Envío a Domicilio</div>
                  <div className="text-[11px] text-zinc-400 mt-0.5">Entregamos en bolsa térmica con hielera.</div>
                  <div className="text-xs font-extrabold text-purple-300 mt-2">$1.500</div>
                </div>
              </label>

              <label
                onClick={() => setValue('deliveryType', 'pickup')}
                className={`p-4 rounded-xl border cursor-pointer transition flex items-start gap-3 ${
                  selectedDeliveryType === 'pickup'
                    ? 'bg-purple-950/40 border-purple-500 text-white shadow-glow-lilac'
                    : 'bg-[#181824] border-zinc-700/60 text-zinc-400 hover:border-zinc-600'
                }`}
              >
                <Store className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold text-white">Retiro en Barra</div>
                  <div className="text-[11px] text-zinc-400 mt-0.5">Listo en 20 minutos por nuestra barra.</div>
                  <div className="text-xs font-extrabold text-emerald-400 mt-2">¡GRATIS!</div>
                </div>
              </label>
            </div>

            {selectedDeliveryType === 'delivery' && (
              <div className="pt-2 animate-in fade-in">
                <label className="block text-xs font-medium text-zinc-300 mb-1">Dirección Completa de Entrega *</label>
                <input
                  {...register('deliveryAddress')}
                  placeholder="Calle, número, piso/depto, barrio (Córdoba)"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#181824] border border-zinc-700/80 text-xs text-white placeholder-zinc-500 focus:border-purple-500 outline-none transition"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">Aclaraciones para la entrega (Opcional)</label>
              <textarea
                {...register('notes')}
                rows={2}
                placeholder="Ej: Timbre 3B, dejar en guardia, hielo extra..."
                className="w-full px-4 py-2 rounded-xl bg-[#181824] border border-zinc-700/80 text-xs text-white placeholder-zinc-500 focus:border-purple-500 outline-none transition"
              />
            </div>
          </div>

          {/* 3. Payment Method */}
          <div className="p-6 rounded-2xl bg-[#11111a] border border-zinc-800 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider border-l-2 border-purple-500 pl-2">
              3. Método de Pago
            </h3>

            <div className="space-y-3">
              {/* Transfer */}
              <label
                onClick={() => setValue('paymentMethod', 'transfer')}
                className={`p-4 rounded-xl border cursor-pointer transition flex items-start gap-3 ${
                  selectedPaymentMethod === 'transfer'
                    ? 'bg-purple-950/40 border-purple-500 text-white shadow-glow-lilac'
                    : 'bg-[#181824] border-zinc-700/60 text-zinc-400 hover:border-zinc-600'
                }`}
              >
                <CreditCard className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <div className="text-xs font-bold text-white flex items-center justify-between">
                    <span>Transferencia Bancaria / CBU / Alias</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-purple-900/50 text-purple-300 font-bold">Recomendado</span>
                  </div>
                  <div className="text-[11px] text-zinc-400 mt-1">
                    Alias: <span className="text-purple-300 font-mono font-semibold">{businessData.bank_alias || 'CORRALITO.TRAGOS.MP'}</span> | CBU: <span className="font-mono text-zinc-300">{businessData.bank_cbu || '0000003100045678912345'}</span>
                  </div>
                </div>
              </label>

              {/* Cash */}
              <label
                onClick={() => setValue('paymentMethod', 'cash')}
                className={`p-4 rounded-xl border cursor-pointer transition flex items-start gap-3 ${
                  selectedPaymentMethod === 'cash'
                    ? 'bg-purple-950/40 border-purple-500 text-white shadow-glow-lilac'
                    : 'bg-[#181824] border-zinc-700/60 text-zinc-400 hover:border-zinc-600'
                }`}
              >
                <Banknote className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold text-white">Efectivo contra entrega</div>
                  <div className="text-[11px] text-zinc-400 mt-0.5">
                    Aboná en mano al recibir el pedido o al retirar por el local.
                  </div>
                </div>
              </label>

              {/* Mercado Pago */}
              <label
                onClick={() => setValue('paymentMethod', 'mercadopago')}
                className={`p-4 rounded-xl border cursor-pointer transition flex items-start gap-3 ${
                  selectedPaymentMethod === 'mercadopago'
                    ? 'bg-purple-950/40 border-purple-500 text-white shadow-glow-lilac'
                    : 'bg-[#181824] border-zinc-700/60 text-zinc-400 hover:border-zinc-600'
                }`}
              >
                <ShieldCheck className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold text-white">Mercado Pago</div>
                  <div className="text-[11px] text-zinc-400 mt-0.5">
                    Tarjetas de débito, crédito o saldo en cuenta con acreditación inmediata.
                  </div>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5">
          <div className="sticky top-28 p-6 rounded-2xl bg-[#11111a] border border-zinc-800 space-y-6 shadow-xl">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider border-l-2 border-purple-500 pl-2">
              Resumen del Pedido
            </h3>

            {/* Items list */}
            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {items.map(({ product, quantity }) => (
                <div key={product.id} className="flex items-center justify-between text-xs py-2 border-b border-zinc-800/60">
                  <div className="flex items-center gap-2.5">
                    <img src={product.imageUrl} alt={product.name} className="w-9 h-9 rounded-lg object-cover" />
                    <div>
                      <div className="font-semibold text-white leading-tight">{product.name}</div>
                      <div className="text-zinc-500 text-[11px]">{quantity} × ${product.price.toLocaleString('es-AR')}</div>
                    </div>
                  </div>
                  <span className="font-bold text-zinc-200">
                    ${(product.price * quantity).toLocaleString('es-AR')}
                  </span>
                </div>
              ))}
            </div>

            {/* Calculations */}
            <div className="space-y-2 pt-2 border-t border-zinc-800 text-xs">
              <div className="flex justify-between text-zinc-400">
                <span>Subtotal</span>
                <span>${subtotal.toLocaleString('es-AR')}</span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>Costo de entrega</span>
                <span className={deliveryCost === 0 ? 'text-emerald-400 font-bold' : ''}>
                  {deliveryCost === 0 ? 'Gratis' : `$${deliveryCost.toLocaleString('es-AR')}`}
                </span>
              </div>
              <div className="flex justify-between text-base font-black text-white pt-3 border-t border-zinc-800">
                <span>Total a pagar</span>
                <span className="text-purple-400 text-lg">${total.toLocaleString('es-AR')}</span>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold text-sm tracking-wide shadow-glow-lilac hover:shadow-glow-lilac-lg transition duration-200 disabled:opacity-60 active:scale-[0.99]"
            >
              {isSubmitting ? 'Confirmando tu Pedido...' : 'Confirmar Pedido Ahora'}
            </button>

            <p className="text-[11px] text-zinc-500 text-center leading-relaxed">
              🔒 Compra protegida. Verificación de cálculo y stock directo desde nuestro servidor central.
            </p>
          </div>
        </div>

      </form>
    </div>
  );
};
