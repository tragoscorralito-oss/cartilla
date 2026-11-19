import { Router, Request, Response } from 'express';
import { db } from '../db/index.js';
import * as schema from '../db/schema.js';
import { eq, desc } from 'drizzle-orm';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

// GET /api/dashboard/metrics
router.get('/metrics', requireAuth, requireAdmin, async (req: Request, res: Response, next) => {
  try {
    const { period = '30d', startDate, endDate } = req.query;

    const allOrders = await db.select().from(schema.orders);
    const allOrderItems = await db.select().from(schema.orderItems);
    const allProducts = await db.select().from(schema.products);
    const allCategories = await db.select().from(schema.categories);
    const allEventRequests = await db.select().from(schema.eventRequests);
    const allEventReservations = await db.select().from(schema.eventReservations);

    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const currentMonthPrefix = todayStr.substring(0, 7); // YYYY-MM

    // 1. KPI Calculations
    let ventasDelDia = 0;
    let ventasDelMes = 0;
    let ventasTotales = 0;
    let pedidosTotales = allOrders.length;
    let pedidosPendientes = 0;

    for (const order of allOrders) {
      if (order.status !== 'cancelled') {
        ventasTotales += order.total;

        if (order.createdAt.startsWith(todayStr)) {
          ventasDelDia += order.total;
        }

        if (order.createdAt.startsWith(currentMonthPrefix)) {
          ventasDelMes += order.total;
        }
      }

      if (order.status === 'pending') {
        pedidosPendientes++;
      }
    }

    const validOrdersCount = allOrders.filter(o => o.status !== 'cancelled').length;
    const ticketPromedio = validOrdersCount > 0 ? Math.round(ventasTotales / validOrdersCount) : 0;
    const eventosSolicitados = allEventRequests.length;
    const eventosConfirmados = allEventReservations.filter(r => r.status === 'confirmed').length;

    // 2. Filter orders by selected timeframe for dynamic charts
    let chartFilteredOrders = allOrders.filter(o => o.status !== 'cancelled');

    let filterFrom = new Date(0);
    let filterTo = new Date();

    if (period === 'hoy') {
      filterFrom = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
    } else if (period === 'ayer') {
      const yesterday = new Date(now.getTime() - 86400000);
      filterFrom = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate(), 0, 0, 0);
      filterTo = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate(), 23, 59, 59);
    } else if (period === '7d') {
      filterFrom = new Date(now.getTime() - 7 * 86400000);
    } else if (period === '30d') {
      filterFrom = new Date(now.getTime() - 30 * 86400000);
    } else if (period === 'este_mes') {
      filterFrom = new Date(now.getFullYear(), now.getMonth(), 1);
    } else if (period === 'mes_anterior') {
      filterFrom = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      filterTo = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);
    } else if (period === 'año') {
      filterFrom = new Date(now.getFullYear(), 0, 1);
    } else if (startDate && endDate) {
      filterFrom = new Date(startDate as string);
      filterTo = new Date((endDate as string) + 'T23:59:59');
    }

    chartFilteredOrders = chartFilteredOrders.filter(o => {
      const d = new Date(o.createdAt);
      return d >= filterFrom && d <= filterTo;
    });

    // 3. Sales by Day (Time Series)
    const salesByDateMap = new Map<string, { date: string; total: number; count: number }>();
    for (const o of chartFilteredOrders) {
      const dateKey = o.createdAt.split('T')[0];
      const curr = salesByDateMap.get(dateKey) || { date: dateKey, total: 0, count: 0 };
      curr.total += o.total;
      curr.count += 1;
      salesByDateMap.set(dateKey, curr);
    }
    const salesTimeline = Array.from(salesByDateMap.values()).sort((a, b) => a.date.localeCompare(b.date));

    // 4. Sales by Hour (0 to 23)
    const hourlyMap = new Array(24).fill(0).map((_, i) => ({
      hour: `${i.toString().padStart(2, '0')}:00`,
      total: 0,
      pedidos: 0,
    }));

    for (const o of chartFilteredOrders) {
      const h = new Date(o.createdAt).getHours();
      if (h >= 0 && h < 24) {
        hourlyMap[h].total += o.total;
        hourlyMap[h].pedidos += 1;
      }
    }

    // 5. Product Sales Ranking (Best & Least sold)
    const productSalesMap = new Map<string, { id: string; name: string; quantity: number; revenue: number }>();

    for (const p of allProducts) {
      productSalesMap.set(p.id, { id: p.id, name: p.name, quantity: 0, revenue: 0 });
    }

    const filteredOrderIds = new Set(chartFilteredOrders.map(o => o.id));
    for (const item of allOrderItems) {
      if (filteredOrderIds.has(item.orderId)) {
        const prod = productSalesMap.get(item.productId);
        if (prod) {
          prod.quantity += item.quantity;
          prod.revenue += item.subtotal;
        }
      }
    }

    const sortedProducts = Array.from(productSalesMap.values()).sort((a, b) => b.quantity - a.quantity);
    const topProducts = sortedProducts.slice(0, 5);
    const leastProducts = sortedProducts.slice().reverse().slice(0, 5);

    // 6. Category Revenue Breakdown
    const catMap = new Map<string, { name: string; value: number }>();
    const prodToCatMap = new Map(allProducts.map(p => [p.id, p.categoryId]));
    const catIdToName = new Map(allCategories.map(c => [c.id, c.name]));

    for (const c of allCategories) {
      catMap.set(c.id, { name: c.name, value: 0 });
    }

    for (const item of allOrderItems) {
      if (filteredOrderIds.has(item.orderId)) {
        const catId = prodToCatMap.get(item.productId);
        if (catId && catMap.has(catId)) {
          catMap.get(catId)!.value += item.subtotal;
        }
      }
    }
    const categoryBreakdown = Array.from(catMap.values()).filter(c => c.value > 0);

    return res.json({
      success: true,
      kpis: {
        ventasDelDia,
        ventasDelMes,
        ventasTotales,
        pedidosTotales,
        pedidosPendientes,
        ticketPromedio,
        eventosSolicitados,
        eventosConfirmados,
      },
      charts: {
        salesTimeline,
        hourlySales: hourlyMap,
        topProducts,
        leastProducts,
        categoryBreakdown,
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
