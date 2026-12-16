'use client';
// The section builder (like a page builder): section → rows → columns → widgets. Click any part in the
// list or in the preview to change its content and its style (background, colours, margin, padding,
// corners, shadow, border, animation, hide on phones or computers).
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  ArrowUp, ArrowDown, Copy, Trash2, Plus, Heading, Type, Image as ImageIcon, MousePointerClick, List, LayoutGrid, Columns3, Quote, Video, MoveVertical, Minus,
  Monitor, Smartphone, Rows3, Square, Sparkles, ChevronRight, LayoutTemplate,
} from 'lucide-react';
import { ImageInput } from './MediaPicker';
import { VisualText } from './VisualText';
import { cn } from '@/lib/utils';
import { LAYOUTS, SB_ICONS, newEl, newRow, sectionHtml, upgrade, type SbAlign, type SbEl, type SbLayout, type SbRow, type SbSection, type SbStyle } from '@/lib/vs/sectionbuild';

const inp = 'admin-input !py-1.5 text-sm w-full';
type Ico = typeof Heading;
const KINDS: { t: SbEl['t']; label: string; icon: Ico }[] = [
  { t: 'heading', label: 'Heading', icon: Heading },
  { t: 'text', label: 'Text', icon: Type },
  { t: 'image', label: 'Picture', icon: ImageIcon },
  { t: 'button', label: 'Button', icon: MousePointerClick },
  { t: 'icon', label: 'Icon box', icon: Sparkles },
  { t: 'list', label: 'List', icon: List },
  { t: 'boxes', label: 'Cards', icon: LayoutGrid },
  { t: 'columns', label: 'Mini columns', icon: Columns3 },
  { t: 'quote', label: 'Quote', icon: Quote },
  { t: 'video', label: 'Video', icon: Video },
  { t: 'spacer', label: 'Space', icon: MoveVertical },
  { t: 'divider', label: 'Line', icon: Minus },
];
const LOOKS: { name: string; s: SbStyle }[] = [
  { name: 'White', s: { bg: '#ffffff', bg2: '', image: '', text: '', heading: '', accent: '' } },
  { name: 'Sand', s: { bg: '#faf6f1', bg2: '', image: '', text: '', heading: '', accent: '' } },
  { name: 'Soft red', s: { bg: '#fff1f2', bg2: '', image: '', text: '', heading: '', accent: '' } },
  { name: 'Brand red', s: { bg: '#EB2433', bg2: '#9e0d18', image: '', text: '#ffe9eb', heading: '#ffffff', accent: '#141012' } },
  { name: 'Dark', s: { bg: '#141012', bg2: '#2a2124', image: '', text: '#d9d0d2', heading: '#ffffff', accent: '#EB2433' } },
  { name: 'Orange glow', s: { bg: '#ff7a1a', bg2: '#EB2433', image: '', text: '#fff4ec', heading: '#ffffff', accent: '#141012' } },
];
type Sel = { k: 's' } | { k: 'r'; r: number } | { k: 'c'; r: number; c: number } | { k: 'w'; r: number; c: number; w: number };
const keyOf = (s: Sel) => (s.k === 's' ? 's' : s.k === 'r' ? `r${s.r}` : s.k === 'c' ? `r${s.r}c${s.c}` : `r${s.r}c${s.c}w${s.w}`);
const selOf = (k: string): Sel => {
  const m = /^r(\d+)(?:c(\d+)(?:w(\d+))?)?$/.exec(k);
  if (!m) return { k: 's' };
  if (m[3] !== undefined) return { k: 'w', r: +m[1], c: +m[2], w: +m[3] };
  if (m[2] !== undefined) return { k: 'c', r: +m[1], c: +m[2] };
  return { k: 'r', r: +m[1] };
};
function move<T>(a: T[], i: number, d: number) {
  const b = [...a];
  const j = i + d;
  if (j < 0 || j >= b.length) return b;
  [b[i], b[j]] = [b[j], b[i]];
  return b;
}
const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));
/** older text widgets (plain text with **bold**) shown in the visual editor */
const textToHtml = (t: string) =>
  String(t || '')
    .split(/\n{2,}/)
    .filter((p) => p.trim())
    .map((p) => '<p>' + p.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>') + '</p>')
    .join('');

/* ---------------------------------------------------------------- small fields */
function F({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={cn('block min-w-0', className)}>
      <span className="mb-1 block text-[11px] font-semibold text-gray-500">{label}</span>
      {children}
    </label>
  );
}
function Color({ label, value, onChange }: { label: string; value?: string; onChange: (v: string) => void }) {
  const v = value || '';
  return (
    <F label={label}>
      <span className="flex items-center gap-1.5">
        <input type="color" value={/^#[0-9a-f]{6}$/i.test(v) ? v : '#ffffff'} onChange={(e) => onChange(e.target.value)} className="h-8 w-9 shrink-0 cursor-pointer rounded-lg border border-gray-200 bg-white p-0.5" />
        <input className={inp} value={v} placeholder="Own" onChange={(e) => onChange(e.target.value)} />
        {v && <button type="button" onClick={() => onChange('')} className="rounded px-1.5 text-xs text-gray-400 hover:text-gray-700" title="Clear">×</button>}
      </span>
    </F>
  );
}
function Num({ label, value, onChange, min, max, unit = 'px' }: { label: string; value?: number; onChange: (v: number | undefined) => void; min: number; max: number; unit?: string }) {
  return (
    <F label={`${label}${value !== undefined ? ` · ${value}${unit}` : ''}`}>
      <span className="flex items-center gap-1.5">
        <input type="range" min={min} max={max} value={value ?? Math.max(min, 0)} onChange={(e) => onChange(+e.target.value)} className="min-w-0 flex-1" />
        <input type="number" className="admin-input !w-16 !px-1.5 !py-1 text-xs" value={value ?? ''} placeholder="–" onChange={(e) => onChange(e.target.value === '' ? undefined : +e.target.value)} />
      </span>
    </F>
  );
}
function Pick({ label, value, onChange, opts }: { label: string; value: string; onChange: (v: string) => void; opts: [string, string][] }) {
  return (
    <F label={label}>
      <select className={inp} value={value} onChange={(e) => onChange(e.target.value)}>
        {opts.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
      </select>
    </F>
  );
}
const ALIGN: [string, string][] = [['', 'Own'], ['left', 'Left'], ['center', 'Centre'], ['right', 'Right']];
function Group({ title, children, open: start = false }: { title: string; children: ReactNode; open?: boolean }) {
  const [open, setOpen] = useState(start);
  return (
    <div className="rounded-xl ring-1 ring-gray-100">
      <button type="button" onClick={() => setOpen(!open)} className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-bold text-gray-700">
        <ChevronRight className={cn('h-3.5 w-3.5 transition', open && 'rotate-90')} /> {title}
      </button>
      {open && <div className="grid gap-2.5 px-3 pb-3 sm:grid-cols-2">{children}</div>}
    </div>
  );
}

/** every style option of a section, row, column or widget */
function StyleFields({ v, set, kind }: { v: SbStyle; set: (p: Partial<SbStyle>) => void; kind: 's' | 'r' | 'c' | 'w' }) {
  return (
    <div className="space-y-2">
      {kind === 's' && (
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
      )}
      <Group title="Background" open={kind === 's'}>
        <Color label="Colour" value={v.bg} onChange={(x) => set({ bg: x })} />
        <Color label="Second colour (gradient)" value={v.bg2} onChange={(x) => set({ bg2: x })} />
        <F label="Picture" className="sm:col-span-2"><ImageInput value={v.image || ''} onChange={(x) => set({ image: x })} /></F>
        {v.image && <Num label="Darken the picture" value={v.overlay} onChange={(x) => set({ overlay: x })} min={0} max={90} unit="%" />}
      </Group>
      <Group title="Colours and text">
        <Color label="Text" value={v.text} onChange={(x) => set({ text: x })} />
        <Color label="Headings" value={v.heading} onChange={(x) => set({ heading: x })} />
        <Color label="Accent (buttons, icons)" value={v.accent} onChange={(x) => set({ accent: x })} />
        <Pick label="Align" value={v.align || ''} onChange={(x) => set({ align: x as SbAlign })} opts={ALIGN} />
        <Num label="Text size" value={v.size} onChange={(x) => set({ size: x })} min={10} max={40} />
      </Group>
      <Group title="Spacing (margin and padding)">
        <Num label="Margin top" value={v.mt} onChange={(x) => set({ mt: x })} min={-120} max={240} />
        <Num label="Margin bottom" value={v.mb} onChange={(x) => set({ mb: x })} min={-120} max={240} />
        <Num label="Padding top" value={v.pt} onChange={(x) => set({ pt: x })} min={0} max={300} />
        <Num label="Padding bottom" value={v.pb} onChange={(x) => set({ pb: x })} min={0} max={300} />
        <Num label="Padding left and right" value={v.px} onChange={(x) => set({ px: x })} min={0} max={160} />
        {kind !== 's' && <Num label="Max width" value={v.maxW} onChange={(x) => set({ maxW: x })} min={120} max={1600} />}
        <Num label="Min height" value={v.minH} onChange={(x) => set({ minH: x })} min={0} max={1000} />
      </Group>
      <Group title="Corners, border and shadow">
        <Num label="Rounded corners" value={v.radius} onChange={(x) => set({ radius: x })} min={0} max={80} />
        <Pick label="Shadow" value={v.shadow || ''} onChange={(x) => set({ shadow: x as SbStyle['shadow'] })} opts={[['', 'None'], ['sm', 'Soft'], ['md', 'Medium'], ['lg', 'Deep'], ['glow', 'Red glow']]} />
        <Color label="Border colour" value={v.border} onChange={(x) => set({ border: x })} />
        {v.border && <Num label="Border width" value={v.borderW} onChange={(x) => set({ borderW: x })} min={1} max={12} />}
      </Group>
      <Group title="Animation and hover">
        <Pick label="Comes in as it scrolls into view" value={v.anim || ''} onChange={(x) => set({ anim: x as SbStyle['anim'] })} opts={[['', 'No animation'], ['fade', 'Fade in'], ['up', 'Slide up'], ['down', 'Slide down'], ['left', 'From the left'], ['right', 'From the right'], ['zoom', 'Zoom in'], ['flip', 'Flip up']]} />
        <Pick label="On mouse over" value={v.hover || ''} onChange={(x) => set({ hover: x as SbStyle['hover'] })} opts={[['', 'Nothing'], ['lift', 'Lift up'], ['grow', 'Grow a little'], ['glow', 'Red glow']]} />
      </Group>
      <Group title="Show on devices">
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!v.hideD} onChange={(e) => set({ hideD: e.target.checked })} /> Hide on computers</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!v.hideM} onChange={(e) => set({ hideM: e.target.checked })} /> Hide on phones</label>
      </Group>
    </div>
  );
}

/** the content fields of a widget */
function ElFields({ x, set }: { x: SbEl; set: (p: Partial<SbEl>) => void }) {
  const s = set as (p: Record<string, unknown>) => void;
  switch (x.t) {
    case 'heading':
      return (
        <div className="grid gap-2 sm:grid-cols-2">
          <F label="Heading" className="sm:col-span-2"><input className={inp} value={x.text} onChange={(e) => s({ text: e.target.value })} /></F>
          <F label="Small red line above (optional)"><input className={inp} value={x.kicker} onChange={(e) => s({ kicker: e.target.value })} /></F>
          <Pick label="Level" value={String(x.level)} onChange={(v) => s({ level: +v })} opts={[['2', 'Big (H2)'], ['3', 'Medium (H3)'], ['4', 'Small (H4)']]} />
          <Num label="Size" value={x.size || undefined} onChange={(v) => s({ size: v || 0 })} min={14} max={80} />
          <Color label="Colour" value={x.color} onChange={(v) => s({ color: v })} />
          <Pick label="Align" value={x.align} onChange={(v) => s({ align: v })} opts={ALIGN} />
        </div>
      );
    case 'text':
      return (
        <div className="grid gap-2 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <span className="mb-1 block text-[11px] font-semibold text-gray-500">Text</span>
            <VisualText value={x.html ?? textToHtml(x.text)} onChange={(h) => s({ html: h })} minH={140} />
          </div>
          <Num label="Size" value={x.size || undefined} onChange={(v) => s({ size: v || 0 })} min={12} max={30} />
          <Color label="Colour" value={x.color} onChange={(v) => s({ color: v })} />
          <Pick label="Align" value={x.align} onChange={(v) => s({ align: v })} opts={ALIGN} />
        </div>
      );
    case 'image':
      return (
        <div className="grid gap-2 sm:grid-cols-2">
          <F label="Picture" className="sm:col-span-2"><ImageInput value={x.src} onChange={(v) => s({ src: v })} /></F>
          <F label="Description (Google, screen readers)"><input className={inp} value={x.alt} onChange={(e) => s({ alt: e.target.value })} /></F>
          <F label="Caption (optional)"><input className={inp} value={x.caption} onChange={(e) => s({ caption: e.target.value })} /></F>
          <Num label="Width" value={x.width} onChange={(v) => s({ width: v ?? 100 })} min={10} max={100} unit="%" />
          <Num label="Rounded corners" value={x.radius} onChange={(v) => s({ radius: v ?? 0 })} min={0} max={80} />
          <Pick label="Align" value={x.align} onChange={(v) => s({ align: v })} opts={ALIGN} />
          <F label="Link when clicked"><input className={inp} value={x.href} placeholder="/page/" onChange={(e) => s({ href: e.target.value })} /></F>
        </div>
      );
    case 'button':
      return (
        <div className="grid gap-2 sm:grid-cols-2">
          <F label="Button text"><input className={inp} value={x.label} onChange={(e) => s({ label: e.target.value })} /></F>
          <F label="Link"><input className={inp} value={x.href} onChange={(e) => s({ href: e.target.value })} /></F>
          <F label="Second button (optional)"><input className={inp} value={x.label2} onChange={(e) => s({ label2: e.target.value })} /></F>
          <F label="Second link"><input className={inp} value={x.href2} onChange={(e) => s({ href2: e.target.value })} /></F>
          <Pick label="Look" value={x.look} onChange={(v) => s({ look: v })} opts={[['solid', 'Red'], ['outline', 'Outline'], ['dark', 'Black'], ['white', 'White']]} />
          <Pick label="Align" value={x.align} onChange={(v) => s({ align: v })} opts={ALIGN} />
        </div>
      );
    case 'icon':
      return (
        <div className="grid gap-2 sm:grid-cols-2">
          <Pick label="Icon" value={x.icon} onChange={(v) => s({ icon: v })} opts={Object.keys(SB_ICONS).map((k) => [k, k])} />
          <Pick label="Align" value={x.align} onChange={(v) => s({ align: v })} opts={ALIGN} />
          <F label="Title" className="sm:col-span-2"><input className={inp} value={x.title} onChange={(e) => s({ title: e.target.value })} /></F>
          <F label="Text" className="sm:col-span-2"><textarea className={cn(inp, 'min-h-[70px]')} value={x.text} onChange={(e) => s({ text: e.target.value })} /></F>
        </div>
      );
    case 'list':
      return (
        <div className="grid gap-2 sm:grid-cols-2">
          <F label="Points (one per line)" className="sm:col-span-2"><textarea className={cn(inp, 'min-h-[100px]')} value={x.items} onChange={(e) => s({ items: e.target.value })} /></F>
          <Pick label="Marker" value={x.icon} onChange={(v) => s({ icon: v })} opts={[['check', 'Ticks'], ['dot', 'Dots'], ['number', 'Numbers']]} />
          <Pick label="Columns" value={String(x.cols)} onChange={(v) => s({ cols: +v })} opts={[['1', 'One'], ['2', 'Two']]} />
        </div>
      );
    case 'boxes':
      return (
        <div className="space-y-2">
          <div className="grid gap-2 sm:grid-cols-2">
            <Pick label="Cards in a row" value={String(x.cols)} onChange={(v) => s({ cols: +v })} opts={[['2', '2'], ['3', '3'], ['4', '4']]} />
            <Pick label="Align" value={x.align} onChange={(v) => s({ align: v })} opts={ALIGN} />
            <Color label="Card background" value={x.bg} onChange={(v) => s({ bg: v })} />
            <Color label="Card text" value={x.color} onChange={(v) => s({ color: v })} />
            <Num label="Card corners" value={x.radius || undefined} onChange={(v) => s({ radius: v || 0 })} min={0} max={48} />
          </div>
          {x.items.map((b, i) => {
            const setB = (p: Partial<typeof b>) => s({ items: x.items.map((y, k) => (k === i ? { ...y, ...p } : y)) });
            return (
              <div key={i} className="grid gap-2 rounded-xl bg-gray-50 p-2 sm:grid-cols-[100px_1fr_auto]">
                <Pick label="Icon" value={b.icon} onChange={(v) => setB({ icon: v })} opts={Object.keys(SB_ICONS).map((k) => [k, k])} />
                <F label="Title"><input className={inp} value={b.title} onChange={(e) => setB({ title: e.target.value })} /></F>
                <div className="flex items-end gap-1">
                  <Mini onClick={() => s({ items: move(x.items, i, -1) })} icon={ArrowUp} title="Move up" />
                  <Mini onClick={() => s({ items: x.items.filter((_, k) => k !== i) })} icon={Trash2} title="Remove" red />
                </div>
                <F label="Text" className="sm:col-span-2"><textarea className={cn(inp, 'min-h-[50px]')} value={b.text} onChange={(e) => setB({ text: e.target.value })} /></F>
                <F label="Link (optional)"><input className={inp} value={b.href} onChange={(e) => setB({ href: e.target.value })} /></F>
              </div>
            );
          })}
          <button type="button" onClick={() => s({ items: [...x.items, { icon: 'check', title: 'New card', text: 'Text of the card.', href: '' }] })} className="text-sm font-bold text-[#c4121f]">+ Add a card</button>
        </div>
      );
    case 'columns':
      return (
        <div className="space-y-2">
          <div className="grid gap-2 sm:grid-cols-3">
            <Pick label="Columns" value={String(x.cols)} onChange={(v) => {
              const k = +v;
              const items = [...x.items];
              while (items.length < k) items.push({ heading: 'New column', text: 'Text.', image: '', button: '', href: '' });
              s({ cols: k, items: items.slice(0, k) });
            }} opts={[['2', '2'], ['3', '3'], ['4', '4']]} />
            <Num label="Space between" value={x.gap} onChange={(v) => s({ gap: v ?? 28 })} min={8} max={80} />
            <Pick label="Line up" value={x.valign} onChange={(v) => s({ valign: v })} opts={[['top', 'Top'], ['center', 'Middle']]} />
          </div>
          {x.items.map((c, i) => {
            const setC = (p: Partial<typeof c>) => s({ items: x.items.map((y, k) => (k === i ? { ...y, ...p } : y)) });
            return (
              <div key={i} className="grid gap-2 rounded-xl bg-gray-50 p-2 sm:grid-cols-2">
                <b className="text-xs text-gray-500 sm:col-span-2">Column {i + 1}</b>
                <F label="Picture (optional)" className="sm:col-span-2"><ImageInput value={c.image} onChange={(v) => setC({ image: v })} /></F>
                <F label="Heading"><input className={inp} value={c.heading} onChange={(e) => setC({ heading: e.target.value })} /></F>
                <div className="grid grid-cols-2 gap-2">
                  <F label="Button"><input className={inp} value={c.button} onChange={(e) => setC({ button: e.target.value })} /></F>
                  <F label="Link"><input className={inp} value={c.href} onChange={(e) => setC({ href: e.target.value })} /></F>
                </div>
                <F label="Text" className="sm:col-span-2"><textarea className={cn(inp, 'min-h-[60px]')} value={c.text} onChange={(e) => setC({ text: e.target.value })} /></F>
              </div>
            );
          })}
        </div>
      );
    case 'quote':
      return (
        <div className="grid gap-2">
          <F label="Quote"><textarea className={cn(inp, 'min-h-[70px]')} value={x.text} onChange={(e) => s({ text: e.target.value })} /></F>
          <F label="Who said it"><input className={inp} value={x.by} onChange={(e) => s({ by: e.target.value })} /></F>
        </div>
      );
    case 'video':
      return <F label="YouTube link"><input className={inp} value={x.url} placeholder="https://www.youtube.com/watch?v=…" onChange={(e) => s({ url: e.target.value })} /></F>;
    case 'spacer':
      return <Num label="Height" value={x.h} onChange={(v) => s({ h: v ?? 32 })} min={4} max={240} />;
    case 'divider':
      return <Color label="Line colour" value={x.color} onChange={(v) => s({ color: v })} />;
  }
  return null;
}
function Mini({ onClick, icon: I, title, red }: { onClick: () => void; icon: Ico; title: string; red?: boolean }) {
  return (
    <button type="button" onClick={(e) => { e.stopPropagation(); onClick(); }} title={title} className={cn('rounded-md bg-white/70 p-1 ring-1', red ? 'text-red-600 ring-red-200 hover:bg-red-50' : 'text-gray-500 ring-gray-200 hover:bg-white')}>
      <I className="h-3 w-3" />
    </button>
  );
}
const short = (x: SbEl) =>
  x.t === 'text' && x.html !== undefined ? x.html.replace(/<[^>]+>/g, ' ').trim().slice(0, 40) : x.t === 'heading' || x.t === 'text' || x.t === 'quote' ? x.text.slice(0, 40) : x.t === 'button' ? x.label : x.t === 'icon' ? x.title : x.t === 'boxes' || x.t === 'columns' ? `${x.items.length} items` : x.t === 'list' ? x.items.split('\n')[0] : x.t === 'image' ? (x.src ? x.src.split('/').pop() : 'choose a picture') : '';
function LayoutIcon({ parts, on }: { parts: number[]; on?: boolean }) {
  return (
    <span className="flex h-5 w-9 gap-[2px]">
      {parts.map((p, i) => <span key={i} className={cn('rounded-[2px]', on ? 'bg-white' : 'bg-gray-400')} style={{ flex: p }} />)}
    </span>
  );
}

/* ---------------------------------------------------------------- the builder */
export function SectionBuilder({ value, onChange }: { value: SbSection; onChange: (v: SbSection) => void }) {
  const s = useMemo(() => upgrade(value), [value]);
  const [sel, setSel] = useState<Sel>({ k: 's' });
  const [tab, setTab] = useState<'content' | 'style'>('content');
  const [view, setView] = useState<'desk' | 'phone'>('desk');
  const [addTo, setAddTo] = useState<string>(''); // "r0c1": the column whose widget list is open
  const put = (fn: (d: SbSection) => void) => {
    const d = clone(s);
    fn(d);
    onChange(d);
  };
  const select = (x: Sel) => {
    setSel(x);
    setTab(x.k === 'c' ? 'style' : 'content');
  };
  // the preview: drawn a moment after typing stops; clicking a part selects it
  const html = useMemo(() => sectionHtml(s, { ids: true, spec: false }), [s]);
  const [shown, setShown] = useState(html);
  const t = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    clearTimeout(t.current);
    t.current = setTimeout(() => setShown(html), 220);
    return () => clearTimeout(t.current);
  }, [html]);
  useEffect(() => {
    const on = (ev: MessageEvent) => {
      if (ev.data && typeof ev.data === 'object' && ev.data.sbPick) select(selOf(String(ev.data.sbPick)));
    };
    window.addEventListener('message', on);
    return () => window.removeEventListener('message', on);
  }, []);
  const selKey = keyOf(sel);
  const frames = useRef<(HTMLIFrameElement | null)[]>([]);
  // the selected part is outlined in the preview without drawing it again (so it keeps its scroll position)
  const tell = () => frames.current.forEach((f) => { try { f?.contentWindow?.postMessage({ sbSel: selKey }, '*'); } catch {} });
  useEffect(tell);
  const doc = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/blc/blc.css?h=${Math.floor(Date.now() / 3600000)}"><style>body{margin:0;background:#fff;font-family:Geist,system-ui,sans-serif}a{pointer-events:none}[data-sbk]{cursor:pointer}[data-sbk]:not(section):hover{outline:1px dashed rgba(235,36,51,.55);outline-offset:2px}.sb-anim{opacity:1!important;transform:none!important}</style><style id="sbsel"></style></head><body>${shown}<script>document.addEventListener('click',function(e){var t=e.target.closest('[data-sbk]');if(t){e.preventDefault();parent.postMessage({sbPick:t.getAttribute('data-sbk')},'*')}},true);addEventListener('message',function(e){if(e.data&&e.data.sbSel){var k=e.data.sbSel;document.getElementById('sbsel').textContent='[data-sbk="'+k+'"]{outline:2px solid #EB2433!important;outline-offset:'+(k==='s'?'-2px':'2px')+'}';var el=document.querySelector('[data-sbk="'+k+'"]');if(el&&k!=='s'){var r=el.getBoundingClientRect();if(r.top<0||r.top>innerHeight-40)el.scrollIntoView({block:'center',behavior:'smooth'})}}})</script></body></html>`;

  const row = sel.k !== 's' ? s.rows[sel.r] : undefined;
  const col = (sel.k === 'c' || sel.k === 'w') && row ? row.cols[sel.c] : undefined;
  const wid = sel.k === 'w' && col ? col.els[sel.w] : undefined;
  const setRowLayout = (ri: number, layout: SbLayout) =>
    put((d) => {
      const r = d.rows[ri];
      const k = (LAYOUTS.find((l) => l.k === layout) || LAYOUTS[0]).parts.length;
      const cols = [...r.cols];
      while (cols.length < k) cols.push({ style: {}, els: [] });
      if (cols.length > k) cols[k - 1] = { ...cols[k - 1], els: cols.slice(k - 1).flatMap((c) => c.els) }; // widgets of removed columns go to the last one
      r.cols = cols.slice(0, k);
      r.layout = layout;
    });
  const addWidget = (ri: number, ci: number, kind: SbEl['t']) => {
    const n = (s.rows[ri]?.cols[ci]?.els || []).length;
    put((d) => {
      const r = d.rows[ri];
      if (!r.cols[ci]) r.cols[ci] = { style: {}, els: [] };
      r.cols[ci].els.push(newEl(kind));
    });
    select({ k: 'w', r: ri, c: ci, w: n });
    setAddTo('');
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[400px_minmax(0,1fr)]">
      {/* ------------ left: the parts, then the selected part's settings */}
      <div className="min-w-0 space-y-3">
        <div className="max-h-[34vh] space-y-1 overflow-y-auto rounded-xl bg-gray-50 p-2 ring-1 ring-gray-100 thin-scroll">
          <button type="button" onClick={() => select({ k: 's' })} className={cn('flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm font-bold', sel.k === 's' ? 'bg-[#EB2433] text-white' : 'hover:bg-white')}>
            <LayoutTemplate className="h-4 w-4" /> Section
          </button>
          {s.rows.map((r, ri) => {
            const parts = (LAYOUTS.find((l) => l.k === r.layout) || LAYOUTS[0]).parts;
            const rOn = sel.k === 'r' && sel.r === ri;
            return (
              <div key={ri} className="ml-2 border-l-2 border-gray-200 pl-2">
                <div onClick={() => select({ k: 'r', r: ri })} className={cn('flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1 text-sm', rOn ? 'bg-[#EB2433] text-white' : 'hover:bg-white')}>
                  <Rows3 className="h-3.5 w-3.5" /> <b>Row {ri + 1}</b> <LayoutIcon parts={parts} on={rOn} />
                  <span className="ml-auto flex gap-0.5">
                    <Mini onClick={() => put((d) => { d.rows = move(d.rows, ri, -1); })} icon={ArrowUp} title="Move up" />
                    <Mini onClick={() => put((d) => { d.rows = move(d.rows, ri, 1); })} icon={ArrowDown} title="Move down" />
                    <Mini onClick={() => put((d) => { d.rows.splice(ri + 1, 0, clone(d.rows[ri])); })} icon={Copy} title="Copy row" />
                    <Mini onClick={() => { put((d) => { d.rows.splice(ri, 1); }); select({ k: 's' }); }} icon={Trash2} title="Remove row" red />
                  </span>
                </div>
                {parts.map((_, ci) => {
                  const c = r.cols[ci] || { style: {}, els: [] };
                  const cOn = sel.k === 'c' && sel.r === ri && sel.c === ci;
                  const ak = `r${ri}c${ci}`;
                  return (
                    <div key={ci} className="ml-2 border-l-2 border-dashed border-gray-200 pl-2">
                      <div onClick={() => select({ k: 'c', r: ri, c: ci })} className={cn('flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1 text-xs font-semibold', cOn ? 'bg-[#EB2433] text-white' : 'text-gray-600 hover:bg-white')}>
                        <Square className="h-3 w-3" /> Column {ci + 1}
                        <button type="button" onClick={(e) => { e.stopPropagation(); setAddTo(addTo === ak ? '' : ak); }} className={cn('ml-auto flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[11px] font-bold ring-1', cOn ? 'ring-white/60' : 'bg-white text-[#c4121f] ring-red-200 hover:bg-red-50')}>
                          <Plus className="h-3 w-3" /> Widget
                        </button>
                      </div>
                      {addTo === ak && (
                        <div className="my-1 grid grid-cols-3 gap-1 rounded-lg bg-white p-1.5 ring-1 ring-gray-200">
                          {KINDS.map((k) => (
                            <button key={k.t} type="button" onClick={() => addWidget(ri, ci, k.t)} className="flex flex-col items-center gap-0.5 rounded-md p-1.5 text-[10px] font-semibold hover:bg-red-50">
                              <k.icon className="h-4 w-4" /> {k.label}
                            </button>
                          ))}
                        </div>
                      )}
                      {c.els.map((x, wi) => {
                        const K = KINDS.find((k) => k.t === x.t) || KINDS[0];
                        const wOn = sel.k === 'w' && sel.r === ri && sel.c === ci && sel.w === wi;
                        return (
                          <div key={wi} onClick={() => select({ k: 'w', r: ri, c: ci, w: wi })} className={cn('ml-3 flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1 text-xs', wOn ? 'bg-[#EB2433] text-white' : 'hover:bg-white')}>
                            <K.icon className="h-3 w-3 shrink-0" /> <b className="shrink-0">{K.label}</b> <span className={cn('truncate', wOn ? 'text-white/80' : 'text-gray-400')}>{short(x)}</span>
                            <span className="ml-auto flex shrink-0 gap-0.5">
                              <Mini onClick={() => put((d) => { const cc = d.rows[ri].cols[ci]; cc.els = move(cc.els, wi, -1); })} icon={ArrowUp} title="Move up" />
                              <Mini onClick={() => put((d) => { const cc = d.rows[ri].cols[ci]; cc.els = move(cc.els, wi, 1); })} icon={ArrowDown} title="Move down" />
                              <Mini onClick={() => put((d) => { const ee = d.rows[ri].cols[ci].els; ee.splice(wi + 1, 0, clone(ee[wi])); })} icon={Copy} title="Copy" />
                              <Mini onClick={() => { put((d) => { d.rows[ri].cols[ci].els.splice(wi, 1); }); select({ k: 'c', r: ri, c: ci }); }} icon={Trash2} title="Remove" red />
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            );
          })}
          <div className="ml-2 pt-1">
            <span className="mb-1 block text-[11px] font-bold text-gray-500">+ Add a row with columns</span>
            <div className="flex flex-wrap gap-1">
              {LAYOUTS.map((l) => (
                <button key={l.k} type="button" title={l.label} onClick={() => { put((d) => { d.rows.push(newRow(l.k)); }); select({ k: 'r', r: s.rows.length }); }} className="rounded-md bg-white p-1.5 ring-1 ring-gray-200 hover:ring-[#e31e25]">
                  <LayoutIcon parts={l.parts} />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* settings of the selected part */}
        <div className="rounded-xl ring-1 ring-gray-200">
          <div className="flex items-center gap-2 border-b border-gray-100 px-3 py-2">
            <b className="text-sm">{sel.k === 's' ? 'Section' : sel.k === 'r' ? `Row ${sel.r + 1}` : sel.k === 'c' ? `Row ${sel.r + 1} · Column ${sel.c + 1}` : (KINDS.find((k) => k.t === wid?.t) || KINDS[0]).label}</b>
            <div className="ml-auto flex gap-1 rounded-lg bg-gray-100 p-0.5">
              {(['content', 'style'] as const).map((k) => (
                <button key={k} type="button" onClick={() => setTab(k)} className={cn('rounded-md px-2.5 py-1 text-xs font-bold', tab === k ? 'bg-white shadow-sm' : 'text-gray-500')}>
                  {k === 'content' ? (sel.k === 'w' ? 'Content' : 'Layout') : 'Style'}
                </button>
              ))}
            </div>
          </div>
          <div className="max-h-[42vh] overflow-y-auto p-3 thin-scroll">
            {tab === 'style' ? (
              <StyleFields
                kind={sel.k}
                v={(sel.k === 's' ? s.style : sel.k === 'r' ? row?.style : sel.k === 'c' ? col?.style : wid?.style) || {}}
                set={(p) =>
                  put((d) => {
                    if (sel.k === 's') d.style = { ...d.style, ...p };
                    else if (sel.k === 'r') d.rows[sel.r].style = { ...d.rows[sel.r].style, ...p };
                    else if (sel.k === 'c') d.rows[sel.r].cols[sel.c].style = { ...d.rows[sel.r].cols[sel.c].style, ...p };
                    else {
                      const w = d.rows[sel.r].cols[sel.c].els[sel.w];
                      w.style = { ...(w.style || {}), ...p };
                    }
                  })
                }
              />
            ) : sel.k === 's' ? (
              <div className="grid gap-2.5 sm:grid-cols-2">
                <Pick label="Content width" value={s.width} onChange={(v) => put((d) => { d.width = v as SbSection['width']; })} opts={[['narrow', 'Narrow (text)'], ['normal', 'Normal'], ['wide', 'Wide'], ['full', 'Full screen']]} />
                <p className="text-xs text-gray-500 sm:col-span-2">A section holds rows; each row has 1 to 4 columns; each column holds widgets. Click any part in the list or in the preview. Colours, background, margin, padding, corners, shadow and animation are on the Style tab.</p>
              </div>
            ) : sel.k === 'r' && row ? (
              <div className="space-y-3">
                <div>
                  <span className="mb-1.5 block text-[11px] font-semibold text-gray-500">Columns</span>
                  <div className="flex flex-wrap gap-1.5">
                    {LAYOUTS.map((l) => (
                      <button key={l.k} type="button" title={l.label} onClick={() => setRowLayout(sel.r, l.k)} className={cn('rounded-lg p-2 ring-1', row.layout === l.k ? 'bg-[#EB2433] ring-[#EB2433]' : 'bg-white ring-gray-200 hover:ring-[#e31e25]')}>
                        <LayoutIcon parts={l.parts} on={row.layout === l.k} />
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <Num label="Space between columns" value={row.gap} onChange={(v) => put((d) => { d.rows[sel.r].gap = v ?? 28; })} min={0} max={120} />
                  <Pick label="Line up columns" value={row.valign} onChange={(v) => put((d) => { d.rows[sel.r].valign = v as SbRow['valign']; })} opts={[['top', 'Top'], ['center', 'Middle'], ['bottom', 'Bottom'], ['stretch', 'Same height']]} />
                  <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" checked={row.reverse} onChange={(e) => put((d) => { d.rows[sel.r].reverse = e.target.checked; })} /> On phones, show the second column first</label>
                </div>
              </div>
            ) : sel.k === 'c' && col ? (
              <div className="space-y-2">
                <p className="text-xs text-gray-500">This column has {col.els.length} widget{col.els.length === 1 ? '' : 's'}. Add one:</p>
                <div className="grid grid-cols-4 gap-1">
                  {KINDS.map((k) => (
                    <button key={k.t} type="button" onClick={() => addWidget(sel.r, sel.c, k.t)} className="flex flex-col items-center gap-0.5 rounded-lg p-2 text-[10px] font-semibold ring-1 ring-gray-200 hover:bg-red-50 hover:ring-red-200">
                      <k.icon className="h-4 w-4" /> {k.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : wid && sel.k === 'w' ? (
              <ElFields x={wid} set={(p) => put((d) => { const c = d.rows[sel.r].cols[sel.c]; c.els[sel.w] = { ...c.els[sel.w], ...p } as SbEl; })} />
            ) : (
              <p className="text-xs text-gray-500">Choose a part.</p>
            )}
          </div>
        </div>
      </div>

      {/* ------------ right: the preview */}
      <div className="min-w-0">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-bold text-gray-500">Preview · click any part to change it</span>
          <div className="flex gap-1 rounded-lg bg-gray-100 p-0.5">
            <button type="button" onClick={() => setView('desk')} className={cn('rounded-md p-1.5', view === 'desk' && 'bg-white shadow-sm')} title="Computer"><Monitor className="h-4 w-4" /></button>
            <button type="button" onClick={() => setView('phone')} className={cn('rounded-md p-1.5', view === 'phone' && 'bg-white shadow-sm')} title="Phone"><Smartphone className="h-4 w-4" /></button>
          </div>
        </div>
        <div className="overflow-hidden rounded-2xl bg-gray-100 ring-1 ring-gray-200">
          {view === 'desk' ? (
            <div className="relative h-[74vh] overflow-hidden">
              <iframe ref={(f) => { frames.current[0] = f; }} onLoad={tell} title="Section preview" srcDoc={doc} className="absolute left-0 top-0 h-[166.7%] w-[166.7%] origin-top-left scale-[.6] border-0 bg-white" />
            </div>
          ) : (
            <div className="flex h-[74vh] justify-center p-3">
              <iframe ref={(f) => { frames.current[1] = f; }} onLoad={tell} title="Section preview on a phone" srcDoc={doc} className="h-full w-[390px] max-w-full rounded-[22px] border-[6px] border-gray-900 bg-white" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
