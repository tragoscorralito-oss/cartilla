import React, { useState, useEffect } from 'react';
import { Search, Eye, Users, DollarSign, ShoppingBag, X } from 'lucide-react';
import { api } from '../../services/api';
import { Customer } from '../../types';

export const AdminCustomersPage: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // History modal
  const [selectedCust, setSelectedCust] = useState<Customer | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const loadCustomers = async () => {
    try {
      setLoading(true);
      const res = await api.getCustomers(search);
      if (res.success) setCustomers(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const openHistory = async (c: Customer) => {
    try {
      const res = await api.getCustomerById(c.id);
      if (res.success && res.customer) {
        setSelectedCust(res.customer);
        setModalOpen(true);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-white">Cartera de Clientes</h1>
        <p className="text-xs text-zinc-400 mt-0.5">
          Registro consolidado de clientes, recurrencia de compras y facturación histórica.
        </p>
      </div>

      {/* Search */}
      <div className="bg-[#11111a] p-4 rounded-2xl border border-zinc-800 flex items-center justify-between">
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar cliente por nombre, teléfono o email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && loadCustomers()}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#181824] border border-zinc-700/60 text-xs text-white placeholder-zinc-500 focus:border-purple-500 outline-none"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-[#11111a] border border-zinc-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#181824] text-zinc-400 uppercase tracking-wider text-[10px] border-b border-zinc-800">
              <tr>
                <th className="py-3.5 px-4">Cliente</th>
                <th className="py-3.5 px-4">Teléfono</th>
                <th className="py-3.5 px-4">Email</th>
                <th className="py-3.5 px-4">Pedidos Realizados</th>
                <th className="py-3.5 px-4">Total Gastado</th>
                <th className="py-3.5 px-4">Última Compra</th>
                <th className="py-3.5 px-4 text-right">Historial</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-zinc-500">
                    Cargando clientes...
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-zinc-500">
                    No se encontraron clientes registrados.
                  </td>
                </tr>
              ) : (
                customers.map((c) => (
                  <tr key={c.id} className="hover:bg-zinc-800/30 transition">
                    <td className="py-3.5 px-4 font-bold text-white">
                      {c.name}
                    </td>
                    <td className="py-3.5 px-4 text-purple-300 font-mono">
                      {c.phone}
                    </td>
                    <td className="py-3.5 px-4 text-zinc-400">
                      {c.email || '-'}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-0.5 rounded-full bg-purple-950/60 border border-purple-500/30 text-purple-300 font-bold text-[11px]">
                        {c.totalOrders} pedidos
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-black text-white">
                      ${c.totalSpent.toLocaleString('es-AR')}
                    </td>
                    <td className="py-3.5 px-4 text-zinc-400">
                      {c.lastOrderAt ? new Date(c.lastOrderAt).toLocaleDateString('es-AR') : '-'}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => openHistory(c)}
                        className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-purple-300 hover:text-white transition font-medium text-xs flex items-center gap-1.5 ml-auto"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Ver Pedidos</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* History Modal */}
      {modalOpen && selectedCust && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-[#12121e] border border-purple-500/30 rounded-2xl w-full max-w-xl p-6 shadow-glow-lilac space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
              <div>
                <h3 className="text-base font-bold text-white">Historial de Compras</h3>
                <span className="text-xs text-purple-300 font-semibold">{selectedCust.name} ({selectedCust.phone})</span>
              </div>
              <button onClick={() => setModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              {(!selectedCust.orders || selectedCust.orders.length === 0) ? (
                <p className="text-xs text-zinc-500 text-center py-6">No hay registros de compras asociadas.</p>
              ) : (
                selectedCust.orders.map((o) => (
                  <div key={o.id} className="p-3.5 rounded-xl bg-[#181824] border border-zinc-800 text-xs flex items-center justify-between">
                    <div>
                      <span className="font-bold text-white block">#{o.orderNumber}</span>
                      <span className="text-[11px] text-zinc-400">{new Date(o.createdAt).toLocaleString('es-AR')}</span>
                      <div className="text-[10px] text-purple-300 mt-1 uppercase font-semibold">{o.deliveryType} • {o.paymentMethod}</div>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-black text-white block">${o.total.toLocaleString('es-AR')}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-300 font-medium">
                        {o.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-glow-lilac transition"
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
