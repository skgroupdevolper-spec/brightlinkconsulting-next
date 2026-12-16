// Translations of the texts that page scripts write in the browser (cards, tools, sliders, reviews):
// the English keys are public/blc/i18n-keys.json, the translations come from site/i18n/<lang>.json.
import fs from 'fs';
import path from 'path';
import { json } from '@/lib/vs/http';
import { loadLangMap } from '@/lib/vs/render';
import { MORE_LANGS } from '@/lib/vs/site';

export const dynamic = 'force-dynamic';

let keys: { mtime: number; list: string[] } | null = null;
function keyList() {
  const fp = path.join(process.cwd(), 'public', 'blc', 'i18n-keys.json');
  try {
    const st = fs.statSync(fp);
    if (!keys || keys.mtime !== st.mtimeMs) keys = { mtime: st.mtimeMs, list: JSON.parse(fs.readFileSync(fp, 'utf8')) };
  } catch {
    keys = { mtime: 0, list: [] };
  }
  return keys.list;
}
const cache = new Map<string, { at: number; body: string }>();

export async function GET(req: Request, { params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!MORE_LANGS.includes(lang)) return json(404, {});
  const hit = cache.get(lang);
  let body = hit && Date.now() - hit.at < 10 * 60_000 ? hit.body : '';
  if (!body) {
    const map = loadLangMap(lang) || {};
    const out: Record<string, string> = {};
    for (const k of keyList()) if (map[k] && map[k] !== k) out[k] = map[k];
    body = JSON.stringify(out);
    cache.set(lang, { at: Date.now(), body });
  }
    // with a version (?v=, written into each page) the file is kept for a year: a new version is a new address
  const versioned = new URL(req.url).searchParams.has('v');
  return new Response(body, { status: 200, headers: { 'Content-Type': 'application/json', 'Cache-Control': versioned ? 'public, max-age=31536000, immutable' : 'public, max-age=600, s-maxage=600' } });
}
