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
  rewards?: Record<string, { amount?: number; status?: RewardStatus; paidRef?: string; paidAt?: string }>;
  /** how this partner earns: a commission from us, or they buy at a partner rate and pay us */
  model?: 'commission' | 'partner-rate';
  /** per-partner amounts that replace the programme defaults, by service name */
  rates?: Record<string, number>;
  /** where we send this partner's commission */
  payoutMethod?: PayoutMethod;
  /** private identity / company documents uploaded at registration */
  docs?: { label: string; path: string; name: string; at: string }[];
  /** the written agreement: draft → sent → signed */
  agreement?: { template: 'Individual' | 'Corporate'; status: 'draft' | 'sent' | 'signed'; ref?: string; signedAt?: string; note?: string };
  /** optional partner logo (public image); shown on the website only when the team turns logoShow on */
  logo?: string;
  logoShow?: boolean;
  /** the website "Our partners" entry made from this logo */
  partnerId?: string;
  /** money between us: payouts we sent, payments the partner made to us */
  ledger?: LedgerEntry[];
};
export type PayoutMethod = { kind: 'bank' | 'wallet'; accountName?: string; bank?: string; iban?: string; swift?: string; currency?: string; wallet?: string; updatedAt?: string };
export type LedgerEntry = { id: string; kind: 'payout' | 'receipt'; amount: number; method: string; ref: string; date: string; note?: string; leadIds?: string[] };

/** Programme settings (Admin → Referral partners → Programme settings) */
export type RefService = {
  name: string;
  /** fixed commission we pay per completed client (0 = use the percentage, or to be agreed) */
  commission: number;
  /** partner price: what a partner on the partner-rate model pays us */
  partnerRate: number;
  /** what the client pays for this service (shown to partners when "show client prices" is on) */
  customerPrice?: number;
  /** commission as a percentage of the client price, used when no fixed commission is set */
  percent?: number;
};
export type RefSettings = {
  services: RefService[];
  settleDays: number;
  currency: string;
  ourBank: { accountName: string; bank: string; iban: string; swift: string };
  terms: string;
  /** new partners can sign up on the website */
  open?: boolean;
  /** new partners are active at once (otherwise they wait for the team's review) */
  autoApprove?: boolean;
  /** how new partners earn until the team changes it */
  defaultModel?: 'commission' | 'partner-rate';
  /** commission is paid out once the partner's balance reaches this amount (0 = any amount) */
  minPayout?: number;
  /** discount for clients sent by a partner (0 = none) */
  discount?: number;
  discountType?: 'amount' | 'percent';
  /** partners see what the client pays for each service */
  showPrices?: boolean;
  /** message at the top of every partner's dashboard */
  welcome?: string;
};
const SETTINGS_KEY = 'ref.settings';
export const DEFAULT_SETTINGS: RefSettings = {
  // the commission schedule of Brightlink's own corporate partner agreement; every figure can be changed in Admin
  services: [
    { name: 'Golden Visa · VIP (1–2 applicants)', commission: 1000, partnerRate: 0 },
    { name: 'Golden Visa · Standard (1–2 applicants)', commission: 500, partnerRate: 0 },
    { name: 'Golden Visa · VIP (4+ applicants)', commission: 2000, partnerRate: 0 },
    { name: 'Golden Visa · Standard (4+ applicants)', commission: 1000, partnerRate: 0 },
  ],
  settleDays: 3,
  currency: 'AED',
  ourBank: { accountName: '', bank: '', iban: '', swift: '' },
  terms: 'Commission is earned after successful processing and full payment by the client, and released within the settlement days.',
  open: true,
  autoApprove: false,
  defaultModel: 'commission',
  minPayout: 0,
  discount: 0,
  discountType: 'amount',
  showPrices: false,
  welcome: '',
};
export async function getSettings(): Promise<RefSettings> {
  const row = await prisma.setting.findUnique({ where: { key: SETTINGS_KEY } }).catch(() => null);
  if (!row) return DEFAULT_SETTINGS;
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(row.value) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}
export async function saveSettings(s: RefSettings) {
  const value = JSON.stringify(s);
  await prisma.setting.upsert({ where: { key: SETTINGS_KEY }, update: { value }, create: { key: SETTINGS_KEY, value } });
}
/** the agreed amount for a service: the partner's own rate first, then the programme default (0 = to be agreed) */
export function rateFor(p: Profile, st: RefSettings, service: string | null | undefined, kind: 'commission' | 'partnerRate' = 'commission') {
  const name = (service || '').trim().toLowerCase();
  if (!name) return 0;
  const own = Object.entries(p.rates || {}).find(([k]) => k.toLowerCase() === name);
  if (own && kind === 'commission') return own[1];
  const svc = st.services.find((x) => x.name.toLowerCase() === name);
  if (!svc) return 0;
  if (kind === 'commission' && !svc.commission && svc.percent && svc.customerPrice) return Math.round((svc.customerPrice * svc.percent) / 100);
  return svc[kind] || 0;
}
export const ledgerId = () => 'BL-' + Date.now().toString(36).toUpperCase() + '-' + crypto.randomBytes(2).toString('hex').toUpperCase();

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
export function partnerRow(l: Lead, p: Profile, st?: RefSettings) {
  const rw = p.rewards?.[l.id] || {};
  const rs: RewardStatus = rw.status || (l.status === 'converted' ? 'pending' : 'none');
  // a completed referral without an amount set by the team takes the agreed rate for its service
  const auto = st && p.model !== 'partner-rate' ? rateFor(p, st, l.service) : 0;
  const due = st && p.model === 'partner-rate' ? rateFor(p, st, l.service, 'partnerRate') : 0;
  return {
    id: l.id,
    ref: refNo(l),
    service: l.service || '—',
    client: initials(l.name),
    stage: stageOf(l.status),
    stageKey: l.status === 'converted' ? 'ok' : l.status === 'new' ? 'new' : l.status === 'closed' ? 'off' : 'run',
    reward: rw.amount || (l.status === 'converted' ? auto : 0),
    rewardStatus: rs,
    paidRef: rw.paidRef || '',
    due,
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
