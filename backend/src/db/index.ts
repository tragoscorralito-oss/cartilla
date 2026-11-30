import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import * as schema from './schema.js';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

dotenv.config();

// Determine directory whether running from root, src, dist or backend
const candidateDataDirs = [
  path.resolve(process.cwd(), 'backend/data'),
  path.resolve(process.cwd(), 'data'),
];
const defaultDbPath = candidateDataDirs.find((d) => fs.existsSync(d)) || candidateDataDirs[0];
if (!fs.existsSync(defaultDbPath)) {
  fs.mkdirSync(defaultDbPath, { recursive: true });
}

const dbUrl = process.env.TURSO_DATABASE_URL || `file:${path.join(defaultDbPath, 'corralito.db')}`;
const authToken = process.env.TURSO_AUTH_TOKEN || undefined;

export const client = createClient({
  url: dbUrl,
  authToken: authToken,
});

export const db = drizzle(client, { schema });
