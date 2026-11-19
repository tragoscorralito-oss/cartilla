import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  ShoppingBag,
  Clock,
  Sparkles,
  CalendarCheck,
  TrendingUp,
  Wine,
  Percent,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { api } from '../../services/api';

const COLORS = ['#A855F7', '#6366F1', '#EC4899', '#3B82F6', '#10B981', '#F59E0B', '#8B5CF6'];

export const AdminDashboardPage: React.FC = () => {
  const [period, setPeriod] = useState('30d');
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchMetrics = async () => {
    try {
      setLoading(true);
      const res = await api.getDashboardMetrics({ period });
      if (res.success) {
        setData(res);
      }
    } catch (err) {
      console.error('Error cargando métricas:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, [period]);

  const kpis = data?.kpis || {
    ventasDelDia: 0,
    ventasDelMes: 0,
    ventasTotales: 0,
    pedidosTotales: 0,
    pedidosPendientes: 0,
    ticketPromedio: 0,
    eventosSolicitados: 0,
    eventosConfirmados: 0,
  };

  const charts = data?.charts || {
    salesTimeline: [],
    hourlySales: [],
    topProducts: [],
    categoryBreakdown: [],
  };

  return (
    <div className="space-y-8">
      {/* Top Header & Filter Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Dashboard de Negocio
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Monitoreo en tiempo real de ventas, pedidos y operaciones de barra.
          </p>
        </div>

        {/* Period Selector */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#12121c] border border-zinc-800 text-xs overflow-x-auto">
          {[
            { id: 'hoy', label: 'Hoy' },
            { id: 'ayer', label: 'Ayer' },
            { id: '7d', label: '7 Días' },
            { id: '30d', label: '30 Días' },
            { id: 'este_mes', label: 'Este Mes' },
            { id: 'mes_anterior', label: 'Mes Ant.' },
            { id: 'año', label: 'Año' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setPeriod(item.id)}
              className={`px-3 py-1.5 rounded-lg font-medium transition ${
                period === item.id
                  ? 'bg-purple-600 text-white font-bold shadow-sm'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        
        {/* Ventas Hoy */}
        <div className="p-5 rounded-2xl bg-[#11111a] border border-zinc-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-400">Ventas Hoy</span>
            <div className="p-2 rounded-xl bg-purple-950/60 border border-purple-500/30 text-purple-400">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-white">
            ${kpis.ventasDelDia.toLocaleString('es-AR')}
          </div>
          <span className="text-[10px] text-zinc-500 block">Ingresos registrados en la fecha</span>
        </div>

        {/* Ventas Mes */}
        <div className="p-5 rounded-2xl bg-[#11111a] border border-zinc-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-400">Ventas del Mes</span>
            <div className="p-2 rounded-xl bg-indigo-950/60 border border-indigo-500/30 text-indigo-400">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-white">
            ${kpis.ventasDelMes.toLocaleString('es-AR')}
          </div>
          <span className="text-[10px] text-zinc-500 block">Facturación acumulada mensual</span>
        </div>

        {/* Total Pedidos & Pendientes */}
        <div className="p-5 rounded-2xl bg-[#11111a] border border-zinc-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-400">Pedidos Totales</span>
            <div className="p-2 rounded-xl bg-amber-950/60 border border-amber-500/30 text-amber-400">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-white flex items-center gap-2">
            <span>{kpis.pedidosTotales}</span>
            {kpis.pedidosPendientes > 0 && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-amber-950/80 border border-amber-500/40 text-amber-300 font-bold">
                {kpis.pedidosPendientes} pendientes
              </span>
            )}
          </div>
          <span className="text-[10px] text-zinc-500 block">Ticket promedio: ${kpis.ticketPromedio.toLocaleString('es-AR')}</span>
        </div>

        {/* Eventos Confirmados */}
        <div className="p-5 rounded-2xl bg-[#11111a] border border-purple-500/30 bg-gradient-to-br from-[#141122] to-[#11111a] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-purple-300">Barras Confirmadas</span>
            <div className="p-2 rounded-xl bg-purple-600/30 border border-purple-400/40 text-purple-300">
              <CalendarCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-white">
            {kpis.eventosConfirmados}
          </div>
          <span className="text-[10px] text-purple-400/80 block">
            {kpis.eventosSolicitados} solicitudes recibidas
          </span>
        </div>

      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Sales Timeline Chart */}
        <div className="lg:col-span-8 p-6 rounded-2xl bg-[#11111a] border border-zinc-800 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">Evolución de Ventas ($ ARS)</h3>
              <span className="text-xs text-zinc-400">Ingresos comerciales en el período seleccionado</span>
            </div>
          </div>

          <div className="h-72 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts.salesTimeline}>
                <defs>
                  <linearGradient id="purpleGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#A855F7" stopOpacity={0.6}/>
                    <stop offset="95%" stopColor="#A855F7" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#232334" />
                <XAxis dataKey="date" stroke="#6b7280" fontSize={11} />
                <YAxis stroke="#6b7280" fontSize={11} tickFormatter={(val) => `$${val}`} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#181826', borderColor: '#7E22CE', borderRadius: '12px' }}
                  formatter={(value: any) => [`$${Number(value).toLocaleString('es-AR')}`, 'Ventas']}
                />
                <Area type="monotone" dataKey="total" stroke="#C084FC" strokeWidth={3} fillOpacity={1} fill="url(#purpleGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Categories Distribution */}
        <div className="lg:col-span-4 p-6 rounded-2xl bg-[#11111a] border border-zinc-800 space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-white">Ingresos por Categoría</h3>
            <span className="text-xs text-zinc-400">Distribución de facturación</span>
          </div>

          <div className="h-56 w-full flex items-center justify-center">
            {charts.categoryBreakdown.length === 0 ? (
              <span className="text-xs text-zinc-500">Sin datos para este período</span>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={charts.categoryBreakdown}
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {charts.categoryBreakdown.map((_: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#181826', borderColor: '#7E22CE', borderRadius: '12px' }}
                    formatter={(val: any) => [`$${Number(val).toLocaleString('es-AR')}`, 'Total']}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="space-y-1.5 pt-2 border-t border-zinc-800">
            {charts.categoryBreakdown.slice(0, 4).map((c: any, idx: number) => (
              <div key={c.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-zinc-300">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                  {c.name}
                </span>
                <span className="font-bold text-white">${c.value.toLocaleString('es-AR')}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Secondary Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Hourly Distribution */}
        <div className="p-6 rounded-2xl bg-[#11111a] border border-zinc-800 space-y-4">
          <div>
            <h3 className="text-sm font-bold text-white">Ventas por Hora del Día</h3>
            <span className="text-xs text-zinc-400">Horarios pico de pedidos para organización del bar</span>
          </div>
          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.hourlySales}>
                <CartesianGrid strokeDasharray="3 3" stroke="#232334" />
                <XAxis dataKey="hour" stroke="#6b7280" fontSize={10} interval={2} />
                <YAxis stroke="#6b7280" fontSize={11} tickFormatter={(val) => `$${val}`} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#181826', borderColor: '#7E22CE', borderRadius: '12px' }}
                  formatter={(val: any) => [`$${Number(val).toLocaleString('es-AR')}`, 'Ventas']}
                />
                <Bar dataKey="total" fill="#A855F7" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top 5 Products */}
        <div className="p-6 rounded-2xl bg-[#11111a] border border-zinc-800 space-y-4">
          <div>
            <h3 className="text-sm font-bold text-white">Top Tragos Más Vendidos</h3>
            <span className="text-xs text-zinc-400">Productos con mayor rotación en unidades</span>
          </div>
          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.topProducts} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#232334" />
                <XAxis type="number" stroke="#6b7280" fontSize={11} />
                <YAxis type="category" dataKey="name" stroke="#6b7280" fontSize={10} width={120} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#181826', borderColor: '#7E22CE', borderRadius: '12px' }}
                  formatter={(val: any) => [`${val} unidades`, 'Cantidad']}
                />
                <Bar dataKey="quantity" fill="#818CF8" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

    </div>
  );
};
