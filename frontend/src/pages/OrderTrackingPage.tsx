import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, Clock, PackageCheck, Bike, Check, XCircle, ArrowLeft, MessageSquare, Printer } from 'lucide-react';
import { api } from '../services/api';
import { Order } from '../types';

export const OrderTrackingPage: React.FC = () => {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchOrder() {
      if (!orderNumber) return;
      try {
        setLoading(true);
        setError(null);
        const res = await api.trackOrder(orderNumber);
        if (res.success && res.order) {
          setOrder(res.order);
        } else {
          setError(res.message || 'No se encontró el pedido solicitado.');
        }
      } catch (err: any) {
        setError(err.message || 'Error al consultar el pedido');
      } finally {
        setLoading(false);
      }
    }
    fetchOrder();
  }, [orderNumber]);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center text-zinc-400">
        <div className="w-12 h-12 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm">Buscando información de tu pedido...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-red-950/40 border border-red-500/30 flex items-center justify-center mx-auto text-red-400">
          <XCircle className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-white">Pedido no encontrado</h2>
        <p className="text-xs text-zinc-400">{error || 'Verificá el código ingresado e intentá nuevamente.'}</p>
        <Link
          to="/"
          className="inline-block px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs transition"
        >
          Volver al Inicio
        </Link>
      </div>
    );
  }

  // Order status steps
  const steps = [
    { key: 'pending', label: 'Pendiente', icon: Clock },
    { key: 'confirmed', label: 'Confirmado', icon: CheckCircle2 },
    { key: 'preparing', label: 'En Preparación', icon: PackageCheck },
    { key: 'on_way', label: 'En Camino / Listo', icon: Bike },
    { key: 'delivered', label: 'Entregado', icon: Check },
  ];

  const getStepIndex = (status: string) => {
    switch (status) {
      case 'pending': return 0;
      case 'confirmed': return 1;
      case 'preparing': return 2;
      case 'ready':
      case 'on_way': return 3;
      case 'delivered': return 4;
      case 'cancelled': return -1;
      default: return 0;
    }
  };

  const currentStep = getStepIndex(order.status);
  const isCancelled = order.status === 'cancelled';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-6">
        <div>
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-purple-300 transition mb-2">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Volver a la tienda</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Pedido <span className="text-purple-400 font-mono">#{order.orderNumber}</span>
          </h1>
          <span className="text-xs text-zinc-400">
            Fecha: {new Date(order.createdAt).toLocaleString('es-AR')}
          </span>
        </div>

        <button
          onClick={() => window.print()}
          className="self-start sm:self-auto flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-900 border border-zinc-700/80 hover:border-purple-500/50 text-xs font-semibold text-zinc-300 hover:text-white transition"
        >
          <Printer className="w-4 h-4 text-purple-400" />
          <span>Imprimir Comprobante</span>
        </button>
      </div>

      {/* Status Progress Timeline */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#11111a] border border-zinc-800 space-y-6">
        <h3 className="text-xs font-bold uppercase tracking-wider text-purple-400">
          Estado del Pedido
        </h3>

        {isCancelled ? (
          <div className="p-4 rounded-2xl bg-red-950/40 border border-red-500/40 text-red-200 text-xs font-semibold flex items-center gap-3">
            <XCircle className="w-6 h-6 text-red-400 shrink-0" />
            <span>Este pedido fue cancelado. Por favor comunicate con nosotros si tenés alguna duda.</span>
          </div>
        ) : (
          <div className="relative">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
              {steps.map((step, idx) => {
                const Icon = step.icon;
                const isCompleted = idx <= currentStep;
                const isCurrent = idx === currentStep;

                return (
                  <div
                    key={step.key}
                    className={`flex flex-col items-center text-center p-3 rounded-2xl border transition ${
                      isCurrent
                        ? 'bg-purple-950/50 border-purple-500 shadow-glow-lilac'
                        : isCompleted
                        ? 'bg-[#151522] border-purple-900/60 text-purple-300'
                        : 'bg-[#13131e] border-zinc-800 text-zinc-600'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 font-bold ${
                        isCompleted
                          ? 'bg-purple-600 text-white shadow-md'
                          : 'bg-zinc-800 text-zinc-500'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-bold text-white">{step.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        
        {/* Items Breakdown */}
        <div className="md:col-span-7 space-y-6">
          <div className="p-6 rounded-2xl bg-[#11111a] border border-zinc-800 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-purple-400 border-l-2 border-purple-500 pl-2">
              Detalle de Productos
            </h3>

            <div className="space-y-3">
              {order.items?.map((item) => (
                <div key={item.id} className="flex items-center justify-between py-2 border-b border-zinc-800/60 text-xs">
                  <div>
                    <span className="font-bold text-white block">{item.productName}</span>
                    <span className="text-zinc-500">{item.quantity} × ${item.unitPrice.toLocaleString('es-AR')}</span>
                  </div>
                  <span className="font-extrabold text-white">
                    ${item.subtotal.toLocaleString('es-AR')}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-1.5 pt-2 text-xs border-t border-zinc-800">
              <div className="flex justify-between text-zinc-400">
                <span>Subtotal</span>
                <span>${order.subtotal.toLocaleString('es-AR')}</span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>Costo de envío ({order.deliveryType === 'delivery' ? 'Domicilio' : 'Retiro'})</span>
                <span>${order.deliveryCost.toLocaleString('es-AR')}</span>
              </div>
              <div className="flex justify-between text-base font-black text-white pt-2 border-t border-zinc-800">
                <span>Total abonado / a pagar</span>
                <span className="text-purple-400 text-lg">${order.total.toLocaleString('es-AR')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Info Column */}
        <div className="md:col-span-5 space-y-6">
          <div className="p-6 rounded-2xl bg-[#11111a] border border-zinc-800 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-purple-400 border-l-2 border-purple-500 pl-2">
              Datos de Entrega & Pago
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-zinc-500 block">Cliente:</span>
                <span className="text-white font-medium">{order.customerName}</span>
              </div>
              <div>
                <span className="text-zinc-500 block">Teléfono:</span>
                <span className="text-white font-medium">{order.customerPhone}</span>
              </div>
              <div>
                <span className="text-zinc-500 block">Modalidad:</span>
                <span className="text-white font-medium">
                  {order.deliveryType === 'delivery' ? 'Envío a Domicilio' : 'Retiro en Local (Av. Libertad 862)'}
                </span>
              </div>
              {order.deliveryStreet && (
                <div>
                  <span className="text-zinc-500 block">Dirección:</span>
                  <span className="text-white font-medium">{order.deliveryStreet} {order.deliveryNumber || ''}</span>
                </div>
              )}
              {order.deliveryInstructions && (
                <div>
                  <span className="text-zinc-500 block">Instrucciones de entrega:</span>
                  <span className="text-zinc-300 italic">{order.deliveryInstructions}</span>
                </div>
              )}
              {order.mapUrl && (
                <div className="pt-1">
                  <a
                    href={order.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-purple-400 hover:text-purple-300 font-semibold underline"
                  >
                    <span>📍 Ver ubicación en Google Maps</span>
                  </a>
                </div>
              )}
              <div>
                <span className="text-zinc-500 block">Método de pago:</span>
                <span className="text-purple-300 font-bold uppercase">{order.paymentMethod}</span>
              </div>
              <div>
                <span className="text-zinc-500 block">Estado del pago:</span>
                <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold ${
                  order.paymentStatus === 'paid' ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/40' : 'bg-amber-950/80 text-amber-300 border border-amber-500/40'
                }`}>
                  {order.paymentStatus === 'paid' ? 'Abonado' : 'Pendiente de pago'}
                </span>
              </div>
            </div>

            {/* Payment instructions */}
            {order.paymentInstructions && order.paymentStatus !== 'paid' && (
              <div className="p-3.5 rounded-xl bg-purple-950/30 border border-purple-500/30 text-xs space-y-1.5 text-zinc-300">
                <span className="font-bold text-purple-300 block">Datos para transferir:</span>
                <p className="text-[11px] leading-relaxed text-zinc-300">{order.paymentInstructions}</p>
              </div>
            )}

            {/* WhatsApp notification link */}
            <a
              href={`https://wa.me/5493571691305?text=${encodeURIComponent(`Hola! Quería consultar por el estado de mi pedido ${order.orderNumber}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs tracking-wide transition shadow-md"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Consultar por WhatsApp</span>
            </a>
          </div>
        </div>

      </div>
    </div>
  );
};
