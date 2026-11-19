import { Request } from 'express';
import { db } from '../db/index.js';
import * as schema from '../db/schema.js';
import { AuthenticatedRequest } from './auth.js';

export async function logAudit(
  action: string,
  entityType: string,
  entityId: string,
  details: string,
  req?: Request | AuthenticatedRequest
) {
  try {
    const id = `audit-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const userId = (req as AuthenticatedRequest)?.user?.id || 'system';
    const ipAddress = req?.ip || req?.socket?.remoteAddress || 'unknown';

    await db.insert(schema.auditLogs).values({
      id,
      userId,
      action,
      entityType,
      entityId,
      details,
      ipAddress,
      createdAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error registrando auditoría:', error);
  }
}
