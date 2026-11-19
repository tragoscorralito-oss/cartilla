import { db } from '../db/index.js';
import * as schema from '../db/schema.js';

export async function createNotification(
  type: string,
  title: string,
  message: string,
  link?: string,
  metadata?: any
) {
  try {
    const id = `notif-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const now = new Date().toISOString();
    await db.insert(schema.notifications).values({
      id,
      type,
      title,
      message,
      link: link || null,
      isRead: 0,
      metadata: metadata ? JSON.stringify(metadata) : null,
      createdAt: now,
    });
  } catch (error) {
    console.error('Error al registrar notificación:', error);
  }
}
