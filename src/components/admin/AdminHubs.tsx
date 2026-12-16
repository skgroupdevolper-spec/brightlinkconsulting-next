'use client';
// Admin → Header and Admin → Footer: every option of the header (or footer) on one page, one tab at a time.
// Each tab's editor is loaded only when its tab is opened, so the page opens quickly.
import dynamic from 'next/dynamic';
import { useEffect, useMemo, useState, type ComponentType } from 'react';
import { PanelTop, PanelBottom, Smartphone, Tags, LayoutGrid, Image as ImageIcon, Palette, Code2, Megaphone, FileText, Rows3, Languages, Type } from 'lucide-react';
import { Spinner } from './ui';
import { cn } from '@/lib/utils';

type Tab = { k: string; label: string; note: string; icon: ComponentType<{ className?: string }>; C: ComponentType };

const NavMenuEditor = dynamic(() => import('./NavMenuEditor').then((m) => m.NavMenuEditor), { loading: () => <Spinner /> });
const PhoneMenuTab = dynamic(() => import('./NavMenuEditor').then((m) => m.PhoneMenuTab), { loading: () => <Spinner /> });
const MenuTagsEditor = dynamic(() => import('./MenuTagsEditor').then((m) => m.MenuTagsEditor), { loading: () => <Spinner /> });
const MenuCardsEditor = dynamic(() => import('./MenuCardsEditor').then((m) => m.MenuCardsEditor), { loading: () => <Spinner /> });
const MenuTilesEditor = dynamic(() => import('./MenuTilesEditor').then((m) => m.MenuTilesEditor), { loading: () => <Spinner /> });
const ChromeStyleEditor = dynamic(() => import('./ChromeStyleEditor').then((m) => m.ChromeStyleEditor), { loading: () => <Spinner /> });
const SiteFooterEditor = dynamic(() => import('./SiteFooterEditor').then((m) => m.SiteFooterEditor), { loading: () => <Spinner /> });
const LayoutAdmin = dynamic(() => import('./VsContent').then((m) => m.LayoutAdmin), { loading: () => <Spinner /> });

const PagesAdmin = dynamic(() => import('./VsContent').then((m) => m.PagesAdmin), { loading: () => <Spinner /> });
const SectionsAdmin = dynamic(() => import('./SectionsAdmin').then((m) => m.SectionsAdmin), { loading: () => <Spinner /> });
const SitePagesAdmin = dynamic(() => import('./VsAdmin').then((m) => m.SitePagesAdmin), { loading: () => <Spinner /> });
const TranslationsAdmin = dynamic(() => import('./VsContent').then((m) => m.TranslationsAdmin), { loading: () => <Spinner /> });
const LanguagesManager = dynamic(() => import('./LanguagesManager'), { loading: () => <Spinner /> });

const HeaderStyle = () => <ChromeStyleEditor part="header" />;
const FooterStyle = () => <ChromeStyleEditor part="footer" />;
const FooterHtml = () => <LayoutAdmin start="footer" />;

const HEADER_TABS: Tab[] = [
  { k: 'menu', label: 'Menu', note: 'Menu words, drop-down groups and links', icon: PanelTop, C: NavMenuEditor },
  { k: 'phone', label: 'Phone menu', note: 'The ☰ menu on phones and tablets', icon: Smartphone, C: PhoneMenuTab },
  { k: 'tags', label: 'Menu tags', note: '“New”, “Popular” next to links', icon: Tags, C: MenuTagsEditor },
  { k: 'cards', label: 'Menu cards', note: 'The offer box in each drop-down', icon: Megaphone, C: MenuCardsEditor },
  { k: 'tiles', label: 'Menu tiles', note: 'Featured tiles in each drop-down', icon: ImageIcon, C: MenuTilesEditor },
  { k: 'style', label: 'Style', note: 'Colours, sizes, logo, top bar, buttons', icon: Palette, C: HeaderStyle },
  { k: 'html', label: 'HTML (advanced)', note: 'The header’s own code', icon: Code2, C: LayoutAdmin },
];
const FOOTER_TABS: Tab[] = [
  { k: 'content', label: 'Content', note: 'Band, columns, menus, texts, contacts, bottom line', icon: LayoutGrid, C: SiteFooterEditor },
  { k: 'style', label: 'Style', note: 'Colours, sizes, space, cards, picture, blocks', icon: Palette, C: FooterStyle },
  { k: 'html', label: 'HTML (advanced)', note: 'The footer’s own code', icon: Code2, C: FooterHtml },
];

function Hub({ title, sub, tabs, icon: Icon }: { title: string; sub: string; tabs: Tab[]; icon: ComponentType<{ className?: string }> }) {
  const [tab, setTab] = useState(tabs[0].k);
  // the open tab is kept in the address (?tab=…), so a reload or a shared link opens the same tab
  useEffect(() => {
    const t = new URLSearchParams(location.search).get('tab');
    if (t && tabs.some((x) => x.k === t)) setTab(t);
  }, [tabs]);
  const open = (k: string) => {
    setTab(k);
    const u = new URL(location.href);
    u.searchParams.set('tab', k);
    history.replaceState(history.state, '', u.toString());
  };
  const cur = tabs.find((t) => t.k === tab) || tabs[0];
  const C = cur.C;
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-[#ff4a50] to-[#b40208] text-white shadow-sm"><Icon className="h-5 w-5" /></span>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
          <p className="text-sm text-gray-500">{sub}</p>
        </div>
      </div>
      <div className="sticky top-0 z-20 -mx-1 overflow-x-auto rounded-2xl bg-white/90 p-1.5 shadow-sm ring-1 ring-gray-100 backdrop-blur thin-scroll">
        <div className="flex min-w-max gap-1">
          {tabs.map((t) => (
            <button
              key={t.k}
              type="button"
              onClick={() => open(t.k)}
              title={t.note}
              className={cn('flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-bold transition', t.k === cur.k ? 'bg-gradient-to-br from-[#ff4a50] to-[#b40208] text-white shadow' : 'text-gray-600 hover:bg-gray-50')}
            >
              <t.icon className="h-4 w-4" />
              {t.label}
            </button>
          ))}
        </div>
      </div>
      <p className="-mt-2 text-xs text-gray-500">{cur.note}</p>
      <C key={cur.k} />
    </div>
  );
}

export function SiteHeaderHub() {
  return <Hub title="Header" sub="Everything at the top of every page: menu, phone menu, tags, cards, tiles and style." tabs={HEADER_TABS} icon={PanelTop} />;
}
export function SiteFooterHub() {
  return <Hub title="Footer" sub="Everything at the bottom of every page: texts, menus and links, contacts and style." tabs={FOOTER_TABS} icon={PanelBottom} />;
}

const PAGES_TABS: Tab[] = [
  { k: 'pages', label: 'Pages', note: 'Every page: open one to add, edit, move or style its sections', icon: FileText, C: PagesAdmin },
  { k: 'sections', label: 'Website sections', note: 'Sections used on many pages (reviews, FAQs, prices…): edit once for all pages', icon: Rows3, C: SectionsAdmin },
  { k: 'styling', label: 'Page styling', note: 'Colours, fonts and extra style for one page or every page', icon: Palette, C: SitePagesAdmin },
];
export function PagesHub() {
  return <Hub title="Pages" sub="Pages, their sections and their style, in one place." tabs={PAGES_TABS} icon={FileText} />;
}
export function LanguagesHub({ isAdmin }: { isAdmin: boolean }) {
  const tabs: Tab[] = useMemo(() => [
    { k: 'languages', label: 'Languages & auto-translate', note: 'Which languages the website has, and automatic translation', icon: Languages, C: () => <LanguagesManager isAdmin={isAdmin} /> },
    { k: 'texts', label: 'Translations (texts)', note: 'Every text of the website in every language: check and change any translation', icon: Type, C: TranslationsAdmin },
  ], [isAdmin]);
  return <Hub title="Languages" sub="Languages, automatic translation and every translated text." tabs={tabs} icon={Languages} />;
}
