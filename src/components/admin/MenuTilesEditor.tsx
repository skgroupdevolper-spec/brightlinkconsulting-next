'use client';
import { useEffect, useState } from 'react';
import { Save, RotateCcw } from 'lucide-react';
import { Btn, Card, PageTitle, Spinner } from './ui';
import { useSetting } from './SettingsEditors';
import { ImageInput } from './MediaPicker';
import type { MenuTile, MenuTiles } from '@/lib/vs/menutiles';

const inp = 'admin-input !py-2 text-sm';
type Now = { t: string; href: string; img: string; svg: string };
type Menu = { key: string; name: string; tiles: Now[] };

/** the tiles as the website shows them now (read from the home page's menu) */
function useCurrentTiles() {
  const [menus, setMenus] = useState<Menu[] | null>(null);
  useEffect(() => {
    fetch('/?menu-tiles=' + Date.now())
      .then((r) => r.text())
      .then((h) => {
        const doc = new DOMParser().parseFromString(h, 'text/html');
        const names: Record<string, string> = {};
        doc.querySelectorAll('.mm-tab[data-tab]').forEach((b) => {
          const k = b.getAttribute('data-tab') || '';
          if (k && !names[k]) names[k] = (b.textContent || '').replace(/\s+/g, ' ').trim();
        });
        const out: Menu[] = [];
        const seen = new Set<string>();
        doc.querySelectorAll('.mm-fts[data-feat]').forEach((row) => {
          const key = row.getAttribute('data-feat') || '';
          if (!key || seen.has(key)) return;
          seen.add(key);
          const tiles: Now[] = [];
          row.querySelectorAll('a.mm-ft').forEach((a) => {
            const ic = a.querySelector('.mm-ft-ic');
            tiles.push({
              t: (a.querySelector('.mm-ft-t')?.textContent || '').trim(),
              href: a.getAttribute('href') || '',
              img: ic?.querySelector('img')?.getAttribute('src') || '',
              svg: ic?.querySelector('svg')?.outerHTML || '',
            });
          });
          out.push({ key, name: names[key] || key, tiles });
        });
        setMenus(out);
      })
      .catch(() => setMenus([]));
  }, []);
  return menus;
}

/** Admin → Menu tiles: the "Featured services" tiles at the top of each drop-down menu */
export function MenuTilesEditor() {
  const { value: v, setValue, save, saving } = useSetting<MenuTiles>('menutiles');
  const menus = useCurrentTiles();
  if (!v || !menus) return <Spinner />;
  const all = v.tiles || {};
  const set = (m: string, i: number, f: keyof MenuTile, val: string) =>
    setValue({ ...v, tiles: { ...all, [m]: { ...(all[m] || {}), [i]: { ...((all[m] || {})[i] || {}), [f]: val } } } });
  const reset = (m: string, i: number) => {
    const row = { ...(all[m] || {}) };
    delete row[i];
    setValue({ ...v, tiles: { ...all, [m]: row } });
  };
  return (
    <div className="max-w-5xl space-y-5">
      <PageTitle
        title="Menu tiles"
        subtitle="The “Featured services” tiles at the top of each drop-down menu. Upload a picture or an icon for any tile, or change its name and link. Empty fields keep the website's own. Changes show within a minute."
        actions={
          <Btn onClick={() => save()} loading={saving}>
            <Save className="h-4 w-4" /> Save
          </Btn>
        }
      />
      {!menus.length && <Card className="p-5 text-sm text-gray-500">The menu could not be read. Reload the page.</Card>}
      {menus.map((m) => (
        <Card key={m.key} className="space-y-3 p-5">
          <b className="block text-base">{m.name}</b>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {m.tiles.map((now, i) => {
              const c = (all[m.key] || {})[i] || {};
              const pic = c.img || now.img;
              return (
                <div key={i} className="space-y-2 rounded-xl border border-gray-100 p-3">
                  <div className="flex items-center gap-2">
                    <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#fff1f2] text-[#e31e25]">
                      {pic ? <img src={pic} alt="" className="h-9 w-9 object-contain" /> : <span className="h-5 w-5" dangerouslySetInnerHTML={{ __html: now.svg }} />}
                    </span>
                    <b className="min-w-0 flex-1 truncate text-sm">{c.t || now.t}</b>
                    {Object.keys(c).length > 0 && (
                      <button type="button" onClick={() => reset(m.key, i)} className="rounded-lg p-1.5 text-gray-500 ring-1 ring-gray-200 hover:bg-gray-50" title="Original tile">
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <input className={inp + ' w-full'} value={c.t || ''} placeholder={now.t} onChange={(e) => set(m.key, i, 't', e.target.value)} />
                  <input className={inp + ' w-full'} value={c.href || ''} placeholder={now.href} onChange={(e) => set(m.key, i, 'href', e.target.value)} />
                  <ImageInput value={c.img || ''} onChange={(url) => set(m.key, i, 'img', url)} />
                </div>
              );
            })}
          </div>
        </Card>
      ))}
    </div>
  );
}
