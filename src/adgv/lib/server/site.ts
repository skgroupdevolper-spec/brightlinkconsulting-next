import 'server-only';
import { getSetting } from '@/lib/settings';
import type { PublicSite } from '@/adgv/lib/site';

/** Company details for the dashboard, from Admin > Settings (name, contact, logo). */
export async function loadSite(): Promise<PublicSite> {
  const s = await getSetting('site');
  const url = (process.env.NEXT_PUBLIC_SITE_URL || 'https://brightlinkconsulting.ae').replace(/\/+$/, '');
  const site: PublicSite = {
    name: s.name || 'Brightlink',
    operator: 'Brightlink Management Consultancy LLC',
    licence: '1053387',
    whatsapp: String(s.whatsapp || '').replace(/\D/g, '') || '971566556645',
    whatsappDisplay: s.phoneDisplay || s.phone || '',
    office: s.address || '',
    email: s.emailVisa || s.emailGeneral || '',
    url,
    hours: [s.hours, s.hoursClosed].filter(Boolean).join(' · '),
    brand: { logo: '/wp-content/uploads/2026/09/cropped-cropped-Brightlink-consulting-logo-main-1-768x193.png', coin: '/brand/vs-emblem-192.png' },
  };
  globalThis.__GV_PORTAL_SITE = site;
  return site;
}
