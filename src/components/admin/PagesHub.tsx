'use client';
// Admin → Pages: the pages list comes with the page itself (no second download); the other tabs load when opened.
import dynamic from 'next/dynamic';
import { FileText, Rows3, Palette } from 'lucide-react';
import { Spinner } from './ui';
import { Hub, type Tab } from './AdminHubs';
import { PagesAdmin } from './VsContent';

const SectionsAdmin = dynamic(() => import('./SectionsAdmin').then((m) => m.SectionsAdmin), { loading: () => <Spinner /> });
const SitePagesAdmin = dynamic(() => import('./VsAdmin').then((m) => m.SitePagesAdmin), { loading: () => <Spinner /> });

const PAGES_TABS: Tab[] = [
  { k: 'pages', label: 'Pages', note: 'Every page: open one to add, edit, move or style its sections', icon: FileText, C: PagesAdmin },
  { k: 'sections', label: 'Website sections', note: 'Sections used on many pages (reviews, FAQs, prices…): edit once for all pages', icon: Rows3, C: SectionsAdmin },
  { k: 'styling', label: 'Page styling', note: 'Colours, fonts and extra style for one page or every page', icon: Palette, C: SitePagesAdmin },
];
export function PagesHub() {
  return <Hub title="Pages" sub="Pages, their sections and their style, in one place." tabs={PAGES_TABS} icon={FileText} />;
}
