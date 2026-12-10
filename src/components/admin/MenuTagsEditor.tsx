'use client';
import { useEffect, useState } from 'react';
import { Save, Plus, Trash2 } from 'lucide-react';
import { Btn, Card, PageTitle, Spinner } from './ui';
import { useSetting } from './SettingsEditors';
import { TAG_COLORS, type MenuTags, type MenuTagColor } from '@/lib/vs/menutags';

const inp = 'admin-input !py-2 text-sm';
const SWATCH: Record<MenuTagColor, string> = { red: 'bg-[#EB2433] text-white', gold: 'bg-[#e7b84c] text-white', green: 'bg-[#16a34a] text-white', dark: 'bg-[#141012] text-white' };
const QUICK = ['New', 'Popular', 'Hot', 'Free', 'Fast'];

type Opt = { href: string; label: string };

/** every link of the header menu, read from the website's menu data (public/blc/blc-nav.js) */
function useMenuLinks() {
  const [opts, setOpts] = useState<Opt[]>([]);
  useEffect(() => {
    fetch('/blc/blc-nav.js')
      .then((r) => r.text())
      .then((t) => {
        const m = /window\.BL_NAV=(\{[\s\S]*?\});\n/.exec(t);
        if (!m) return;
        const nav = JSON.parse(m[1]) as { menus: { t: string; h: string; g: { t: string; l: [string, string][] }[] }[] };
        const out: Opt[] = [];
        for (const menu of nav.menus || []) {
          out.push({ href: menu.h, label: `${menu.t} (menu)` });
          for (const g of menu.g || []) for (const [name, href] of g.l || []) out.push({ href, label: `${menu.t} › ${g.t} › ${name}` });
        }
        setOpts(out);
      })
      .catch(() => setOpts([]));
  }, []);
  return opts;
}

/** Admin → Menu tags: "New", "Popular"… next to links in the header menu */
export function MenuTagsEditor() {
  const { value: v, setValue, save, saving } = useSetting<MenuTags>('menutags');
  const opts = useMenuLinks();
  if (!v) return <Spinner />;
  const items = v.items || [];
  const set = (i: number, p: Partial<MenuTags['items'][number]>) => setValue({ ...v, items: items.map((x, k) => (k === i ? { ...x, ...p } : x)) });
  return (
    <div className="max-w-4xl space-y-5">
      <PageTitle
        title="Menu tags"
        subtitle='Small labels such as "New" or "Popular" next to a link in the header menu and its drop-downs. Saved tags show on every page within a minute.'
        actions={
          <Btn onClick={() => save()} loading={saving}>
            <Save className="h-4 w-4" /> Save
          </Btn>
        }
      />
      <Card className="space-y-4">
        {!items.length && <p className="text-sm text-gray-500">No tags yet. Add one below.</p>}
        {items.map((t, i) => (
          <div key={i} className="grid gap-2 rounded-xl border border-gray-100 p-3 sm:grid-cols-[1fr_150px_150px_auto] sm:items-center">
            <div>
              <select className={inp} value={opts.some((o) => o.href === t.href) ? t.href : ''} onChange={(e) => e.target.value && set(i, { href: e.target.value })}>
                <option value="">Choose a menu link…</option>
                {opts.map((o) => (
                  <option key={o.href + o.label} value={o.href}>{o.label}</option>
                ))}
              </select>
              <input className={inp + ' mt-2'} value={t.href} placeholder="or type the link, e.g. /golden-visa/" onChange={(e) => set(i, { href: e.target.value })} />
            </div>
            <div>
              <input className={inp} value={t.text} maxLength={18} placeholder="Tag text" onChange={(e) => set(i, { text: e.target.value })} />
              <div className="mt-2 flex flex-wrap gap-1">
                {QUICK.map((q) => (
                  <button key={q} type="button" onClick={() => set(i, { text: q })} className="rounded-full px-2 py-0.5 text-[11px] font-bold ring-1 ring-gray-200 hover:bg-gray-50">{q}</button>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-1">
              {TAG_COLORS.map((c) => (
                <button key={c} type="button" onClick={() => set(i, { color: c })} className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold uppercase ${SWATCH[c]} ${t.color === c ? 'ring-2 ring-offset-2 ring-gray-900' : 'opacity-70'}`}>
                  {t.text || c}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => setValue({ ...v, items: items.filter((_, k) => k !== i) })} className="justify-self-end rounded-lg p-2 text-red-600 ring-1 ring-red-200 hover:bg-red-50" title="Remove">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
        <Btn variant="ghost" onClick={() => setValue({ ...v, items: [...items, { href: '', text: 'New', color: 'red' }] })}>
          <Plus className="h-4 w-4" /> Add a tag
        </Btn>
      </Card>
    </div>
  );
}
