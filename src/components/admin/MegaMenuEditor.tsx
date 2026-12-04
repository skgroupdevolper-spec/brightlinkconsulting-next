'use client';
import { useState } from 'react';
import { Save, Plus, Trash2, ArrowUp, ArrowDown, RotateCcw, ChevronDown } from 'lucide-react';
import { Btn, Card, PageTitle, Spinner, Toggle } from './ui';
import { useSetting } from './SettingsEditors';
import { defaultMega, ICON_NAMES, ICONS, type MegaMenu, type MegaTab } from '@/lib/vs/megamenu';
import { cn } from '@/lib/utils';

const inp = 'admin-input !py-2 text-sm';
const Ic = ({ n }: { n: string }) => <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: ICONS[n] || '' }} />;
function move<T>(a: T[], i: number, d: number) {
  const b = [...a];
  const j = i + d;
  if (j < 0 || j >= b.length) return b;
  [b[i], b[j]] = [b[j], b[i]];
  return b;
}
function IconPick({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center gap-2">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-[#ff4a50] to-[#b40208] text-white"><Ic n={value} /></span>
      <select className={inp} value={value} onChange={(e) => onChange(e.target.value)}>
        {ICON_NAMES.map((n) => <option key={n} value={n}>{n}</option>)}
      </select>
    </div>
  );
}
const Row = ({ children, onUp, onDown, onDel }: { children: React.ReactNode; onUp: () => void; onDown: () => void; onDel: () => void }) => (
  <div className="flex items-start gap-2">
    <div className="min-w-0 flex-1">{children}</div>
    <div className="flex shrink-0 gap-1 pt-1">
      <button type="button" onClick={onUp} className="rounded-lg p-1.5 ring-1 ring-gray-200 hover:bg-gray-50" title="Up"><ArrowUp className="h-3.5 w-3.5" /></button>
      <button type="button" onClick={onDown} className="rounded-lg p-1.5 ring-1 ring-gray-200 hover:bg-gray-50" title="Down"><ArrowDown className="h-3.5 w-3.5" /></button>
      <button type="button" onClick={onDel} className="rounded-lg p-1.5 text-red-600 ring-1 ring-red-200 hover:bg-red-50" title="Remove"><Trash2 className="h-3.5 w-3.5" /></button>
    </div>
  </div>
);

/** Admin → Menu: the big drop-down menu of the website (families on the left, their pages, an offer card) */
export function MegaMenuEditor() {
  const { value: v, setValue, save, saving } = useSetting<MegaMenu>('megamenu');
  const [open, setOpen] = useState(0);
  if (!v) return <Spinner />;
  const setTabs = (tabs: MegaTab[]) => setValue({ ...v, tabs });
  const setTab = (i: number, t: Partial<MegaTab>) => setTabs(v.tabs.map((x, k) => (k === i ? { ...x, ...t } : x)));
  return (
    <div className="space-y-5">
      <PageTitle
        title="Menu"
        subtitle="The big drop-down menu that opens from Golden Visa, Business Setup, Services and UAE Visas. Families on the left, their pages in columns, and an offer card. Saved changes show on every page within a few seconds."
        actions={
          <div className="flex gap-2">
            <Btn variant="ghost" onClick={() => confirm('Go back to the original menu? Your changes here are replaced.') && setValue({ ...defaultMega, custom: v.custom })}>
              <RotateCcw className="h-4 w-4" /> Original menu
            </Btn>
            <Btn onClick={() => save()} loading={saving}>
              <Save className="h-4 w-4" /> Save
            </Btn>
          </div>
        }
      />
      <Card>
        <Toggle checked={v.custom} onChange={(x) => setValue({ ...v, custom: x })} label="Use this menu on the website (off = the menu the website was built with)" />
      </Card>
      {v.tabs.map((t, i) => (
        <Card key={i} className="!p-0">
          <button type="button" onClick={() => setOpen(open === i ? -1 : i)} className="flex w-full items-center gap-3 p-4 text-left">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-[#ff4a50] to-[#b40208] text-white"><Ic n={t.icon} /></span>
            <span className="flex-1"><b className="block">{t.label || 'New family'}</b><span className="text-xs text-gray-500">{t.groups.length} columns · {t.groups.reduce((a, g) => a + g.links.length, 0)} links</span></span>
            <ChevronDown className={cn('h-5 w-5 transition', open === i && 'rotate-180')} />
          </button>
          {open === i && (
            <div className="space-y-5 border-t border-gray-100 p-4">
              <Row onUp={() => { setTabs(move(v.tabs, i, -1)); setOpen(i - 1); }} onDown={() => { setTabs(move(v.tabs, i, 1)); setOpen(i + 1); }} onDel={() => confirm('Remove this family from the menu?') && setTabs(v.tabs.filter((_, k) => k !== i))}>
                <div className="grid gap-3 sm:grid-cols-3">
                  <label className="space-y-1"><span className="text-xs font-bold text-gray-600">Name</span><input className={inp} value={t.label} onChange={(e) => setTab(i, { label: e.target.value })} /></label>
                  <label className="space-y-1"><span className="text-xs font-bold text-gray-600">Key (company, visa, tax, golden…)</span><input className={inp} value={t.key} onChange={(e) => setTab(i, { key: e.target.value.replace(/[^a-z0-9-]/gi, '').toLowerCase() })} /></label>
                  <label className="space-y-1"><span className="text-xs font-bold text-gray-600">Icon</span><IconPick value={t.icon} onChange={(x) => setTab(i, { icon: x })} /></label>
                </div>
              </Row>
              <div className="grid gap-4 xl:grid-cols-3">
                {t.groups.map((g, gi) => {
                  const setG = (ng: any) => setTab(i, { groups: t.groups.map((x, k) => (k === gi ? { ...x, ...ng } : x)) });
                  return (
                    <div key={gi} className="space-y-2 rounded-2xl bg-gray-50 p-3 ring-1 ring-gray-100">
                      <Row onUp={() => setTab(i, { groups: move(t.groups, gi, -1) })} onDown={() => setTab(i, { groups: move(t.groups, gi, 1) })} onDel={() => setTab(i, { groups: t.groups.filter((_, k) => k !== gi) })}>
                        <input className={inp + ' font-bold'} value={g.title} onChange={(e) => setG({ title: e.target.value })} placeholder="Column heading" />
                        <div className="mt-2"><IconPick value={g.icon} onChange={(x) => setG({ icon: x })} /></div>
                      </Row>
                      {g.links.map((l, li) => (
                        <Row key={li} onUp={() => setG({ links: move(g.links, li, -1) })} onDown={() => setG({ links: move(g.links, li, 1) })} onDel={() => setG({ links: g.links.filter((_, k) => k !== li) })}>
                          <div className="grid gap-1 rounded-xl bg-white p-2 ring-1 ring-gray-200">
                            <input className={inp} value={l.label} onChange={(e) => setG({ links: g.links.map((x, k) => (k === li ? { ...x, label: e.target.value } : x)) })} placeholder="Link name" />
                            <input className={inp + ' font-mono text-xs'} value={l.href} onChange={(e) => setG({ links: g.links.map((x, k) => (k === li ? { ...x, href: e.target.value } : x)) })} placeholder="/page/" />
                            <input className={inp} value={l.badge || ''} onChange={(e) => setG({ links: g.links.map((x, k) => (k === li ? { ...x, badge: e.target.value } : x)) })} placeholder="Badge (New, Popular…) — optional" />
                          </div>
                        </Row>
                      ))}
                      <button type="button" onClick={() => setG({ links: [...g.links, { label: 'New link', href: '/', badge: '' }] })} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-[#c4121f] hover:bg-white"><Plus className="h-3.5 w-3.5" /> Add link</button>
                    </div>
                  );
                })}
                <button type="button" onClick={() => setTab(i, { groups: [...t.groups, { title: 'New column', icon: 'star', links: [] }] })} className="grid min-h-[120px] place-items-center rounded-2xl border-2 border-dashed border-gray-200 text-sm font-bold text-gray-500 hover:border-[#e31e25] hover:text-[#c4121f]"><span className="inline-flex items-center gap-1"><Plus className="h-4 w-4" /> Add column</span></button>
              </div>
              <div className="rounded-2xl bg-gradient-to-br from-[#EB2433] to-[#8D0C16] p-4 text-white">
                <b className="mb-2 block text-sm">Offer card (right side)</b>
                <div className="grid gap-2 sm:grid-cols-2">
                  {(
                    [
                      ['kicker', 'Small label'],
                      ['title', 'Title (empty = no card)'],
                      ['text', 'Text'],
                      ['button', 'Button text'],
                      ['href', 'Button link'],
                      ['s1v', 'Number 1'],
                      ['s1l', 'Number 1 label'],
                      ['s2v', 'Number 2'],
                      ['s2l', 'Number 2 label'],
                    ] as const
                  ).map(([k, l]) => (
                    <label key={k} className={cn('space-y-1', k === 'text' && 'sm:col-span-2')}>
                      <span className="text-[11px] font-bold text-white/80">{l}</span>
                      {k === 'text' ? <textarea className={inp + ' min-h-[70px] text-gray-900'} value={(t.card as any)?.[k] || ''} onChange={(e) => setTab(i, { card: { ...t.card, [k]: e.target.value } })} /> : <input className={inp + ' text-gray-900'} value={(t.card as any)?.[k] || ''} onChange={(e) => setTab(i, { card: { ...t.card, [k]: e.target.value } })} />}
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}
        </Card>
      ))}
      <Btn variant="ghost" onClick={() => { setTabs([...v.tabs, { key: 'new' + v.tabs.length, label: 'New family', icon: 'star', groups: [{ title: 'Services', icon: 'star', links: [] }], card: { kicker: '', title: '', text: '', s1v: '', s1l: '', s2v: '', s2l: '', button: '', href: '' } }]); setOpen(v.tabs.length); }}>
        <Plus className="h-4 w-4" /> Add a family
      </Btn>
      <Card title="Bottom of the menu">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1"><span className="text-xs font-bold text-gray-600">Email</span><input className={inp} value={v.email} onChange={(e) => setValue({ ...v, email: e.target.value })} /></label>
          <label className="space-y-1"><span className="text-xs font-bold text-gray-600">Phone</span><input className={inp} value={v.phone} onChange={(e) => setValue({ ...v, phone: e.target.value })} /></label>
          <label className="space-y-1"><span className="text-xs font-bold text-gray-600">Rating title</span><input className={inp} value={v.trustTitle} onChange={(e) => setValue({ ...v, trustTitle: e.target.value })} /></label>
          <label className="space-y-1"><span className="text-xs font-bold text-gray-600">Rating text</span><input className={inp} value={v.trustText} onChange={(e) => setValue({ ...v, trustText: e.target.value })} /></label>
        </div>
        <b className="mt-4 block text-sm">Quick links (left, under the families)</b>
        <div className="mt-2 space-y-2">
          {v.quick.map((q, k) => (
            <Row key={k} onUp={() => setValue({ ...v, quick: move(v.quick, k, -1) })} onDown={() => setValue({ ...v, quick: move(v.quick, k, 1) })} onDel={() => setValue({ ...v, quick: v.quick.filter((_, j) => j !== k) })}>
              <div className="grid gap-2 sm:grid-cols-2">
                <input className={inp} value={q.label} onChange={(e) => setValue({ ...v, quick: v.quick.map((x, j) => (j === k ? { ...x, label: e.target.value } : x)) })} />
                <input className={inp + ' font-mono text-xs'} value={q.href} onChange={(e) => setValue({ ...v, quick: v.quick.map((x, j) => (j === k ? { ...x, href: e.target.value } : x)) })} />
              </div>
            </Row>
          ))}
          <button type="button" onClick={() => setValue({ ...v, quick: [...v.quick, { label: 'New link', href: '/' }] })} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-[#c4121f] hover:bg-gray-50"><Plus className="h-3.5 w-3.5" /> Add quick link</button>
        </div>
      </Card>
    </div>
  );
}
