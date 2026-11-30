import { Router, Request, Response } from 'express';
import { db } from '../db/index.js';
import * as schema from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { logAudit } from '../middleware/audit.js';

const router = Router();

// GET /api/settings -> alias to /public
router.get('/', (req: Request, res: Response) => {
  res.redirect('/api/settings/public');
});

// GET /api/settings/public - For store header, footer, checkout & branding
router.get('/public', async (req: Request, res: Response, next) => {
  try {
    const rawSettings = await db.select().from(schema.businessSettings);
    const settings: Record<string, string> = {};
    for (const s of rawSettings) {
      settings[s.key] = s.value;
    }

    const activePaymentMethods = await db.select()
      .from(schema.paymentMethods)
      .where(eq(schema.paymentMethods.isActive, 1));

    const activeDeliverySettings = await db.select()
      .from(schema.deliverySettings)
      .where(eq(schema.deliverySettings.isActive, 1));

    return res.json({
      success: true,
      business: settings,
      paymentMethods: activePaymentMethods.map(pm => ({
        id: pm.id,
        code: pm.code,
        name: pm.name,
        description: pm.description,
        instructions: pm.instructions,
      })),
      deliverySettings: activeDeliverySettings,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/settings/admin - All settings including raw configs
router.get('/admin', requireAuth, requireAdmin, async (req: Request, res: Response, next) => {
  try {
    const rawSettings = await db.select().from(schema.businessSettings);
    const business: Record<string, string> = {};
    for (const s of rawSettings) {
      business[s.key] = s.value;
    }

    const paymentMethodsList = await db.select().from(schema.paymentMethods);
    const deliverySettingsList = await db.select().from(schema.deliverySettings);

    return res.json({
      success: true,
      business,
      paymentMethods: paymentMethodsList,
      deliverySettings: deliverySettingsList,
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/settings/business - Admin update business settings
router.put('/business', requireAuth, requireAdmin, async (req: Request, res: Response, next) => {
  try {
    const entries = Object.entries(req.body);
    const now = new Date().toISOString();

    for (const [key, value] of entries) {
      if (typeof key === 'string' && typeof value === 'string') {
        const existing = await db.select().from(schema.businessSettings).where(eq(schema.businessSettings.key, key)).limit(1);
        if (existing.length > 0) {
          await db.update(schema.businessSettings).set({ value, updatedAt: now }).where(eq(schema.businessSettings.key, key));
        } else {
          await db.insert(schema.businessSettings).values({ key, value, updatedAt: now });
        }
      }
    }

    await logAudit('UPDATE_SETTINGS', 'settings', 'business', 'Configuraciones de negocio actualizadas', req);

    return res.json({ success: true, message: 'Configuraciones actualizadas exitosamente' });
  } catch (error) {
    next(error);
  }
});

// PUT /api/settings/payment-methods/:id
router.put('/payment-methods/:id', requireAuth, requireAdmin, async (req: Request, res: Response, next) => {
  try {
    const { id } = req.params;
    const { isActive, instructions, configJson } = req.body;

    const existing = await db.select().from(schema.paymentMethods).where(eq(schema.paymentMethods.id, id)).limit(1);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Método de pago no encontrado' });
    }

    const updateData: any = {};
    if (isActive !== undefined) updateData.isActive = Number(Boolean(isActive));
    if (instructions !== undefined) updateData.instructions = instructions;
    if (configJson !== undefined) updateData.configJson = typeof configJson === 'string' ? configJson : JSON.stringify(configJson);

    await db.update(schema.paymentMethods).set(updateData).where(eq(schema.paymentMethods.id, id));
    await logAudit('UPDATE_PAYMENT_METHOD', 'payment_method', id, `Método de pago actualizado: ${id}`, req);

    return res.json({ success: true, message: 'Método de pago actualizado con éxito' });
  } catch (error) {
    next(error);
  }
});

// PUT /api/settings/delivery/:id
router.put('/delivery/:id', requireAuth, requireAdmin, async (req: Request, res: Response, next) => {
  try {
    const { id } = req.params;
    const { price, minOrderAmount, isActive, description } = req.body;

    const existing = await db.select().from(schema.deliverySettings).where(eq(schema.deliverySettings.id, id)).limit(1);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Modalidad de entrega no encontrada' });
    }

    const updateData: any = {};
    if (price !== undefined) updateData.price = Number(price);
    if (minOrderAmount !== undefined) updateData.minOrderAmount = Number(minOrderAmount);
    if (isActive !== undefined) updateData.isActive = Number(Boolean(isActive));
    if (description !== undefined) updateData.description = description;

    await db.update(schema.deliverySettings).set(updateData).where(eq(schema.deliverySettings.id, id));
    await logAudit('UPDATE_DELIVERY_SETTING', 'delivery_setting', id, `Modalidad de entrega actualizada: ${id}`, req);

    return res.json({ success: true, message: 'Modalidad de entrega actualizada con éxito' });
  } catch (error) {
    next(error);
  }
});

export default router;
