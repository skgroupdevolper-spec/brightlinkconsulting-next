'use client';
import { Save, RotateCcw } from 'lucide-react';
import { Btn, Card, PageTitle, Spinner, Toggle } from './ui';
import { useSetting } from './SettingsEditors';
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

/** Admin → Header & footer style: colours, logo size, top bar and footer blocks of every page */
export function ChromeStyleEditor() {
  const { value: v, setValue, save, saving } = useSetting<ChromeStyle>('chromestyle');
  if (!v) return <Spinner />;
  const h = { ...defaultChromeStyle.header, ...(v.header || {}) };
  const f = { ...defaultChromeStyle.footer, ...(v.footer || {}), show: { ...defaultChromeStyle.footer.show, ...(v.footer?.show || {}) } };
  const H = (p: Partial<ChromeStyle['header']>) => setValue({ ...v, header: { ...h, ...p } });
  const F = (p: Partial<ChromeStyle['footer']>) => setValue({ ...v, footer: { ...f, ...p } });
  return (
    <div className="max-w-4xl space-y-5">
      <PageTitle
        title="Header & footer style"
        subtitle="Colours and blocks of the header and footer on every page. Empty fields keep the website's own design. Changes show within a minute."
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
      <Card title="Header" className="space-y-4 p-5">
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
        <div className="space-y-3 rounded-xl border border-gray-100 p-4">
          <Toggle checked={h.topbar !== false} onChange={(x) => H({ topbar: x })} label="Show the top bar (opening hours, email, address, Track Application, phone)" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Color label="Top bar background" value={h.topBg} onChange={(x) => H({ topBg: x })} />
            <Color label="Top bar text" value={h.topText} onChange={(x) => H({ topText: x })} />
          </div>
        </div>
      </Card>
      <Card title="Footer" className="space-y-4 p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Color label="Background" value={f.bg} onChange={(x) => F({ bg: x })} />
          <Color label="Second background colour (makes a gradient)" value={f.bg2} onChange={(x) => F({ bg2: x })} />
          <Color label="Text" value={f.text} onChange={(x) => F({ text: x })} />
          <Color label="Headings" value={f.heading} onChange={(x) => F({ heading: x })} />
          <Color label="Links" value={f.link} onChange={(x) => F({ link: x })} />
          <Color label="Links on hover" value={f.linkHover} onChange={(x) => F({ linkHover: x })} />
          <Color label="Accent (buttons and hover dots)" value={f.accent} onChange={(x) => F({ accent: x })} />
        </div>
        <div className="rounded-xl border border-gray-100 p-4">
          <b className="mb-3 block text-sm">Footer blocks</b>
          <div className="grid gap-3 sm:grid-cols-2">
            {FOOTER_BLOCKS.map((b) => (
              <Toggle key={b.key} checked={f.show[b.key] !== false} onChange={(x) => F({ show: { ...f.show, [b.key]: x } })} label={b.label} />
            ))}
          </div>
        </div>
        <p className="text-xs text-gray-500">The footer’s texts and links are changed in Admin → Footer; the header menu in Admin → Menu.</p>
      </Card>
    </div>
  );
}
