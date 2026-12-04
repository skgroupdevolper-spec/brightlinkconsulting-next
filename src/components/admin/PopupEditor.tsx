'use client';
import { Save, Megaphone } from 'lucide-react';
import { Btn, Card, PageTitle, Spinner, Toggle } from './ui';
import { useSetting } from './SettingsEditors';
import type { PopupSettings } from '@/lib/settings';

const L = ({ t, children }: { t: string; children: React.ReactNode }) => (
  <label className="block space-y-1">
    <span className="text-xs font-bold text-gray-600">{t}</span>
    {children}
  </label>
);

/** Promotion pop-up: shown to visitors of the website after a few seconds, when they are about to leave, or after scrolling */
export function PopupEditor() {
  const { value: v, setValue, save, saving } = useSetting<PopupSettings>('popup');
  if (!v) return <Spinner />;
  const set = (k: keyof PopupSettings, x: any) => setValue({ ...v, [k]: x });
  return (
    <div className="space-y-5">
      <PageTitle
        title="Pop-up"
        subtitle="A promotion window that opens on the website — an offer, a free check, an event. Visitors who close it do not see it again for the number of days you choose."
        actions={
          <Btn onClick={() => save()} loading={saving}>
            <Save className="h-4 w-4" /> Save
          </Btn>
        }
      />
      <div className="grid gap-5 lg:grid-cols-[1fr_380px]">
        <Card title={<span className="inline-flex items-center gap-2"><Megaphone className="h-4 w-4" /> Content</span>}>
          <div className="space-y-4">
            <Toggle checked={v.enabled} onChange={(x) => set('enabled', x)} label="Show the pop-up on the website" />
            <div className="grid gap-4 sm:grid-cols-2">
              <L t="Small label (above the title)"><input className="admin-input" value={v.badge} onChange={(e) => set('badge', e.target.value)} /></L>
              <L t="Picture (link or /wp-content/… path; empty = none)"><input className="admin-input" value={v.image} onChange={(e) => set('image', e.target.value)} placeholder="https://… or /uploads/…" /></L>
            </div>
            <L t="Title"><input className="admin-input" value={v.title} onChange={(e) => set('title', e.target.value)} /></L>
            <L t="Text"><textarea className="admin-input min-h-[110px]" value={v.text} onChange={(e) => set('text', e.target.value)} /></L>
            <div className="grid gap-4 sm:grid-cols-2">
              <L t="Main button text"><input className="admin-input" value={v.button} onChange={(e) => set('button', e.target.value)} /></L>
              <L t="Main button link"><input className="admin-input" value={v.link} onChange={(e) => set('link', e.target.value)} /></L>
              <L t="Second button text (empty = none)"><input className="admin-input" value={v.button2} onChange={(e) => set('button2', e.target.value)} /></L>
              <L t="Second button link"><input className="admin-input" value={v.link2} onChange={(e) => set('link2', e.target.value)} /></L>
            </div>
          </div>
        </Card>
        <div className="space-y-5">
          <Card title="When it opens">
            <div className="space-y-4">
              <L t="Opens">
                <select className="admin-input" value={v.trigger} onChange={(e) => set('trigger', e.target.value)}>
                  <option value="time">After some seconds</option>
                  <option value="scroll">After the visitor scrolls half the page</option>
                  <option value="exit">When the visitor moves to leave (desktop) / after the seconds (phone)</option>
                </select>
              </L>
              <L t="Seconds to wait"><input type="number" min={0} max={120} className="admin-input" value={v.delaySec} onChange={(e) => set('delaySec', Number(e.target.value) || 0)} /></L>
              <L t="After closing, show again after (days)"><input type="number" min={0} max={365} className="admin-input" value={v.everyDays} onChange={(e) => set('everyDays', Number(e.target.value) || 0)} /></L>
              <L t="On which pages">
                <select className="admin-input" value={v.showOn} onChange={(e) => set('showOn', e.target.value)}>
                  <option value="all">Every page</option>
                  <option value="home">Home page only</option>
                  <option value="services">Service pages only</option>
                </select>
              </L>
            </div>
          </Card>
          <Card title="Preview">
            <div className="overflow-hidden rounded-3xl bg-[#141012] text-white shadow-xl">
              {v.image && <img src={v.image} alt="" className="h-40 w-full object-cover" />}
              <div className="p-6">
                {v.badge && <span className="inline-block rounded-full bg-[#EB2433] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider">{v.badge}</span>}
                <b className="mt-3 block text-xl leading-tight">{v.title}</b>
                <p className="mt-2 text-sm text-white/75">{v.text}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {v.button && <span className="rounded-full bg-[#EB2433] px-4 py-2 text-sm font-bold">{v.button}</span>}
                  {v.button2 && <span className="rounded-full bg-white/10 px-4 py-2 text-sm font-bold">{v.button2}</span>}
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
