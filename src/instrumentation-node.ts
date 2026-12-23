// Fills in any missing translations in the background after the server starts.
import { getSetting } from './lib/settings';
import { enqueueAll } from './lib/i18n/jobs';

// Not on Vercel: there a daily job (/api/cron/translate) and the admin panel do this instead.
if (process.env.DISABLE_AUTO_TRANSLATE !== '1' && !process.env.VERCEL) {
  setTimeout(async () => {
    try {
      const cfg = await getSetting('translation');
      if (!cfg.autoTranslate || cfg.provider === 'off') return;
      await enqueueAll(false);
      console.log('[translate] background translation started');
    } catch (e) {
      console.error('[translate] startup failed:', (e as Error).message);
    }
  }, 20_000);
}

// Auto Publisher: checks for work every minute when switched on in the admin (never on Vercel —
// there /api/cron/autopublish is called instead). DISABLE_AUTOPUBLISHER=1 turns the ticker off.
if (process.env.DISABLE_AUTOPUBLISHER !== '1' && !process.env.VERCEL) {
  const g = globalThis as unknown as { __apTicker?: NodeJS.Timeout };
  if (!g.__apTicker) {
    g.__apTicker = setInterval(async () => {
      try {
        const { tick } = await import('./lib/autopublisher/pipeline');
        await tick();
      } catch (e) {
        console.error('[autopublisher] tick failed:', (e as Error).message);
      }
    }, 60_000);
    g.__apTicker.unref?.();
  }
}

// Admin sign-in from the server environment (xCloud → Node.js → environment): ADMIN_EMAIL and ADMIN_PASSWORD
// make sure that admin account exists with that password, every time the server starts. Leave them out to
// manage admins only in Admin → Users. The values are never written to the log.
if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
  setTimeout(async () => {
    try {
      const { syncEnvAdmin } = await import('./lib/env-admin');
      console.log('[admin] environment admin: ' + (await syncEnvAdmin()));
    } catch (e) {
      console.error('[admin] environment admin failed:', (e as Error).message);
    }
  }, 1_000);
}

// Admin lists (pages, posts, languages): prepared once right after the server starts, so the first admin visit is quick
setTimeout(() => {
  const port = process.env.PORT || '3000';
  fetch('http://127.0.0.1:' + port + '/api/admin/vs-content/warm').catch(() => {});
}, 12_000).unref?.();

// The main pages in every language: built and kept ready right after the server starts, so the first visitor of each
// page (and every language switch) gets it at once instead of waiting for the translation to be drawn
setTimeout(() => {
  const port = process.env.PORT || '3000';
  const MAIN = ['/', '/services/', '/golden-visa/', '/business-setup/', '/articles/', '/about-us/', '/contact-us/', '/free-zones/', '/services/visa-services/', '/industries/', '/invest-in-uae/', '/golden-visa-cost-calculator/', '/business-setup-cost-calculator-dubai/', '/business-setup/mainland-company-formation-in-uae/', '/business-setup/free-zone-company-formation/', '/services/uae-residence-visa/', '/services/pro-services-in-dubai/', '/services/corporate-tax-registration-in-uae/'];
  const LANGS = ['', 'ar', 'ur', 'hi', 'fr', 'ru', 'zh', 'de', 'es', 'fa', 'tr', 'it', 'pt', 'bn', 'nl', 'pl', 'id', 'ja', 'ko', 'uk', 'kk'];
  const list: string[] = [];
  for (const p of MAIN) for (const l of LANGS) list.push((l ? '/' + l : '') + p);
  let i = 0;
  const next = () => {
    if (i >= list.length) return;
    const u = list[i++];
    const t0 = Date.now();
    // gentle: after each page the server rests twice as long as the page took, so visitors and the admin never wait behind it
    fetch('http://127.0.0.1:' + port + u, { headers: { 'accept-encoding': 'br, gzip' } })
      .then((r) => r.arrayBuffer())
      .catch(() => null)
      .finally(() => setTimeout(next, Math.max(300, (Date.now() - t0) * 2)).unref?.());
  };
  next();
}, 25_000).unref?.();

// Blog posts: every published post is translated into every language of the website (missing ones filled in
// 90 seconds after start, then every 30 minutes). DISABLE_POST_TRANSLATE=1 turns it off.
if (process.env.DISABLE_POST_TRANSLATE !== '1' && !process.env.VERCEL) {
  const g = globalThis as unknown as { __postTr?: NodeJS.Timeout };
  if (!g.__postTr) {
    const run = async () => {
      try { const { translateAllPosts } = await import('./lib/vs/autopost'); await translateAllPosts(); }
      catch (e) { console.error('[posts] background translation failed:', (e as Error).message); }
    };
    setTimeout(run, 90_000);
    g.__postTr = setInterval(run, 30 * 60_000);
    g.__postTr.unref?.();
  }
}
