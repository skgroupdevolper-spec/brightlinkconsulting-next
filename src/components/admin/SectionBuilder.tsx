'use client';
// Admin → Pages → Add a section → Build your own: rows of heading, text, picture, button, list, boxes,
// columns, quote, video, space and line, with the section's background and style, and a live preview.
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowUp, ArrowDown, Copy, Trash2, ChevronDown, Plus, Heading, Type, Image as ImageIcon, MousePointerClick, List, LayoutGrid, Columns3, Quote, Video, MoveVertical, Minus, Monitor, Smartphone } from 'lucide-react';
import { ImageInput } from './MediaPicker';
import { cn } from '@/lib/utils';
import { SB_ICONS, newEl, sectionHtml, type SbAlign, type SbEl, type SbSection } from '@/lib/vs/sectionbuild';

const inp = 'admin-input !py-2 text-sm w-full';
const KINDS: { t: SbEl['t']; label: string; icon: typeof Heading }[] = [
  { t: 'heading', label: 'Heading', icon: Heading },
  { t: 'text', label: 'Text', icon: Type },
  { t: 'image', label: 'Picture', icon: ImageIcon },
  { t: 'button', label: 'Button', icon: MousePointerClick },
  { t: 'list', label: 'List', icon: List },
  { t: 'boxes', label: 'Boxes', icon: LayoutGrid },
  { t: 'columns', label: 'Columns', icon: Columns3 },
  { t: 'quote', label: 'Quote', icon: Quote },
  { t: 'video', label: 'Video', icon: Video },
  { t: 'spacer', label: 'Space', icon: MoveVertical },
  { t: 'divider', label: 'Line', icon: Minus },
];
const LOOKS: { name: string; s: Partial<SbSection> }[] = [
  { name: 'White', s: { bg: '#ffffff', bg2: '', image: '', text: '', heading: '', accent: '' } },
  { name: 'Sand', s: { bg: '#faf6f1', bg2: '', image: '', text: '', heading: '', accent: '' } },
  { name: 'Soft red', s: { bg: '#fff1f2', bg2: '', image: '', text: '', heading: '', accent: '' } },
  { name: 'Brand red', s: { bg: '#EB2433', bg2: '#9e0d18', image: '', text: '#ffe9eb', heading: '#ffffff', accent: '#141012' } },
  { name: 'Dark', s: { bg: '#141012', bg2: '#2a2124', image: '', text: '#d9d0d2', heading: '#ffffff', accent: '#EB2433' } },
  { name: 'Orange glow', s: { bg: '#ff7a1a', bg2: '#EB2433', image: '', text: '#fff4ec', heading: '#ffffff', accent: '#141012' } },
];

function F({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={cn('block min-w-0', className)}>
      <span className="mb-1 block text-[11px] font-semibold text-gray-500">{label}</span>
      {children}
    </label>
  );
}
function Color({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <F label={label}>
      <span className="flex items-center gap-1.5">
        <input type="color" value={/^#[0-9a-f]{6}$/i.test(value) ? value : '#ffffff'} onChange={(e) => onChange(e.target.value)} className="h-9 w-10 shrink-0 cursor-pointer rounded-lg border border-gray-200 bg-white p-1" />
        <input className={inp} value={value} placeholder="Own" onChange={(e) => onChange(e.target.value)} />
      </span>
    </F>
  );
}
function Range({ label, value, onChange, min, max, unit = 'px' }: { label: string; value: number; onChange: (v: number) => void; min: number; max: number; unit?: string }) {
  return (
    <F label={`${label}: ${value ? value + unit : 'own'}`}>
      <input type="range" min={min} max={max} value={value || min} onChange={(e) => onChange(+e.target.value)} className="w-full" />
    </F>
  );
}
function Align({ value, onChange }: { value: SbAlign; onChange: (v: SbAlign) => void }) {
  return (
    <F label="Align">
      <select className={inp} value={value} onChange={(e) => onChange(e.target.value as SbAlign)}>
        <option value="">Section’s own</option>
        <option value="left">Left</option>
        <option value="center">Centre</option>
        <option value="right">Right</option>
      </select>
    </F>
  );
}
function move<T>(a: T[], i: number, d: number) {
  const b = [...a];
  const j = i + d;
  if (j < 0 || j >= b.length) return b;
  [b[i], b[j]] = [b[j], b[i]];
  return b;
}

/** the fields of one row */
function ElFields({ x, set }: { x: SbEl; set: (p: Partial<SbEl>) => void }) {
  const s = set as (p: any) => void;
  switch (x.t) {
    case 'heading':
      return (
        <div className="grid gap-2 sm:grid-cols-2">
          <F label="Heading" className="sm:col-span-2"><input className={inp} value={x.text} onChange={(e) => s({ text: e.target.value })} /></F>
          <F label="Small red line above (optional)"><input className={inp} value={x.kicker} onChange={(e) => s({ kicker: e.target.value })} /></F>
          <F label="Level"><select className={inp} value={x.level} onChange={(e) => s({ level: +e.target.value })}><option value={2}>Big (H2)</option><option value={3}>Medium (H3)</option><option value={4}>Small (H4)</option></select></F>
          <Range label="Size" value={x.size} onChange={(v) => s({ size: v })} min={14} max={72} />
          <Color label="Colour" value={x.color} onChange={(v) => s({ color: v })} />
          <Align value={x.align} onChange={(v) => s({ align: v })} />
        </div>
      );
    case 'text':
      return (
        <div className="grid gap-2 sm:grid-cols-2">
          <F label="Text (empty line = new paragraph, **two stars** = bold)" className="sm:col-span-2"><textarea className={cn(inp, 'min-h-[110px]')} value={x.text} onChange={(e) => s({ text: e.target.value })} /></F>
          <Range label="Size" value={x.size} onChange={(v) => s({ size: v })} min={12} max={28} />
          <Color label="Colour" value={x.color} onChange={(v) => s({ color: v })} />
          <Align value={x.align} onChange={(v) => s({ align: v })} />
        </div>
      );
    case 'image':
      return (
        <div className="grid gap-2 sm:grid-cols-2">
          <F label="Picture" className="sm:col-span-2"><ImageInput value={x.src} onChange={(v) => s({ src: v })} /></F>
          <F label="Description (for Google and screen readers)"><input className={inp} value={x.alt} onChange={(e) => s({ alt: e.target.value })} /></F>
          <F label="Caption under it (optional)"><input className={inp} value={x.caption} onChange={(e) => s({ caption: e.target.value })} /></F>
          <Range label="Width" value={x.width} onChange={(v) => s({ width: v })} min={10} max={100} unit="%" />
          <Range label="Rounded corners" value={x.radius} onChange={(v) => s({ radius: v })} min={0} max={60} />
          <Align value={x.align} onChange={(v) => s({ align: v })} />
          <F label="Link when clicked (optional)"><input className={inp} value={x.href} placeholder="/page/" onChange={(e) => s({ href: e.target.value })} /></F>
        </div>
      );
    case 'button':
      return (
        <div className="grid gap-2 sm:grid-cols-2">
          <F label="Button text"><input className={inp} value={x.label} onChange={(e) => s({ label: e.target.value })} /></F>
          <F label="Link"><input className={inp} value={x.href} placeholder="/contact-us/" onChange={(e) => s({ href: e.target.value })} /></F>
          <F label="Second button text (optional)"><input className={inp} value={x.label2} onChange={(e) => s({ label2: e.target.value })} /></F>
          <F label="Second button link"><input className={inp} value={x.href2} onChange={(e) => s({ href2: e.target.value })} /></F>
          <F label="Look"><select className={inp} value={x.style} onChange={(e) => s({ style: e.target.value })}><option value="solid">Red</option><option value="outline">Outline</option><option value="dark">Black</option><option value="white">White</option></select></F>
          <Align value={x.align} onChange={(v) => s({ align: v })} />
        </div>
      );
    case 'list':
      return (
        <div className="grid gap-2 sm:grid-cols-2">
          <F label="Points (one per line)" className="sm:col-span-2"><textarea className={cn(inp, 'min-h-[100px]')} value={x.items} onChange={(e) => s({ items: e.target.value })} /></F>
          <F label="Marker"><select className={inp} value={x.icon} onChange={(e) => s({ icon: e.target.value })}><option value="check">Ticks</option><option value="dot">Dots</option><option value="number">Numbers</option></select></F>
          <F label="Columns"><select className={inp} value={x.cols} onChange={(e) => s({ cols: +e.target.value })}><option value={1}>One</option><option value={2}>Two</option></select></F>
        </div>
      );
    case 'boxes':
      return (
        <div className="space-y-3">
          <div className="grid gap-2 sm:grid-cols-3">
            <F label="Boxes in a row"><select className={inp} value={x.cols} onChange={(e) => s({ cols: +e.target.value })}>{[2, 3, 4].map((n) => <option key={n} value={n}>{n}</option>)}</select></F>
            <Color label="Box background" value={x.bg} onChange={(v) => s({ bg: v })} />
            <Color label="Box text" value={x.color} onChange={(v) => s({ color: v })} />
            <Range label="Rounded corners" value={x.radius} onChange={(v) => s({ radius: v })} min={0} max={48} />
            <Align value={x.align} onChange={(v) => s({ align: v })} />
          </div>
          {x.items.map((b, i) => {
            const setB = (p: Partial<typeof b>) => s({ items: x.items.map((y, k) => (k === i ? { ...y, ...p } : y)) });
            return (
              <div key={i} className="grid gap-2 rounded-xl bg-white p-2.5 ring-1 ring-gray-100 sm:grid-cols-[110px_1fr_1fr_auto]">
                <F label="Icon"><select className={inp} value={b.icon} onChange={(e) => setB({ icon: e.target.value })}>{Object.keys(SB_ICONS).map((k) => <option key={k} value={k}>{k}</option>)}</select></F>
                <F label="Title"><input className={inp} value={b.title} onChange={(e) => setB({ title: e.target.value })} /></F>
                <F label="Link (optional)"><input className={inp} value={b.href} onChange={(e) => setB({ href: e.target.value })} /></F>
                <div className="flex items-end gap-1">
                  <Mini onClick={() => s({ items: move(x.items, i, -1) })} icon={ArrowUp} title="Move up" />
                  <Mini onClick={() => s({ items: x.items.filter((_, k) => k !== i) })} icon={Trash2} title="Remove" red />
                </div>
                <F label="Text" className="sm:col-span-4"><textarea className={cn(inp, 'min-h-[60px]')} value={b.text} onChange={(e) => setB({ text: e.target.value })} /></F>
              </div>
            );
          })}
          <button type="button" onClick={() => s({ items: [...x.items, { icon: 'check', title: 'New box', text: 'Text of the box.', href: '' }] })} className="text-sm font-bold text-[#c4121f]">+ Add a box</button>
        </div>
      );
    case 'columns':
      return (
        <div className="space-y-3">
          <div className="grid gap-2 sm:grid-cols-3">
            <F label="Columns"><select className={inp} value={x.cols} onChange={(e) => {
              const n = +e.target.value;
              const items = [...x.items];
              while (items.length < n) items.push({ heading: 'New column', text: 'Text.', image: '', button: '', href: '' });
              s({ cols: n, items: items.slice(0, n) });
            }}>{[2, 3, 4].map((n) => <option key={n} value={n}>{n}</option>)}</select></F>
            <Range label="Space between" value={x.gap} onChange={(v) => s({ gap: v })} min={8} max={80} />
            <F label="Line up"><select className={inp} value={x.valign} onChange={(e) => s({ valign: e.target.value })}><option value="top">Top</option><option value="center">Middle</option></select></F>
          </div>
          {x.items.map((c, i) => {
            const setC = (p: Partial<typeof c>) => s({ items: x.items.map((y, k) => (k === i ? { ...y, ...p } : y)) });
            return (
              <div key={i} className="grid gap-2 rounded-xl bg-white p-2.5 ring-1 ring-gray-100 sm:grid-cols-2">
                <b className="text-xs text-gray-500 sm:col-span-2">Column {i + 1}</b>
                <F label="Picture (optional)" className="sm:col-span-2"><ImageInput value={c.image} onChange={(v) => setC({ image: v })} /></F>
                <F label="Heading"><input className={inp} value={c.heading} onChange={(e) => setC({ heading: e.target.value })} /></F>
                <div className="grid grid-cols-2 gap-2">
                  <F label="Button (optional)"><input className={inp} value={c.button} onChange={(e) => setC({ button: e.target.value })} /></F>
                  <F label="Button link"><input className={inp} value={c.href} onChange={(e) => setC({ href: e.target.value })} /></F>
                </div>
                <F label="Text" className="sm:col-span-2"><textarea className={cn(inp, 'min-h-[70px]')} value={c.text} onChange={(e) => setC({ text: e.target.value })} /></F>
              </div>
            );
          })}
        </div>
      );
    case 'quote':
      return (
        <div className="grid gap-2 sm:grid-cols-[2fr_1fr]">
          <F label="Quote"><textarea className={cn(inp, 'min-h-[70px]')} value={x.text} onChange={(e) => s({ text: e.target.value })} /></F>
          <F label="Who said it"><input className={inp} value={x.by} onChange={(e) => s({ by: e.target.value })} /></F>
        </div>
      );
    case 'video':
      return <F label="YouTube link"><input className={inp} value={x.url} placeholder="https://www.youtube.com/watch?v=…" onChange={(e) => s({ url: e.target.value })} /></F>;
    case 'spacer':
      return <Range label="Height" value={x.h} onChange={(v) => s({ h: v })} min={4} max={240} />;
    case 'divider':
      return <Color label="Line colour" value={x.color} onChange={(v) => s({ color: v })} />;
  }
  return null;
}
function Mini({ onClick, icon: I, title, red }: { onClick: () => void; icon: typeof Heading; title: string; red?: boolean }) {
  return (
    <button type="button" onClick={onClick} title={title} className={cn('rounded-lg p-1.5 ring-1', red ? 'text-red-600 ring-red-200 hover:bg-red-50' : 'ring-gray-200 hover:bg-gray-50')}>
      <I className="h-3.5 w-3.5" />
    </button>
  );
}
const short = (x: SbEl) =>
  x.t === 'heading' || x.t === 'text' || x.t === 'quote' ? x.text.slice(0, 60) : x.t === 'button' ? x.label : x.t === 'boxes' || x.t === 'columns' ? `${x.items.length} × ${x.t === 'boxes' ? 'box' : 'column'}` : x.t === 'list' ? x.items.split('\n')[0] : x.t === 'image' ? x.src || 'choose a picture' : '';

/** the builder: the page's own design in the preview, the HTML handed to the caller on every change */
export function SectionBuilder({ value, onChange }: { value: SbSection; onChange: (v: SbSection) => void }) {
  const [open, setOpen] = useState(0);
  const [view, setView] = useState<'desk' | 'phone'>('desk');
  const [tab, setTab] = useState<'rows' | 'style'>('rows');
  const s = value;
  const set = (p: Partial<SbSection>) => onChange({ ...s, ...p });
  const setEl = (i: number, p: Partial<SbEl>) => set({ els: s.els.map((x, k) => (k === i ? ({ ...x, ...p } as SbEl) : x)) });
  const html = useMemo(() => sectionHtml(s), [s]);
  // the preview is drawn a moment after typing stops
  const [shown, setShown] = useState(html);
  const t = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    clearTimeout(t.current);
    t.current = setTimeout(() => setShown(html), 250);
    return () => clearTimeout(t.current);
  }, [html]);
  const doc = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/blc/blc.css?h=${Math.floor(Date.now() / 3600000)}"><style>body{margin:0;background:#fff;font-family:Geist,system-ui,sans-serif}a{pointer-events:none}</style></head><body>${shown}</body></html>`;
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <div className="min-w-0 space-y-3">
        <div className="flex gap-1 rounded-xl bg-gray-100 p-1">
          {(['rows', 'style'] as const).map((k) => (
            <button key={k} type="button" onClick={() => setTab(k)} className={cn('flex-1 rounded-lg px-3 py-1.5 text-sm font-bold', tab === k ? 'bg-white shadow-sm' : 'text-gray-500')}>
              {k === 'rows' ? 'Content (rows)' : 'Section style'}
            </button>
          ))}
        </div>
        {tab === 'style' ? (
          <div className="space-y-3">
            <div>
              <span className="mb-1.5 block text-[11px] font-semibold text-gray-500">Quick looks</span>
              <div className="flex flex-wrap gap-1.5">
                {LOOKS.map((l) => (
                  <button key={l.name} type="button" onClick={() => set(l.s)} className="flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-xs font-semibold ring-1 ring-gray-200 hover:ring-[#e31e25]">
                    <span className="h-3.5 w-3.5 rounded-full ring-1 ring-black/10" style={{ background: l.s.bg2 ? `linear-gradient(135deg,${l.s.bg},${l.s.bg2})` : l.s.bg }} />
                    {l.name}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <Color label="Background" value={s.bg} onChange={(v) => set({ bg: v })} />
              <Color label="Second colour (gradient, optional)" value={s.bg2} onChange={(v) => set({ bg2: v })} />
              <F label="Background picture (optional)" className="sm:col-span-2"><ImageInput value={s.image} onChange={(v) => set({ image: v })} /></F>
              {s.image && <Range label="Darken the picture" value={s.overlay} onChange={(v) => set({ overlay: v })} min={0} max={90} unit="%" />}
              <Color label="Text colour" value={s.text} onChange={(v) => set({ text: v })} />
              <Color label="Heading colour" value={s.heading} onChange={(v) => set({ heading: v })} />
              <Color label="Accent (buttons, icons, small lines)" value={s.accent} onChange={(v) => set({ accent: v })} />
              <Range label="Space at top and bottom" value={s.pad} onChange={(v) => set({ pad: v })} min={0} max={200} />
              <F label="Content width"><select className={inp} value={s.width} onChange={(e) => set({ width: e.target.value as SbSection['width'] })}><option value="narrow">Narrow (text)</option><option value="normal">Normal</option><option value="wide">Wide</option></select></F>
              <Align value={s.align} onChange={(v) => set({ align: v })} />
              <Range label="Rounded section (card look)" value={s.radius} onChange={(v) => set({ radius: v })} min={0} max={60} />
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {s.els.map((x, i) => {
              const K = KINDS.find((k) => k.t === x.t)!;
              return (
                <div key={i} className="rounded-xl bg-gray-50 ring-1 ring-gray-100">
                  <div className="flex items-center gap-2 p-2">
                    <button type="button" onClick={() => setOpen(open === i ? -1 : i)} className="flex min-w-0 flex-1 items-center gap-2 text-left">
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-white ring-1 ring-gray-200"><K.icon className="h-3.5 w-3.5" /></span>
                      <b className="shrink-0 text-sm">{K.label}</b>
                      <span className="truncate text-xs text-gray-500">{short(x)}</span>
                      <ChevronDown className={cn('ml-auto h-4 w-4 shrink-0 transition', open === i && 'rotate-180')} />
                    </button>
                    <Mini onClick={() => { set({ els: move(s.els, i, -1) }); setOpen(i - 1); }} icon={ArrowUp} title="Move up" />
                    <Mini onClick={() => { set({ els: move(s.els, i, 1) }); setOpen(i + 1); }} icon={ArrowDown} title="Move down" />
                    <Mini onClick={() => set({ els: [...s.els.slice(0, i + 1), JSON.parse(JSON.stringify(x)), ...s.els.slice(i + 1)] })} icon={Copy} title="Copy" />
                    <Mini onClick={() => set({ els: s.els.filter((_, k) => k !== i) })} icon={Trash2} title="Remove" red />
                  </div>
                  {open === i && <div className="border-t border-gray-100 p-3"><ElFields x={x} set={(p) => setEl(i, p)} /></div>}
                </div>
              );
            })}
            <div className="rounded-xl border-2 border-dashed border-gray-200 p-2.5">
              <span className="mb-2 flex items-center gap-1 text-xs font-bold text-gray-500"><Plus className="h-3.5 w-3.5" /> Add a row</span>
              <div className="flex flex-wrap gap-1.5">
                {KINDS.map((k) => (
                  <button key={k.t} type="button" onClick={() => { set({ els: [...s.els, newEl(k.t)] }); setOpen(s.els.length); }} className="flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-xs font-semibold ring-1 ring-gray-200 hover:ring-[#e31e25]">
                    <k.icon className="h-3.5 w-3.5" />
                    {k.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
      <div className="min-w-0">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-bold text-gray-500">Preview</span>
          <div className="flex gap-1 rounded-lg bg-gray-100 p-0.5">
            <button type="button" onClick={() => setView('desk')} className={cn('rounded-md p-1.5', view === 'desk' && 'bg-white shadow-sm')} title="Computer"><Monitor className="h-4 w-4" /></button>
            <button type="button" onClick={() => setView('phone')} className={cn('rounded-md p-1.5', view === 'phone' && 'bg-white shadow-sm')} title="Phone"><Smartphone className="h-4 w-4" /></button>
          </div>
        </div>
        <div className="overflow-hidden rounded-2xl bg-gray-100 ring-1 ring-gray-200">
          {view === 'desk' ? (
            <div className="relative h-[62vh] overflow-hidden">
              <iframe title="Section preview" srcDoc={doc} className="absolute left-0 top-0 h-[200%] w-[200%] origin-top-left scale-50 border-0 bg-white" />
            </div>
          ) : (
            <div className="flex h-[62vh] justify-center p-3">
              <iframe title="Section preview on a phone" srcDoc={doc} className="h-full w-[390px] max-w-full rounded-[22px] border-[6px] border-gray-900 bg-white" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
