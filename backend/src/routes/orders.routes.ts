import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { db } from '../db/index.js';
import * as schema from '../db/schema.js';
import { eq, desc, inArray } from 'drizzle-orm';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { logAudit } from '../middleware/audit.js';
import { createNotification } from '../services/notifications.js';

const router = Router();

const createOrderSchema = z.object({
  customerName: z.string().min(2, 'El nombre es obligatorio'),
  customerPhone: z.string().min(6, 'El teléfono es obligatorio'),
  customerEmail: z.string().email('Email inválido').optional().or(z.literal('')),
  deliveryType: z.enum(['delivery', 'pickup']),
  deliveryAddress: z.string().optional(),
  paymentMethod: z.enum(['transfer', 'cash', 'mercadopago']),
  notes: z.string().optional(),
  items: z.array(
    z.object({
      productId: z.string().min(1),
      quantity: z.number().int().positive('La cantidad debe ser mayor a 0'),
    })
  ).min(1, 'El pedido debe contener al menos un producto'),
});

// POST /api/orders - Public Checkout
router.post('/', async (req: Request, res: Response, next) => {
  try {
    const data = createOrderSchema.parse(req.body);

    if (data.deliveryType === 'delivery' && (!data.deliveryAddress || data.deliveryAddress.trim() === '')) {
      return res.status(400).json({ success: false, message: 'La dirección de entrega es obligatoria para envíos a domicilio.' });
    }

    // 1. Fetch products from database to ensure genuine, non-tampered pricing
    const productIds = data.items.map(item => item.productId);
    const dbProducts = await db.select().from(schema.products).where(inArray(schema.products.id, productIds));

    const productsMap = new Map<string, typeof dbProducts[0]>();
    for (const p of dbProducts) {
      productsMap.set(p.id, p);
    }

    // Validate availability and calculate subtotal
    let subtotal = 0;
    const validatedItems: Array<{
      productId: string;
      productName: string;
      unitPrice: number;
      quantity: number;
      subtotal: number;
    }> = [];

    for (const item of data.items) {
      const dbProduct = productsMap.get(item.productId);
      if (!dbProduct) {
        return res.status(400).json({ success: false, message: `Producto no encontrado o fuera de catálogo (ID: ${item.productId})` });
      }
      if (dbProduct.isActive !== 1 || dbProduct.isAvailable !== 1) {
        return res.status(400).json({ success: false, message: `El producto "${dbProduct.name}" no está disponible actualmente.` });
      }

      const itemSubtotal = dbProduct.price * item.quantity;
      subtotal += itemSubtotal;
      validatedItems.push({
        productId: dbProduct.id,
        productName: dbProduct.name,
        unitPrice: dbProduct.price,
        quantity: item.quantity,
        subtotal: itemSubtotal,
      });
    }

    // 2. Fetch delivery settings and verify minimum order amount
    let deliveryCost = 0;
    const deliveryConfig = await db.select().from(schema.deliverySettings).where(eq(schema.deliverySettings.type, data.deliveryType)).limit(1);

    if (deliveryConfig.length > 0 && deliveryConfig[0].isActive === 1) {
      if (subtotal < deliveryConfig[0].minOrderAmount) {
        return res.status(400).json({
          success: false,
          message: `El monto mínimo de compra para esta modalidad es de $${deliveryConfig[0].minOrderAmount}. Subtotal actual: $${subtotal}`,
        });
      }
      deliveryCost = deliveryConfig[0].price;
    }

    const total = subtotal + deliveryCost;
    const now = new Date().toISOString();

    // 3. Register or update customer
    let customerId: string | undefined;
    const normalizedPhone = data.customerPhone.trim();
    const existingCustomers = await db.select().from(schema.customers).where(eq(schema.customers.phone, normalizedPhone)).limit(1);

    if (existingCustomers.length > 0) {
      const cust = existingCustomers[0];
      customerId = cust.id;
      await db.update(schema.customers).set({
        name: data.customerName,
        email: data.customerEmail || cust.email,
        address: data.deliveryAddress || cust.address,
        totalOrders: cust.totalOrders + 1,
        totalSpent: cust.totalSpent + total,
        lastOrderAt: now,
        updatedAt: now,
      }).where(eq(schema.customers.id, cust.id));
    } else {
      customerId = `cust-${Date.now()}`;
      await db.insert(schema.customers).values({
        id: customerId,
        name: data.customerName,
        phone: normalizedPhone,
        email: data.customerEmail || null,
        address: data.deliveryAddress || null,
        totalOrders: 1,
        totalSpent: total,
        lastOrderAt: now,
        createdAt: now,
        updatedAt: now,
      });
    }

    // 4. Generate unique order number e.g. TC-2026-XXXX
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const orderNumber = `TC-${new Date().getFullYear()}-${randomSuffix}`;
    const orderId = `ord-${Date.now()}`;

    // 5. Insert Order
    await db.insert(schema.orders).values({
      id: orderId,
      orderNumber,
      customerId,
      customerName: data.customerName,
      customerPhone: data.customerPhone,
      customerEmail: data.customerEmail || null,
      deliveryType: data.deliveryType,
      deliveryAddress: data.deliveryAddress || null,
      deliveryCost,
      notes: data.notes || null,
      subtotal,
      total,
      paymentMethod: data.paymentMethod,
      paymentStatus: 'pending',
      status: 'pending',
      paymentReference: null,
      createdAt: now,
      updatedAt: now,
    });

    // 6. Insert Order Items
    for (const item of validatedItems) {
      await db.insert(schema.orderItems).values({
        id: `item-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        orderId,
        productId: item.productId,
        productName: item.productName,
        unitPrice: item.unitPrice,
        quantity: item.quantity,
        subtotal: item.subtotal,
      });
    }

    // 7. Fetch payment instructions if transfer
    let paymentInstructions = null;
    const pm = await db.select().from(schema.paymentMethods).where(eq(schema.paymentMethods.code, data.paymentMethod)).limit(1);
    if (pm.length > 0) {
      paymentInstructions = pm[0].instructions;
    }

    // 8. Notification & Audit
    await createNotification(
      'order_new',
      'Nuevo pedido recibido',
      `Pedido ${orderNumber} de ${data.customerName} por $${total.toLocaleString('es-AR')}`,
      `/admin/pedidos`,
      { orderNumber, orderId, total }
    );

    await logAudit('CREATE_ORDER', 'order', orderId, `Pedido creado: ${orderNumber} ($${total}) por ${data.customerName}`, req);

    return res.status(201).json({
      success: true,
      message: '¡Tu pedido fue recibido con éxito!',
      order: {
        id: orderId,
        orderNumber,
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        customerEmail: data.customerEmail,
        deliveryType: data.deliveryType,
        deliveryAddress: data.deliveryAddress,
        deliveryCost,
        subtotal,
        total,
        paymentMethod: data.paymentMethod,
        paymentStatus: 'pending',
        status: 'pending',
        paymentInstructions,
        items: validatedItems,
        createdAt: now,
      },
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/orders/track/:orderNumber - Public Order Tracking
router.get('/track/:orderNumber', async (req: Request, res: Response, next) => {
  try {
    const { orderNumber } = req.params;

    const foundOrders = await db.select().from(schema.orders).where(eq(schema.orders.orderNumber, orderNumber.trim())).limit(1);
    if (foundOrders.length === 0) {
      return res.status(404).json({ success: false, message: 'Pedido no encontrado. Verifique el número ingresado.' });
    }

    const order = foundOrders[0];
    const items = await db.select().from(schema.orderItems).where(eq(schema.orderItems.orderId, order.id));

    // Get payment instructions
    const pm = await db.select().from(schema.paymentMethods).where(eq(schema.paymentMethods.code, order.paymentMethod)).limit(1);
    const instructions = pm.length > 0 ? pm[0].instructions : null;

    return res.json({
      success: true,
      order: {
        ...order,
        items,
        paymentInstructions: instructions,
      },
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/orders - Admin list with filters
router.get('/', requireAuth, requireAdmin, async (req: Request, res: Response, next) => {
  try {
    const { status, paymentStatus, paymentMethod, search } = req.query;

    let ordersList = await db.select().from(schema.orders).orderBy(desc(schema.orders.createdAt));

    if (status && typeof status === 'string' && status !== 'all') {
      ordersList = ordersList.filter(o => o.status === status);
    }

    if (paymentStatus && typeof paymentStatus === 'string' && paymentStatus !== 'all') {
      ordersList = ordersList.filter(o => o.paymentStatus === paymentStatus);
    }

    if (paymentMethod && typeof paymentMethod === 'string' && paymentMethod !== 'all') {
      ordersList = ordersList.filter(o => o.paymentMethod === paymentMethod);
    }

    if (search && typeof search === 'string' && search.trim() !== '') {
      const q = search.toLowerCase().trim();
      ordersList = ordersList.filter(o =>
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerPhone.includes(q)
      );
    }

    return res.json({ success: true, count: ordersList.length, data: ordersList });
  } catch (error) {
    next(error);
  }
});

// GET /api/orders/:id - Admin single order with items
router.get('/:id', requireAuth, requireAdmin, async (req: Request, res: Response, next) => {
  try {
    const { id } = req.params;
    const found = await db.select().from(schema.orders).where(eq(schema.orders.id, id)).limit(1);
    if (found.length === 0) {
      return res.status(404).json({ success: false, message: 'Pedido no encontrado' });
    }

    const order = found[0];
    const items = await db.select().from(schema.orderItems).where(eq(schema.orderItems.orderId, order.id));

    return res.json({ success: true, order: { ...order, items } });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/orders/:id/status - Admin update order status
router.patch('/:id/status', requireAuth, requireAdmin, async (req: Request, res: Response, next) => {
  try {
    const { id } = req.params;
    const { status, paymentStatus, paymentReference } = req.body;

    const found = await db.select().from(schema.orders).where(eq(schema.orders.id, id)).limit(1);
    if (found.length === 0) {
      return res.status(404).json({ success: false, message: 'Pedido no encontrado' });
    }

    const currentOrder = found[0];
    const updateData: any = {
      updatedAt: new Date().toISOString(),
    };

    if (status) updateData.status = status;
    if (paymentStatus) updateData.paymentStatus = paymentStatus;
    if (paymentReference !== undefined) updateData.paymentReference = paymentReference;

    await db.update(schema.orders).set(updateData).where(eq(schema.orders.id, id));

    await logAudit(
      'UPDATE_ORDER_STATUS',
      'order',
      id,
      `Estado actualizado: status=${status || currentOrder.status}, paymentStatus=${paymentStatus || currentOrder.paymentStatus}`,
      req
    );

    return res.json({ success: true, message: 'Estado del pedido actualizado correctamente', data: updateData });
  } catch (error) {
    next(error);
  }
});

export default router;
