'use client';
// Admin → Referral partners: approve, pause, edit and delete partners; add, update and delete their referrals.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Search, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { formatDateTime } from '@/lib/utils';
import { api, toast, Btn, Modal, PageTitle, Spinner, confirmDialog, Empty, Toggle } from './ui';

type Row = { id: string; ref: string; service: string; client: string; phone: string; email: string; stage: string; stageKey: string; leadStatus: string; reward: number; rewardStatus: string; paidRef?: string; due?: number; createdAt: string; message: string };
type Svc = { name: string; commission: number; partnerRate: number; customerPrice?: number; percent?: number };
type Settings = { services: Svc[]; settleDays: number; currency: string; ourBank: { accountName: string; bank: string; iban: string; swift: string }; terms: string; open?: boolean; autoApprove?: boolean; defaultModel?: 'commission' | 'partner-rate'; minPayout?: number; discount?: number; discountType?: 'amount' | 'percent'; showPrices?: boolean; welcome?: string };
type Ledger = { id: string; kind: 'payout' | 'receipt'; amount: number; method: string; ref: string; date: string; note?: string; leadIds?: string[] };
type Partner = {
  id: string; name: string; email: string; phone: string; active: boolean; lastLoginAt: string | null; createdAt: string;
  profile: { code: string; status: 'pending' | 'active' | 'suspended'; type: string; company?: string; country?: string; city?: string; profession?: string; services?: string[]; volume?: string; comm?: string; source?: string; notes?: string; payout?: string; adminNote?: string; createdAt: string; logo?: string; logoShow?: boolean;
    model?: 'commission' | 'partner-rate'; rates?: Record<string, number>; payoutMethod?: { kind: string; accountName?: string; bank?: string; iban?: string; swift?: string; currency?: string; wallet?: string; updatedAt?: string };
    docs?: { label: string; name: string; at: string; i: number }[]; agreement?: { template: string; status: string; ref?: string; signedAt?: string; note?: string }; ledger?: Ledger[] };
  kpis: { total: number; done: number; earned: number; pending: number };
  referrals: Row[];
};

const PILL: Record<string, string> = {
  pending: 'bg-amber-50 text-amber-800 ring-amber-200',
  active: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  suspended: 'bg-gray-100 text-gray-600 ring-gray-300',
};
const LEAD = [['new', 'New enquiry'], ['contacted', 'Contacted'], ['qualified', 'In progress'], ['converted', 'Completed'], ['closed', 'Closed']];
const REW = [['none', 'No reward'], ['pending', 'Pending'], ['eligible', 'Eligible'], ['approved', 'Approved'], ['paid', 'Paid']];
const aed = (n: number) => 'AED ' + (n || 0).toLocaleString('en-AE');

function RefRow({ r, pid, reload }: { r: Row; pid: string; reload: () => void }) {
  const [ls, setLs] = useState(r.leadStatus);
  const [rw, setRw] = useState(String(r.reward || ''));
  const [rs, setRs] = useState(r.rewardStatus);
  const [busy, setBusy] = useState('');
  async function run(k: string, body: any, msg: string) {
    setBusy(k);
    try {
      await api('/api/admin/referrals', 'POST', body);
      toast(msg);
      reload();
    } catch (e: any) {
      toast(e.message, 'error');
    } finally {
      setBusy('');
    }
  }
  return (
    <tr className="border-t border-gray-100 align-top">
      <td className="py-3 pr-3">
        <b className="text-gray-900">{r.client}</b>
        <div className="text-xs text-gray-500">{r.ref} · {formatDateTime(r.createdAt)}</div>
        <div className="text-xs text-gray-500">{[r.phone, r.email].filter(Boolean).join(' · ')}</div>
      </td>
      <td className="py-3 pr-3 text-sm">{r.service}</td>
      <td className="py-3 pr-3">
        <select className="admin-input !py-2 !w-[150px]" value={ls} onChange={(e) => setLs(e.target.value)} aria-label="Stage">
          {LEAD.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </td>
      <td className="py-3 pr-3">
        <div className="flex gap-2">
          <input className="admin-input !py-2 !w-[110px]" inputMode="numeric" placeholder="AED" value={rw} onChange={(e) => setRw(e.target.value.replace(/[^0-9]/g, ''))} aria-label="Reward amount" />
          <select className="admin-input !py-2 !w-[130px]" value={rs} onChange={(e) => setRs(e.target.value)} aria-label="Reward status">
            {REW.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
      </td>
      <td className="py-3 text-right whitespace-nowrap">
        <Btn size="sm" loading={busy === 's'} onClick={() => run('s', { action: 'updateReferral', id: pid, leadId: r.id, leadStatus: ls, reward: rw, rewardStatus: rs }, 'Referral saved')}>Save</Btn>{' '}
        <Btn size="sm" variant="danger" loading={busy === 'd'} onClick={() => confirmDialog(`Delete the referral of ${r.client}?`) && run('d', { action: 'deleteReferral', id: pid, leadId: r.id }, 'Referral deleted')} aria-label="Delete referral"><Trash2 className="h-3.5 w-3.5" /></Btn>
      </td>
    </tr>
  );
}

function SettingsPanel({ st, reload }: { st: Settings; reload: () => void }) {
  const [open, setOpen] = useState(true);
  const [v, setV] = useState<Settings>(st);
  const [busy, setBusy] = useState(false);
  useEffect(() => setV(st), [st]);
  const svc = (i: number, k: keyof Svc, val: string) => setV((x) => ({ ...x, services: x.services.map((r, j) => (j === i ? { ...r, [k]: k === 'name' ? val : Number(val.replace(/[^0-9.]/g, '')) || 0 } : r)) }));
  async function save() {
    setBusy(true);
    try {
      await api('/api/admin/referrals', 'POST', { action: 'saveSettings', settings: v });
      toast('Programme settings saved');
      reload();
    } catch (e: any) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="mb-5 rounded-2xl bg-white p-5 ring-1 ring-gray-200/70 md:p-6">
      <button type="button" className="flex w-full items-center justify-between text-left" onClick={() => setOpen(!open)}>
        <span><b className="text-gray-900">Programme settings</b><span className="block text-sm text-gray-500">Client prices, commission (amount or %), partner prices, client discount, sign-up rules, payouts and the bank account partners pay into</span></span>
        {open ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
      </button>
      {open && (
        <div className="mt-5 space-y-5">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead><tr className="text-xs uppercase text-gray-500"><th className="pb-2">Service / package</th><th className="pb-2">Client pays ({v.currency})</th><th className="pb-2">Commission we pay ({v.currency})</th><th className="pb-2">or commission %</th><th className="pb-2">Partner price, partner pays us ({v.currency})</th><th /></tr></thead>
              <tbody>
                {v.services.map((r, i) => (
                  <tr key={i} className="border-t border-gray-100">
                    <td className="py-2 pr-2"><input className="admin-input !py-2" value={r.name} onChange={(e) => svc(i, 'name', e.target.value)} aria-label="Service" /></td>
                    <td className="py-2 pr-2"><input className="admin-input !py-2 !w-[120px]" inputMode="decimal" value={String(r.customerPrice || '')} placeholder="0" onChange={(e) => svc(i, 'customerPrice', e.target.value)} aria-label="Client pays" /></td>
                    <td className="py-2 pr-2"><input className="admin-input !py-2 !w-[120px]" inputMode="decimal" value={String(r.commission || '')} placeholder={r.percent && r.customerPrice ? String(Math.round(((r.customerPrice || 0) * (r.percent || 0)) / 100)) : '0'} onChange={(e) => svc(i, 'commission', e.target.value)} aria-label="Commission" /></td>
                    <td className="py-2 pr-2"><input className="admin-input !py-2 !w-[80px]" inputMode="decimal" value={String(r.percent || '')} placeholder="%" onChange={(e) => svc(i, 'percent', e.target.value)} aria-label="Commission percent" /></td>
                    <td className="py-2 pr-2"><input className="admin-input !py-2 !w-[140px]" inputMode="decimal" value={String(r.partnerRate || '')} placeholder="0" onChange={(e) => svc(i, 'partnerRate', e.target.value)} aria-label="Partner price" /></td>
                    <td className="py-2 text-right"><Btn size="sm" variant="danger" onClick={() => setV((x) => ({ ...x, services: x.services.filter((_, j) => j !== i) }))} aria-label="Remove service"><Trash2 className="h-3.5 w-3.5" /></Btn></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Btn size="sm" variant="outline" onClick={() => setV((x) => ({ ...x, services: [...x.services, { name: '', commission: 0, partnerRate: 0, customerPrice: 0, percent: 0 }] }))}><Plus className="h-3.5 w-3.5" /> Add service</Btn>
            <p className="mt-2 text-xs text-gray-500">A completed referral takes the commission of its service automatically: the partner's own rate first, then the fixed amount, then the % of the client price. 0 everywhere means "to be agreed".</p>
          </div>
          <div className="grid gap-4 rounded-xl bg-gray-50 p-4 md:grid-cols-2">
            <b className="text-sm text-gray-900 md:col-span-2">Sign-up and partners</b>
            <Toggle checked={v.open !== false} onChange={(x) => setV({ ...v, open: x })} label="New partners can sign up on the website" />
            <Toggle checked={!!v.autoApprove} onChange={(x) => setV({ ...v, autoApprove: x })} label="New partners are active at once (no review)" />
            <label><span className="admin-label">How new partners earn</span>
              <select className="admin-input" value={v.defaultModel || 'commission'} onChange={(e) => setV({ ...v, defaultModel: e.target.value as Settings['defaultModel'] })}>
                <option value="commission">Commission: we pay the partner</option>
                <option value="partner-rate">Partner price: the partner pays us</option>
              </select>
            </label>
            <Toggle checked={!!v.showPrices} onChange={(x) => setV({ ...v, showPrices: x })} label="Partners see what the client pays for each service" />
          </div>
          <div className="grid gap-4 rounded-xl bg-gray-50 p-4 md:grid-cols-3">
            <b className="text-sm text-gray-900 md:col-span-3">Client discount (clients sent by a partner)</b>
            <label><span className="admin-label">Discount (0 = none)</span><input className="admin-input" inputMode="decimal" value={String(v.discount || '')} placeholder="0" onChange={(e) => setV({ ...v, discount: Number(e.target.value.replace(/[^0-9.]/g, '')) || 0 })} /></label>
            <label><span className="admin-label">Discount type</span>
              <select className="admin-input" value={v.discountType || 'amount'} onChange={(e) => setV({ ...v, discountType: e.target.value as Settings['discountType'] })}>
                <option value="amount">Amount ({v.currency})</option>
                <option value="percent">Percent (%)</option>
              </select>
            </label>
            <p className="self-end text-xs text-gray-500">Shown to partners on their dashboard, so they can tell their clients.</p>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            <label><span className="admin-label">Minimum payout ({v.currency}, 0 = any amount)</span><input className="admin-input" inputMode="decimal" value={String(v.minPayout || '')} placeholder="0" onChange={(e) => setV({ ...v, minPayout: Number(e.target.value.replace(/[^0-9.]/g, '')) || 0 })} /></label>
            <label><span className="admin-label">Settlement (business days)</span><input className="admin-input" inputMode="numeric" value={String(v.settleDays)} onChange={(e) => setV({ ...v, settleDays: Number(e.target.value.replace(/[^0-9]/g, '')) || 0 })} /></label>
            <label><span className="admin-label">Currency</span><input className="admin-input" value={v.currency} onChange={(e) => setV({ ...v, currency: e.target.value.toUpperCase().slice(0, 3) })} /></label>
          </div>
          <div>
            <b className="text-sm text-gray-900">Our bank account (shown to partners who pay us)</b>
            <div className="mt-2 grid gap-3 md:grid-cols-4">
              {(['accountName', 'bank', 'iban', 'swift'] as const).map((k) => (
                <label key={k}><span className="admin-label">{{ accountName: 'Account name', bank: 'Bank', iban: 'IBAN', swift: 'SWIFT' }[k]}</span><input className="admin-input" value={v.ourBank[k]} onChange={(e) => setV({ ...v, ourBank: { ...v.ourBank, [k]: e.target.value } })} /></label>
              ))}
            </div>
          </div>
          <label className="block"><span className="admin-label">Commission terms shown to partners</span><textarea className="admin-input" rows={3} value={v.terms} onChange={(e) => setV({ ...v, terms: e.target.value })} /></label>
          <label className="block"><span className="admin-label">Message at the top of every partner's dashboard (empty = none)</span><textarea className="admin-input" rows={2} value={v.welcome || ''} onChange={(e) => setV({ ...v, welcome: e.target.value })} /></label>
          <Btn loading={busy} onClick={save}>Save settings</Btn>
        </div>
      )}
    </div>
  );
}

function Money({ p, st, reload }: { p: Partner; st: Settings; reload: () => void }) {
  const pr = p.profile;
  const [m, setM] = useState<'' | 'payout' | 'receipt'>('');
  const [f, setF] = useState<Record<string, string>>({});
  const [pick, setPick] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const payable = p.referrals.filter((r) => r.rewardStatus !== 'paid' && r.reward > 0 && r.stageKey === 'ok');
  const cur = st.currency || 'AED';
  const fmt = (n: number) => cur + ' ' + (n || 0).toLocaleString('en-AE');
  function openPayout() {
    const ids = payable.filter((r) => ['approved', 'eligible'].includes(r.rewardStatus)).map((r) => r.id);
    setPick(ids);
    setF({ amount: String(payable.filter((r) => ids.includes(r.id)).reduce((t, r) => t + r.reward, 0) || ''), method: pr.payoutMethod?.kind === 'wallet' ? 'Wallet' : 'Bank transfer', ref: '', date: new Date().toISOString().slice(0, 10), note: '' });
    setM('payout');
  }
  async function save() {
    setBusy(true);
    try {
      await api('/api/admin/referrals', 'POST', { action: m === 'payout' ? 'recordPayout' : 'recordReceipt', id: p.id, ...f, leadIds: m === 'payout' ? pick : [] });
      toast(m === 'payout' ? 'Payout recorded, partner emailed' : 'Payment recorded, partner emailed');
      setM('');
      reload();
    } catch (e: any) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  }
  async function del(id: string) {
    if (!confirmDialog('Delete this payment entry?')) return;
    try {
      await api('/api/admin/referrals', 'POST', { action: 'deleteLedger', id: p.id, ledgerId: id });
      reload();
    } catch (e: any) {
      toast(e.message, 'error');
    }
  }
  const pm = pr.payoutMethod;
  const led = (pr.ledger || []).slice().sort((a, b) => b.date.localeCompare(a.date));
  return (
    <div className="rounded-xl bg-gray-50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-bold text-gray-900">Payments</h4>
        <div className="flex flex-wrap gap-2">
          <Btn size="sm" onClick={openPayout} disabled={!pm}>Record payout to partner</Btn>
          <Btn size="sm" variant="outline" onClick={() => { setF({ amount: '', method: 'Bank transfer', ref: '', date: new Date().toISOString().slice(0, 10), note: '' }); setM('receipt'); }}>Record payment from partner</Btn>
        </div>
      </div>
      <p className="mt-2 text-sm text-gray-600">
        <b>Payout account:</b>{' '}
        {pm ? (pm.kind === 'bank' ? `${pm.accountName} · ${pm.bank || 'Bank'} · ${pm.iban}${pm.swift ? ' · ' + pm.swift : ''}` : `Wallet / other: ${pm.wallet}`) + (pm.updatedAt ? ` (updated ${formatDateTime(pm.updatedAt)})` : '') : 'not added by the partner yet'}
      </p>
      {led.length ? (
        <table className="mt-3 w-full text-left text-sm">
          <thead><tr className="text-xs uppercase text-gray-500"><th className="pb-1">Date</th><th className="pb-1">Type</th><th className="pb-1">Amount</th><th className="pb-1">Method · reference</th><th /></tr></thead>
          <tbody>
            {led.map((x) => (
              <tr key={x.id} className="border-t border-gray-200">
                <td className="py-1.5">{x.date}</td>
                <td className="py-1.5">{x.kind === 'payout' ? 'Paid to partner' : 'Received from partner'}</td>
                <td className="py-1.5 font-bold">{fmt(x.amount)}</td>
                <td className="py-1.5">{x.method} · {x.ref}{x.note ? ` · ${x.note}` : ''}</td>
                <td className="py-1.5 text-right"><button type="button" className="text-xs text-red-600" onClick={() => del(x.id)}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : <p className="mt-2 text-sm text-gray-500">No payments yet.</p>}
      <Modal open={!!m} onClose={() => setM('')} title={m === 'payout' ? `Record a payout to ${p.name}` : `Record a payment from ${p.name}`} footer={<Btn loading={busy} onClick={save}>Save and email the partner</Btn>}>
        <div className="grid gap-3 md:grid-cols-2">
          <label><span className="admin-label">Amount ({cur}) *</span><input className="admin-input" inputMode="decimal" value={f.amount || ''} onChange={(e) => setF({ ...f, amount: e.target.value.replace(/[^0-9.]/g, '') })} /></label>
          <label><span className="admin-label">Date</span><input className="admin-input" type="date" value={f.date || ''} onChange={(e) => setF({ ...f, date: e.target.value })} /></label>
          <label><span className="admin-label">Method</span><input className="admin-input" value={f.method || ''} onChange={(e) => setF({ ...f, method: e.target.value })} /></label>
          <label><span className="admin-label">Bank / payment reference *</span><input className="admin-input" value={f.ref || ''} onChange={(e) => setF({ ...f, ref: e.target.value })} /></label>
          <label className="md:col-span-2"><span className="admin-label">Note</span><input className="admin-input" value={f.note || ''} onChange={(e) => setF({ ...f, note: e.target.value })} /></label>
        </div>
        {m === 'payout' && (
          <div className="mt-4">
            <b className="text-sm">Referrals this payout covers (marked paid)</b>
            {payable.length ? payable.map((r) => (
              <label key={r.id} className="mt-2 flex items-center gap-2 text-sm">
                <input type="checkbox" checked={pick.includes(r.id)} onChange={(e) => setPick((x) => (e.target.checked ? [...x, r.id] : x.filter((y) => y !== r.id)))} />
                {r.client} · {r.service} · {fmt(r.reward)} · {r.rewardStatus}
              </label>
            )) : <p className="text-sm text-gray-500">No completed referrals with an amount yet.</p>}
            <p className="mt-3 text-xs text-gray-500">Pay from the bank first, then record it here. The website does not move money.</p>
          </div>
        )}
      </Modal>
    </div>
  );
}

function LogoRow({ p, reload }: { p: Partner; reload: () => void }) {
  const pr = p.profile;
  const [busy, setBusy] = useState(false);
  async function set(show: boolean) {
    setBusy(true);
    try {
      await api('/api/admin/referrals', 'POST', { action: 'logoShow', id: p.id, show });
      toast(show ? 'Logo shown in "Our partners" on the website' : 'Logo hidden from the website');
      reload();
    } catch (e: any) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="flex flex-wrap items-center gap-4 rounded-xl bg-gray-50 p-4">
      <h4 className="font-bold text-gray-900">Partner logo</h4>
      {pr.logo ? <img src={pr.logo} alt="" className="h-12 max-w-[160px] rounded bg-white object-contain p-1 ring-1 ring-gray-200" /> : <span className="text-sm text-gray-500">No logo uploaded (optional; the partner can add it from the dashboard)</span>}
      {pr.logo && (
        <label className="ml-auto flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" disabled={busy} checked={!!pr.logoShow} onChange={(e) => set(e.target.checked)} /> Show logo on website ("Our partners")
        </label>
      )}
    </div>
  );
}

function Terms({ p, st, reload }: { p: Partner; st: Settings; reload: () => void }) {
  const pr = p.profile;
  const [model, setModel] = useState(pr.model || 'commission');
  const [rates, setRates] = useState<Record<string, string>>(Object.fromEntries(Object.entries(pr.rates || {}).map(([k, v]) => [k, String(v)])));
  const [ag, setAg] = useState({ template: pr.agreement?.template || (pr.type === 'Company' ? 'Corporate' : 'Individual'), status: pr.agreement?.status || 'draft', ref: pr.agreement?.ref || '', note: pr.agreement?.note || '' });
  const [busy, setBusy] = useState(false);
  async function save() {
    setBusy(true);
    try {
      await api('/api/admin/referrals', 'POST', { action: 'updatePartner', id: p.id, model, rates, agreement: ag });
      toast('Terms saved');
      reload();
    } catch (e: any) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="rounded-xl bg-gray-50 p-4">
      <h4 className="font-bold text-gray-900">Agreement and earnings</h4>
      <div className="mt-3 grid gap-3 md:grid-cols-4">
        <label><span className="admin-label">How the partner earns</span><select className="admin-input" value={model} onChange={(e) => setModel(e.target.value as any)}><option value="commission">Commission from us</option><option value="partner-rate">Partner price (partner pays us)</option></select></label>
        <label><span className="admin-label">Agreement</span><select className="admin-input" value={ag.template} onChange={(e) => setAg({ ...ag, template: e.target.value })}><option>Individual</option><option>Corporate</option></select></label>
        <label><span className="admin-label">Agreement status</span><select className="admin-input" value={ag.status} onChange={(e) => setAg({ ...ag, status: e.target.value })}><option value="draft">Draft</option><option value="sent">Sent for signature</option><option value="signed">Signed</option></select></label>
        <label><span className="admin-label">Agreement number</span><input className="admin-input" placeholder="BL-REF-2026-…" value={ag.ref} onChange={(e) => setAg({ ...ag, ref: e.target.value })} /></label>
      </div>
      {model === 'commission' && st.services.length > 0 && (
        <div className="mt-3">
          <b className="text-sm">This partner's commission (empty = programme default)</b>
          <div className="mt-2 grid gap-2 md:grid-cols-2">
            {st.services.map((x) => (
              <label key={x.name} className="flex items-center gap-2 text-sm"><span className="min-w-0 flex-1 truncate">{x.name} <span className="text-gray-400">(default {x.commission || '—'})</span></span><input className="admin-input !py-1.5 !w-[110px]" inputMode="decimal" value={rates[x.name] || ''} onChange={(e) => setRates({ ...rates, [x.name]: e.target.value.replace(/[^0-9.]/g, '') })} /></label>
            ))}
          </div>
        </div>
      )}
      <div className="mt-3"><Btn size="sm" loading={busy} onClick={save}>Save terms</Btn></div>
    </div>
  );
}

function PartnerCard({ p, st, reload }: { p: Partner; st: Settings; reload: () => void }) {
  const [open, setOpen] = useState(p.profile.status === 'pending');
  const [busy, setBusy] = useState('');
  const [edit, setEdit] = useState(false);
  const [add, setAdd] = useState(false);
  const [f, setF] = useState<Record<string, string>>({});
  async function run(k: string, body: any, msg: string, after?: () => void) {
    setBusy(k);
    try {
      await api('/api/admin/referrals', 'POST', body);
      toast(msg);
      after?.();
      reload();
    } catch (e: any) {
      toast(e.message, 'error');
    } finally {
      setBusy('');
    }
  }
  const pr = p.profile;
  const wa = p.phone.replace(/[^0-9]/g, '');
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF((x) => ({ ...x, [k]: e.target.value }));
  return (
    <div className={`rounded-2xl bg-white p-5 ring-1 ring-gray-200/70 md:p-6 ${pr.status === 'pending' ? 'border-l-4 border-l-amber-400' : ''}`}>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h3 className="text-lg font-bold text-gray-900">{p.name}</h3>
            <span className={`rounded-md px-2 py-0.5 text-xs font-bold ring-1 ${PILL[pr.status]}`}>{pr.status}</span>
            <code className="rounded bg-gray-100 px-2 py-0.5 text-xs font-bold">{pr.code}</code>
          </div>
          <p className="mt-1 text-sm text-gray-500">
            {pr.type}{pr.company ? ` · ${pr.company}` : ''}{pr.profession ? ` · ${pr.profession}` : ''} · joined {formatDateTime(pr.createdAt)}
          </p>
          <p className="text-sm text-gray-500">{p.email}{p.phone ? ` · ${p.phone}` : ''}{p.lastLoginAt ? ` · last login ${formatDateTime(p.lastLoginAt)}` : ''}</p>
        </div>
        <div className="flex flex-wrap gap-2 lg:justify-end">
          {pr.status !== 'active' && <Btn size="sm" loading={busy === 'a'} onClick={() => run('a', { action: 'updatePartner', id: p.id, status: 'active' }, 'Partner approved')}>Approve</Btn>}
          {pr.status !== 'suspended' && <Btn size="sm" variant="outline" loading={busy === 'p'} onClick={() => run('p', { action: 'updatePartner', id: p.id, status: 'suspended' }, 'Partner paused')}>Pause</Btn>}
          {wa && <a className="inline-flex items-center rounded-xl bg-[#25d366] px-3 py-1.5 text-xs font-bold text-white" href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
          <Btn size="sm" variant="outline" onClick={() => { setF({ name: p.name, phone: p.phone, company: pr.company || '', payout: pr.payout || '', adminNote: pr.adminNote || '', password: '' }); setEdit(true); }}>Edit</Btn>
          <Btn size="sm" variant="danger" loading={busy === 'd'} onClick={() => confirmDialog(`Delete partner ${p.name}? Their referrals stay in Enquiries.`) && run('d', { action: 'deletePartner', id: p.id }, 'Partner deleted')}>
            <Trash2 className="h-3.5 w-3.5" /> Delete
          </Btn>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[['Referrals', String(p.kpis.total)], ['Completed', String(p.kpis.done)], ['Rewards paid', aed(p.kpis.earned)], ['Rewards pending', aed(p.kpis.pending)]].map(([l, v]) => (
          <div key={l} className="rounded-xl bg-gray-50 px-4 py-3"><div className="text-xs text-gray-500">{l}</div><div className="font-bold text-gray-900">{v}</div></div>
        ))}
      </div>
      <button type="button" className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-[#b8141b]" onClick={() => setOpen(!open)}>
        {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />} {open ? 'Hide' : 'Show'} details and referrals
      </button>
      {open && (
        <div className="mt-4 space-y-4">
          <div className="grid gap-2 text-sm text-gray-600 md:grid-cols-2">
            {pr.country && <div><b>Location:</b> {[pr.city, pr.country].filter(Boolean).join(', ')}</div>}
            {pr.services?.length ? <div><b>Services:</b> {pr.services.join(', ')}</div> : null}
            {pr.volume && <div><b>Expected monthly:</b> {pr.volume}</div>}
            {pr.comm && <div><b>Preferred contact:</b> {pr.comm}</div>}
            {pr.source && <div><b>Heard about us:</b> {pr.source}</div>}
            {pr.payout && <div><b>Payout details:</b> {pr.payout}</div>}
            {pr.notes && <div className="md:col-span-2"><b>Partner notes:</b> {pr.notes}</div>}
            {pr.adminNote && <div className="md:col-span-2"><b>Team note:</b> {pr.adminNote}</div>}
            <div className="md:col-span-2"><b>Documents:</b>{' '}
              {pr.docs?.length ? pr.docs.map((d) => <a key={d.i} className="mr-3 font-bold text-[#b8141b] underline" href={`/api/admin/referrals/doc?id=${p.id}&i=${d.i}`} target="_blank" rel="noopener noreferrer">{d.label}</a>) : 'none uploaded yet'}
            </div>
          </div>
          <LogoRow p={p} reload={reload} />
          <Terms p={p} st={st} reload={reload} />
          <Money p={p} st={st} reload={reload} />
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-gray-900">Referrals</h4>
            <Btn size="sm" variant="outline" onClick={() => { setF({ name: '', phone: '', email: '', service: '', notes: '' }); setAdd(true); }}><Plus className="h-3.5 w-3.5" /> Add referral</Btn>
          </div>
          {p.referrals.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left">
                <thead><tr className="text-xs uppercase text-gray-500"><th className="pb-2">Client</th><th className="pb-2">Service</th><th className="pb-2">Stage</th><th className="pb-2">Reward</th><th /></tr></thead>
                <tbody>{p.referrals.map((r) => <RefRow key={r.id} r={r} pid={p.id} reload={reload} />)}</tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-gray-500">No referrals yet.</p>
          )}
        </div>
      )}
      <Modal open={edit} onClose={() => setEdit(false)} title={`Edit ${p.name}`} footer={<Btn loading={busy === 'e'} onClick={() => run('e', { action: 'updatePartner', id: p.id, ...f }, 'Partner saved', () => setEdit(false))}>Save</Btn>}>
        <div className="grid gap-3 md:grid-cols-2">
          <label><span className="admin-label">Name</span><input className="admin-input" value={f.name || ''} onChange={set('name')} /></label>
          <label><span className="admin-label">Mobile</span><input className="admin-input" value={f.phone || ''} onChange={set('phone')} /></label>
          <label><span className="admin-label">Company</span><input className="admin-input" value={f.company || ''} onChange={set('company')} /></label>
          <label><span className="admin-label">New password (optional)</span><input className="admin-input" type="password" autoComplete="new-password" value={f.password || ''} onChange={set('password')} /></label>
          <label className="md:col-span-2"><span className="admin-label">Payout details</span><input className="admin-input" value={f.payout || ''} onChange={set('payout')} /></label>
          <label className="md:col-span-2"><span className="admin-label">Team note (only the team sees it)</span><textarea className="admin-input" rows={3} value={f.adminNote || ''} onChange={set('adminNote')} /></label>
        </div>
      </Modal>
      <Modal open={add} onClose={() => setAdd(false)} title={`Add a referral for ${p.name}`} footer={<Btn loading={busy === 'n'} onClick={() => run('n', { action: 'addReferral', id: p.id, ...f }, 'Referral added', () => setAdd(false))}>Add referral</Btn>}>
        <div className="grid gap-3 md:grid-cols-2">
          <label><span className="admin-label">Client name *</span><input className="admin-input" value={f.name || ''} onChange={set('name')} /></label>
          <label><span className="admin-label">Client mobile *</span><input className="admin-input" value={f.phone || ''} onChange={set('phone')} /></label>
          <label><span className="admin-label">Client email</span><input className="admin-input" value={f.email || ''} onChange={set('email')} /></label>
          <label><span className="admin-label">Service</span><input className="admin-input" value={f.service || ''} onChange={set('service')} /></label>
          <label className="md:col-span-2"><span className="admin-label">Notes</span><textarea className="admin-input" rows={3} value={f.notes || ''} onChange={set('notes')} /></label>
        </div>
      </Modal>
    </div>
  );
}

export default function ReferralsManager() {
  const [list, setList] = useState<Partner[] | null>(null);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [q, setQ] = useState('');
  const [st, setSt] = useState('');
  const [add, setAdd] = useState(false);
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState<Record<string, string>>({});
  const load = useCallback(async () => {
    try {
      const r = await api<{ partners: Partner[]; settings: Settings }>('/api/admin/referrals');
      setList(r.partners);
      setSettings(r.settings);
    } catch (e: any) {
      toast(e.message, 'error');
      setList([]);
    }
  }, []);
  useEffect(() => { load(); }, [load]);
  const shown = useMemo(() => (list || []).filter((p) => (!st || p.profile.status === st) && (!q || [p.name, p.email, p.phone, p.profile.code, p.profile.company].join(' ').toLowerCase().includes(q.toLowerCase()))), [list, q, st]);
  const count = (s: string) => (list || []).filter((p) => p.profile.status === s).length;
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF((x) => ({ ...x, [k]: e.target.value }));
  async function create() {
    setBusy(true);
    try {
      await api('/api/admin/referrals', 'POST', { action: 'addPartner', ...f });
      toast('Partner added');
      setAdd(false);
      load();
    } catch (e: any) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  }
  return (
    <div>
      <PageTitle
        title="Referral partners"
        subtitle="Partners who registered on /referral/: approval, agreements, commission per service, documents and payments both ways. New partners wait for your approval."
        actions={<Btn onClick={() => { setF({ type: 'Individual', status: 'active' }); setAdd(true); }}><Plus className="h-4 w-4" /> Add partner</Btn>}
      />
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input className="admin-input !w-[260px] !pl-9" placeholder="Search name, email, code" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        {[['', `All (${(list || []).length})`], ['pending', `Waiting approval (${count('pending')})`], ['active', `Active (${count('active')})`], ['suspended', `Paused (${count('suspended')})`]].map(([v, l]) => (
          <button key={v} type="button" onClick={() => setSt(v)} className={`rounded-full px-3.5 py-1.5 text-sm font-bold ring-1 ${st === v ? 'bg-[#b8141b] text-white ring-[#b8141b]' : 'bg-white text-gray-700 ring-gray-200'}`}>{l}</button>
        ))}
      </div>
      {settings && <SettingsPanel st={settings} reload={load} />}
      {list === null || !settings ? <Spinner /> : shown.length ? <div className="space-y-4">{shown.map((p) => <PartnerCard key={p.id} p={p} st={settings} reload={load} />)}</div> : <Empty text="No referral partners yet." />}
      <Modal open={add} onClose={() => setAdd(false)} title="Add a referral partner" footer={<Btn loading={busy} onClick={create}>Add partner</Btn>}>
        <div className="grid gap-3 md:grid-cols-2">
          <label><span className="admin-label">Full name *</span><input className="admin-input" value={f.name || ''} onChange={set('name')} /></label>
          <label><span className="admin-label">Email *</span><input className="admin-input" type="email" value={f.email || ''} onChange={set('email')} /></label>
          <label><span className="admin-label">Mobile</span><input className="admin-input" value={f.phone || ''} onChange={set('phone')} /></label>
          <label><span className="admin-label">Password for the partner (optional)</span><input className="admin-input" type="password" autoComplete="new-password" value={f.password || ''} onChange={set('password')} /></label>
          <label><span className="admin-label">Partner type</span><select className="admin-input" value={f.type} onChange={set('type')}><option>Individual</option><option>Company</option></select></label>
          <label><span className="admin-label">Company</span><input className="admin-input" value={f.company || ''} onChange={set('company')} /></label>
          <label><span className="admin-label">Status</span><select className="admin-input" value={f.status} onChange={set('status')}><option value="active">Active</option><option value="pending">Waiting approval</option><option value="suspended">Paused</option></select></label>
          <label><span className="admin-label">Profession</span><input className="admin-input" value={f.profession || ''} onChange={set('profession')} /></label>
        </div>
        <p className="mt-3 text-xs text-gray-500">Without a password, the partner sets one with "Forgot password" on the partner login.</p>
      </Modal>
    </div>
  );
}
