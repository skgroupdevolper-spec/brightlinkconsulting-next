'use client';
// Admin → Referral partners: approve, pause, edit and delete partners; add, update and delete their referrals.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Search, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { formatDateTime } from '@/lib/utils';
import { api, toast, Btn, Modal, PageTitle, Spinner, confirmDialog, Empty } from './ui';

type Row = { id: string; ref: string; service: string; client: string; phone: string; email: string; stage: string; leadStatus: string; reward: number; rewardStatus: string; createdAt: string; message: string };
type Partner = {
  id: string; name: string; email: string; phone: string; active: boolean; lastLoginAt: string | null; createdAt: string;
  profile: { code: string; status: 'pending' | 'active' | 'suspended'; type: string; company?: string; country?: string; city?: string; profession?: string; services?: string[]; volume?: string; comm?: string; source?: string; notes?: string; payout?: string; adminNote?: string; createdAt: string };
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

function PartnerCard({ p, reload }: { p: Partner; reload: () => void }) {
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
          </div>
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
  const [q, setQ] = useState('');
  const [st, setSt] = useState('');
  const [add, setAdd] = useState(false);
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState<Record<string, string>>({});
  const load = useCallback(async () => {
    try {
      setList((await api<{ partners: Partner[] }>('/api/admin/referrals')).partners);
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
        subtitle="Partners who registered on /referral/, their referrals and rewards. New partners wait for your approval."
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
      {list === null ? <Spinner /> : shown.length ? <div className="space-y-4">{shown.map((p) => <PartnerCard key={p.id} p={p} reload={load} />)}</div> : <Empty text="No referral partners yet." />}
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
