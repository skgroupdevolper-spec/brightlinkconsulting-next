'use client';
import { useState } from 'react';
import { Save, Plus, Trash2, ArrowUp, ArrowDown, RotateCcw, ChevronDown } from 'lucide-react';
import { Btn, Card, PageTitle, Spinner, Toggle } from './ui';
import { useSetting } from './SettingsEditors';
import { defaultSiteFooter, FOOTER_ICON_NAMES, FOOTER_ICONS, type SiteFooter, type FLink } from '@/lib/vs/sitefooter';
import { cn } from '@/lib/utils';

const inp = 'admin-input !py-2 text-sm';
function move<T>(a: T[], i: number, d: number) {
  const b = [...a];
  const j = i + d;
  if (j < 0 || j >= b.length) return b;
  [b[i], b[j]] = [b[j], b[i]];
  return b;
}
const F = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <label className="block space-y-1"><span className="text-xs font-bold text-gray-600">{label}</span>{children}</label>
);
const Tools = ({ onUp, onDown, onDel }: { onUp: () => void; onDown: () => void; onDel: () => void }) => (
  <div className="flex shrink-0 gap-1">
    <button type="button" onClick={onUp} className="rounded-lg p-1.5 ring-1 ring-gray-200 hover:bg-gray-50" title="Up"><ArrowUp className="h-3.5 w-3.5" /></button>
    <button type="button" onClick={onDown} className="rounded-lg p-1.5 ring-1 ring-gray-200 hover:bg-gray-50" title="Down"><ArrowDown className="h-3.5 w-3.5" /></button>
    <button type="button" onClick={onDel} className="rounded-lg p-1.5 text-red-600 ring-1 ring-red-200 hover:bg-red-50" title="Remove"><Trash2 className="h-3.5 w-3.5" /></button>
  </div>
);
function Links({ value, onChange, addLabel = 'Add link' }: { value: FLink[]; onChange: (v: FLink[]) => void; addLabel?: string }) {
  return (
    <div className="space-y-2">
      {value.map((l, i) => (
        <div key={i} className="flex items-center gap-2">
          <input className={inp} placeholder="Words" value={l.label} onChange={(e) => onChange(value.map((x, k) => (k === i ? { ...x, label: e.target.value } : x)))} />
          <input className={inp} placeholder="/page/ or https://…" value={l.href} onChange={(e) => onChange(value.map((x, k) => (k === i ? { ...x, href: e.target.value } : x)))} />
          <Tools onUp={() => onChange(move(value, i, -1))} onDown={() => onChange(move(value, i, 1))} onDel={() => onChange(value.filter((_, k) => k !== i))} />
        </div>
      ))}
      <Btn variant="ghost" onClick={() => onChange([...value, { label: '', href: '/' }])}><Plus className="h-4 w-4" /> {addLabel}</Btn>
    </div>
  );
}
function Chips({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  return <textarea className={cn(inp, 'min-h-[70px]')} value={value.join(', ')} onChange={(e) => onChange(e.target.value.split(',').map((x) => x.trim()).filter(Boolean))} />;
}
function Section({ title, sub, children, open, onToggle }: { title: string; sub?: string; children: React.ReactNode; open: boolean; onToggle: () => void }) {
  return (
    <Card className="!p-0">
      <button type="button" onClick={onToggle} className="flex w-full items-center gap-3 p-4 text-left">
        <span className="flex-1"><b className="block">{title}</b>{sub && <span className="text-xs text-gray-500">{sub}</span>}</span>
        <ChevronDown className={cn('h-5 w-5 transition', open && 'rotate-180')} />
      </button>
      {open && <div className="space-y-4 border-t border-gray-100 p-4">{children}</div>}
    </Card>
  );
}

/** Admin → Footer: the bottom of every page (call-to-action, links, contacts, newsletter, legal lines) */
export function SiteFooterEditor() {
  const { value: raw, setValue, save, saving } = useSetting<SiteFooter>('sitefooter');
  const [open, setOpen] = useState('cta');
  if (!raw) return <Spinner />;
  const v: SiteFooter = { ...defaultSiteFooter, ...raw };
  const set = (p: Partial<SiteFooter>) => setValue({ ...v, ...p });
  const tg = (k: string) => setOpen(open === k ? '' : k);
  return (
    <div className="space-y-5">
      <PageTitle
        title="Footer content"
        subtitle="The bottom of every page: the red call-to-action band, link columns, contact cards, newsletter and legal lines. Saved changes show on every page within a few seconds."
        actions={
          <div className="flex gap-2">
            <Btn variant="ghost" onClick={() => confirm('Go back to the original footer? Your changes here are replaced.') && setValue({ ...defaultSiteFooter, custom: v.custom })}>
              <RotateCcw className="h-4 w-4" /> Original footer
            </Btn>
            <Btn onClick={() => save()} loading={saving}><Save className="h-4 w-4" /> Save</Btn>
          </div>
        }
      />
      <Card>
        <Toggle checked={v.custom} onChange={(x) => set({ custom: x })} label="Use this footer on the website (off = the footer the website was built with)" />
      </Card>

      <Section title="Call-to-action band" sub="The red band at the top of the footer" open={open === 'cta'} onToggle={() => tg('cta')}>
        <F label="Title"><input className={inp} value={v.ctaTitle} onChange={(e) => set({ ctaTitle: e.target.value })} /></F>
        <F label="Text"><textarea className={cn(inp, 'min-h-[70px]')} value={v.ctaText} onChange={(e) => set({ ctaText: e.target.value })} /></F>
        <div className="grid gap-3 sm:grid-cols-2">
          <F label="First button (white)"><div className="flex gap-2"><input className={inp} value={v.ctaButton.label} onChange={(e) => set({ ctaButton: { ...v.ctaButton, label: e.target.value } })} /><input className={inp} value={v.ctaButton.href} onChange={(e) => set({ ctaButton: { ...v.ctaButton, href: e.target.value } })} /></div></F>
          <F label="Second button (outline)"><div className="flex gap-2"><input className={inp} value={v.ctaButton2.label} onChange={(e) => set({ ctaButton2: { ...v.ctaButton2, label: e.target.value } })} /><input className={inp} value={v.ctaButton2.href} onChange={(e) => set({ ctaButton2: { ...v.ctaButton2, href: e.target.value } })} /></div></F>
        </div>
        <p className="text-xs text-gray-500">Leave the title empty to hide the band.</p>
      </Section>

      <Section title="About, rating and social links" open={open === 'brand'} onToggle={() => tg('brand')}>
        <F label="About text"><textarea className={cn(inp, 'min-h-[70px]')} value={v.about} onChange={(e) => set({ about: e.target.value })} /></F>
        <div className="grid gap-3 sm:grid-cols-3">
          <F label="Google rating (empty = hide)"><input className={inp} value={v.rating} onChange={(e) => set({ rating: e.target.value })} /></F>
          <F label="Rating words"><input className={inp} value={v.ratingText} onChange={(e) => set({ ratingText: e.target.value })} /></F>
          <F label="Licence badge (empty = hide)"><input className={inp} value={v.licence} onChange={(e) => set({ licence: e.target.value })} /></F>
        </div>
        <F label="Logo picture address"><input className={inp} value={v.logo} onChange={(e) => set({ logo: e.target.value })} /></F>
        <div className="space-y-2">
          <span className="text-xs font-bold text-gray-600">Social links (empty address = hidden)</span>
          {v.socials.map((s, i) => (
            <div key={i} className="flex items-center gap-2">
              {s.svg ? <span className="w-24 shrink-0 text-sm font-semibold">{s.label}</span> : <input className={cn(inp, 'w-24 shrink-0')} value={s.label} placeholder="Name" onChange={(e) => set({ socials: v.socials.map((x, k) => (k === i ? { ...x, label: e.target.value } : x)) })} />}
              <input className={inp} value={s.href} placeholder="https://…" onChange={(e) => set({ socials: v.socials.map((x, k) => (k === i ? { ...x, href: e.target.value } : x)) })} />
              <Tools onUp={() => set({ socials: move(v.socials, i, -1) })} onDown={() => set({ socials: move(v.socials, i, 1) })} onDel={() => set({ socials: v.socials.filter((_, k) => k !== i) })} />
            </div>
          ))}
          <Btn variant="ghost" onClick={() => set({ socials: [...v.socials, { label: 'New', href: '' }] })}><Plus className="h-4 w-4" /> Add a social link</Btn>
        </div>
      </Section>

      <Section title="Menus (link columns)" sub={`${v.columns.length} menus · add, rename, move or remove menus and links`} open={open === 'cols'} onToggle={() => tg('cols')}>
        {v.columns.map((c, i) => (
          <div key={i} className="space-y-3 rounded-2xl bg-gray-50 p-3">
            <div className="flex items-center gap-2">
              <input className={cn(inp, 'font-bold')} value={c.title} onChange={(e) => set({ columns: v.columns.map((x, k) => (k === i ? { ...x, title: e.target.value } : x)) })} />
              <Tools onUp={() => set({ columns: move(v.columns, i, -1) })} onDown={() => set({ columns: move(v.columns, i, 1) })} onDel={() => confirm('Remove this column?') && set({ columns: v.columns.filter((_, k) => k !== i) })} />
            </div>
            <Links value={c.links} onChange={(links) => set({ columns: v.columns.map((x, k) => (k === i ? { ...x, links } : x)) })} />
          </div>
        ))}
        <Btn variant="ghost" onClick={() => set({ columns: [...v.columns, { title: 'New column', links: [] }] })}><Plus className="h-4 w-4" /> Add a menu</Btn>
      </Section>

      <Section title="Contact cards" sub="Phone, office, email, address" open={open === 'contacts'} onToggle={() => tg('contacts')}>
        {v.contacts.map((c, i) => (
          <div key={i} className="grid items-end gap-2 sm:grid-cols-[1fr_1.3fr_1.3fr_auto_auto]">
            <F label="Small line"><input className={inp} value={c.kicker} onChange={(e) => set({ contacts: v.contacts.map((x, k) => (k === i ? { ...x, kicker: e.target.value } : x)) })} /></F>
            <F label="Main line"><input className={inp} value={c.value} onChange={(e) => set({ contacts: v.contacts.map((x, k) => (k === i ? { ...x, value: e.target.value } : x)) })} /></F>
            <F label="Link (tel:, mailto:, https://)"><input className={inp} value={c.href} onChange={(e) => set({ contacts: v.contacts.map((x, k) => (k === i ? { ...x, href: e.target.value } : x)) })} /></F>
            <F label="Icon">
              <div className="flex items-center gap-2">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#EB2433" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: FOOTER_ICONS[c.icon] || '' }} />
                <select className={inp} value={c.icon} onChange={(e) => set({ contacts: v.contacts.map((x, k) => (k === i ? { ...x, icon: e.target.value } : x)) })}>{FOOTER_ICON_NAMES.map((n) => <option key={n} value={n}>{n}</option>)}</select>
              </div>
            </F>
            <Tools onUp={() => set({ contacts: move(v.contacts, i, -1) })} onDown={() => set({ contacts: move(v.contacts, i, 1) })} onDel={() => set({ contacts: v.contacts.filter((_, k) => k !== i) })} />
          </div>
        ))}
        <Btn variant="ghost" onClick={() => set({ contacts: [...v.contacts, { kicker: '', value: '', href: '', icon: 'phone' }] })}><Plus className="h-4 w-4" /> Add card</Btn>
      </Section>

      <Section title="Text boxes" sub={`${(v.texts || []).length} boxes · any title, text and button`} open={open === 'texts'} onToggle={() => tg('texts')}>
        {(v.texts || []).map((t, i) => {
          const list = v.texts || [];
          const setT = (p: Partial<NonNullable<SiteFooter['texts']>[number]>) => set({ texts: list.map((x, k) => (k === i ? { ...x, ...p } : x)) });
          return (
            <div key={i} className="space-y-3 rounded-2xl bg-gray-50 p-3">
              <div className="flex items-center gap-2">
                <input className={cn(inp, 'font-bold')} placeholder="Title (optional)" value={t.title} onChange={(e) => setT({ title: e.target.value })} />
                <Tools onUp={() => set({ texts: move(list, i, -1) })} onDown={() => set({ texts: move(list, i, 1) })} onDel={() => confirm('Remove this box?') && set({ texts: list.filter((_, k) => k !== i) })} />
              </div>
              <textarea className={cn(inp, 'min-h-[80px]')} placeholder="Text (an empty line starts a new paragraph)" value={t.text} onChange={(e) => setT({ text: e.target.value })} />
              <div className="grid gap-2 sm:grid-cols-2">
                <F label="Button text (empty = no button)"><input className={inp} value={t.button?.label || ''} onChange={(e) => setT({ button: { label: e.target.value, href: t.button?.href || '/' } })} /></F>
                <F label="Button link"><input className={inp} value={t.button?.href || ''} onChange={(e) => setT({ button: { label: t.button?.label || '', href: e.target.value } })} /></F>
              </div>
            </div>
          );
        })}
        <Btn variant="ghost" onClick={() => set({ texts: [...(v.texts || []), { title: 'New box', text: '' }] })}><Plus className="h-4 w-4" /> Add a text box</Btn>
        <p className="text-xs text-gray-500">The boxes show in a row under the contact cards.</p>
      </Section>

      <Section title="Newsletter, portals and payments" open={open === 'news'} onToggle={() => tg('news')}>
        <Toggle checked={v.news !== false} onChange={(x) => set({ news: x })} label="Show the newsletter sign-up" />
        <F label="Newsletter title"><input className={inp} value={v.newsTitle} onChange={(e) => set({ newsTitle: e.target.value })} /></F>
        <F label="Newsletter text"><input className={inp} value={v.newsText} onChange={(e) => set({ newsText: e.target.value })} /></F>
        <F label="Official portals (comma between names, empty = hidden)"><Chips value={v.portals} onChange={(portals) => set({ portals })} /></F>
        <F label="We accept (comma between names, empty = hidden)"><Chips value={v.payments} onChange={(payments) => set({ payments })} /></F>
      </Section>

      <Section title="Bottom line" sub="Copyright, legal links, disclaimer" open={open === 'legal'} onToggle={() => tg('legal')}>
        <F label="Copyright line"><input className={inp} value={v.copyright} onChange={(e) => set({ copyright: e.target.value })} /></F>
        <span className="text-xs font-bold text-gray-600">Legal links</span>
        <Links value={v.legal} onChange={(legal) => set({ legal })} />
        <F label="Disclaimer (empty = hidden)"><textarea className={cn(inp, 'min-h-[70px]')} value={v.disclaimer} onChange={(e) => set({ disclaimer: e.target.value })} /></F>
      </Section>
    </div>
  );
}
