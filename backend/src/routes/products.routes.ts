import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { db } from '../db/index.js';
import * as schema from '../db/schema.js';
import { eq, desc, asc, like, and } from 'drizzle-orm';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { logAudit } from '../middleware/audit.js';

const router = Router();

const productSchema = z.object({
  name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
  slug: z.string().optional(),
  description: z.string().min(5, 'La descripción debe tener al menos 5 caracteres'),
  imageUrl: z.string().min(1, 'La imagen es obligatoria'),
  price: z.number().positive('El precio debe ser un número positivo'),
  categoryId: z.string().min(1, 'La categoría es obligatoria'),
  isAvailable: z.boolean().or(z.number()).optional(),
  isActive: z.boolean().or(z.number()).optional(),
  tags: z.array(z.string()).or(z.string()).optional(),
  ingredients: z.string().optional(),
});

// GET /api/products - Public list with rich filtering & sorting
router.get('/', async (req: Request, res: Response, next) => {
  try {
    const { category, search, sort, tag, all } = req.query;
    const includeInactive = all === 'true';

    let prods = await db.select().from(schema.products);

    // Filter by active unless requested by admin
    if (!includeInactive) {
      prods = prods.filter(p => p.isActive === 1);
    }

    // Filter by category
    if (category && typeof category === 'string' && category !== 'all') {
      prods = prods.filter(p => p.categoryId === category);
    }

    // Filter by search text
    if (search && typeof search === 'string' && search.trim() !== '') {
      const q = search.toLowerCase().trim();
      prods = prods.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.ingredients && p.ingredients.toLowerCase().includes(q))
      );
    }

    // Filter by tag
    if (tag && typeof tag === 'string') {
      prods = prods.filter(p => {
        if (!p.tags) return false;
        try {
          const tagsArray = JSON.parse(p.tags);
          return Array.isArray(tagsArray) && tagsArray.includes(tag);
        } catch {
          return p.tags.includes(tag);
        }
      });
    }

    // Sorting
    if (sort === 'price_asc') {
      prods.sort((a, b) => a.price - b.price);
    } else if (sort === 'price_desc') {
      prods.sort((a, b) => b.price - a.price);
    } else if (sort === 'popular') {
      // Prioritize tags with "Más vendido"
      prods.sort((a, b) => {
        const aPop = a.tags?.includes('Más vendido') ? 1 : 0;
        const bPop = b.tags?.includes('Más vendido') ? 1 : 0;
        return bPop - aPop;
      });
    } else if (sort === 'newest') {
      prods.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    return res.json({ success: true, count: prods.length, data: prods });
  } catch (error) {
    next(error);
  }
});

// GET /api/products/:id - Single product
router.get('/:id', async (req: Request, res: Response, next) => {
  try {
    const { id } = req.params;
    const prods = await db.select().from(schema.products).where(eq(schema.products.id, id)).limit(1);

    if (prods.length === 0) {
      return res.status(404).json({ success: false, message: 'Producto no encontrado' });
    }

    return res.json({ success: true, data: prods[0] });
  } catch (error) {
    next(error);
  }
});

// POST /api/products - Admin create
router.post('/', requireAuth, requireAdmin, async (req: Request, res: Response, next) => {
  try {
    const data = productSchema.parse(req.body);
    const id = `prod-${Date.now()}`;
    const slug = data.slug || data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const now = new Date().toISOString();

    const tagsString = Array.isArray(data.tags)
      ? JSON.stringify(data.tags)
      : typeof data.tags === 'string'
      ? data.tags
      : JSON.stringify([]);

    const newProduct = {
      id,
      name: data.name,
      slug,
      description: data.description,
      imageUrl: data.imageUrl,
      price: data.price,
      categoryId: data.categoryId,
      isAvailable: data.isAvailable === undefined ? 1 : Number(Boolean(data.isAvailable)),
      isActive: data.isActive === undefined ? 1 : Number(Boolean(data.isActive)),
      tags: tagsString,
      ingredients: data.ingredients || '',
      createdAt: now,
      updatedAt: now,
    };

    await db.insert(schema.products).values(newProduct);
    await logAudit('CREATE', 'product', id, `Producto creado: ${data.name} ($${data.price})`, req);

    return res.status(201).json({ success: true, message: 'Producto creado exitosamente', data: newProduct });
  } catch (error) {
    next(error);
  }
});

// PUT /api/products/:id - Admin update
router.put('/:id', requireAuth, requireAdmin, async (req: Request, res: Response, next) => {
  try {
    const { id } = req.params;
    const data = productSchema.parse(req.body);
    const now = new Date().toISOString();

    const existing = await db.select().from(schema.products).where(eq(schema.products.id, id)).limit(1);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Producto no encontrado' });
    }

    const tagsString = Array.isArray(data.tags)
      ? JSON.stringify(data.tags)
      : typeof data.tags === 'string'
      ? data.tags
      : existing[0].tags;

    const updatedData = {
      name: data.name,
      slug: data.slug || data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      description: data.description,
      imageUrl: data.imageUrl,
      price: data.price,
      categoryId: data.categoryId,
      isAvailable: data.isAvailable !== undefined ? Number(Boolean(data.isAvailable)) : existing[0].isAvailable,
      isActive: data.isActive !== undefined ? Number(Boolean(data.isActive)) : existing[0].isActive,
      tags: tagsString,
      ingredients: data.ingredients !== undefined ? data.ingredients : existing[0].ingredients,
      updatedAt: now,
    };

    await db.update(schema.products).set(updatedData).where(eq(schema.products.id, id));
    await logAudit('UPDATE', 'product', id, `Producto actualizado: ${data.name} ($${data.price})`, req);

    return res.json({ success: true, message: 'Producto actualizado con éxito', data: { id, ...updatedData } });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/products/:id/toggle-active
router.patch('/:id/toggle-active', requireAuth, requireAdmin, async (req: Request, res: Response, next) => {
  try {
    const { id } = req.params;
    const existing = await db.select().from(schema.products).where(eq(schema.products.id, id)).limit(1);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Producto no encontrado' });
    }

    const newActive = existing[0].isActive === 1 ? 0 : 1;
    await db.update(schema.products).set({ isActive: newActive, updatedAt: new Date().toISOString() }).where(eq(schema.products.id, id));
    await logAudit('TOGGLE_ACTIVE', 'product', id, `Estado activo cambiado a ${newActive}`, req);

    return res.json({ success: true, message: `Producto ${newActive ? 'activado' : 'desactivado'} con éxito`, isActive: newActive });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/products/:id/toggle-available
router.patch('/:id/toggle-available', requireAuth, requireAdmin, async (req: Request, res: Response, next) => {
  try {
    const { id } = req.params;
    const existing = await db.select().from(schema.products).where(eq(schema.products.id, id)).limit(1);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Producto no encontrado' });
    }

    const newAvailable = existing[0].isAvailable === 1 ? 0 : 1;
    await db.update(schema.products).set({ isAvailable: newAvailable, updatedAt: new Date().toISOString() }).where(eq(schema.products.id, id));
    await logAudit('TOGGLE_AVAILABLE', 'product', id, `Disponibilidad cambiada a ${newAvailable}`, req);

    return res.json({ success: true, message: `Disponibilidad cambiada a ${newAvailable ? 'Disponible' : 'Sin stock'}`, isAvailable: newAvailable });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/products/:id - Soft delete (deactivate) or delete
router.delete('/:id', requireAuth, requireAdmin, async (req: Request, res: Response, next) => {
  try {
    const { id } = req.params;
    // Prefer soft delete to preserve commercial history as required in section 6.3:
    // "Preferir desactivación lógica para conservar el historial comercial."
    await db.update(schema.products).set({ isActive: 0, updatedAt: new Date().toISOString() }).where(eq(schema.products.id, id));
    await logAudit('DELETE_LOGICAL', 'product', id, `Producto desactivado lógicamente`, req);

    return res.json({ success: true, message: 'Producto desactivado exitosamente (conservando historial de pedidos)' });
  } catch (error) {
    next(error);
  }
});

export default router;
