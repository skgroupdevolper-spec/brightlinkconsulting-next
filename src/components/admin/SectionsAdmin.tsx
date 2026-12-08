'use client';
// Admin → Website sections: show or hide every section of the service pages and set its colours,
// for all pages at once or for one page; plus the page background. Saved changes are live at once.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Eye, EyeOff, RotateCcw, Save, Search } from 'lucide-react';
import { Btn, Card, PageTitle, Spinner, api, toast } from './ui';
import { cn } from '@/lib/utils';

type Rule = { hide?: string[]; bg?: Record<string, string>; fg?: Record<string, string>; pageBg?: string };
type Store = { all?: Rule; pages?: Record<string, Rule> };

export function SectionsAdmin() {
  const [types, setTypes] = useState<{ key: string; label: string }[]>([]);
  const [pages, setPages] = useState<{ path: string; title: string }[]>([]);
  const [st, setSt] = useState<Store>({ all: {}, pages: {} });
  const [scope, setScope] = useState<string>(''); // '' = all pages
  const [q, setQ] = useState('');
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState('/golden-visa/dubai-golden-visa/');
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    api('/api/admin/vs/sections').then((r) => {
      setTypes(r.types);
      setPages(r.pages);
      setSt({ all: r.sections?.all || {}, pages: r.sections?.pages || {} });
    });
  }, []);

  const rule: Rule = (scope ? st.pages?.[scope] : st.all) || {};
  const setRule = (fn: (r: Rule) => Rule) =>
    setSt((s) => (scope ? { ...s, pages: { ...(s.pages || {}), [scope]: fn({ ...((s.pages || {})[scope] || {}) }) } } : { ...s, all: fn({ ...(s.all || {}) }) }));
  const toggle = (k: string) => setRule((r) => { const h = new Set(r.hide || []); h.has(k) ? h.delete(k) : h.add(k); return { ...r, hide: [...h] }; });
  const setColor = (f: 'bg' | 'fg', k: string, v: string) => setRule((r) => { const o = { ...(r[f] || {}) }; if (v) o[k] = v; else delete o[k]; return { ...r, [f]: o }; });
  const filtered = useMemo(() => pages.filter((p) => !q || (p.path + ' ' + p.title).toLowerCase().includes(q.toLowerCase())).slice(0, 60), [pages, q]);
  const changed = useMemo(() => new Set(Object.keys(st.pages || {}).filter((k) => { const r = st.pages![k]; return r && ((r.hide || []).length || Object.keys(r.bg || {}).length || Object.keys(r.fg || {}).length || r.pageBg); })), [st]);

  async function save() {
    setSaving(true);
    try {
      await api('/api/admin/vs/sections', 'POST', st);
      toast('Sections saved — live on the website');
      if (frame.current) frame.current.src = frame.current.src;
    } catch (e: any) {
      toast(e.message, 'error');
    } finally {
      setSaving(false);
    }
  }
  if (!types.length) return <Spinner />;

  return (
    <div>
      <PageTitle
        title="Website sections"
        subtitle="Show or hide each section and change its colours — for every page at once, or for one page only. A page's own settings win over the 'All pages' settings."
        actions={<Btn onClick={save} loading={saving}><Save className="h-4 w-4" /> Save sections</Btn>}
      />
      <div className="grid gap-5 xl:grid-cols-[460px_1fr]">
        <div className="space-y-5">
          <Card title="Which pages?">
            <div className="space-y-3 p-5">
              <button type="button" onClick={() => setScope('')} className={cn('w-full rounded-xl border px-4 py-3 text-left text-sm font-semibold', !scope ? 'border-red-500 bg-red-50 text-red-700' : 'border-gray-200')}>All pages</button>
              <label className="flex items-center gap-2 rounded-xl border border-gray-200 px-3">
                <Search className="h-4 w-4 text-gray-400" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find one page…" className="w-full py-2.5 text-sm outline-none" />
              </label>
              <div className="max-h-56 overflow-auto rounded-xl border border-gray-100">
                {filtered.map((p) => (
                  <button key={p.path} type="button" onClick={() => { setScope(p.path); setPreview(p.path.endsWith('/') ? p.path : p.path + '/'); }} className={cn('flex w-full items-center justify-between gap-2 border-b border-gray-50 px-3 py-2 text-left text-sm', scope === p.path && 'bg-red-50 text-red-700')}>
                    <span className="min-w-0"><span className="block truncate font-semibold">{p.title}</span><span className="block truncate font-mono text-[11px] text-gray-400">{p.path}</span></span>
                    {changed.has(p.path) && <span className="shrink-0 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700">changed</span>}
                  </button>
                ))}
              </div>
            </div>
          </Card>
          <Card title={scope ? 'Sections on ' + scope : 'Sections on all pages'}>
            <div className="divide-y divide-gray-50">
              {types.map((t) => {
                const hidden = (rule.hide || []).includes(t.key);
                return (
                  <div key={t.key} className={cn('flex items-center gap-3 px-5 py-3', hidden && 'opacity-60')}>
                    <button type="button" onClick={() => toggle(t.key)} title={hidden ? 'Show' : 'Hide'} className={cn('grid h-8 w-8 shrink-0 place-items-center rounded-lg border', hidden ? 'border-gray-200 text-gray-400' : 'border-red-200 bg-red-50 text-red-600')}>
                      {hidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                    <span className="min-w-0 flex-1 text-sm font-semibold">{t.label}</span>
                    <label className="flex items-center gap-1 text-[11px] text-gray-500" title="Background">
                      <input type="color" className="h-7 w-8 cursor-pointer rounded border border-gray-200" value={rule.bg?.[t.key] || '#ffffff'} onChange={(e) => setColor('bg', t.key, e.target.value)} disabled={hidden} />Bg
                    </label>
                    <label className="flex items-center gap-1 text-[11px] text-gray-500" title="Text">
                      <input type="color" className="h-7 w-8 cursor-pointer rounded border border-gray-200" value={rule.fg?.[t.key] || '#141012'} onChange={(e) => setColor('fg', t.key, e.target.value)} disabled={hidden} />Text
                    </label>
                    {(rule.bg?.[t.key] || rule.fg?.[t.key]) && (
                      <button type="button" title="Original colours" onClick={() => { setColor('bg', t.key, ''); setColor('fg', t.key, ''); }} className="text-gray-400 hover:text-gray-700"><RotateCcw className="h-3.5 w-3.5" /></button>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>
          <Card title="Page background">
            <div className="flex items-center gap-3 p-5">
              <input type="color" className="h-9 w-11 cursor-pointer rounded border border-gray-200" value={rule.pageBg || '#ffffff'} onChange={(e) => setRule((r) => ({ ...r, pageBg: e.target.value }))} />
              <span className="text-sm text-gray-600">{rule.pageBg || 'Original'}</span>
              {rule.pageBg && <Btn size="sm" variant="ghost" onClick={() => setRule((r) => ({ ...r, pageBg: '' }))}><RotateCcw className="h-3.5 w-3.5" /> Original</Btn>}
            </div>
          </Card>
        </div>
        <Card title="Preview (after saving)">
          <div className="flex items-center gap-2 border-b border-gray-100 px-4 py-2">
            <input value={preview} onChange={(e) => setPreview(e.target.value)} className="w-full rounded-lg border border-gray-200 px-3 py-1.5 font-mono text-xs" />
          </div>
          <iframe ref={frame} src={preview} className="h-[78vh] w-full rounded-b-2xl" title="Website preview" />
        </Card>
      </div>
    </div>
  );
}
