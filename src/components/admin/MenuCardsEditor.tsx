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
  const [cur, setCur] = useState<Record<string, MenuCard> | null>(null);
  useEffect(() => {
    fetch('/?menu-cards=' + Date.now())
      .then((r) => r.text())
      .then((h) => {
        const doc = new DOMParser().parseFromString(h, 'text/html');
        const out: Record<string, MenuCard> = {};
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
  const reset = (name: string) => {
    const next = { ...cards };
    delete next[name];
    setValue({ ...v, cards: next });
  };
  return (
    <div className="max-w-4xl space-y-5">
      <PageTitle
        title="Menu cards"
        subtitle="The dark box on the right of each drop-down menu in the header. Each menu has its own box. Change any field; empty fields keep the website's own text. Changes show on the English pages within a minute."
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
          </Card>
        );
      })}
    </div>
  );
}
