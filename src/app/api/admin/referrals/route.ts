// Admin → Referral partners: every partner with their referrals; approve, pause, add, edit and delete
// partners, and set each referral's stage and reward.
import { prisma } from '@/lib/db';
import { ok, fail } from '@/lib/api';
import { hashPassword, requireStaff } from '@/lib/auth';
import crypto from 'crypto';
import { allProfiles, clean, createProfile, getProfile, KEY, partnerRow, publicUser, referralsOf, saveProfile, summary, validEmail, type PartnerStatus, type RewardStatus } from '@/lib/referral';

export const dynamic = 'force-dynamic';

const STATUSES: PartnerStatus[] = ['pending', 'active', 'suspended'];
const REWARDS: RewardStatus[] = ['none', 'pending', 'eligible', 'approved', 'paid'];
const LEAD_STATUS = ['new', 'contacted', 'qualified', 'converted', 'closed'];

export async function GET() {
  if (!(await requireStaff())) return fail('Unauthorized', 401);
  const profiles = await allProfiles();
  const users = await prisma.user.findMany({ where: { id: { in: profiles.map((x) => x.userId) } } });
  const byId = new Map(users.map((u) => [u.id, u]));
  const partners = [];
  for (const { userId, p } of profiles) {
    const u = byId.get(userId);
    if (!u) continue;
    const leads = await referralsOf(p.code);
    const rows = leads.map((l) => ({ ...partnerRow(l, p), client: l.name, phone: l.phone || '', email: l.email || '', leadStatus: l.status, message: l.message || '' }));
    partners.push({ ...publicUser(u), profile: { ...p, rewards: undefined }, kpis: summary(rows), referrals: rows });
  }
  partners.sort((a, b) => (a.profile.status === 'pending' ? -1 : 0) - (b.profile.status === 'pending' ? -1 : 0) || b.profile.createdAt.localeCompare(a.profile.createdAt));
  return ok({ partners });
}

export async function POST(req: Request) {
  if (!(await requireStaff())) return fail('Unauthorized', 401);
  let b: Record<string, any> = {};
  try {
    b = await req.json();
  } catch {
    return fail('Invalid request');
  }
  const action = clean(b.action, 30);
  const id = clean(b.id, 40);

  if (action === 'addPartner') {
    const name = clean(b.name, 100), email = clean(b.email, 160).toLowerCase(), phone = clean(b.phone, 40);
    if (!name || !validEmail(email)) return fail('Name and a valid email are needed');
    const pass = String(b.password || '');
    if (pass && pass.length < 8) return fail('The password needs at least 8 characters');
    let user = await prisma.user.findUnique({ where: { email } });
    if (user && (await getProfile(user.id))) return fail('This email is already a partner');
    if (!user) {
      user = await prisma.user.create({ data: { name, email, phone: phone || null, role: 'PARTNER', passwordHash: await hashPassword(pass || crypto.randomBytes(24).toString('hex')) } });
    }
    const status = STATUSES.includes(b.status) ? b.status : 'active';
    await createProfile(user.id, { type: b.type === 'Company' ? 'Company' : 'Individual', company: clean(b.company, 120), country: clean(b.country, 80), city: clean(b.city, 80), profession: clean(b.profession, 80), adminNote: clean(b.adminNote, 2000) }, status);
    return ok({ ok: true, id: user.id });
  }

  const p = id ? await getProfile(id) : null;
  if (!p) return fail('Partner not found', 404);

  if (action === 'updatePartner') {
    const status = STATUSES.includes(b.status) ? (b.status as PartnerStatus) : p.status;
    const next = { ...p, status, company: b.company !== undefined ? clean(b.company, 120) : p.company, payout: b.payout !== undefined ? clean(b.payout, 500) : p.payout, adminNote: b.adminNote !== undefined ? clean(b.adminNote, 2000) : p.adminNote };
    await saveProfile(id, next);
    const data: Record<string, any> = {};
    if (b.name) data.name = clean(b.name, 100);
    if (b.phone !== undefined) data.phone = clean(b.phone, 40) || null;
    if (b.password) {
      if (String(b.password).length < 8) return fail('The password needs at least 8 characters');
      data.passwordHash = await hashPassword(String(b.password).slice(0, 200));
    }
    if (Object.keys(data).length) await prisma.user.update({ where: { id }, data });
    return ok({ ok: true });
  }

  if (action === 'deletePartner') {
    // the partner's referrals stay in Enquiries; the login is removed unless the person is also a client or staff
    await prisma.setting.delete({ where: { key: KEY + id } }).catch(() => null);
    const u = await prisma.user.findUnique({ where: { id }, include: { _count: { select: { applications: true } } } });
    if (u && u.role === 'PARTNER' && !u._count.applications) await prisma.user.delete({ where: { id } }).catch(() => null);
    else if (u && u.role === 'PARTNER') await prisma.user.update({ where: { id }, data: { role: 'CUSTOMER' } });
    return ok({ ok: true });
  }

  if (action === 'addReferral') {
    const name = clean(b.name, 100), phone = clean(b.phone, 40);
    if (!name || !phone) return fail('Client name and mobile are needed');
    await prisma.lead.create({ data: { name, phone, email: clean(b.email, 160).toLowerCase() || null, service: clean(b.service, 120) || null, message: `Added by the team for partner ${p.code}` + (b.notes ? `\n${clean(b.notes, 2000)}` : ''), source: 'referral:' + p.code } });
    return ok({ ok: true });
  }

  const leadId = clean(b.leadId, 40);
  if (action === 'updateReferral') {
    if (b.leadStatus && LEAD_STATUS.includes(b.leadStatus)) await prisma.lead.update({ where: { id: leadId }, data: { status: b.leadStatus } });
    const rewards = { ...(p.rewards || {}) };
    const amount = Math.max(0, Math.round(Number(b.reward) || 0));
    rewards[leadId] = { amount, status: REWARDS.includes(b.rewardStatus) ? b.rewardStatus : rewards[leadId]?.status || 'none' };
    await saveProfile(id, { ...p, rewards });
    return ok({ ok: true });
  }

  if (action === 'deleteReferral') {
    const l = await prisma.lead.findUnique({ where: { id: leadId } });
    if (!l) return fail('Referral not found', 404);
    if (l.source === 'referral:' + p.code) await prisma.lead.delete({ where: { id: leadId } });
    else await prisma.lead.update({ where: { id: leadId }, data: { message: (l.message || '').split(p.code).join('') } }); // a website enquiry: only unlink it
    const rewards = { ...(p.rewards || {}) };
    delete rewards[leadId];
    await saveProfile(id, { ...p, rewards });
    return ok({ ok: true });
  }

  return fail('Unknown action');
}
