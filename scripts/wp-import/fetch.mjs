// Pull every page, post, category and tag from brightlinkconsulting.ae (WordPress REST API) into content/wp,
// with the SEO data (Yoast) and the pictures they use (kept at the same /wp-content/uploads/... path).
// Run: node scripts/wp-import/fetch.mjs   (needs internet; runs in GitHub Actions)
import fs from 'node:fs';
import path from 'node:path';

const SITE = process.env.WP_SITE || 'https://brightlinkconsulting.ae';
const OUT = 'content/wp';
const PUB = 'public';
fs.mkdirSync(OUT, { recursive: true });

async function get(url, tries = 4) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (content import)' } });
      if (r.ok) return r;
      if (r.status === 404) return null;
    } catch {}
    await new Promise((s) => setTimeout(s, 1500 * (i + 1)));
  }
  throw new Error('failed ' + url);
}

async function all(type, fields) {
  const out = [];
  for (let page = 1; ; page++) {
    const r = await get(`${SITE}/wp-json/wp/v2/${type}?per_page=100&page=${page}&_fields=${fields}`);
    if (!r) break;
    const j = await r.json();
    if (!Array.isArray(j) || !j.length) break;
    out.push(...j);
    const total = +(r.headers.get('x-wp-totalpages') || 1);
    if (page >= total) break;
  }
  return out;
}

const F = 'id,date,modified,slug,status,link,title,content,excerpt,parent,menu_order,template,featured_media,categories,tags,author,yoast_head_json';
const pages = await all('pages', F);
const posts = await all('posts', F);
const categories = await all('categories', 'id,name,slug,description,parent,count,link,yoast_head_json');
const tags = await all('tags', 'id,name,slug,count,link');
const users = await all('users', 'id,name,slug').catch(() => []);
console.log('pages', pages.length, 'posts', posts.length, 'categories', categories.length, 'tags', tags.length);

const mediaIds = [...new Set([...pages, ...posts].map((p) => p.featured_media).filter(Boolean))];
const media = {};
for (let i = 0; i < mediaIds.length; i += 50) {
  const ids = mediaIds.slice(i, i + 50).join(',');
  const r = await get(`${SITE}/wp-json/wp/v2/media?include=${ids}&per_page=100&_fields=id,source_url,alt_text,media_details`);
  for (const m of r ? await r.json() : []) media[m.id] = { url: m.source_url, alt: m.alt_text || '', w: m.media_details?.width, h: m.media_details?.height };
}

const home = await (await get(SITE + '/')).text();
fs.writeFileSync(path.join(OUT, 'home.html'), home);

const strip = (x) => {
  const { content, excerpt, title, ...rest } = x;
  return { ...rest, title: title?.rendered ?? '', content: content?.rendered ?? '', excerpt: excerpt?.rendered ?? '', path: new URL(x.link).pathname };
};
fs.writeFileSync(path.join(OUT, 'pages.json'), JSON.stringify(pages.map(strip), null, 1));
fs.writeFileSync(path.join(OUT, 'posts.json'), JSON.stringify(posts.map(strip), null, 1));
fs.writeFileSync(path.join(OUT, 'categories.json'), JSON.stringify(categories.map((c) => ({ ...c, path: new URL(c.link).pathname })), null, 1));
fs.writeFileSync(path.join(OUT, 'tags.json'), JSON.stringify(tags, null, 1));
fs.writeFileSync(path.join(OUT, 'authors.json'), JSON.stringify(users, null, 1));
fs.writeFileSync(path.join(OUT, 'media.json'), JSON.stringify(media, null, 1));

const urls = new Set();
const grab = (s) => { for (const m of String(s).matchAll(/https?:\/\/brightlinkconsulting\.ae\/wp-content\/uploads\/[^\s"'()<>,]+?\.(?:jpe?g|png|webp|gif|svg|avif)/gi)) urls.add(m[0]); };
for (const x of [...pages, ...posts]) { grab(x.content?.rendered); grab(JSON.stringify(x.yoast_head_json || {})); }
for (const m of Object.values(media)) grab(m.url);
grab(home);
let saved = 0, skipped = 0;
const list = [...urls];
for (let i = 0; i < list.length; i += 8) {
  await Promise.all(list.slice(i, i + 8).map(async (u) => {
    const rel = decodeURIComponent(new URL(u).pathname);
    const file = path.join(PUB, rel);
    if (fs.existsSync(file)) { skipped++; return; }
    try {
      const r = await get(u, 2);
      if (!r) return;
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, Buffer.from(await r.arrayBuffer()));
      saved++;
    } catch { /* a missing picture is skipped */ }
  }));
}
console.log('pictures', list.length, 'saved', saved, 'already there', skipped);
