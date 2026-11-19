import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { db } from '../db/index.js';
import * as schema from '../db/schema.js';
import { eq, asc } from 'drizzle-orm';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { logAudit } from '../middleware/audit.js';

const router = Router();

const categorySchema = z.object({
  name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
  slug: z.string().min(2).optional(),
  description: z.string().optional(),
  imageUrl: z.string().optional(),
  sortOrder: z.number().int().optional(),
  isActive: z.boolean().or(z.number()).optional(),
});

// GET /api/categories - Public list
router.get('/', async (req: Request, res: Response, next) => {
  try {
    const includeInactive = req.query.all === 'true';
    let query = db.select().from(schema.categories);

    const categoriesList = await query.orderBy(asc(schema.categories.sortOrder));
    const result = includeInactive ? categoriesList : categoriesList.filter(c => c.isActive === 1);

    return res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

// POST /api/categories - Admin create
router.post('/', requireAuth, requireAdmin, async (req: Request, res: Response, next) => {
  try {
    const data = categorySchema.parse(req.body);
    const slug = data.slug || data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const id = `cat-${Date.now()}`;
    const now = new Date().toISOString();

    const newCategory = {
      id,
      name: data.name,
      slug,
      description: data.description || '',
      imageUrl: data.imageUrl || '',
      sortOrder: data.sortOrder ?? 0,
      isActive: data.isActive === undefined ? 1 : Number(Boolean(data.isActive)),
      createdAt: now,
      updatedAt: now,
    };

    await db.insert(schema.categories).values(newCategory);
    await logAudit('CREATE', 'category', id, `Categoría creada: ${data.name}`, req);

    return res.status(201).json({ success: true, message: 'Categoría creada con éxito', data: newCategory });
  } catch (error) {
    next(error);
  }
});

// PUT /api/categories/:id - Admin update
router.put('/:id', requireAuth, requireAdmin, async (req: Request, res: Response, next) => {
  try {
    const { id } = req.params;
    const data = categorySchema.parse(req.body);
    const now = new Date().toISOString();

    const existing = await db.select().from(schema.categories).where(eq(schema.categories.id, id)).limit(1);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Categoría no encontrada' });
    }

    const updatedData = {
      name: data.name,
      slug: data.slug || data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      description: data.description !== undefined ? data.description : existing[0].description,
      imageUrl: data.imageUrl !== undefined ? data.imageUrl : existing[0].imageUrl,
      sortOrder: data.sortOrder !== undefined ? data.sortOrder : existing[0].sortOrder,
      isActive: data.isActive !== undefined ? Number(Boolean(data.isActive)) : existing[0].isActive,
      updatedAt: now,
    };

    await db.update(schema.categories).set(updatedData).where(eq(schema.categories.id, id));
    await logAudit('UPDATE', 'category', id, `Categoría actualizada: ${data.name}`, req);

    return res.json({ success: true, message: 'Categoría actualizada exitosamente', data: { id, ...updatedData } });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/categories/:id - Admin delete
router.delete('/:id', requireAuth, requireAdmin, async (req: Request, res: Response, next) => {
  try {
    const { id } = req.params;

    // Verify if any products are associated
    const associatedProducts = await db.select().from(schema.products).where(eq(schema.products.categoryId, id));
    if (associatedProducts.length > 0) {
      return res.status(400).json({
        success: false,
        message: `No se puede eliminar la categoría porque tiene ${associatedProducts.length} producto(s) asociado(s). Reasigne o elimine primero los productos.`,
      });
    }

    await db.delete(schema.categories).where(eq(schema.categories.id, id));
    await logAudit('DELETE', 'category', id, `Categoría eliminada: ${id}`, req);

    return res.json({ success: true, message: 'Categoría eliminada exitosamente' });
  } catch (error) {
    next(error);
  }
});

export default router;
