import 'server-only';
// Referral partners. A partner is a user with the PARTNER role; the partner details (code, status, company,
// rewards) are kept in one setting per partner ("ref.p.<user id>"), and each referral is an enquiry (Lead)
// whose source is "referral:<code>", so the team works it like any other enquiry. No new database tables.
import crypto from 'crypto';
import type { Lead, User } from '@prisma/client';
import { prisma } from '@/lib/db';

export const KEY = 'ref.p.';
export type RewardStatus = 'none' | 'pending' | 'eligible' | 'approved' | 'paid';
export type PartnerStatus = 'pending' | 'active' | 'suspended';
export type Profile = {
  code: string;
  status: PartnerStatus;
  type: 'Individual' | 'Company';
  company?: string;
  website?: string;
  designation?: string;
  licence?: string;
  country?: string;
  city?: string;
  profession?: string;
  services?: string[];
  volume?: string;
  comm?: string;
  source?: string;
  notes?: string;
  payout?: string;
  adminNote?: string;
  agreedAt?: string;
  createdAt: string;
  rewards?: Record<string, { amount?: number; status?: RewardStatus }>;
};

export const clean = (v: unknown, max = 300) => String(v ?? '').trim().slice(0, max);
export const validEmail = (e: string) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e);

export async function getProfile(userId: string): Promise<Profile | null> {
  const row = await prisma.setting.findUnique({ where: { key: KEY + userId } }).catch(() => null);
  if (!row) return null;
  try {
    return JSON.parse(row.value) as Profile;
  } catch {
    return null;
  }
}
export async function saveProfile(userId: string, p: Profile) {
  const value = JSON.stringify(p);
  await prisma.setting.upsert({ where: { key: KEY + userId }, update: { value }, create: { key: KEY + userId, value } });
}
export async function allProfiles(): Promise<{ userId: string; p: Profile }[]> {
  const rows = await prisma.setting.findMany({ where: { key: { startsWith: KEY } } });
  const out: { userId: string; p: Profile }[] = [];
  for (const r of rows) {
    try {
      out.push({ userId: r.key.slice(KEY.length), p: JSON.parse(r.value) });
    } catch {
      /* skip a broken entry */
    }
  }
  return out;
}

export async function newCode() {
  const used = new Set((await allProfiles()).map((x) => x.p.code));
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (;;) {
    const c = 'BLP-' + Array.from(crypto.randomBytes(5), (b) => abc[b % abc.length]).join('');
    if (!used.has(c)) return c;
  }
}

/** a new partner profile for a user (registration, or an admin adding one) */
export async function createProfile(userId: string, data: Partial<Profile>, status: PartnerStatus = 'pending') {
  const p: Profile = { type: 'Individual', ...data, code: await newCode(), status, createdAt: new Date().toISOString(), rewards: {} };
  await saveProfile(userId, p);
  return p;
}

/** enquiries linked to a partner: sent from the partner dashboard, or a website enquiry that mentions the code */
export function referralsOf(code: string) {
  return prisma.lead.findMany({
    where: { OR: [{ source: 'referral:' + code }, { message: { contains: code } }] },
    orderBy: { createdAt: 'desc' },
    take: 500,
  });
}

const STAGE: Record<string, string> = { new: 'New enquiry', contacted: 'In progress', qualified: 'In progress', converted: 'Completed', closed: 'Closed' };
export function stageOf(status: string) {
  return STAGE[status] || 'In progress';
}
export const refNo = (l: Pick<Lead, 'id' | 'createdAt'>) => 'REF-' + l.createdAt.toISOString().slice(2, 10).replace(/-/g, '') + '-' + l.id.slice(-4).toUpperCase();
const initials = (name: string) => {
  const parts = name.trim().split(/\s+/);
  return parts.length > 1 ? parts[0][0].toUpperCase() + '. ' + parts.slice(1).join(' ') : name;
};

/** what the partner sees for each referral (no notes of the team) */
export function partnerRow(l: Lead, p: Profile) {
  const rw = p.rewards?.[l.id] || {};
  const rs: RewardStatus = rw.status || (l.status === 'converted' ? 'pending' : 'none');
  return {
    id: l.id,
    ref: refNo(l),
    service: l.service || '—',
    client: initials(l.name),
    stage: stageOf(l.status),
    stageKey: l.status === 'converted' ? 'ok' : l.status === 'new' ? 'new' : l.status === 'closed' ? 'off' : 'run',
    reward: rw.amount || 0,
    rewardStatus: rs,
    createdAt: l.createdAt.toISOString(),
  };
}

export function summary(rows: ReturnType<typeof partnerRow>[]) {
  const done = rows.filter((r) => r.stageKey === 'ok').length;
  const earned = rows.filter((r) => r.rewardStatus === 'paid').reduce((s, r) => s + r.reward, 0);
  const pending = rows.filter((r) => ['pending', 'eligible', 'approved'].includes(r.rewardStatus)).reduce((s, r) => s + r.reward, 0);
  return { total: rows.length, done, earned, pending };
}

export function publicUser(u: Pick<User, 'id' | 'name' | 'email' | 'phone' | 'active' | 'lastLoginAt' | 'createdAt'>) {
  return { id: u.id, name: u.name, email: u.email, phone: u.phone || '', active: u.active, lastLoginAt: u.lastLoginAt?.toISOString() || null, createdAt: u.createdAt.toISOString() };
}
