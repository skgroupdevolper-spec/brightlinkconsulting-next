// SEO of every page and post exactly as brightlinkconsulting.ae shows it (title, description, canonical,
// robots, social picture, structured data), read from each live page's <head>. Writes content/wp/seo.json.
import fs from 'node:fs';

const SITE = process.env.WP_SITE || 'https://brightlinkconsulting.ae';
const items = [...JSON.parse(fs.readFileSync('content/wp/pages.json', 'utf8')), ...JSON.parse(fs.readFileSync('content/wp/posts.json', 'utf8'))];
const cats = JSON.parse(fs.readFileSync('content/wp/categories.json', 'utf8'));
const paths = [...new Set([...items.map((x) => x.path), ...cats.map((c) => c.path)])];
const dec = (s) => String(s || '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#8211;/g, '–').replace(/&#8217;/g, '’').replace(/&#8220;/g, '“').replace(/&#8221;/g, '”').replace(/&nbsp;/g, ' ');
const meta = (h, attr, name) => {
  const re = new RegExp(`<meta[^>]+${attr}=["']${name}["'][^>]*>`, 'i');
  const tag = (h.match(re) || [''])[0];
  return dec((tag.match(/content=["']([^"']*)["']/i) || [])[1] || '');
};
const out = {};
for (let i = 0; i < paths.length; i += 6) {
  await Promise.all(paths.slice(i, i + 6).map(async (p) => {
    try {
      const r = await fetch(SITE + p, { headers: { 'user-agent': 'Mozilla/5.0 (content import)' } });
      if (!r.ok) return;
      const h = await r.text();
      const head = h.slice(0, h.indexOf('</head>'));
      out[p] = {
        title: dec((head.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || '').trim(),
        description: meta(head, 'name', 'description'),
        robots: meta(head, 'name', 'robots'),
        canonical: ((head.match(/<link[^>]+rel=["']canonical["'][^>]*>/i) || [''])[0].match(/href=["']([^"']+)/) || [])[1] || '',
        ogTitle: meta(head, 'property', 'og:title'),
        ogDescription: meta(head, 'property', 'og:description'),
        ogImage: meta(head, 'property', 'og:image'),
        ogType: meta(head, 'property', 'og:type'),
        published: meta(head, 'property', 'article:published_time'),
        modified: meta(head, 'property', 'article:modified_time'),
        schema: [...head.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1].trim()),
      };
    } catch { /* skipped */ }
  }));
}
fs.writeFileSync('content/wp/seo.json', JSON.stringify(out, null, 1));
console.log('seo', Object.keys(out).length, 'of', paths.length);
