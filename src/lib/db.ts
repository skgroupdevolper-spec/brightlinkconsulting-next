import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

/** A SQLite file set to a folder the app cannot write to (e.g. /data on a fresh hosting) -> the file next to the app */
function usableUrl(u: string | undefined) {
  if (!u || !u.startsWith('file:')) return u;
  const f = u.slice(5).split('?')[0];
  if (!path.isAbsolute(f)) return u;
  try {
    fs.accessSync(path.dirname(f), fs.constants.W_OK);
    return u;
  } catch {
    return 'file:./data.db';
  }
}

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    // Vercel/Neon integrations may only provide POSTGRES_* variables
    datasourceUrl: usableUrl(process.env.DATABASE_URL) || process.env.POSTGRES_PRISMA_URL || process.env.POSTGRES_URL || undefined,
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export default prisma;
