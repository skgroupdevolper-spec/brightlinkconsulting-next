// Translations for interface texts that the page scripts add in the browser (calculators, checks, quote forms).
// Uses the site's translation engine and its translation memory, so each text is translated once per language.
import { json, readJson } from '@/lib/vs/http';
import { translateTexts } from '@/lib/i18n/translate';
import { TRANSLATED_LOCALES } from '@/lib/i18n/config';

export const dynamic = 'force-dynamic';

const hits = new Map<string, { n: number; t: number }>();
function limited(ip: string) {
  const now = Date.now(), h = hits.get(ip);
  if (!h || now - h.t > 60_000) { hits.set(ip, { n: 1, t: now }); return false; }
  h.n += 1;
  return h.n > 30;
}

export async function POST(req: Request) {
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'local';
  if (limited(ip)) return json(429, { ok: false });
  const body = await readJson(req);
  const locale = String(body.locale || '');
  if (!(TRANSLATED_LOCALES as string[]).includes(locale)) return json(400, { ok: false });
  const texts: string[] = Array.isArray(body.texts) ? body.texts.filter((t: unknown) => typeof t === 'string').slice(0, 250).map((t: string) => t.slice(0, 400)) : [];
  if (!texts.length) return json(200, { ok: true, texts: [] });
  try {
    const out = await translateTexts(texts, locale);
    return json(200, { ok: true, texts: out }, { 'Cache-Control': 'no-store' });
  } catch {
    return json(200, { ok: true, texts });
  }
}
