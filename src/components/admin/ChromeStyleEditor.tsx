'use client';
import { Save, RotateCcw } from 'lucide-react';
import { Btn, Card, PageTitle, Spinner, Toggle } from './ui';
import { useSetting } from './SettingsEditors';
import { ImageInput } from './MediaPicker';
import { FOOTER_BLOCKS, defaultChromeStyle, type ChromeStyle } from '@/lib/vs/chromestyle';

const inp = 'admin-input !py-2 text-sm';

function Color({ label, value, onChange, hint }: { label: string; value: string; onChange: (v: string) => void; hint?: string }) {
  const hex = /^#[0-9a-f]{6}$/i.test(value) ? value : '#ffffff';
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-gray-500">{label}</span>
      <span className="flex items-center gap-2">
        <input type="color" value={hex} onChange={(e) => onChange(e.target.value)} className="h-9 w-11 shrink-0 cursor-pointer rounded-lg border border-gray-200 bg-white p-1" />
        <input className={inp + ' flex-1'} value={value} placeholder={hint || "Website's own"} onChange={(e) => onChange(e.target.value)} />
        {value && (
          <button type="button" onClick={() => onChange('')} className="rounded-lg px-2 py-1 text-xs text-gray-500 ring-1 ring-gray-200 hover:bg-gray-50" title="Back to the website's own">
            ×
          </button>
        )}
      </span>
    </label>
  );
}

function Num({ label, value, onChange, min, max, unit = 'px' }: { label: string; value?: string; onChange: (v: string) => void; min: number; max: number; unit?: string }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-gray-500">{label} {value ? `(${value}${unit})` : '(website’s own)'}</span>
      <span className="flex items-center gap-2">
        <input type="range" min={min} max={max} value={value || String(Math.round((min + max) / 2))} onChange={(e) => onChange(e.target.value)} className="flex-1" />
        {value && <button type="button" onClick={() => onChange('')} className="rounded-lg px-2 py-1 text-xs text-gray-500 ring-1 ring-gray-200 hover:bg-gray-50" title="Back to the website's own">×</button>}
      </span>
    </label>
  );
}

/** Admin → Header & footer style: colours, logo size, top bar and footer blocks of every page */
export function ChromeStyleEditor({ part }: { part?: 'header' | 'footer' } = {}) {
  const { value: v, setValue, save, saving } = useSetting<ChromeStyle>('chromestyle');
  if (!v) return <Spinner />;
  const h = { ...defaultChromeStyle.header, ...(v.header || {}) };
  const f = { ...defaultChromeStyle.footer, ...(v.footer || {}), show: { ...defaultChromeStyle.footer.show, ...(v.footer?.show || {}) } };
  const H = (p: Partial<ChromeStyle['header']>) => setValue({ ...v, header: { ...h, ...p } });
  const F = (p: Partial<ChromeStyle['footer']>) => setValue({ ...v, footer: { ...f, ...p } });
  return (
    <div className="max-w-4xl space-y-5">
      <PageTitle
        title={part === 'header' ? 'Header style' : part === 'footer' ? 'Footer style' : 'Header & footer style'}
        subtitle="Colours and blocks on every page. Empty fields keep the website's own design. Changes show within a minute."
        actions={
          <div className="flex gap-2">
            <Btn variant="ghost" onClick={() => confirm('Go back to the website’s own header and footer design?') && setValue(defaultChromeStyle)}>
              <RotateCcw className="h-4 w-4" /> Original design
            </Btn>
            <Btn onClick={() => save()} loading={saving}>
              <Save className="h-4 w-4" /> Save
            </Btn>
          </div>
        }
      />
      {part !== 'footer' && <Card title="Header" className="space-y-4 p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Color label="Menu bar background" value={h.bg} onChange={(x) => H({ bg: x })} />
          <Color label="Menu words" value={h.text} onChange={(x) => H({ text: x })} />
          <Color label="Menu word on hover / open" value={h.hover} onChange={(x) => H({ hover: x })} />
          <Color label="Menu word background on hover / open" value={h.hoverBg} onChange={(x) => H({ hoverBg: x })} />
          <Color label="“Apply now” button" value={h.btnBg} onChange={(x) => H({ btnBg: x })} hint="e.g. #EB2433 or linear colours" />
          <Color label="“Apply now” text" value={h.btnText} onChange={(x) => H({ btnText: x })} />
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-gray-500">Logo height (pixels, 20–120)</span>
            <input type="number" min={20} max={120} className={inp + ' w-full'} value={h.logoH} placeholder="Website's own" onChange={(e) => H({ logoH: e.target.value })} />
          </label>
        </div>
        <div className="grid gap-4 rounded-xl border border-gray-100 p-4 sm:grid-cols-2">
          <b className="text-sm sm:col-span-2">Menu words and bar</b>
          <Num label="Menu word size" value={h.size} onChange={(x) => H({ size: x })} min={11} max={24} />
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-gray-500">Menu word thickness</span>
            <select className={inp + ' w-full'} value={h.weight || ''} onChange={(e) => H({ weight: e.target.value })}>
              <option value="">Website’s own</option>
              {[['400', 'Regular'], ['500', 'Medium'], ['600', 'Semi-bold'], ['700', 'Bold'], ['800', 'Extra bold'], ['900', 'Black']].map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
          </label>
          <Num label="Bar corner roundness" value={h.radius} onChange={(x) => H({ radius: x })} min={0} max={60} />
          <Color label="Bar border line" value={h.border || ''} onChange={(x) => H({ border: x })} />
          <Num label="“Apply now” corner roundness" value={h.btnRadius} onChange={(x) => H({ btnRadius: x })} min={0} max={60} />
          <div className="space-y-2 pt-1">
            <Toggle checked={h.apply !== false} onChange={(x) => H({ apply: x })} label="Show the “Apply now” button" />
            <Toggle checked={h.shadow !== false} onChange={(x) => H({ shadow: x })} label="Soft shadow under the bar" />
            <Toggle checked={h.sticky !== false} onChange={(x) => H({ sticky: x })} label="Header stays at the top while scrolling" />
          </div>
          <b className="pt-2 text-sm sm:col-span-2">Phones: the ☰ menu button</b>
          <Color label="☰ button background" value={h.burgerBg || ''} onChange={(x) => H({ burgerBg: x })} />
          <Color label="☰ button icon" value={h.burgerText || ''} onChange={(x) => H({ burgerText: x })} />
        </div>
        <div className="space-y-3 rounded-xl border border-gray-100 p-4">
          <Toggle checked={h.topbar !== false} onChange={(x) => H({ topbar: x })} label="Show the top bar (opening hours, email, address, Track Application, phone)" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Color label="Top bar background" value={h.topBg} onChange={(x) => H({ topBg: x })} />
            <Color label="Top bar text" value={h.topText} onChange={(x) => H({ topText: x })} />
          </div>
        </div>
      </Card>}
      {part !== 'header' && <Card title="Footer" className="space-y-4 p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Color label="Background" value={f.bg} onChange={(x) => F({ bg: x })} />
          <Color label="Second background colour (makes a gradient)" value={f.bg2} onChange={(x) => F({ bg2: x })} />
          <Color label="Text" value={f.text} onChange={(x) => F({ text: x })} />
          <Color label="Headings" value={f.heading} onChange={(x) => F({ heading: x })} />
          <Color label="Links" value={f.link} onChange={(x) => F({ link: x })} />
          <Color label="Links on hover" value={f.linkHover} onChange={(x) => F({ linkHover: x })} />
          <Color label="Accent (buttons and hover dots)" value={f.accent} onChange={(x) => F({ accent: x })} />
        </div>
        <div className="grid gap-4 rounded-xl border border-gray-100 p-4 sm:grid-cols-2">
          <b className="text-sm sm:col-span-2">Text, space and cards</b>
          <Num label="Text size" value={f.size} onChange={(x) => F({ size: x })} min={11} max={22} />
          <Num label="Heading size" value={f.headSize} onChange={(x) => F({ headSize: x })} min={12} max={40} />
          <Num label="Link size" value={f.linkSize} onChange={(x) => F({ linkSize: x })} min={11} max={22} />
          <Num label="Space at top and bottom" value={f.pad} onChange={(x) => F({ pad: x })} min={0} max={200} />
          <Color label="Card background (call, email, visit)" value={f.cardBg || ''} onChange={(x) => F({ cardBg: x })} />
          <Color label="Card text" value={f.cardText || ''} onChange={(x) => F({ cardText: x })} />
          <Num label="Card corner roundness" value={f.radius} onChange={(x) => F({ radius: x })} min={0} max={40} />
          <Color label="Divider lines" value={f.line || ''} onChange={(x) => F({ line: x })} />
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-xs font-semibold text-gray-500">Picture behind the footer (darkened so text stays readable; empty = none)</span>
            <ImageInput value={f.image || ''} onChange={(x) => F({ image: x })} />
          </label>
          <Toggle checked={f.align === 'center'} onChange={(x) => F({ align: x ? 'center' : '' })} label="Centre the columns and the bottom line" />
        </div>
        <div className="rounded-xl border border-gray-100 p-4">
          <b className="mb-3 block text-sm">Footer blocks</b>
          <div className="grid gap-3 sm:grid-cols-2">
            {FOOTER_BLOCKS.map((b) => (
              <Toggle key={b.key} checked={f.show[b.key] !== false} onChange={(x) => F({ show: { ...f.show, [b.key]: x } })} label={b.label} />
            ))}
          </div>
        </div>
        <p className="text-xs text-gray-500">The footer’s texts and links are in Footer → Content; the menu in Header → Menu.</p>
      </Card>}
    </div>
  );
}
