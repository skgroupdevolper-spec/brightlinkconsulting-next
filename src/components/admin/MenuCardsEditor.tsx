'use client';
import { useEffect, useState } from 'react';
import { Save, RotateCcw } from 'lucide-react';
import { Btn, Card, PageTitle, Spinner } from './ui';
import { useSetting } from './SettingsEditors';
import type { MenuCard, MenuCards } from '@/lib/vs/menucards';

const inp = 'admin-input !py-2 text-sm';
const FIELDS: { f: keyof MenuCard; label: string; long?: boolean }[] = [
  { f: 'k', label: 'Small label' },
  { f: 't', label: 'Heading' },
  { f: 'p', label: 'Text', long: true },
  { f: 'btn', label: 'Button text' },
  { f: 'href', label: 'Button link' },
  { f: 'all', label: '"View all" text' },
  { f: 'allHref', label: '"View all" link' },
];

/** the cards as the website shows them now (read from the home page's menu) */
function useCurrentCards() {
  const [cur, setCur] = useState<Record<string, MenuCard & { groups?: string[] }> | null>(null);
  useEffect(() => {
    fetch('/?menu-cards=' + Date.now())
      .then((r) => r.text())
      .then((h) => {
        const doc = new DOMParser().parseFromString(h, 'text/html');
        const out: Record<string, MenuCard & { groups?: string[] }> = {};
        doc.querySelectorAll('.mm-card[data-card]').forEach((c) => {
          const name = c.getAttribute('data-card') || '';
          if (!name || out[name]) return;
          const txt = (s: string) => (c.querySelector(s)?.textContent || '').replace(/\s+/g, ' ').trim();
          out[name] = {
            k: txt('.mm-card-k'),
            t: txt('.mm-card-t'),
            p: txt('p'),
            btn: txt('.mm-card-btn'),
            href: c.querySelector('.mm-card-btn')?.getAttribute('href') || '',
            all: txt('.mm-card-all'),
            allHref: c.querySelector('.mm-card-all')?.getAttribute('href') || '',
            groups: Array.from(c.closest('.mm-pane')?.querySelectorAll('.mm-gh') || []).map((g) => (g.textContent || '').replace(/\s+/g, ' ').trim()).filter(Boolean),
          };
        });
        setCur(out);
      })
      .catch(() => setCur({}));
  }, []);
  return cur;
}

/** Admin → Menu cards: the offer box on the right of every drop-down menu */
export function MenuCardsEditor() {
  const { value: v, setValue, save, saving } = useSetting<MenuCards>('menucards');
  const cur = useCurrentCards();
  if (!v || !cur) return <Spinner />;
  const cards = v.cards || {};
  const names = Object.keys(cur).length ? Object.keys(cur) : Object.keys(cards);
  const set = (name: string, f: keyof MenuCard, val: string) => setValue({ ...v, cards: { ...cards, [name]: { ...(cards[name] || {}), [f]: val } } });
  const groups = v.groups || {};
  const setG = (name: string, g: string, f: keyof MenuCard, val: string) =>
    setValue({ ...v, groups: { ...groups, [name]: { ...(groups[name] || {}), [g]: { ...((groups[name] || {})[g] || {}), [f]: val } } } });
  const reset = (name: string) => {
    const next = { ...cards };
    delete next[name];
    setValue({ ...v, cards: next });
  };
  return (
    <div className="max-w-4xl space-y-5">
      <PageTitle
        title="Menu cards"
        subtitle="The dark box on the right of each drop-down menu in the header. Each menu has its own box, and its words can change for each group a visitor points at. Change any field; empty fields keep the website's own text. Changes show on the English pages within a minute."
        actions={
          <Btn onClick={() => save()} loading={saving}>
            <Save className="h-4 w-4" /> Save
          </Btn>
        }
      />
      {!names.length && <Card className="p-5 text-sm text-gray-500">The menu could not be read. Reload the page.</Card>}
      {names.map((name) => {
        const c = cards[name] || {};
        const now = cur[name] || {};
        return (
          <Card key={name} className="space-y-3 p-5">
            <div className="flex items-center justify-between gap-3">
              <b className="text-base">{name}</b>
              {Object.keys(c).length > 0 && (
                <Btn variant="ghost" size="sm" onClick={() => reset(name)}>
                  <RotateCcw className="h-4 w-4" /> Original text
                </Btn>
              )}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {FIELDS.map(({ f, label, long }) => (
                <label key={f} className={long ? 'sm:col-span-2' : ''}>
                  <span className="mb-1 block text-xs font-semibold text-gray-500">{label}</span>
                  {long ? (
                    <textarea className={inp + ' min-h-[70px] w-full'} value={c[f] || ''} placeholder={now[f] || ''} onChange={(e) => set(name, f, e.target.value)} />
                  ) : (
                    <input className={inp + ' w-full'} value={c[f] || ''} placeholder={now[f] || ''} onChange={(e) => set(name, f, e.target.value)} />
                  )}
                </label>
              ))}
            </div>
            {(now.groups || []).length > 0 && (
              <details className="rounded-xl border border-gray-100 p-3">
                <summary className="cursor-pointer text-sm font-semibold">Card words for each group ({(now.groups || []).length}) — shown while a visitor points at that group</summary>
                <p className="mt-2 text-xs text-gray-500">Empty: the card shows the group's name as heading and the menu's own text and button.</p>
                <div className="mt-3 space-y-3">
                  {(now.groups || []).map((g) => {
                    const gc = (groups[name] || {})[g] || {};
                    return (
                      <div key={g} className="grid gap-2 rounded-lg bg-gray-50 p-3 sm:grid-cols-2">
                        <b className="text-sm sm:col-span-2">{g}</b>
                        <input className={inp + ' w-full'} value={gc.t || ''} placeholder={`Heading (${g})`} onChange={(e) => setG(name, g, 't', e.target.value)} />
                        <input className={inp + ' w-full'} value={gc.btn || ''} placeholder={`Button text (${now.btn || ''})`} onChange={(e) => setG(name, g, 'btn', e.target.value)} />
                        <textarea className={inp + ' min-h-[60px] w-full sm:col-span-2'} value={gc.p || ''} placeholder={now.p || 'Text'} onChange={(e) => setG(name, g, 'p', e.target.value)} />
                        <input className={inp + ' w-full sm:col-span-2'} value={gc.href || ''} placeholder={`Button link (${now.href || ''})`} onChange={(e) => setG(name, g, 'href', e.target.value)} />
                      </div>
                    );
                  })}
                </div>
              </details>
            )}
          </Card>
        );
      })}
    </div>
  );
}
