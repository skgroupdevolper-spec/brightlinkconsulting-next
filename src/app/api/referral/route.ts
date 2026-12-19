// Referral partner area of the website (/referral/ and /referral/dashboard/):
// GET → the signed-in partner's dashboard data; POST {action} → register, login, logout, refer, profile.
import { prisma } from '@/lib/db';
import { ok, fail, rateLimit, clientIp } from '@/lib/api';
import { checkPassword, endSession, getCurrentUser, hashPassword, startSession } from '@/lib/auth';
import { escapeHtml, notifyAdmin, rowsTable, sendMail } from '@/lib/mail';
import { emailHtml, notifyTeam } from '@/lib/portal/notify';
import { sendWhatsApp } from '@/lib/portal/whatsapp';
import { siteUrl } from '@/lib/portal/files';
import { clean, createProfile, getProfile, getSettings, rateFor, partnerRow, publicUser, referralsOf, saveProfile, summary, validEmail, type PayoutMethod } from '@/lib/referral';

export const dynamic = 'force-dynamic';

async function me() {
  const u = await getCurrentUser();
  if (!u) return null;
  const p = await getProfile(u.id);
  return p ? { u, p } : null;
}

export async function GET() {
  const m = await me();
  if (!m) return ok({ signedIn: false });
  const leads = await referralsOf(m.p.code);
  const st = await getSettings();
  const rows = leads.map((l) => partnerRow(l, m.p, st));
  const model = m.p.model || 'commission';
  const services = st.services.map((x) => ({
    name: x.name,
    amount: model === 'partner-rate' ? x.partnerRate : (m.p.rates?.[x.name] ?? rateFor(m.p, st, x.name)),
    price: st.showPrices && x.customerPrice ? x.customerPrice : 0,
  }));
  const ledger = (m.p.ledger || []).slice().sort((a, b) => b.date.localeCompare(a.date));
  const paidOut = ledger.filter((x) => x.kind === 'payout').reduce((t, x) => t + x.amount, 0);
  const paidIn = ledger.filter((x) => x.kind === 'receipt').reduce((t, x) => t + x.amount, 0);
  const dueToUs = rows.filter((r) => r.stageKey === 'ok').reduce((t, r) => t + (r.due || 0), 0);
  return ok({
    signedIn: true,
    partner: {
      ...publicUser(m.u),
      code: m.p.code,
      status: m.p.status,
      type: m.p.type,
      company: m.p.company || '',
      website: m.p.website || '',
      designation: m.p.designation || '',
      country: m.p.country || '',
      city: m.p.city || '',
      profession: m.p.profession || '',
      comm: m.p.comm || 'WhatsApp',
      payout: m.p.payout || '',
      agreedAt: m.p.agreedAt || null,
      createdAt: m.p.createdAt,
    },
    kpis: summary(rows),
    referrals: rows,
    programme: {
      model,
      currency: st.currency,
      settleDays: st.settleDays,
      terms: st.terms,
      services,
      // our bank account is shown only to partners who pay us (partner-rate model)
      ourBank: model === 'partner-rate' ? st.ourBank : null,
      minPayout: st.minPayout || 0,
      discount: st.discount || 0,
      discountType: st.discountType || 'amount',
      showPrices: !!st.showPrices,
      welcome: st.welcome || '',
    },
    logo: m.p.logo || null,
    logoShow: !!m.p.logoShow,
    payoutMethod: m.p.payoutMethod || null,
    docs: (m.p.docs || []).map((d) => ({ label: d.label, name: d.name, at: d.at })),
    agreement: m.p.agreement || null,
    ledger,
    money: { paidOut, paidIn, dueToUs, balanceDue: Math.max(0, dueToUs - paidIn) },
  });
}

export async function POST(req: Request) {
  let b: Record<string, any> = {};
  try {
    b = await req.json();
  } catch {
    return fail('Invalid request');
  }
  const action = clean(b.action, 20);
  const ip = clientIp(req);

  if (action === 'register') {
    if (!rateLimit('refreg:' + ip, 5, 15 * 60_000)) return fail('Too many attempts. Please try again later.', 429);
    const prog = await getSettings();
    if (prog.open === false) return fail('New partner sign-ups are closed at the moment. Please contact us on WhatsApp.');
    const first = clean(b.first, 60), last = clean(b.last, 60), email = clean(b.email, 160).toLowerCase(), phone = clean(b.phone, 40), pass = String(b.password || '').slice(0, 200);
    if (!first || !last || !validEmail(email) || phone.replace(/\D/g, '').length < 8) return fail('Please fill in your name, a valid email and your mobile number.');
    if (pass.length < 8) return fail('Please choose a password of at least 8 characters.');
    if (!b.consent) return fail('Please accept the consent to continue.');
    if (await prisma.user.findUnique({ where: { email } })) return fail('An account with this email already exists. Please log in instead.');
    const type = b.ptype === 'Company' ? 'Company' : 'Individual';
    const services = Array.isArray(b.services) ? b.services.map((s: unknown) => clean(s, 80)).filter(Boolean).slice(0, 20) : [];
    const user = await prisma.user.create({ data: { name: `${first} ${last}`, email, phone, nationality: clean(b.country, 80) || null, passwordHash: await hashPassword(pass), role: 'PARTNER' } });
    const p = await createProfile(user.id, {
      type,
      company: type === 'Company' ? clean(b.company, 120) : '',
      website: type === 'Company' ? clean(b.website, 160) : '',
      designation: type === 'Company' ? clean(b.designation, 80) : '',
      licence: type === 'Company' ? clean(b.licence, 60) : '',
      country: clean(b.country, 80),
      city: clean(b.city, 80),
      profession: clean(b.profession, 80),
      services,
      volume: clean(b.volume, 30),
      comm: clean(b.comm, 20) || 'WhatsApp',
      source: clean(b.source, 60),
      notes: clean(b.notes, 2000),
      agreedAt: new Date().toISOString(),
      model: prog.defaultModel === 'partner-rate' ? 'partner-rate' : 'commission',
    }, prog.autoApprove ? 'active' : 'pending');
    await startSession(user);
    notifyAdmin(
      `New referral partner: ${user.name}`,
      rowsTable([
        ['Name', user.name],
        ['Email', email],
        ['Mobile', phone],
        ['Partner type', type + (p.company ? ` (${p.company})` : '')],
        ['Profession', p.profession || ''],
        ['Services', services.join(', ')],
        ['Partner code', p.code],
        ['Notes', p.notes || ''],
      ]) + '<p>Review the partner in Admin → Referral partners.</p>',
      email,
      'accounts',
    );
    // the team also sees the new partner in Admin → Enquiries and gets a WhatsApp alert
    void prisma.lead
      .create({
        data: {
          name: user.name,
          phone,
          email,
          nationality: clean(b.country, 80) || null,
          service: 'Referral partner registration',
          message: [`New referral partner (${type}${p.company ? ': ' + p.company : ''})`, `Partner code: ${p.code}`, p.profession && `Profession: ${p.profession}`, services.length && `Services: ${services.join(', ')}`, p.notes && `Notes: ${p.notes}`].filter(Boolean).join('\n'),
          source: 'referral-partner',
        },
      })
      .catch(() => null);
    void notifyTeam('teamMessage', { name: user.name, ref: p.code, text: `New referral partner registered: ${user.name}, ${phone}, ${email}.` }, undefined, { email: false });
    // a welcome to the partner by email and WhatsApp
    void welcomePartner(first, email, phone, p.code);
    return ok({ ok: true });
  }

  if (action === 'login') {
    if (!rateLimit('reflogin:' + ip, 10, 15 * 60_000)) return fail('Too many attempts. Please try again later.', 429);
    const email = clean(b.email, 160).toLowerCase();
    const user = email ? await prisma.user.findUnique({ where: { email } }) : null;
    const good = await checkPassword(String(b.password || '').slice(0, 200), user?.passwordHash || '$2b$10$eRUml6ZzYtIwVkttH9Vz0O/NbjzdsSif1d.9Z6OBwJmIff8avYY7.');
    if (!user || !good || !user.active) return fail('Wrong email or password.');
    const p = await getProfile(user.id);
    if (!p) return fail('This account is not a referral partner yet. Please register as a partner first.');
    if (p.status === 'suspended') return fail('Your partner account is paused. Please contact our partnership team.');
    await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    await startSession(user);
    return ok({ ok: true });
  }

  if (action === 'logout') {
    await endSession();
    return ok({ ok: true });
  }

  const m = await me();
  if (!m) return fail('Please log in again.', 401);
  if (m.p.status === 'suspended') return fail('Your partner account is paused. Please contact our partnership team.', 403);

  if (action === 'refer') {
    if (!rateLimit('refnew:' + m.u.id, 20, 60 * 60_000)) return fail('Too many referrals in a short time. Please try again later.', 429);
    const name = clean(b.cname, 100), phone = clean(b.cphone, 40), email = clean(b.cemail, 160).toLowerCase(), service = clean(b.csvc, 120);
    if (!name || phone.replace(/\D/g, '').length < 8 || !service) return fail('Please fill in the client name, mobile number and service.');
    if (email && !validEmail(email)) return fail('Please check the client email address.');
    if (!b.ok) return fail('Please confirm the client has agreed to share their details.');
    // the second confirmation (programme terms and privacy policy) is asked by the new dashboard; both are recorded with the time
    const consent = `Consent: client authorised the partner to share these details${b.terms ? '; partner accepted the Referral Programme Terms and Privacy Policy' : ''} (${new Date().toISOString()})`;
    const msg = [`Referred by partner ${m.u.name} (${m.p.code})`, clean(b.cloc, 80) && `Client location: ${clean(b.cloc, 80)}`, clean(b.urgency, 40) && `Urgency: ${clean(b.urgency, 40)}`, clean(b.req, 2000) && `Requirements: ${clean(b.req, 2000)}`, consent].filter(Boolean).join('\n');
    const lead = await prisma.lead.create({ data: { name, phone, email: email || null, nationality: clean(b.cnat, 80) || null, service, message: msg, source: 'referral:' + m.p.code } });
    notifyAdmin(
      `New referral from ${m.u.name}: ${name}`,
      rowsTable([
        ['Partner', `${m.u.name} (${m.p.code})`],
        ['Client', name],
        ['Mobile', phone],
        ['Email', email],
        ['Nationality', clean(b.cnat, 80)],
        ['Service', service],
      ]) + `<p>${escapeHtml(msg).replace(/\n/g, '<br>')}</p>`,
      email || undefined,
      'leads',
    );
    void notifyTeam('teamMessage', { name: m.u.name, ref: m.p.code, text: `New client referral: ${name}, ${phone}, for ${service}.` }, undefined, { email: false });
    return ok({ ok: true, id: lead.id });
  }

  if (action === 'payout') {
    const kind = b.kind === 'wallet' ? 'wallet' : 'bank';
    const pm: PayoutMethod = { kind, accountName: clean(b.accountName, 120), bank: clean(b.bank, 120), iban: clean(b.iban, 40).replace(/\s+/g, '').toUpperCase(), swift: clean(b.swift, 20).toUpperCase(), currency: clean(b.currency, 5) || 'AED', wallet: clean(b.wallet, 160), updatedAt: new Date().toISOString() };
    if (kind === 'bank' && (!pm.accountName || !/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(pm.iban || ''))) return fail('Please enter the account holder name and a valid IBAN.');
    if (kind === 'wallet' && !pm.wallet) return fail('Please enter the wallet or account details.');
    await saveProfile(m.u.id, { ...m.p, payoutMethod: pm });
    // a changed payout account is checked by the team before the next payment
    notifyAdmin(`Payout details changed: ${m.u.name} (${m.p.code})`, rowsTable([['Partner', `${m.u.name} (${m.p.code})`], ['Method', kind === 'bank' ? `Bank · ${pm.bank} · ${pm.accountName}` : 'Wallet / other'], ['IBAN', pm.iban ? pm.iban.slice(0, 4) + ' •••• ' + pm.iban.slice(-4) : '']]) + '<p>Please verify the new account before the next payout.</p>', undefined, 'accounts');
    return ok({ ok: true });
  }

  if (action === 'profile') {
    const phone = clean(b.phone, 40);
    if (phone && phone.replace(/\D/g, '').length < 8) return fail('Please check the mobile number.');
    const name = clean(b.name, 100);
    await prisma.user.update({ where: { id: m.u.id }, data: { ...(name ? { name } : {}), ...(phone ? { phone } : {}) } });
    const p = { ...m.p, company: m.p.type === 'Company' ? clean(b.company, 120) || m.p.company : m.p.company, city: clean(b.city, 80) || m.p.city, comm: clean(b.comm, 20) || m.p.comm, payout: clean(b.payout, 500) };
    await saveProfile(m.u.id, p);
    if (b.newPassword) {
      const np = String(b.newPassword).slice(0, 200);
      if (np.length < 8) return fail('The new password needs at least 8 characters.');
      if (!(await checkPassword(String(b.password || ''), m.u.passwordHash))) return fail('Your current password is not correct.');
      await prisma.user.update({ where: { id: m.u.id }, data: { passwordHash: await hashPassword(np) } });
    }
    return ok({ ok: true });
  }

  return fail('Unknown action');
}

/** Welcome email and WhatsApp message for a new referral partner (never throws) */
async function welcomePartner(first: string, email: string, phone: string, code: string) {
  const dash = `${siteUrl()}/referral/dashboard/`;
  const text = `Hello ${first},\n\nWelcome to the Brightlink referral programme.\nPartner code: ${code}\n\nRefer clients, follow each referral and see your updates in your partner dashboard:\n${dash}\n\nOur partner team will contact you shortly. For anything else, reply to this email or WhatsApp us on +971 56 655 6645.`;
  try {
    await sendMail({ to: email, subject: 'Welcome to the Brightlink referral programme', html: emailHtml(text, 'Brightlink partner team', 'Open my dashboard') });
  } catch (e) {
    console.error('[referral] welcome email failed:', (e as Error).message);
  }
  try {
    await sendWhatsApp({ to: phone, event: 'message', text: text.replace(/\n+/g, ' · '), vars: { name: first, ref: code, text: `Welcome to the Brightlink referral programme. Your partner code is ${code}. Open your dashboard: ${dash}`, link: dash }, force: true });
  } catch (e) {
    console.error('[referral] welcome WhatsApp failed:', (e as Error).message);
  }
}
