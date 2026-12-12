// Partner logo (optional): the partner uploads or removes it from the registration form or the dashboard.
// It appears on the website only after the team turns on "Show on website" in Admin → Referral partners.
import { ok, fail, rateLimit } from '@/lib/api';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { savePublicFile } from '@/lib/upload';
import { getProfile, saveProfile } from '@/lib/referral';
import { notifyAdmin } from '@/lib/mail';

export const dynamic = 'force-dynamic';
const IMG = /^image\/(png|jpe?g|webp)$/;

export async function POST(req: Request) {
  const u = await getCurrentUser();
  if (!u) return fail('Please log in again.', 401);
  const p = await getProfile(u.id);
  if (!p) return fail('Partner account not found.', 404);
  if (!rateLimit('reflogo:' + u.id, 15, 60 * 60_000)) return fail('Too many uploads. Please try again later.', 429);
  let fd: FormData;
  try {
    fd = await req.formData();
  } catch {
    return fail('Invalid upload');
  }
  const f = fd.get('logo');
  if (!f || typeof f === 'string' || !f.size) return fail('Please choose your logo image.');
  if (!IMG.test(f.type)) return fail('Please use a PNG, JPG or WEBP image.');
  if (f.size > 2 * 1024 * 1024) return fail('The logo must be 2 MB or smaller.');
  let url: string;
  try {
    url = (await savePublicFile(f)).url;
  } catch (e) {
    return fail((e as Error).message);
  }
  await saveProfile(u.id, { ...p, logo: url });
  // a logo already shown on the website is replaced there too
  if (p.partnerId) await prisma.partner.update({ where: { id: p.partnerId }, data: { logo: url } }).catch(() => null);
  notifyAdmin(`Partner logo: ${u.name} (${p.code})`, `<p>${u.name} uploaded a logo.</p><p>To show it in "Our partners" on the website, open Admin → Referral partners and turn on "Show logo on website".</p>`, undefined, 'accounts');
  return ok({ ok: true, logo: url });
}

export async function DELETE() {
  const u = await getCurrentUser();
  if (!u) return fail('Please log in again.', 401);
  const p = await getProfile(u.id);
  if (!p) return fail('Partner account not found.', 404);
  if (p.partnerId) await prisma.partner.update({ where: { id: p.partnerId }, data: { active: false } }).catch(() => null);
  await saveProfile(u.id, { ...p, logo: undefined, logoShow: false });
  return ok({ ok: true });
}
