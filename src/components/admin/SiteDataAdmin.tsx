'use client';
// Admin → Prices & reviews: the visa card prices, worldwide visa prices and service starting prices shown on the
// website, and the client reviews (home page and every page's Google reviews box). Saved changes are live at once.
import { useEffect, useMemo, useState } from 'react';
import { Plus, RotateCcw, Save, Search, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import { Btn, Card, PageTitle, Spinner, api, toast } from './ui';

type Review = { n: string; w?: string; s?: string; t: string };
type Data = { visaPrices?: Record<string, number>; worldPrices?: Record<string, number>; servicePrices?: Record<string, number>; reviews?: Review[] };
type Svc = { slug: string; name: string; url: string; from: number };

const input = 'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100';

function PriceRow({ label, hint, value, onChange }: { label: string; hint?: string; value?: number; onChange: (v: string) => void }) {
  return (
    <label className="flex items-center gap-3 border-b border-slate-100 py-2 last:border-0">
      <span className="min-w-0 flex-1 text-sm">
        <span className="block font-medium text-slate-800">{label}</span>
        {hint ? <span className="block text-xs text-slate-500">{hint}</span> : null}
      </span>
      <span className="flex w-40 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 focus-within:border-red-400">
        <span className="text-xs font-semibold text-slate-500">AED</span>
        <input inputMode="numeric" className="w-full bg-transparent py-2 text-sm outline-none" placeholder="On request" value={value ? String(value) : ''} onChange={(e) => onChange(e.target.value)} />
      </span>
    </label>
  );
}

export function SiteDataAdmin() {
  const [ready, setReady] = useState(false);
  const [visaCards, setVisaCards] = useState<{ key: string; label: string }[]>([]);
  const [world, setWorld] = useState<string[]>([]);
  const [services, setServices] = useState<Svc[]>([]);
  const [defReviews, setDefReviews] = useState<Review[]>([]);
  const [d, setD] = useState<Data>({});
  const [reviews, setReviews] = useState<Review[]>([]);
  const [useOwn, setUseOwn] = useState(false);
  const [q, setQ] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api('/api/admin/vs/sitedata').then((r) => {
      setVisaCards(r.visaCards); setWorld(r.worldVisas); setServices(r.services); setDefReviews(r.defaultReviews);
      setD(r.data || {});
      const own = (r.data?.reviews || []) as Review[];
      setUseOwn(own.length > 0);
      setReviews(own.length ? own : r.defaultReviews);
      setReady(true);
    });
  }, []);

  const num = (v: string) => Math.round(Number(v.replace(/[^\d.]/g, ''))) || 0;
  const setPrice = (f: 'visaPrices' | 'worldPrices' | 'servicePrices', k: string, v: string) =>
    setD((x) => { const o = { ...(x[f] || {}) }; const n = num(v); if (n) o[k] = n; else delete o[k]; return { ...x, [f]: o }; });
  const shown = useMemo(() => services.filter((s) => !q || (s.name + ' ' + s.url).toLowerCase().includes(q.toLowerCase())), [services, q]);
  const editRev = (i: number, k: keyof Review, v: string) => { setUseOwn(true); setReviews((r) => r.map((x, j) => (j === i ? { ...x, [k]: v } : x))); };
  const move = (i: number, by: number) => { setUseOwn(true); setReviews((r) => { const a = [...r]; const j = i + by; if (j < 0 || j >= a.length) return a; [a[i], a[j]] = [a[j], a[i]]; return a; }); };

  async function save() {
    setSaving(true);
    try {
      const r = await api('/api/admin/vs/sitedata', 'POST', { ...d, reviews, useReviews: useOwn });
      setD(r.data);
      toast('Saved — live on the website');
    } catch (e: any) {
      toast(e.message, 'error');
    } finally {
      setSaving(false);
    }
  }
  if (!ready) return <Spinner />;

  return (
    <div>
      <PageTitle
        title="Prices & reviews"
        subtitle="Prices shown on the visa cards, worldwide visas and the home page price list, and the client reviews on the website. Leave a price empty to show 'Price on request' (or the figure from the service page's own fee table)."
        actions={<Btn onClick={save} loading={saving}><Save className="h-4 w-4" /> Save</Btn>}
      />
      <div className="grid gap-5 xl:grid-cols-2">
        <div className="space-y-5">
          <Card className="p-5">
            <h3 className="mb-1 font-semibold">UAE visa cards</h3>
            <p className="mb-3 text-xs text-slate-500">Home page and UAE Visas page — "Choose your visa" cards.</p>
            {visaCards.map((v) => <PriceRow key={v.key} label={v.label} value={d.visaPrices?.[v.key]} onChange={(x) => setPrice('visaPrices', v.key, x)} />)}
          </Card>
          <Card className="p-5">
            <h3 className="mb-1 font-semibold">Visas worldwide</h3>
            <p className="mb-3 text-xs text-slate-500">The boarding-pass cards. Without a price the card shows "Ask on WhatsApp".</p>
            {world.map((w) => <PriceRow key={w} label={w} value={d.worldPrices?.[w]} onChange={(x) => setPrice('worldPrices', w, x)} />)}
          </Card>
          <Card className="p-5">
            <h3 className="mb-1 font-semibold">Service starting prices</h3>
            <p className="mb-3 text-xs text-slate-500">Home page "Prices" section. The grey figure is taken from the service page itself; type a price to use your own instead.</p>
            <label className="mb-2 flex items-center gap-2 rounded-lg border border-slate-200 px-3"><Search className="h-4 w-4 text-slate-400" /><input className="w-full py-2 text-sm outline-none" placeholder="Search a service" value={q} onChange={(e) => setQ(e.target.value)} /></label>
            <div className="max-h-[520px] overflow-auto pr-1">
              {shown.map((s) => (
                <PriceRow key={s.slug} label={s.name} hint={(s.from ? 'From the page: AED ' + s.from.toLocaleString('en-US') : 'No price on the page') + ' · ' + s.url}
                  value={d.servicePrices?.[s.slug]} onChange={(x) => setPrice('servicePrices', s.slug, x)} />
              ))}
            </div>
          </Card>
        </div>
        <Card className="p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-semibold">Client reviews ({reviews.length})</h3>
              <p className="text-xs text-slate-500">{useOwn ? 'Your edited list is used on the website.' : 'The Google reviews built into the site are used. Edit, add or remove to use your own list.'}</p>
            </div>
            <div className="flex gap-2">
              <Btn variant="ghost" onClick={() => { setUseOwn(true); setReviews((r) => [{ n: '', s: '', w: '', t: '' }, ...r]); }}><Plus className="h-4 w-4" /> Add review</Btn>
              {useOwn ? <Btn variant="ghost" onClick={() => { setUseOwn(false); setReviews(defReviews); }}><RotateCcw className="h-4 w-4" /> Use built-in</Btn> : null}
            </div>
          </div>
          <div className="max-h-[1100px] space-y-3 overflow-auto pr-1">
            {reviews.map((r, i) => (
              <div key={i} className="rounded-xl border border-slate-200 p-3">
                <div className="mb-2 grid grid-cols-3 gap-2">
                  <input className={input} placeholder="Name" value={r.n} onChange={(e) => editRev(i, 'n', e.target.value)} />
                  <input className={input} placeholder="Service (e.g. Golden Visa)" value={r.s || ''} onChange={(e) => editRev(i, 's', e.target.value)} />
                  <input className={input} placeholder="When (e.g. 2 weeks ago)" value={r.w || ''} onChange={(e) => editRev(i, 'w', e.target.value)} />
                </div>
                <textarea className={input + ' min-h-[80px]'} placeholder="Review text" value={r.t} onChange={(e) => editRev(i, 't', e.target.value)} />
                <div className="mt-2 flex justify-end gap-1">
                  <Btn variant="ghost" onClick={() => move(i, -1)} aria-label="Move up"><ArrowUp className="h-4 w-4" /></Btn>
                  <Btn variant="ghost" onClick={() => move(i, 1)} aria-label="Move down"><ArrowDown className="h-4 w-4" /></Btn>
                  <Btn variant="ghost" onClick={() => { setUseOwn(true); setReviews((x) => x.filter((_, j) => j !== i)); }} aria-label="Remove"><Trash2 className="h-4 w-4" /></Btn>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
