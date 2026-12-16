// Admin → Referral partners: every partner with their referrals; approve, pause, add, edit and delete
// partners, and set each referral's stage and reward.
import { prisma } from '@/lib/db';
import { ok, fail } from '@/lib/api';
import { hashPassword, requireStaff } from '@/lib/auth';
import crypto from 'crypto';
import { allProfiles, clean, createProfile, getProfile, getSettings, KEY, ledgerId, partnerRow, publicUser, referralsOf, saveProfile, saveSettings, summary, validEmail, type PartnerStatus, type Profile, type RewardStatus } from '@/lib/referral';
import { sendMail } from '@/lib/mail';
import { emailHtml } from '@/lib/portal/notify';
import { siteUrl } from '@/lib/portal/files';

/** an email to the partner (never throws) */
async function tell(to: string, subject: string, text: string) {
  try {
    await sendMail({ to, subject, html: emailHtml(text, 'Brightlink partner team', 'Open my dashboard') });
  } catch (e) {
    console.error('[referral] email failed:', (e as Error).message);
  }
}
const money = (n: number, c = 'AED') => c + ' ' + (Math.round(n * 100) / 100).toLocaleString('en-AE', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
const amountOf = (v: unknown) => Math.round(Math.max(0, Number(v) || 0) * 100) / 100;

export const dynamic = 'force-dynamic';

const STATUSES: PartnerStatus[] = ['pending', 'active', 'suspended'];
const REWARDS: RewardStatus[] = ['none', 'pending', 'eligible', 'approved', 'paid'];
const LEAD_STATUS = ['new', 'contacted', 'qualified', 'converted', 'closed'];

export async function GET() {
  if (!(await requireStaff())) return fail('Unauthorized', 401);
  const profiles = await allProfiles();
  const st = await getSettings();
  const users = await prisma.user.findMany({ where: { id: { in: profiles.map((x) => x.userId) } } });
  const byId = new Map(users.map((u) => [u.id, u]));
  const partners = [];
  for (const { userId, p } of profiles) {
    const u = byId.get(userId);
    if (!u) continue;
    const leads = await referralsOf(p.code);
    const rows = leads.map((l) => ({ ...partnerRow(l, p, st), client: l.name, phone: l.phone || '', email: l.email || '', leadStatus: l.status, message: l.message || '' }));
    partners.push({ ...publicUser(u), profile: { ...p, rewards: undefined, docs: (p.docs || []).map((d, i) => ({ label: d.label, name: d.name, at: d.at, i })) }, kpis: summary(rows), referrals: rows });
  }
  partners.sort((a, b) => (a.profile.status === 'pending' ? -1 : 0) - (b.profile.status === 'pending' ? -1 : 0) || b.profile.createdAt.localeCompare(a.profile.createdAt));
  return ok({ partners, settings: st });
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

  if (action === 'saveSettings') {
    const s0 = b.settings || {};
    const services = (Array.isArray(s0.services) ? s0.services : [])
      .map((x: any) => ({ name: clean(x?.name, 120), commission: amountOf(x?.commission), partnerRate: amountOf(x?.partnerRate), customerPrice: amountOf(x?.customerPrice), percent: Math.min(100, Math.max(0, Number(x?.percent) || 0)) }))
      .filter((x: any) => x.name)
      .slice(0, 200);
    const bank = s0.ourBank || {};
    await saveSettings({
      services,
      settleDays: Math.min(90, Math.max(0, Math.round(Number(s0.settleDays) || 0))),
      currency: clean(s0.currency, 5) || 'AED',
      ourBank: { accountName: clean(bank.accountName, 120), bank: clean(bank.bank, 120), iban: clean(bank.iban, 40).replace(/\s+/g, '').toUpperCase(), swift: clean(bank.swift, 20).toUpperCase() },
      terms: clean(s0.terms, 3000),
      open: s0.open !== false,
      autoApprove: !!s0.autoApprove,
      defaultModel: s0.defaultModel === 'partner-rate' ? 'partner-rate' : 'commission',
      minPayout: amountOf(s0.minPayout),
      discount: amountOf(s0.discount),
      discountType: s0.discountType === 'percent' ? 'percent' : 'amount',
      showPrices: !!s0.showPrices,
      welcome: clean(s0.welcome, 1000),
    });
    return ok({ ok: true });
  }

  const p = id ? await getProfile(id) : null;
  if (!p) return fail('Partner not found', 404);
  const pu = await prisma.user.findUnique({ where: { id } });
  const st = await getSettings();
  const dash = `${siteUrl()}/referral/dashboard/`;

  if (action === 'updatePartner') {
    const status = STATUSES.includes(b.status) ? (b.status as PartnerStatus) : p.status;
    const next: Profile = { ...p, status, company: b.company !== undefined ? clean(b.company, 120) : p.company, payout: b.payout !== undefined ? clean(b.payout, 500) : p.payout, adminNote: b.adminNote !== undefined ? clean(b.adminNote, 2000) : p.adminNote };
    if (b.model === 'commission' || b.model === 'partner-rate') next.model = b.model;
    if (b.rates && typeof b.rates === 'object') {
      const r: Record<string, number> = {};
      for (const [k, v] of Object.entries(b.rates)) if (clean(k, 120) && v !== '' && v !== null) r[clean(k, 120)] = amountOf(v);
      next.rates = r;
    }
    if (b.agreement && typeof b.agreement === 'object') {
      const a = b.agreement;
      const status2 = ['draft', 'sent', 'signed'].includes(a.status) ? a.status : 'draft';
      next.agreement = { template: a.template === 'Corporate' ? 'Corporate' : 'Individual', status: status2, ref: clean(a.ref, 40) || p.agreement?.ref || 'BL-REF-' + new Date().getFullYear() + '-' + p.code.slice(-5), signedAt: status2 === 'signed' ? p.agreement?.signedAt || new Date().toISOString() : undefined, note: clean(a.note, 1000) };
    }
    await saveProfile(id, next);
    // the partner hears when the account is approved, and when an agreement is ready to sign
    if (pu && p.status !== 'active' && status === 'active') void tell(pu.email, 'Your Brightlink partner account is approved', `Hello ${pu.name.split(' ')[0]},\n\nYour referral partner account is now active. Partner code: ${p.code}\n\nYou can refer clients and follow each referral, your commission and your payments in your dashboard:\n${dash}`);
    if (pu && next.agreement?.status === 'sent' && p.agreement?.status !== 'sent') void tell(pu.email, 'Your Brightlink partner agreement is ready', `Hello ${pu.name.split(' ')[0]},\n\nYour ${next.agreement.template.toLowerCase()} partner agreement (${next.agreement.ref}) is ready for your review and signature. Our partner team will share it with you for signing.\n\nDashboard: ${dash}`);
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

  // show / hide the partner's logo in the website "Our partners" strip (uses the Partner list)
  if (action === 'logoShow') {
    if (!p.logo && b.show) return fail('This partner has not uploaded a logo yet.');
    const show = !!b.show;
    const name = clean(p.company || pu?.name || 'Partner', 100);
    let partnerId = p.partnerId;
    const ex = partnerId ? await prisma.partner.findUnique({ where: { id: partnerId } }).catch(() => null) : null;
    if (ex) await prisma.partner.update({ where: { id: ex.id }, data: { active: show, logo: p.logo || ex.logo, name } });
    else if (show) partnerId = (await prisma.partner.create({ data: { name, logo: p.logo, url: p.website || null, active: true, order: 100 } })).id;
    await saveProfile(id, { ...p, logoShow: show, partnerId });
    return ok({ ok: true });
  }

  // commission we paid to the partner (bank transfer done outside the website; this records it)
  if (action === 'recordPayout' || action === 'recordReceipt') {
    const amount = amountOf(b.amount);
    if (!amount) return fail('Please enter the amount');
    const ref = clean(b.ref, 80);
    if (!ref) return fail('Please enter the bank or payment reference');
    if (action === 'recordPayout' && !p.payoutMethod) return fail('This partner has not added payout details yet');
    const leadIds: string[] = Array.isArray(b.leadIds) ? b.leadIds.map((x: unknown) => clean(x, 40)).filter(Boolean).slice(0, 200) : [];
    const entry = { id: ledgerId(), kind: action === 'recordPayout' ? 'payout' : 'receipt', amount, method: clean(b.method, 60) || (action === 'recordPayout' ? 'Bank transfer' : 'Bank transfer'), ref, date: clean(b.date, 20) || new Date().toISOString().slice(0, 10), note: clean(b.note, 500), leadIds } as const;
    const rewards = { ...(p.rewards || {}) };
    if (action === 'recordPayout') for (const l of leadIds) rewards[l] = { ...(rewards[l] || {}), status: 'paid', paidRef: ref, paidAt: entry.date };
    await saveProfile(id, { ...p, rewards, ledger: [...(p.ledger || []), { ...entry, leadIds: [...leadIds] }] });
    if (pu) {
      if (action === 'recordPayout') void tell(pu.email, `Commission payment ${entry.id} released`, `Hello ${pu.name.split(' ')[0]},\n\nWe have sent your commission payment.\nAmount: ${money(amount, st.currency)}\nMethod: ${entry.method}\nReference: ${ref}\nDate: ${entry.date}\n\nYour statement is in your partner dashboard:\n${dash}`);
      else void tell(pu.email, `Payment ${entry.id} received`, `Hello ${pu.name.split(' ')[0]},\n\nThank you, we have received your payment.\nAmount: ${money(amount, st.currency)}\nMethod: ${entry.method}\nReference: ${ref}\nDate: ${entry.date}\n\nYour statement is in your partner dashboard:\n${dash}`);
    }
    return ok({ ok: true, id: entry.id });
  }

  if (action === 'deleteLedger') {
    const lid = clean(b.ledgerId, 40);
    const e = (p.ledger || []).find((x) => x.id === lid);
    if (!e) return fail('Entry not found', 404);
    const rewards = { ...(p.rewards || {}) };
    if (e.kind === 'payout') for (const l of e.leadIds || []) if (rewards[l]?.paidRef === e.ref) rewards[l] = { amount: rewards[l].amount, status: 'approved' };
    await saveProfile(id, { ...p, rewards, ledger: (p.ledger || []).filter((x) => x.id !== lid) });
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
