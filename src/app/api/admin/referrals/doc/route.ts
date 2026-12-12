// A referral partner's private document, for the team only: /api/admin/referrals/doc?id=<user id>&i=<index>
import { requireStaff } from '@/lib/auth';
import { getProfile } from '@/lib/referral';
import { readStored, MIME } from '@/lib/upload';
import path from 'path';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  if (!(await requireStaff())) return new Response('Unauthorized', { status: 401 });
  const u = new URL(req.url);
  const p = await getProfile(String(u.searchParams.get('id') || ''));
  const d = p?.docs?.[Number(u.searchParams.get('i'))];
  if (!d) return new Response('Not found', { status: 404 });
  const data = await readStored(d.path);
  if (!data) return new Response('Not found', { status: 404 });
  const ext = path.extname(d.path).toLowerCase();
  return new Response(new Uint8Array(data), {
    headers: { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Content-Disposition': `inline; filename="${encodeURIComponent(d.name || 'document' + ext)}"`, 'Cache-Control': 'private, no-store' },
  });
}
