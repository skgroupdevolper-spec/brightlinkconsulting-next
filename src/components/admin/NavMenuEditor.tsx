'use client';
import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { Save, Plus, Trash2, ArrowUp, ArrowDown, RotateCcw, ChevronDown, ExternalLink, Smartphone, Eye, EyeOff } from 'lucide-react';
import { Btn, Card, PageTitle, Spinner, Toggle } from './ui';
import { useSetting } from './SettingsEditors';
import { cn } from '@/lib/utils';
import type { NavGroup, NavMenu, NavMenus, PhoneItem, PhoneMenu } from '@/lib/vs/navmenu';

const inp = 'admin-input !py-2 text-sm';
function move<T>(a: T[], i: number, d: number) {
  const b = [...a];
  const j = i + d;
  if (j < 0 || j >= b.length) return b;
  [b[i], b[j]] = [b[j], b[i]];
  return b;
}
const Tools = ({ onUp, onDown, onDel, label }: { onUp: () => void; onDown: () => void; onDel: () => void; label: string }) => (
  <div className="flex shrink-0 gap-1">
    <button type="button" onClick={onUp} className="rounded-lg p-1.5 ring-1 ring-gray-200 hover:bg-gray-50" title="Move up"><ArrowUp className="h-3.5 w-3.5" /></button>
    <button type="button" onClick={onDown} className="rounded-lg p-1.5 ring-1 ring-gray-200 hover:bg-gray-50" title="Move down"><ArrowDown className="h-3.5 w-3.5" /></button>
    <button type="button" onClick={() => confirm(`Remove this ${label}?`) && onDel()} className="rounded-lg p-1.5 text-red-600 ring-1 ring-red-200 hover:bg-red-50" title="Remove"><Trash2 className="h-3.5 w-3.5" /></button>
  </div>
);

/** the menu the website was built with (public/blc/blc-nav.js) */
async function builtMenus(): Promise<NavMenu[]> {
  const t = await fetch('/blc/blc-nav.js?admin=' + Date.now()).then((r) => r.text());
  const m = /window\.BL_NAV=(\{[\s\S]*?\});\n/.exec(t);
  if (!m) return [];
  const nav = JSON.parse(m[1]) as { menus: NavMenu[] };
  return (nav.menus || []).map((x) => ({ ...x, k: x.t }));
}

/** Admin → Menu: the header menu of every page (menu words, drop-down groups and links, phone menu) */
export function NavMenuEditor() {
  const { value: v, setValue, save, saving } = useSetting<NavMenus>('navmenu');
  const [open, setOpen] = useState(0);
  const [tried, setTried] = useState(false);
  const [built, setBuilt] = useState<NavMenu[] | null>(null);
  useEffect(() => { builtMenus().then(setBuilt).catch(() => null); }, []);
  // first visit: start from the menu the website shows now
  useEffect(() => {
    if (v && !v.menus?.length && !tried) {
      setTried(true);
      builtMenus().then((menus) => setValue({ custom: false, ...v, menus })).catch(() => null);
    }
  }, [v, tried, setValue]);
  if (!v) return <Spinner />;
  if (!v.menus?.length) return tried ? <Card className="p-5 text-sm text-gray-500">Loading the website's menu… If this stays, reload the page.</Card> : <Spinner />;
  const menus = v.menus;
  const setMenus = (m: NavMenu[]) => setValue({ ...v, menus: m });
  const setMenu = (i: number, p: Partial<NavMenu>) => setMenus(menus.map((x, k) => (k === i ? { ...x, ...p } : x)));
  const setGroups = (i: number, g: NavGroup[]) => setMenu(i, { g });
  // website pages in the built menu that this saved menu does not link, and links here that go to another website
  // although the built menu has our own page with the same name in the same group
  const norm = (x: string) => x.trim().toLowerCase();
  const have = new Set(menus.flatMap((m) => m.g.flatMap((g) => g.l.map((l) => l[1]))));
  const missing: { m: string; g: string; l: [string, string] }[] = [];
  const outside: { m: string; g: string; n: string; from: string; to: string }[] = [];
  (built || []).forEach((bm) => bm.g.forEach((bg) => bg.l.forEach((bl) => {
    const sm = menus.find((x) => norm(x.k || x.t) === norm(bm.t) || norm(x.t) === norm(bm.t));
    const sg = sm && sm.g.find((x) => norm(x.t) === norm(bg.t));
    const same = sg && sg.l.find((x) => norm(x[0]) === norm(bl[0]));
    if (same && same[1] !== bl[1] && /^https?:/i.test(same[1]) && bl[1].startsWith('/')) outside.push({ m: bm.t, g: bg.t, n: bl[0], from: same[1], to: bl[1] });
    else if (!have.has(bl[1]) && !same) missing.push({ m: bm.t, g: bg.t, l: bl as [string, string] });
  })));
  const addMissing = () => {
    let next: NavMenu[] = menus.map((m) => ({ ...m, g: m.g.map((g) => ({ ...g, l: [...g.l] })) }));
    outside.forEach((o) => next.forEach((m) => m.g.forEach((g) => { if (norm(g.t) === norm(o.g)) g.l = g.l.map((x) => (norm(x[0]) === norm(o.n) && x[1] === o.from ? [x[0], o.to] : x)); })));
    missing.forEach((x) => {
      let m = next.find((y) => norm(y.k || y.t) === norm(x.m) || norm(y.t) === norm(x.m));
      if (!m) { m = { t: x.m, k: x.m, h: (built || []).find((b) => b.t === x.m)?.h || '#', g: [] }; next = [...next, m]; }
      let g = m.g.find((y) => norm(y.t) === norm(x.g));
      if (!g) {
        g = { t: x.g, l: [] };
        // a new group goes where it is in the built menu
        const order = ((built || []).find((b) => b.t === x.m)?.g || []).map((b) => norm(b.t));
        const at = order.indexOf(norm(x.g));
        const after = m.g.findIndex((y) => order.indexOf(norm(y.t)) > at);
        if (after < 0) m.g.push(g); else m.g.splice(after, 0, g);
      }
      if (!g.l.some((l) => l[1] === x.l[1])) g.l.push(x.l);
    });
    setMenus(next);
  };
  return (
    <div className="max-w-5xl space-y-5">
      <PageTitle
        title="Menu"
        subtitle="The header menu on every page: the menu words, and the groups and links in each drop-down. Add, rename, move or remove anything, then Save. Changes show on the website within a minute."
        actions={
          <div className="flex gap-2">
            <Btn variant="ghost" onClick={() => confirm('Start again from the menu the website was built with? Your changes here are replaced.') && builtMenus().then((m) => setMenus(m))}>
              <RotateCcw className="h-4 w-4" /> Original menu
            </Btn>
            <Btn onClick={() => save()} loading={saving}>
              <Save className="h-4 w-4" /> Save
            </Btn>
          </div>
        }
      />
      {v.custom && (missing.length > 0 || outside.length > 0) && (
        <Card className="space-y-2 border-amber-200 bg-amber-50 p-5 text-sm">
          <b className="block text-amber-900">
            {missing.length} website page{missing.length === 1 ? '' : 's'} not in this menu{outside.length ? ` · ${outside.length} link${outside.length === 1 ? '' : 's'} to another website although our own page exists` : ''}
          </b>
          <p className="text-amber-800">This saved menu is shown on the website instead of the built one, so pages added to the website since it was saved do not appear. Add them below (each in its group), check, then Save.</p>
          <details className="text-amber-900">
            <summary className="cursor-pointer font-semibold">See the list</summary>
            <ul className="mt-2 max-h-64 list-disc space-y-0.5 overflow-auto pl-5">
              {outside.map((o, k) => <li key={'o' + k}>{o.m} › {o.g} › {o.n}: {o.from} → {o.to}</li>)}
              {missing.map((x, k) => <li key={k}>{x.m} › {x.g} › {x.l[0]} ({x.l[1]})</li>)}
            </ul>
          </details>
          <Btn size="sm" onClick={addMissing}><Plus className="h-4 w-4" /> Add the missing pages</Btn>
        </Card>
      )}
      <Card className="space-y-3 p-5">
        <Toggle checked={!!v.custom} onChange={(x) => setValue({ ...v, custom: x })} label="Use this menu on the website (off = the menu the website was built with)" />
        <div className="flex flex-wrap gap-2 text-sm">
          <span className="text-gray-500">Also for the drop-downs:</span>
          <Link href="/admin/menu-tags" className="inline-flex items-center gap-1 font-semibold text-[#c4121f] hover:underline">Tags (New, Popular) <ExternalLink className="h-3.5 w-3.5" /></Link>
          <Link href="/admin/menu-cards" className="inline-flex items-center gap-1 font-semibold text-[#c4121f] hover:underline">Offer cards <ExternalLink className="h-3.5 w-3.5" /></Link>
          <Link href="/admin/menu-tiles" className="inline-flex items-center gap-1 font-semibold text-[#c4121f] hover:underline">Featured tiles <ExternalLink className="h-3.5 w-3.5" /></Link>
        </div>
      </Card>

      {menus.map((m, i) => (
        <Card key={i} className="!p-0">
          <div className="flex items-center gap-3 p-4">
            <button type="button" onClick={() => setOpen(open === i ? -1 : i)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#ff4a50] to-[#b40208] text-sm font-bold text-white">{i + 1}</span>
              <span className="min-w-0 flex-1">
                <b className="block truncate">{m.t || 'New menu'}</b>
                <span className="text-xs text-gray-500">{m.g.length} groups · {m.g.reduce((a, g) => a + g.l.length, 0)} links</span>
              </span>
              <ChevronDown className={cn('h-5 w-5 shrink-0 transition', open === i && 'rotate-180')} />
            </button>
            <Tools label="menu" onUp={() => { setMenus(move(menus, i, -1)); setOpen(i - 1); }} onDown={() => { setMenus(move(menus, i, 1)); setOpen(i + 1); }} onDel={() => setMenus(menus.filter((_, k) => k !== i))} />
          </div>
          {open === i && (
            <div className="space-y-4 border-t border-gray-100 p-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <label>
                  <span className="mb-1 block text-xs font-semibold text-gray-500">Menu name (in the header)</span>
                  <input className={inp + ' w-full'} value={m.t} onChange={(e) => setMenu(i, { t: e.target.value })} />
                </label>
                <label>
                  <span className="mb-1 block text-xs font-semibold text-gray-500">Link when the name is clicked</span>
                  <input className={inp + ' w-full'} value={m.h} placeholder="/services/" onChange={(e) => setMenu(i, { h: e.target.value })} />
                </label>
              </div>
              {m.g.map((g, gi) => (
                <div key={gi} className="rounded-xl border border-gray-100 bg-gray-50/60 p-3">
                  <div className="mb-2 flex items-center gap-2">
                    <input className={inp + ' flex-1 font-semibold'} value={g.t} placeholder="Group heading" onChange={(e) => setGroups(i, m.g.map((x, k) => (k === gi ? { ...x, t: e.target.value } : x)))} />
                    <Tools label="group" onUp={() => setGroups(i, move(m.g, gi, -1))} onDown={() => setGroups(i, move(m.g, gi, 1))} onDel={() => setGroups(i, m.g.filter((_, k) => k !== gi))} />
                  </div>
                  <div className="space-y-2">
                    {g.l.map(([n, h], li) => {
                      const setLinks = (l: [string, string][]) => setGroups(i, m.g.map((x, k) => (k === gi ? { ...x, l } : x)));
                      return (
                        <div key={li} className="flex items-center gap-2">
                          <input className={inp + ' w-2/5'} value={n} placeholder="Link name" onChange={(e) => setLinks(g.l.map((x, k) => (k === li ? [e.target.value, x[1]] : x)))} />
                          <input className={inp + ' flex-1'} value={h} placeholder="/page/ or https://…" onChange={(e) => setLinks(g.l.map((x, k) => (k === li ? [x[0], e.target.value] : x)))} />
                          <Tools label="link" onUp={() => setLinks(move(g.l, li, -1))} onDown={() => setLinks(move(g.l, li, 1))} onDel={() => setLinks(g.l.filter((_, k) => k !== li))} />
                        </div>
                      );
                    })}
                    <Btn variant="ghost" size="sm" onClick={() => setGroups(i, m.g.map((x, k) => (k === gi ? { ...x, l: [...x.l, ['', ''] as [string, string]] } : x)))}>
                      <Plus className="h-4 w-4" /> Add a link
                    </Btn>
                  </div>
                </div>
              ))}
              <Btn variant="outline" size="sm" onClick={() => setGroups(i, [...m.g, { t: 'New group', l: [] }])}>
                <Plus className="h-4 w-4" /> Add a group
              </Btn>
            </div>
          )}
        </Card>
      ))}
      <Btn variant="outline" onClick={() => { setMenus([...menus, { t: 'New menu', h: '/contact-us/', g: [{ t: 'New group', l: [] }] }]); setOpen(menus.length); }}>
        <Plus className="h-4 w-4" /> Add a menu
      </Btn>
      <p className="text-xs text-gray-500">Tip: a renamed menu keeps its featured tiles, offer card and icon. A new menu gets a general offer card you can change in Offer cards.</p>
    </div>
  );
}

/** the phone menu as the website shows it now: Home, every header menu, Contact */
function startPhone(menus: NavMenu[]): PhoneMenu {
  return {
    custom: false,
    items: [
      { kind: 'link', t: 'Home', h: '/' },
      ...menus.map((m) => ({ kind: 'menu' as const, t: m.t, h: m.h })),
      { kind: 'link', t: 'Contact', h: '/contact-us/' },
    ],
    lang: true,
    wa: true, waText: 'Chat on WhatsApp', waHref: 'https://wa.me/971566556645',
    call: true, callText: 'Call +971 56 655 6645', callHref: 'tel:+971566556645',
    social: true,
    size: 18,
    bg: '',
  };
}

const KINDS: { k: PhoneItem['kind']; label: string }[] = [
  { k: 'link', label: 'Link' },
  { k: 'menu', label: 'Header menu (its drop-down)' },
  { k: 'drop', label: 'Own drop-down' },
];

/** Admin → Menu → Phone menu: the menu opened with the ☰ button on phones and tablets */
function PhoneMenuEditor({ value, menus, onChange, onSave, saving }: { value?: PhoneMenu; menus: NavMenu[]; onChange: (p: PhoneMenu) => void; onSave: () => void; saving: boolean }) {
  const [openItem, setOpenItem] = useState(-1);
  const p = value && value.items?.length ? value : startPhone(menus);
  const set = (x: Partial<PhoneMenu>) => onChange({ ...p, ...x });
  const items = p.items;
  const setItems = (it: PhoneItem[]) => set({ items: it });
  const setItem = (i: number, x: Partial<PhoneItem>) => setItems(items.map((y, k) => (k === i ? { ...y, ...x } : y)));
  const field = (label: string, el: ReactNode) => (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-gray-500">{label}</span>
      {el}
    </label>
  );
  return (
    <Card className="space-y-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gray-900 text-white"><Smartphone className="h-4 w-4" /></span>
          <div>
            <b className="block">Phone menu</b>
            <span className="text-xs text-gray-500">The menu that opens with the ☰ button on phones and tablets. Add, remove, hide, rename or move any line, then Save.</span>
          </div>
        </div>
        <div className="flex gap-2">
          <Btn variant="ghost" size="sm" onClick={() => confirm('Start the phone menu again from the header menus? Your phone menu changes are replaced.') && onChange({ ...startPhone(menus), custom: p.custom })}>
            <RotateCcw className="h-4 w-4" /> Start again
          </Btn>
          <Btn size="sm" onClick={onSave} loading={saving}><Save className="h-4 w-4" /> Save</Btn>
        </div>
      </div>
      <Toggle checked={!!p.custom} onChange={(x) => set({ custom: x })} label="Use this phone menu on the website (off = the phone menu shows the header menus)" />

      <div className="space-y-2">
        {items.map((it, i) => (
          <div key={i} className={cn('rounded-xl border border-gray-100 bg-gray-50/60', it.hide && 'opacity-60')}>
            <div className="flex items-center gap-2 p-2.5">
              <button type="button" onClick={() => setOpenItem(openItem === i ? -1 : i)} className="flex min-w-0 flex-1 items-center gap-2 text-left">
                <span className="w-6 shrink-0 text-center text-xs font-bold text-gray-400">{i + 1}</span>
                <b className="truncate text-sm">{it.t || 'New line'}</b>
                <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-gray-500 ring-1 ring-gray-200">{KINDS.find((k) => k.k === it.kind)?.label}</span>
                {it.hide && <span className="shrink-0 text-[11px] font-semibold text-amber-700">hidden</span>}
                <ChevronDown className={cn('ml-auto h-4 w-4 shrink-0 transition', openItem === i && 'rotate-180')} />
              </button>
              <button type="button" onClick={() => setItem(i, { hide: !it.hide })} className="rounded-lg p-1.5 ring-1 ring-gray-200 hover:bg-white" title={it.hide ? 'Show' : 'Hide'}>
                {it.hide ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              </button>
              <Tools label="line" onUp={() => { setItems(move(items, i, -1)); setOpenItem(i - 1); }} onDown={() => { setItems(move(items, i, 1)); setOpenItem(i + 1); }} onDel={() => setItems(items.filter((_, k) => k !== i))} />
            </div>
            {openItem === i && (
              <div className="space-y-3 border-t border-gray-100 p-3">
                <div className="grid gap-3 sm:grid-cols-3">
                  {field('Type', (
                    <select className={inp + ' w-full'} value={it.kind} onChange={(e) => {
                      const kind = e.target.value as PhoneItem['kind'];
                      setItem(i, kind === 'menu' && menus.length ? { kind, h: (menus.find((m) => m.h === it.h) || menus[0]).h } : kind === 'drop' ? { kind, l: it.l || [] } : { kind });
                    }}>
                      {KINDS.map((k) => <option key={k.k} value={k.k}>{k.label}</option>)}
                    </select>
                  ))}
                  {field('Name shown', <input className={inp + ' w-full'} value={it.t} onChange={(e) => setItem(i, { t: e.target.value })} />)}
                  {it.kind === 'menu'
                    ? field('Header menu', (
                        <select className={inp + ' w-full'} value={it.h} onChange={(e) => { const m = menus.find((x) => x.h === e.target.value); setItem(i, { h: e.target.value, t: it.t || m?.t || '' }); }}>
                          {menus.map((m) => <option key={m.h + m.t} value={m.h}>{m.t}</option>)}
                          {!menus.some((m) => m.h === it.h) && <option value={it.h}>{it.h}</option>}
                        </select>
                      ))
                    : field('Link', <input className={inp + ' w-full'} value={it.h} placeholder="/page/ or https://…" onChange={(e) => setItem(i, { h: e.target.value })} />)}
                </div>
                {it.kind === 'menu' && <p className="text-xs text-gray-500">Opens the same pages as this menu in the header (its groups and links, already in every language).</p>}
                {it.kind === 'drop' && (
                  <div className="space-y-2">
                    <span className="block text-xs font-semibold text-gray-500">Links in this drop-down</span>
                    {(it.l || []).map(([n, h], li) => {
                      const setL = (l: [string, string][]) => setItem(i, { l });
                      const l = it.l || [];
                      return (
                        <div key={li} className="flex items-center gap-2">
                          <input className={inp + ' w-2/5'} value={n} placeholder="Link name" onChange={(e) => setL(l.map((x, k) => (k === li ? [e.target.value, x[1]] : x)))} />
                          <input className={inp + ' flex-1'} value={h} placeholder="/page/ or https://…" onChange={(e) => setL(l.map((x, k) => (k === li ? [x[0], e.target.value] : x)))} />
                          <Tools label="link" onUp={() => setL(move(l, li, -1))} onDown={() => setL(move(l, li, 1))} onDel={() => setL(l.filter((_, k) => k !== li))} />
                        </div>
                      );
                    })}
                    <Btn variant="ghost" size="sm" onClick={() => setItem(i, { l: [...(it.l || []), ['', '']] })}><Plus className="h-4 w-4" /> Add a link</Btn>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
        <div className="flex flex-wrap gap-2">
          <Btn variant="outline" size="sm" onClick={() => { setItems([...items, { kind: 'link', t: 'New link', h: '/' }]); setOpenItem(items.length); }}><Plus className="h-4 w-4" /> Add a link</Btn>
          <Btn variant="outline" size="sm" onClick={() => { setItems([...items, { kind: 'menu', t: menus[0]?.t || 'Menu', h: menus[0]?.h || '/' }]); setOpenItem(items.length); }}><Plus className="h-4 w-4" /> Add a header menu</Btn>
          <Btn variant="outline" size="sm" onClick={() => { setItems([...items, { kind: 'drop', t: 'New drop-down', h: '/', l: [] }]); setOpenItem(items.length); }}><Plus className="h-4 w-4" /> Add a drop-down</Btn>
        </div>
      </div>

      <div className="grid gap-4 border-t border-gray-100 pt-4 sm:grid-cols-2">
        <div className="space-y-3">
          <Toggle checked={p.lang} onChange={(x) => set({ lang: x })} label="Language picker at the top" />
          <Toggle checked={p.social} onChange={(x) => set({ social: x })} label="Social icons at the bottom" />
          {field('Text size of the lines (' + p.size + ' px)', <input type="range" min={14} max={28} value={p.size} onChange={(e) => set({ size: +e.target.value })} className="w-full" />)}
          {field('Background colour (empty = dark, as now)', (
            <div className="flex items-center gap-2">
              <input type="color" value={p.bg || '#141012'} onChange={(e) => set({ bg: e.target.value })} className="h-9 w-12 cursor-pointer rounded-lg border border-gray-200" />
              <input className={inp + ' flex-1'} value={p.bg} placeholder="#141012" onChange={(e) => set({ bg: e.target.value })} />
              {p.bg && <Btn variant="ghost" size="sm" onClick={() => set({ bg: '' })}>Reset</Btn>}
            </div>
          ))}
        </div>
        <div className="space-y-3">
          <Toggle checked={p.wa} onChange={(x) => set({ wa: x })} label="Green WhatsApp button" />
          {p.wa && <div className="grid grid-cols-2 gap-2">{field('Button text', <input className={inp + ' w-full'} value={p.waText} onChange={(e) => set({ waText: e.target.value })} />)}{field('Link', <input className={inp + ' w-full'} value={p.waHref} onChange={(e) => set({ waHref: e.target.value })} />)}</div>}
          <Toggle checked={p.call} onChange={(x) => set({ call: x })} label="Red call button" />
          {p.call && <div className="grid grid-cols-2 gap-2">{field('Button text', <input className={inp + ' w-full'} value={p.callText} onChange={(e) => set({ callText: e.target.value })} />)}{field('Link', <input className={inp + ' w-full'} value={p.callHref} placeholder="tel:+971…" onChange={(e) => set({ callHref: e.target.value })} />)}</div>}
        </div>
      </div>
      <p className="text-xs text-gray-500">Names the website already uses (Home, Contact, the header menu names) show in every language. A new name you type shows as typed in the other languages.</p>
    </Card>
  );
}

/** Admin → Header → Phone menu (its own tab): reads and saves the same menu setting */
export function PhoneMenuTab() {
  const { value: v, setValue, save, saving } = useSetting<NavMenus>('navmenu');
  const [built, setBuilt] = useState<NavMenu[] | null>(null);
  useEffect(() => { builtMenus().then(setBuilt).catch(() => setBuilt([])); }, []);
  if (!v || !built) return <Spinner />;
  const menus = v.custom && v.menus?.length ? v.menus : built;
  return <PhoneMenuEditor value={v.phone} menus={menus} onChange={(phone) => setValue({ ...v, menus: v.menus?.length ? v.menus : built, phone })} onSave={() => save()} saving={saving} />;
}
