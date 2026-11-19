import React, { useState, useEffect } from 'react';
import { Save, Store, Truck, CreditCard, ShieldCheck, CheckCircle } from 'lucide-react';
import { api } from '../../services/api';
import { PaymentMethod, DeliverySetting } from '../../types';

export const AdminSettingsPage: React.FC = () => {
  const [business, setBusiness] = useState<Record<string, string>>({});
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [deliverySettings, setDeliverySettings] = useState<DeliverySetting[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const res = await api.getAdminSettings();
      if (res.success) {
        setBusiness(res.business || {});
        setPaymentMethods(res.paymentMethods || []);
        setDeliverySettings(res.deliverySettings || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleBusinessChange = (key: string, value: string) => {
    setBusiness((prev) => ({ ...prev, [key]: value }));
  };

  const handleSaveBusiness = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      await api.updateBusinessSettings(business);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err: any) {
      alert(err.message || 'Error guardando configuraciones');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePayment = async (pm: PaymentMethod) => {
    try {
      const newActive = pm.isActive === 1 ? 0 : 1;
      await api.updatePaymentMethod(pm.id, { isActive: newActive });
      loadSettings();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdatePaymentInstructions = async (pm: PaymentMethod, instructions: string) => {
    try {
      await api.updatePaymentMethod(pm.id, { instructions });
      loadSettings();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateDelivery = async (del: DeliverySetting, price: number, minOrder: number) => {
    try {
      await api.updateDeliverySetting(del.id, {
        price,
        minOrderAmount: minOrder,
      });
      loadSettings();
      alert('Modalidad de entrega actualizada');
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-zinc-500">
        <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
        <p className="text-xs">Cargando configuraciones...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-5xl">
      <div>
        <h1 className="text-2xl font-black text-white">Configuración del Negocio</h1>
        <p className="text-xs text-zinc-400 mt-0.5">
          Ajustá la información comercial, datos bancarios para transferencias y tarifas de envío.
        </p>
      </div>

      {savedSuccess && (
        <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-500/50 text-emerald-300 text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <CheckCircle className="w-4 h-4 text-emerald-400" />
          ¡Configuraciones guardadas exitosamente en la base de datos!
        </div>
      )}

      {/* 1. Commercial Information Form */}
      <form onSubmit={handleSaveBusiness} className="p-6 sm:p-8 rounded-3xl bg-[#11111a] border border-zinc-800 space-y-6">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Store className="w-4 h-4 text-purple-400" />
            1. Datos de Identidad Comercial & Contacto
          </h2>
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs tracking-wide shadow-glow-lilac transition disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Guardando...' : 'Guardar Cambios'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block text-zinc-400 font-semibold mb-1">Nombre Comercial</label>
            <input
              type="text"
              value={business.business_name || ''}
              onChange={(e) => handleBusinessChange('business_name', e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-[#181824] border border-zinc-700/80 text-white focus:border-purple-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-zinc-400 font-semibold mb-1">Teléfono Público</label>
            <input
              type="text"
              value={business.business_phone || ''}
              onChange={(e) => handleBusinessChange('business_phone', e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-[#181824] border border-zinc-700/80 text-white focus:border-purple-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-zinc-400 font-semibold mb-1">WhatsApp (con código de país, ej: 5493512345678)</label>
            <input
              type="text"
              value={business.business_whatsapp || ''}
              onChange={(e) => handleBusinessChange('business_whatsapp', e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-[#181824] border border-zinc-700/80 text-white focus:border-purple-500 outline-none font-mono"
            />
          </div>

          <div>
            <label className="block text-zinc-400 font-semibold mb-1">Correo Electrónico</label>
            <input
              type="email"
              value={business.business_email || ''}
              onChange={(e) => handleBusinessChange('business_email', e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-[#181824] border border-zinc-700/80 text-white focus:border-purple-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-zinc-400 font-semibold mb-1">Instagram (@usuario)</label>
            <input
              type="text"
              value={business.business_instagram || ''}
              onChange={(e) => handleBusinessChange('business_instagram', e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-[#181824] border border-zinc-700/80 text-white focus:border-purple-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-zinc-400 font-semibold mb-1">Horarios de Atención</label>
            <input
              type="text"
              value={business.opening_hours || ''}
              onChange={(e) => handleBusinessChange('opening_hours', e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-[#181824] border border-zinc-700/80 text-white focus:border-purple-500 outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-zinc-400 font-semibold mb-1">Dirección del Local / Barra Central</label>
            <input
              type="text"
              value={business.business_address || ''}
              onChange={(e) => handleBusinessChange('business_address', e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-[#181824] border border-zinc-700/80 text-white focus:border-purple-500 outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-zinc-400 font-semibold mb-1">Eslogan Comercial</label>
            <input
              type="text"
              value={business.business_slogan || ''}
              onChange={(e) => handleBusinessChange('business_slogan', e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-[#181824] border border-zinc-700/80 text-white focus:border-purple-500 outline-none"
            />
          </div>
        </div>

        {/* Bank transfer data */}
        <div className="pt-4 border-t border-zinc-800 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-purple-400">
            Datos Bancarios para Transferencias de Clientes
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block text-zinc-400 font-semibold mb-1">Alias Bancario / Mercado Pago</label>
              <input
                type="text"
                value={business.bank_alias || ''}
                onChange={(e) => handleBusinessChange('bank_alias', e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-[#181824] border border-zinc-700/80 text-white font-mono focus:border-purple-500 outline-none uppercase"
              />
            </div>

            <div>
              <label className="block text-zinc-400 font-semibold mb-1">CBU / CVU</label>
              <input
                type="text"
                value={business.bank_cbu || ''}
                onChange={(e) => handleBusinessChange('bank_cbu', e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-[#181824] border border-zinc-700/80 text-white font-mono focus:border-purple-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-zinc-400 font-semibold mb-1">Banco / Entidad / Titular</label>
              <input
                type="text"
                value={business.bank_name || ''}
                onChange={(e) => handleBusinessChange('bank_name', e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-[#181824] border border-zinc-700/80 text-white focus:border-purple-500 outline-none"
              />
            </div>
          </div>
        </div>
      </form>

      {/* 2. Delivery Options */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#11111a] border border-zinc-800 space-y-6">
        <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-zinc-800 pb-4">
          <Truck className="w-4 h-4 text-purple-400" />
          2. Tarifas & Modalidades de Entrega
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {deliverySettings.map((ds) => (
            <div key={ds.id} className="p-4 rounded-2xl bg-[#181824] border border-zinc-700/80 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white text-sm">{ds.name}</span>
                <span className="text-[10px] uppercase font-bold text-purple-400">{ds.type}</span>
              </div>
              <p className="text-zinc-400 text-[11px]">{ds.description}</p>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="block text-zinc-400 text-[11px] mb-1">Costo de Envío ($)</label>
                  <input
                    type="number"
                    defaultValue={ds.price}
                    id={`price-${ds.id}`}
                    className="w-full px-3 py-1.5 rounded-lg bg-[#11111a] border border-zinc-700 text-white font-bold"
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 text-[11px] mb-1">Monto Mínimo Compra ($)</label>
                  <input
                    type="number"
                    defaultValue={ds.minOrderAmount}
                    id={`min-${ds.id}`}
                    className="w-full px-3 py-1.5 rounded-lg bg-[#11111a] border border-zinc-700 text-white font-bold"
                  />
                </div>
              </div>

              <button
                onClick={() => {
                  const p = Number((document.getElementById(`price-${ds.id}`) as HTMLInputElement)?.value || 0);
                  const m = Number((document.getElementById(`min-${ds.id}`) as HTMLInputElement)?.value || 0);
                  handleUpdateDelivery(ds, p, m);
                }}
                className="w-full py-2 rounded-xl bg-zinc-800 hover:bg-purple-600 text-white font-semibold text-xs transition"
              >
                Actualizar Tarifa
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Payment Methods Controls */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#11111a] border border-zinc-800 space-y-6">
        <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-zinc-800 pb-4">
          <CreditCard className="w-4 h-4 text-purple-400" />
          3. Pasarelas & Métodos de Pago Activos
        </h2>

        <div className="space-y-4">
          {paymentMethods.map((pm) => (
            <div key={pm.id} className="p-4 rounded-2xl bg-[#181824] border border-zinc-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-white text-sm">{pm.name}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    pm.isActive === 1 ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40' : 'bg-zinc-800 text-zinc-500'
                  }`}>
                    {pm.isActive === 1 ? 'Habilitado' : 'Desactivado'}
                  </span>
                </div>
                <p className="text-zinc-400 text-[11px]">{pm.description}</p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <button
                  onClick={() => handleTogglePayment(pm)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold border transition ${
                    pm.isActive === 1
                      ? 'bg-red-950/40 border-red-500/40 text-red-300 hover:bg-red-900/60'
                      : 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300 hover:bg-emerald-900/60'
                  }`}
                >
                  {pm.isActive === 1 ? 'Deshabilitar' : 'Habilitar Método'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
