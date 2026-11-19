import { Router, Request, Response } from 'express';
import { db } from '../db/index.js';
import * as schema from '../db/schema.js';
import { eq, desc } from 'drizzle-orm';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

// GET /api/customers - Admin list
router.get('/', requireAuth, requireAdmin, async (req: Request, res: Response, next) => {
  try {
    const { search } = req.query;
    let customersList = await db.select().from(schema.customers).orderBy(desc(schema.customers.totalSpent));

    if (search && typeof search === 'string' && search.trim() !== '') {
      const q = search.toLowerCase().trim();
      customersList = customersList.filter(c =>
        c.name.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        (c.email && c.email.toLowerCase().includes(q))
      );
    }

    return res.json({ success: true, count: customersList.length, data: customersList });
  } catch (error) {
    next(error);
  }
});

// GET /api/customers/:id - Admin single customer + orders history
router.get('/:id', requireAuth, requireAdmin, async (req: Request, res: Response, next) => {
  try {
    const { id } = req.params;
    const found = await db.select().from(schema.customers).where(eq(schema.customers.id, id)).limit(1);

    if (found.length === 0) {
      return res.status(404).json({ success: false, message: 'Cliente no encontrado' });
    }

    const customer = found[0];
    const customerOrders = await db.select().from(schema.orders).where(eq(schema.orders.customerId, customer.id)).orderBy(desc(schema.orders.createdAt));

    return res.json({
      success: true,
      customer: {
        ...customer,
        orders: customerOrders,
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
