import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { db } from '../db/index.js';
import * as schema from '../db/schema.js';
import { eq, desc, and } from 'drizzle-orm';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { logAudit } from '../middleware/audit.js';
import { createNotification } from '../services/notifications.js';

const router = Router();

const eventRequestSchema = z.object({
  name: z.string().min(2, 'El nombre es obligatorio'),
  phone: z.string().min(6, 'El teléfono es obligatorio'),
  email: z.string().email('Email inválido'),
  eventType: z.string().min(2, 'El tipo de evento es obligatorio'),
  eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato de fecha inválido (YYYY-MM-DD)'),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, 'Formato de hora inválido (HH:mm)'),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, 'Formato de hora inválido (HH:mm)'),
  location: z.string().min(3, 'La ubicación es obligatoria'),
  guestsCount: z.number().int().positive('La cantidad de invitados debe ser mayor a 0'),
  serviceType: z.string().min(2, 'El tipo de servicio es obligatorio'),
  notes: z.string().optional(),
});

// POST /api/events/request - Public Event Request Submission
router.post('/request', async (req: Request, res: Response, next) => {
  try {
    const data = eventRequestSchema.parse(req.body);

    // Check if there are already confirmed events on this date
    const existingConfirmed = await db.select()
      .from(schema.eventReservations)
      .where(
        and(
          eq(schema.eventReservations.eventDate, data.eventDate),
          eq(schema.eventReservations.status, 'confirmed')
        )
      );

    const hasConflict = existingConfirmed.length > 0;

    const id = `req-${Date.now()}`;
    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const requestCode = `EVT-CORRALITO-${randomCode}`;
    const now = new Date().toISOString();

    const newRequest = {
      id,
      requestCode,
      name: data.name,
      phone: data.phone,
      email: data.email,
      eventType: data.eventType,
      eventDate: data.eventDate,
      startTime: data.startTime,
      endTime: data.endTime,
      location: data.location,
      guestsCount: data.guestsCount,
      serviceType: data.serviceType,
      notes: data.notes || '',
      status: 'nueva',
      createdAt: now,
      updatedAt: now,
    };

    await db.insert(schema.eventRequests).values(newRequest);

    // Notify admin
    await createNotification(
      'event_request_new',
      'Nueva solicitud de Barra para Evento',
      `${data.name} solicitó barra para ${data.eventType} (${data.guestsCount} personas) el ${data.eventDate}`,
      '/admin/eventos',
      { requestCode, id, eventDate: data.eventDate }
    );

    await logAudit('CREATE_EVENT_REQUEST', 'event_request', id, `Solicitud de barra: ${requestCode} para ${data.eventDate}`, req);

    return res.status(201).json({
      success: true,
      message: '¡Solicitud enviada con éxito! Nos comunicaremos con vos a la brevedad para enviarte la propuesta personalizada.',
      requestCode,
      hasConflictNotice: hasConflict ? 'Nota: La fecha seleccionada cuenta con alta demanda o reservas previas en revisión.' : null,
      data: newRequest,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/events/track/:requestCode - Public tracking of an event request
router.get('/track/:requestCode', async (req: Request, res: Response, next) => {
  try {
    const { requestCode } = req.params;
    const found = await db.select().from(schema.eventRequests).where(eq(schema.eventRequests.requestCode, requestCode.trim())).limit(1);

    if (found.length === 0) {
      return res.status(404).json({ success: false, message: 'Solicitud no encontrada. Verifique el código de reserva.' });
    }

    return res.json({ success: true, data: found[0] });
  } catch (error) {
    next(error);
  }
});

// GET /api/events/requests - Admin list of requests
router.get('/requests', requireAuth, requireAdmin, async (req: Request, res: Response, next) => {
  try {
    const { status } = req.query;
    let requests = await db.select().from(schema.eventRequests).orderBy(desc(schema.eventRequests.createdAt));

    if (status && typeof status === 'string' && status !== 'all') {
      requests = requests.filter(r => r.status === status);
    }

    return res.json({ success: true, count: requests.length, data: requests });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/events/requests/:id/status - Admin update status
router.patch('/requests/:id/status', requireAuth, requireAdmin, async (req: Request, res: Response, next) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;

    const existing = await db.select().from(schema.eventRequests).where(eq(schema.eventRequests.id, id)).limit(1);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Solicitud no encontrada' });
    }

    const updateData: any = { updatedAt: new Date().toISOString() };
    if (status) updateData.status = status;
    if (notes !== undefined) updateData.notes = notes;

    await db.update(schema.eventRequests).set(updateData).where(eq(schema.eventRequests.id, id));
    await logAudit('UPDATE_EVENT_STATUS', 'event_request', id, `Estado cambiado a ${status}`, req);

    return res.json({ success: true, message: 'Estado actualizado correctamente' });
  } catch (error) {
    next(error);
  }
});

// POST /api/events/requests/:id/confirm - Admin confirm reservation with conflict check
router.post('/requests/:id/confirm', requireAuth, requireAdmin, async (req: Request, res: Response, next) => {
  try {
    const { id } = req.params;
    const { notes } = req.body;

    const reqData = await db.select().from(schema.eventRequests).where(eq(schema.eventRequests.id, id)).limit(1);
    if (reqData.length === 0) {
      return res.status(404).json({ success: false, message: 'Solicitud no encontrada' });
    }

    const request = reqData[0];

    // Check for conflicting confirmed reservation on the exact date and overlapping time
    const existingReservations = await db.select()
      .from(schema.eventReservations)
      .where(
        and(
          eq(schema.eventReservations.eventDate, request.eventDate),
          eq(schema.eventReservations.status, 'confirmed')
        )
      );

    // Check time conflict if desired
    const conflict = existingReservations.find(res => {
      // Check if start/end times overlap
      return (request.startTime < res.endTime && request.endTime > res.startTime);
    });

    if (conflict && req.body.force !== true) {
      return res.status(409).json({
        success: false,
        conflict: true,
        message: `Existe un conflicto de agenda: Ya hay una reserva confirmada el ${request.eventDate} de ${conflict.startTime} a ${conflict.endTime} hs.`,
      });
    }

    const now = new Date().toISOString();
    const reservationId = `res-${Date.now()}`;

    // Insert reservation
    await db.insert(schema.eventReservations).values({
      id: reservationId,
      eventRequestId: request.id,
      eventDate: request.eventDate,
      startTime: request.startTime,
      endTime: request.endTime,
      status: 'confirmed',
      notes: notes || `Confirmado para ${request.name}`,
      confirmedAt: now,
      createdAt: now,
      updatedAt: now,
    });

    // Update request status
    await db.update(schema.eventRequests).set({
      status: 'confirmado',
      updatedAt: now,
    }).where(eq(schema.eventRequests.id, id));

    await createNotification(
      'reservation_confirmed',
      'Reserva de evento confirmada',
      `Evento de ${request.name} el ${request.eventDate} confirmado en la agenda.`,
      '/admin/agenda',
      { reservationId, eventDate: request.eventDate }
    );

    await logAudit('CONFIRM_EVENT', 'event_reservation', reservationId, `Reserva confirmada para ${request.name} el ${request.eventDate}`, req);

    return res.json({ success: true, message: '¡Evento confirmado y agendado con éxito!', reservationId });
  } catch (error) {
    next(error);
  }
});

// GET /api/events/calendar - Admin FullCalendar feed
router.get('/calendar', requireAuth, requireAdmin, async (req: Request, res: Response, next) => {
  try {
    // Get all reservations
    const reservations = await db.select().from(schema.eventReservations);
    const requests = await db.select().from(schema.eventRequests);

    const requestsMap = new Map(requests.map(r => [r.id, r]));

    // Format for FullCalendar
    const events = reservations.map(res => {
      const parentReq = requestsMap.get(res.eventRequestId);
      const isConfirmed = res.status === 'confirmed';

      return {
        id: res.id,
        title: parentReq ? `🍸 ${parentReq.eventType} - ${parentReq.name} (${parentReq.guestsCount}p)` : '🍸 Barra Confirmada',
        start: `${res.eventDate}T${res.startTime}:00`,
        end: `${res.eventDate}T${res.endTime}:00`,
        backgroundColor: isConfirmed ? '#9333ea' : '#4b5563', // Lilac/purple if confirmed
        borderColor: isConfirmed ? '#c084fc' : '#6b7280',
        textColor: '#ffffff',
        extendedProps: {
          reservationId: res.id,
          requestId: res.eventRequestId,
          customerName: parentReq?.name || 'Desconocido',
          customerPhone: parentReq?.phone || '',
          customerEmail: parentReq?.email || '',
          location: parentReq?.location || '',
          guestsCount: parentReq?.guestsCount || 0,
          serviceType: parentReq?.serviceType || '',
          status: res.status,
          notes: res.notes,
        },
      };
    });

    return res.json({ success: true, events });
  } catch (error) {
    next(error);
  }
});

export default router;
