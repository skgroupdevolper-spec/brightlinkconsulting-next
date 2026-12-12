// Referral partner documents (passport, Emirates ID, trade licence…): uploaded after registration from the
// partner's own session, stored privately; only the team can open them (Admin → Referral partners).
import { ok, fail, rateLimit } from '@/lib/api';
import { getCurrentUser } from '@/lib/auth';
import { savePrivateFile } from '@/lib/upload';
import { clean, getProfile, saveProfile } from '@/lib/referral';
import { notifyAdmin } from '@/lib/mail';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const u = await getCurrentUser();
  if (!u) return fail('Please log in again.', 401);
  const p = await getProfile(u.id);
  if (!p) return fail('Partner account not found.', 404);
  if (!rateLimit('refdocs:' + u.id, 30, 60 * 60_000)) return fail('Too many uploads. Please try again later.', 429);
  let fd: FormData;
  try {
    fd = await req.formData();
  } catch {
    return fail('Invalid upload');
  }
  const docs = [...(p.docs || [])];
  const added: string[] = [];
  for (const [k, v] of fd.entries()) {
    if (typeof v === 'string' || !v.size) continue;
    if (docs.length >= 20) break;
    try {
      const f = await savePrivateFile(v, 'referral-' + p.code);
      const label = clean(k, 80) || 'Document';
      docs.push({ label, path: f.path, name: clean(v.name, 120), at: new Date().toISOString() });
      added.push(label);
    } catch (e) {
      return fail((e as Error).message);
    }
  }
  if (!added.length) return fail('Please choose a file to upload.');
  await saveProfile(u.id, { ...p, docs });
  notifyAdmin(`Partner documents: ${u.name} (${p.code})`, `<p>${u.name} uploaded: ${added.join(', ')}.</p><p>Open them in Admin → Referral partners.</p>`, undefined, 'accounts');
  return ok({ ok: true, count: added.length });
}
