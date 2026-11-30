import React, { useState, useEffect } from 'react';
import { Search, Eye, CheckCircle, Clock, PackageCheck, Bike, Check, XCircle, Printer, X } from 'lucide-react';
import { api } from '../../services/api';
import { Order } from '../../types';

export const AdminOrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');

  // Detail Modal
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [updating, setUpdating] = useState(false);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const res = await api.getOrders({
        status: statusFilter,
        paymentStatus: paymentFilter,
        search,
      });
      if (res.success) setOrders(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [statusFilter, paymentFilter]);

  const openDetail = async (order: Order) => {
    try {
      const res = await api.getOrderById(order.id);
      if (res.success && res.order) {
        setSelectedOrder(res.order);
        setModalOpen(true);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateStatus = async (orderId: string, newStatus: string, newPaymentStatus?: string) => {
    try {
      setUpdating(true);
      await api.updateOrderStatus(orderId, {
        status: newStatus,
        paymentStatus: newPaymentStatus,
      });
      await loadOrders();
      if (selectedOrder && selectedOrder.id === orderId) {
        const res = await api.getOrderById(orderId);
        if (res.success) setSelectedOrder(res.order);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUpdating(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <span className="px-2.5 py-1 rounded-full bg-blue-950/80 border border-blue-500/40 text-blue-300 font-bold text-[10px]">Confirmado</span>;
      case 'preparing':
        return <span className="px-2.5 py-1 rounded-full bg-purple-950/80 border border-purple-500/40 text-purple-300 font-bold text-[10px]">En Preparación</span>;
      case 'ready':
      case 'on_way':
        return <span className="px-2.5 py-1 rounded-full bg-amber-950/80 border border-amber-500/40 text-amber-300 font-bold text-[10px]">En Camino</span>;
      case 'delivered':
        return <span className="px-2.5 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 font-bold text-[10px]">Entregado</span>;
      case 'cancelled':
        return <span className="px-2.5 py-1 rounded-full bg-red-950/80 border border-red-500/40 text-red-300 font-bold text-[10px]">Cancelado</span>;
      default:
        return <span className="px-2.5 py-1 rounded-full bg-zinc-800 border border-zinc-700 text-zinc-300 font-bold text-[10px]">Pendiente</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-white">Gestión de Pedidos</h1>
        <p className="text-xs text-zinc-400 mt-0.5">
          Control de despachos, asignación de estados y verificación de pagos en tiempo real.
        </p>
      </div>

      {/* Filter toolbar */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 bg-[#11111a] p-4 rounded-2xl border border-zinc-800">
        <div className="sm:col-span-5 relative">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por nro pedido, cliente o teléfono..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && loadOrders()}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#181824] border border-zinc-700/60 text-xs text-white placeholder-zinc-500 focus:border-purple-500 outline-none"
          />
        </div>

        <div className="sm:col-span-4">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[#181824] border border-zinc-700/60 text-xs text-white focus:border-purple-500 outline-none"
          >
            <option value="all">Todos los estados de pedido</option>
            <option value="pending">Pendiente</option>
            <option value="confirmed">Confirmado</option>
            <option value="preparing">En preparación</option>
            <option value="on_way">En camino</option>
            <option value="delivered">Entregado</option>
            <option value="cancelled">Cancelado</option>
          </select>
        </div>

        <div className="sm:col-span-3">
          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[#181824] border border-zinc-700/60 text-xs text-white focus:border-purple-500 outline-none"
          >
            <option value="all">Todos los estados de pago</option>
            <option value="pending">Pendiente de pago</option>
            <option value="paid">Abonado / Pagado</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-[#11111a] border border-zinc-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#181824] text-zinc-400 uppercase tracking-wider text-[10px] border-b border-zinc-800">
              <tr>
                <th className="py-3.5 px-4">Pedido</th>
                <th className="py-3.5 px-4">Cliente</th>
                <th className="py-3.5 px-4">Fecha & Hora</th>
                <th className="py-3.5 px-4">Total</th>
                <th className="py-3.5 px-4">Pago</th>
                <th className="py-3.5 px-4">Estado</th>
                <th className="py-3.5 px-4 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-zinc-500">
                    Cargando pedidos...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-zinc-500">
                    No se encontraron pedidos con el criterio seleccionado.
                  </td>
                </tr>
              ) : (
                orders.map((o) => (
                  <tr key={o.id} className="hover:bg-zinc-800/30 transition">
                    <td className="py-3.5 px-4 font-mono font-bold text-purple-300">
                      #{o.orderNumber}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-white">{o.customerName}</div>
                      <div className="text-[11px] text-zinc-400">{o.customerPhone}</div>
                    </td>
                    <td className="py-3.5 px-4 text-zinc-400">
                      {new Date(o.createdAt).toLocaleString('es-AR')}
                    </td>
                    <td className="py-3.5 px-4 font-black text-white">
                      ${o.total.toLocaleString('es-AR')}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="text-[11px] text-zinc-300 uppercase font-semibold">{o.paymentMethod}</div>
                      <span className={`text-[10px] font-bold ${
                        o.paymentStatus === 'paid' ? 'text-emerald-400' : 'text-amber-400'
                      }`}>
                        {o.paymentStatus === 'paid' ? 'Abonado' : 'Pendiente'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      {getStatusBadge(o.status)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => openDetail(o)}
                        className="px-3 py-1.5 rounded-lg bg-purple-950/50 hover:bg-purple-900 border border-purple-500/30 text-purple-300 hover:text-white transition font-medium text-xs flex items-center gap-1.5 ml-auto"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Ver Detalle</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail Modal */}
      {modalOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-[#12121e] border border-purple-500/30 rounded-2xl w-full max-w-2xl p-6 shadow-glow-lilac max-h-[90vh] overflow-y-auto space-y-6">
            
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
              <div>
                <h3 className="text-lg font-black text-white">
                  Pedido <span className="text-purple-400 font-mono">#{selectedOrder.orderNumber}</span>
                </h3>
                <span className="text-xs text-zinc-400">
                  Registrado el {new Date(selectedOrder.createdAt).toLocaleString('es-AR')}
                </span>
              </div>
              <button onClick={() => setModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Status Bar */}
            <div className="p-4 rounded-xl bg-[#181824] border border-zinc-700/60 space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-purple-400 block">
                Actualizar Estado
              </span>
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'pending', label: 'Pendiente' },
                  { id: 'confirmed', label: 'Confirmado' },
                  { id: 'preparing', label: 'En Preparación' },
                  { id: 'on_way', label: 'En Camino / Listo' },
                  { id: 'delivered', label: 'Entregado' },
                  { id: 'cancelled', label: 'Cancelar' },
                ].map((s) => (
                  <button
                    key={s.id}
                    disabled={updating}
                    onClick={() => handleUpdateStatus(selectedOrder.id, s.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                      selectedOrder.status === s.id
                        ? 'bg-purple-600 border-purple-400 text-white shadow-sm'
                        : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:text-white'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              <div className="pt-2 flex items-center justify-between border-t border-zinc-700/60">
                <span className="text-xs text-zinc-400">Estado del pago:</span>
                <button
                  onClick={() => handleUpdateStatus(
                    selectedOrder.id,
                    selectedOrder.status,
                    selectedOrder.paymentStatus === 'paid' ? 'pending' : 'paid'
                  )}
                  className={`px-3 py-1 rounded-full text-xs font-bold border transition ${
                    selectedOrder.paymentStatus === 'paid'
                      ? 'bg-emerald-950/80 border-emerald-500/40 text-emerald-300'
                      : 'bg-amber-950/80 border-amber-500/40 text-amber-300'
                  }`}
                >
                  {selectedOrder.paymentStatus === 'paid' ? '✓ Abonado (Click para cambiar)' : 'Pendiente (Click para marcar Abonado)'}
                </button>
              </div>
            </div>

            {/* Customer & Delivery */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-[#181824] border border-zinc-800 space-y-1.5">
                <span className="text-zinc-500 font-semibold block uppercase text-[10px]">Cliente</span>
                <span className="text-white font-bold text-sm">{selectedOrder.customerName}</span>
                <div className="text-purple-300 font-mono font-medium">
                  <a href={`https://wa.me/549${selectedOrder.customerPhone.replace(/[^0-9]/g, '')}`} target="_blank" rel="noreferrer" className="hover:underline">
                    📞 {selectedOrder.customerPhone} (Abrir WhatsApp)
                  </a>
                </div>
                {selectedOrder.customerEmail && <span className="text-zinc-400 block">{selectedOrder.customerEmail}</span>}
              </div>

              <div className="p-4 rounded-xl bg-[#181824] border border-zinc-800 space-y-1.5">
                <span className="text-zinc-500 font-semibold block uppercase text-[10px]">Datos de Entrega</span>
                <span className="text-purple-300 font-bold block">
                  {selectedOrder.deliveryType === 'delivery' ? '🛵 Envío a Domicilio' : '🏪 Retiro en Local (Av. Libertad 862)'}
                </span>

                {selectedOrder.deliveryStreet && (
                  <div className="text-zinc-200 font-medium">
                    📍 {selectedOrder.deliveryStreet} {selectedOrder.deliveryNumber || ''}
                  </div>
                )}

                {selectedOrder.deliveryInstructions && (
                  <div className="p-2 rounded-lg bg-black/40 border border-zinc-700/60 text-zinc-300 text-[11px]">
                    <span className="font-semibold text-purple-300 block">Instrucciones:</span>
                    {selectedOrder.deliveryInstructions}
                  </div>
                )}

                {selectedOrder.mapUrl && (
                  <div className="pt-1">
                    <a
                      href={selectedOrder.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-900/60 hover:bg-purple-800 border border-purple-500/40 text-purple-200 text-xs font-bold transition"
                    >
                      <span>🗺️ Ver Ubicación Exacta en Google Maps</span>
                    </a>
                  </div>
                )}

                {selectedOrder.notes && (
                  <div className="text-zinc-400 italic text-[11px]">
                    Nota cliente: {selectedOrder.notes}
                  </div>
                )}
              </div>
            </div>

            {/* Products List */}
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-purple-400">
                Artículos del Pedido
              </span>
              <div className="divide-y divide-zinc-800 border border-zinc-800 rounded-xl overflow-hidden bg-[#181824]">
                {selectedOrder.items?.map((item) => (
                  <div key={item.id} className="p-3 flex items-center justify-between text-xs">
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
            </div>

            {/* Totals */}
            <div className="p-4 rounded-xl bg-[#181824] space-y-1.5 text-xs">
              <div className="flex justify-between text-zinc-400">
                <span>Subtotal</span>
                <span>${selectedOrder.subtotal.toLocaleString('es-AR')}</span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>Costo de envío</span>
                <span>${selectedOrder.deliveryCost.toLocaleString('es-AR')}</span>
              </div>
              <div className="flex justify-between text-sm font-black text-white pt-2 border-t border-zinc-700">
                <span>Total</span>
                <span className="text-purple-400 text-base">${selectedOrder.total.toLocaleString('es-AR')}</span>
              </div>
            </div>

            {/* Footer */}
            <div className="pt-2 flex justify-between items-center">
              <button
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-zinc-300 transition"
              >
                <Printer className="w-4 h-4" />
                <span>Imprimir Comprobante</span>
              </button>
              <button
                onClick={() => setModalOpen(false)}
                className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-glow-lilac transition"
              >
                Cerrar
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};
