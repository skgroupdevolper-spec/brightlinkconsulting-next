import { NextResponse } from 'next/server';
import { getSetting } from '@/lib/settings';

export const dynamic = 'force-dynamic';

/** The website's promotion pop-up (public): only what the page needs to show it */
export async function GET() {
  const p = await getSetting('popup');
  if (!p.enabled) return NextResponse.json({ enabled: false }, { headers: { 'Cache-Control': 'public, max-age=60' } });
  const { enabled, badge, title, text, image, button, link, button2, link2, delaySec, everyDays, showOn, trigger } = p;
  return NextResponse.json({ enabled, badge, title, text, image, button, link, button2, link2, delaySec, everyDays, showOn, trigger }, { headers: { 'Cache-Control': 'public, max-age=60' } });
}
