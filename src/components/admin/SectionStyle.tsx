'use client';
// The "Section style" window of the page and post editor: every colour and layout setting of a section.
// It writes the "[section: …]" line of the text format (see src/lib/vs/rich.ts).
import { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Btn, Modal } from './ui';
import { ImageInput } from './MediaPicker';
import { parseSecOpts, secToRich } from '@/lib/vs/rich';
import { cn } from '@/lib/utils';

type Opts = Record<string, string>;
export type SecValue = { style: string; opts: Opts };

const PRESETS: { name: string; style: string; opts: Opts }[] = [
  { name: 'White', style: 'white', opts: {} },
  { name: 'Soft pink', style: 'soft', opts: {} },
  { name: 'Dark', style: 'dark', opts: {} },
  { name: 'Red', style: 'red', opts: {} },
  { name: 'Light grey', style: 'white', opts: { bg: '#f4f5f7', accent: '#EB2433' } },
  { name: 'Navy & gold', style: 'white', opts: { bg: '#0b1f3a', bg2: '#13325c', angle: '135', text: '#ffffff', heading: '#ffffff', accent: '#d4a52c', btntext: '#0b1f3a', card: 'rgba(255,255,255,0.08)', cardtext: '#ffffff' } },
  { name: 'Gold', style: 'white', opts: { bg: '#fff7e6', bg2: '#ffe7b3', angle: '135', heading: '#3a2a00', accent: '#b8860b' } },
  { name: 'Green', style: 'white', opts: { bg: '#eefaf3', heading: '#0f5132', accent: '#198754' } },
  { name: 'Black', style: 'white', opts: { bg: '#0d0d0d', text: '#ffffff', accent: '#EB2433', card: '#1a1a1a', cardtext: '#ffffff' } },
  { name: 'Picture', style: 'white', opts: { image: '/blc/img/tiles/office.webp', overlay: '55', text: '#ffffff', align: 'center', pad: 'xl', height: '460' } },
];

const COLORS: [string, string][] = [
  ['text', 'Text'],
  ['heading', 'Headings'],
  ['accent', 'Buttons, links, numbers'],
  ['btntext', 'Button text'],
  ['card', 'Boxes / cards'],
  ['cardtext', 'Text in boxes'],
];
const SELECTS: [string, string, [string, string][]][] = [
  ['pad', 'Space above & below', [['', 'Normal'], ['none', 'None'], ['s', 'Small'], ['m', 'Medium'], ['l', 'Large'], ['xl', 'Very large']]],
  ['align', 'Text position', [['', 'Left'], ['center', 'Centre'], ['right', 'Right']]],
  ['width', 'Content width', [['', 'Normal'], ['narrow', 'Narrow'], ['full', 'Full width']]],
  ['cols', 'Boxes in a row', [['', 'Automatic'], ['1', '1'], ['2', '2'], ['3', '3'], ['4', '4']]],
  ['size', 'Text size', [['', 'Normal'], ['s', 'Small'], ['l', 'Large']]],
  ['radius', 'Corners', [['', 'Straight (full band)'], ['1', 'Rounded box']]],
];

/** a colour field: picker + typed value + clear */
function ColorField({ label, value, onChange }: { label: string; value?: string; onChange: (v: string) => void }) {
  const hex = /^#[0-9a-f]{6}$/i.test(value || '') ? value! : /^#[0-9a-f]{3}$/i.test(value || '') ? '#' + value!.slice(1).split('').map((c) => c + c).join('') : '#ffffff';
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-gray-600">{label}</span>
      <span className="flex items-center gap-2">
        <input type="color" value={hex} onChange={(e) => onChange(e.target.value)} className="h-9 w-11 shrink-0 cursor-pointer rounded-lg border border-gray-200 bg-white p-0.5" />
        <input value={value || ''} placeholder="automatic" onChange={(e) => onChange(e.target.value.trim())} className="min-w-0 flex-1 rounded-lg border border-gray-200 px-2 py-1.5 font-mono text-xs" />
        {value ? (
          <button type="button" onClick={() => onChange('')} className="rounded-md px-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700" title="Automatic">
            ×
          </button>
        ) : null}
      </span>
    </label>
  );
}

const BASE: Record<string, { bg: string; tx: string }> = {
  white: { bg: '#ffffff', tx: '#141012' },
  soft: { bg: '#FFF4F5', tx: '#141012' },
  dark: { bg: '#141012', tx: '#ffffff' },
  red: { bg: 'linear-gradient(135deg,#EB2433,#8D0C16)', tx: '#ffffff' },
};

/** a small picture of how the section will look */
function Preview({ v }: { v: SecValue }) {
  const o = v.opts;
  const base = BASE[v.style] || BASE.white;
  const layers: string[] = [];
  if (o.image) {
    const ov = (parseInt(o.overlay || '45', 10) / 100).toFixed(2);
    layers.push(`linear-gradient(rgba(0,0,0,${ov}),rgba(0,0,0,${ov}))`, `url('${o.image}') center/cover no-repeat`);
  }
  if (o.bg && o.bg2) layers.push(`linear-gradient(${o.angle || '135'}deg,${o.bg},${o.bg2})`);
  else if (o.bg) layers.push(`linear-gradient(${o.bg},${o.bg})`);
  const bg = layers.length ? layers.join(',') : base.bg;
  const tx = o.text || (o.image ? '#ffffff' : base.tx);
  const ac = o.accent || (v.style === 'red' ? '#ffffff' : '#EB2433');
  const align = (o.align || 'left') as 'left' | 'center' | 'right';
  return (
    <div className={cn('overflow-hidden border border-gray-200', o.radius === '1' ? 'rounded-3xl' : 'rounded-lg')} style={{ background: bg, color: tx, textAlign: align, padding: o.pad === 'none' ? '8px 18px' : o.pad === 's' ? '16px 18px' : o.pad === 'xl' ? '44px 18px' : '28px 18px', minHeight: o.height ? Math.min(240, +o.height / 2) : undefined }}>
      <div style={{ color: o.heading || tx, font: "800 22px/1.15 'Geist',sans-serif", letterSpacing: '-.02em' }}>Section heading</div>
      <p style={{ margin: '6px 0 12px', opacity: o.text ? 1 : 0.85, fontSize: o.size === 'l' ? 16 : o.size === 's' ? 12 : 14 }}>
        Text of the section with a <span style={{ color: o.accent || undefined, fontWeight: 700, textDecoration: 'underline' }}>link</span>.
      </p>
      <div style={{ display: 'flex', gap: 8, justifyContent: align === 'center' ? 'center' : align === 'right' ? 'flex-end' : 'flex-start', marginBottom: 12 }}>
        {[1, 2, 3].map((n) => (
          <div key={n} style={{ background: o.card || (['dark', 'red'].includes(v.style) || o.image ? 'rgba(255,255,255,.1)' : '#fff'), color: o.cardtext || undefined, border: '1px solid rgba(0,0,0,.06)', borderTop: o.accent ? `3px solid ${ac}` : undefined, borderRadius: 12, padding: '8px 10px', fontSize: 11, textAlign: 'left', width: 90 }}>
            <b style={{ display: 'block', color: o.cardtext || undefined }}>Box {n}</b>
            short text
          </div>
        ))}
      </div>
      <span style={{ display: 'inline-block', background: ac, color: o.btntext || (v.style === 'red' && !o.accent ? '#C4121F' : '#fff'), borderRadius: 999, padding: '7px 16px', fontWeight: 800, fontSize: 12 }}>Button</span>
    </div>
  );
}

export function SectionStyleModal({
  open,
  onClose,
  current,
  onInsert,
  onUpdate,
}: {
  open: boolean;
  onClose: () => void;
  /** the "[section: …]" settings of the section where the cursor is, if any */
  current: SecValue | null;
  onInsert: (tag: string) => void;
  onUpdate: (tag: string) => void;
}) {
  const [v, setV] = useState<SecValue>({ style: 'white', opts: {} });
  useEffect(() => {
    if (open) setV(current ? { style: current.style, opts: { ...current.opts } } : { style: 'white', opts: {} });
  }, [open, current]);
  const set = (k: string, val: string) =>
    setV((p) => {
      const opts = { ...p.opts };
      if (val) opts[k] = val;
      else delete opts[k];
      return { ...p, opts };
    });
  // only values the website accepts are kept (the same check as on the website)
  const tag = () => {
    const raw = secToRich(v.style, v.opts).replace(/^\[section:\s*|\]$/g, '');
    const clean = parseSecOpts(raw);
    return secToRich(clean.style, clean.opts);
  };
  const bgMode = v.opts.image ? 'image' : v.opts.bg2 ? 'gradient' : v.opts.bg ? 'color' : 'preset';
  return (
    <Modal
      open={open}
      onClose={onClose}
      wide="xl"
      title="Section style — colours and layout"
      footer={
        <>
          <Btn variant="ghost" onClick={() => setV({ style: 'white', opts: {} })}>
            <RotateCcw className="h-4 w-4" /> Reset
          </Btn>
          {current && (
            <Btn
              variant="outline"
              onClick={() => {
                onUpdate(tag());
                onClose();
              }}
            >
              Change this section
            </Btn>
          )}
          <Btn
            onClick={() => {
              onInsert(tag());
              onClose();
            }}
          >
            Add as a new section
          </Btn>
        </>
      }
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-5">
          <div>
            <div className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-500">Quick looks</div>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((p) => (
                <button key={p.name} type="button" onClick={() => setV({ style: p.style, opts: { ...p.opts } })} className="rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:border-gray-400">
                  {p.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-500">Background</div>
            <div className="mb-3 flex flex-wrap gap-2">
              {[
                ['preset', 'Website style'],
                ['color', 'One colour'],
                ['gradient', 'Two colours (gradient)'],
                ['image', 'Picture'],
              ].map(([k, l]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() =>
                    setV((p) => {
                      const o = { ...p.opts };
                      if (k === 'preset') ['bg', 'bg2', 'angle', 'image', 'overlay'].forEach((x) => delete o[x]);
                      if (k === 'color') {
                        ['bg2', 'angle', 'image', 'overlay'].forEach((x) => delete o[x]);
                        o.bg = o.bg || '#f4f5f7';
                      }
                      if (k === 'gradient') {
                        delete o.image;
                        o.bg = o.bg || '#EB2433';
                        o.bg2 = o.bg2 || '#8D0C16';
                      }
                      if (k === 'image') {
                        o.image = o.image || '/blc/img/tiles/office.webp';
                        o.overlay = o.overlay || '50';
                      }
                      return { ...p, opts: o };
                    })
                  }
                  className={cn('rounded-lg px-3 py-1.5 text-xs font-bold ring-1', bgMode === k ? 'bg-gray-900 text-white ring-gray-900' : 'bg-white text-gray-700 ring-gray-200')}
                >
                  {l}
                </button>
              ))}
            </div>
            {bgMode === 'preset' && (
              <div className="flex flex-wrap gap-2">
                {[
                  ['white', 'White'],
                  ['soft', 'Soft pink'],
                  ['dark', 'Dark'],
                  ['red', 'Red'],
                ].map(([k, l]) => (
                  <button key={k} type="button" onClick={() => setV((p) => ({ ...p, style: k }))} className={cn('rounded-lg px-3 py-1.5 text-xs font-semibold ring-1', v.style === k ? 'ring-2 ring-red-500' : 'ring-gray-200')} style={{ background: BASE[k].bg, color: BASE[k].tx }}>
                    {l}
                  </button>
                ))}
              </div>
            )}
            {(bgMode === 'color' || bgMode === 'gradient') && (
              <div className="grid gap-3 sm:grid-cols-3">
                <ColorField label={bgMode === 'gradient' ? 'First colour' : 'Colour'} value={v.opts.bg} onChange={(x) => set('bg', x)} />
                {bgMode === 'gradient' && <ColorField label="Second colour" value={v.opts.bg2} onChange={(x) => set('bg2', x)} />}
                {bgMode === 'gradient' && (
                  <label className="block">
                    <span className="mb-1 block text-xs font-semibold text-gray-600">Direction ({v.opts.angle || 135}°)</span>
                    <input type="range" min={0} max={360} step={15} value={+(v.opts.angle || 135)} onChange={(e) => set('angle', e.target.value)} className="w-full" />
                  </label>
                )}
              </div>
            )}
            {bgMode === 'image' && (
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <span className="mb-1 block text-xs font-semibold text-gray-600">Picture</span>
                  <ImageInput value={v.opts.image} onChange={(x) => set('image', x)} />
                </div>
                <div className="space-y-3">
                  <label className="block">
                    <span className="mb-1 block text-xs font-semibold text-gray-600">Darken the picture ({v.opts.overlay || 45}%)</span>
                    <input type="range" min={0} max={90} step={5} value={+(v.opts.overlay || 45)} onChange={(e) => set('overlay', e.target.value)} className="w-full" />
                  </label>
                  <ColorField label="Colour under the picture (optional)" value={v.opts.bg} onChange={(x) => set('bg', x)} />
                </div>
              </div>
            )}
          </div>

          <div>
            <div className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-500">Colours</div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {COLORS.map(([k, l]) => (
                <ColorField key={k} label={l} value={v.opts[k]} onChange={(x) => set(k, x)} />
              ))}
            </div>
          </div>

          <div>
            <div className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-500">Layout</div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {SELECTS.map(([k, l, opts]) => (
                <label key={k} className="block">
                  <span className="mb-1 block text-xs font-semibold text-gray-600">{l}</span>
                  <select value={v.opts[k] || ''} onChange={(e) => set(k, e.target.value)} className="w-full rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-sm">
                    {opts.map(([val, name]) => (
                      <option key={val} value={val}>
                        {name}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-gray-600">Minimum height (px, 0 = automatic)</span>
                <input type="number" min={0} max={1200} step={20} value={v.opts.height || ''} placeholder="0" onChange={(e) => set('height', e.target.value && e.target.value !== '0' ? e.target.value : '')} className="w-full rounded-lg border border-gray-200 px-2 py-1.5 text-sm" />
              </label>
            </div>
          </div>
        </div>

        <div className="space-y-3 lg:sticky lg:top-0 lg:self-start">
          <div className="text-xs font-bold uppercase tracking-wide text-gray-500">How it looks</div>
          <Preview v={v} />
          <div className="rounded-lg bg-gray-50 p-2 font-mono text-[11px] text-gray-600 break-all">{tag()}</div>
          <p className="text-xs text-gray-500">
            Everything after this line belongs to the section, until <code>[/section]</code> or the next section. Works in pages and in posts, in all 21 languages (only the texts are translated, the colours stay).
          </p>
        </div>
      </div>
    </Modal>
  );
}
