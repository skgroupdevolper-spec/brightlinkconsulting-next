// Public list of partner logos for the "Our partners" strip on the website (active entries with a logo).
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const rows = await prisma.partner.findMany({ where: { active: true, logo: { not: null } }, orderBy: [{ order: 'asc' }, { createdAt: 'asc' }], select: { name: true, logo: true, url: true } });
    return NextResponse.json({ partners: rows.filter((r) => r.logo) }, { headers: { 'Cache-Control': 'public, max-age=300' } });
  } catch {
    return NextResponse.json({ partners: [] });
  }
}
