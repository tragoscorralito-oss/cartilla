import { Router, Request, Response } from 'express';
import { db } from '../db/index.js';
import * as schema from '../db/schema.js';
import { eq, desc } from 'drizzle-orm';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

// GET /api/notifications
router.get('/', requireAuth, requireAdmin, async (req: Request, res: Response, next) => {
  try {
    const list = await db.select().from(schema.notifications).orderBy(desc(schema.notifications.createdAt)).limit(30);
    const unreadCount = list.filter(n => n.isRead === 0).length;

    return res.json({ success: true, unreadCount, data: list });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/notifications/:id/read
router.patch('/:id/read', requireAuth, requireAdmin, async (req: Request, res: Response, next) => {
  try {
    const { id } = req.params;
    await db.update(schema.notifications).set({ isRead: 1 }).where(eq(schema.notifications.id, id));
    return res.json({ success: true, message: 'Notificación marcada como leída' });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/notifications/read-all
router.patch('/read-all', requireAuth, requireAdmin, async (req: Request, res: Response, next) => {
  try {
    await db.update(schema.notifications).set({ isRead: 1 });
    return res.json({ success: true, message: 'Todas las notificaciones marcadas como leídas' });
  } catch (error) {
    next(error);
  }
});

export default router;
