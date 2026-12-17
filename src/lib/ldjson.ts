// Structured data (JSON-LD) inside saved page HTML must stay valid JSON for Google.
// Old imported content has links, Dirham icons and line breaks inside it; this cleans each block,
// and a block that still cannot be read is left out (better none than a broken one).
const RE = /<script([^>]*)type=["']application\/ld\+json["']([^>]*)>([\s\S]*?)<\/script>/gi;

function clean(raw: string): string | null {
  const tryParse = (s: string) => { try { return JSON.parse(s); } catch { return undefined; } };
  let v = tryParse(raw);
  if (v === undefined) {
    const s = raw
      .replace(/<span class="dh"[^>]*><\/span>/g, 'AED') // Dirham icon put inside by mistake
      .replace(/<\/?[a-z][^<>]*>/gi, '') // links and other tags inside the text
      .replace(/[\u0000-\u001f]+/g, ' '); // raw line breaks and tabs
    v = tryParse(s);
  }
  if (v === undefined) return null;
  return JSON.stringify(v).replace(/</g, '\\u003c');
}

export function fixLdJson(html: string): string {
  if (!html || !/ld\+json/i.test(html)) return html;
  return html.replace(RE, (_m, a: string, b: string, body: string) => {
    const c = clean(body);
    return c === null ? '' : `<script type="application/ld+json"${(a + b).replace(/\s*type=["'][^"']*["']/gi, '')}>${c}</script>`;
  });
}
