import path from 'path';
import os from 'os';
// The website's own address: NEXT_PUBLIC_SITE_URL, or the hosting's APP_URL (xCloud sets it), so links in emails,
// WhatsApp messages and payment pages point to the address the site actually runs on
if (!process.env.NEXT_PUBLIC_SITE_URL && process.env.APP_URL) process.env.NEXT_PUBLIC_SITE_URL = process.env.APP_URL.replace(/\/+$/, '');
// brightlinkconsulting.ae is live: an old test address (xCloud *.1wp.site) left in the settings must not end up in links
if (/\.1wp\.site/i.test(process.env.NEXT_PUBLIC_SITE_URL || '')) process.env.NEXT_PUBLIC_SITE_URL = 'https://brightlinkconsulting.ae';

import createNextIntlPlugin from 'next-intl/plugin';
import fs from 'fs';
import crypto from 'crypto';

// The key that signs logins. JWT_SECRET from the server's settings when set; otherwise a random key made once on
// this server and kept in .session-secret (never in the code, never in git), so nobody can make a login of their own.
function sessionKey() {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length >= 32) return '';
  const file = '.session-secret';
  try {
    const k = fs.readFileSync(file, 'utf8').trim();
    if (k.length >= 64) return k;
  } catch {
    /* made below */
  }
  const k = crypto.randomBytes(48).toString('hex');
  try {
    fs.writeFileSync(file, k, { mode: 0o600 });
  } catch {
    /* read-only disk: a new key at every build (everyone logs in again after a deploy) */
  }
  return k;
}
const SESSION_KEY = sessionKey();

// Link to the private security console: .vault-gate.json in the website user's home folder (never in git, kept across deploys). Without it the admin works as before.
function vaultGate() {
  for (const f of ['.vault-gate.json', path.join(os.homedir(), '.vault-gate.json')]) {
    try {
      const v = JSON.parse(fs.readFileSync(f, 'utf8'));
      if (v.site && v.secret && v.url) return { VAULT_SITE_ID: String(v.site), VAULT_SECRET: String(v.secret), VAULT_URL: String(v.url) };
    } catch {
      /* not linked */
    }
  }
  return {};
}
const VAULT = vaultGate();

// next-intl (https://next-intl.dev) handles languages, UI texts and formatting
const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

/** @type {import('next').NextConfig} */
// On Vercel the public address is known automatically
const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
if (!process.env.NEXT_PUBLIC_SITE_URL && vercelUrl) process.env.NEXT_PUBLIC_SITE_URL = `https://${vercelUrl}`;

const nextConfig = {
  env: { ...(process.env.NEXT_PUBLIC_SITE_URL ? { NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL } : {}), ...(SESSION_KEY ? { SESSION_KEY_BUILT: SESSION_KEY } : {}), ...VAULT },
  reactStrictMode: true,
  poweredByHeader: false,
  // the language home pages live at /ar/, /de/ … (with the slash, as on the old server); other
  // addresses lose a trailing slash in the middleware
  skipTrailingSlashRedirect: true,
  compress: true,
  // Allow images from any https host (admins can paste external image URLs)
  images: {
    unoptimized: true,
  },
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: true },
  // a test copy (staging.<domain> or xCloud's *.1wp.site test address) stays out of Google (the real site is unaffected)
  async headers() {
    // the site's script and styles carry their version in the address (?v=…): browsers keep them for a year
    const year = [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }];
    const versioned = ['/bl-site.js', '/bl-site.css', '/bl-feedback.js', '/bl-calc.js', '/vs-chat.js', '/bl-chat.css', '/vs-edit.js'].map((source) => ({ source, has: [{ type: 'query', key: 'v' }], headers: year }));
    const week = [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=86400' }];
    // security on every address: no framing by other websites, no type guessing, HTTPS only, little referrer
    // information, and no camera, microphone or location for any page
    const secure = [
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()' },
      { key: 'X-Permitted-Cross-Domain-Policies', value: 'none' },
    ];
    return [
      { source: '/:path*', headers: secure },
      // the admin and the client area are never kept by browsers or shared caches
      { source: '/admin/:path*', headers: [{ key: 'Cache-Control', value: 'no-store' }, { key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
      ...versioned,
      { source: '/brand/:path*', headers: week },
      // the new site's styles, scripts, drawings and pictures: versioned files for a year, the rest for a week
      { source: '/blc/:path*', headers: week },
      { source: '/blc/:path*', has: [{ type: 'query', key: 'v' }], headers: year },
      { source: '/wp-content/:path*', headers: week },
      { source: '/fonts/:path*', headers: year },
      { source: '/:path*', has: [{ type: 'host', value: '(staging\\..*|.*\\.1wp\\.site)' }], headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
    ];
  },
  // brightlinkconsulting.ae's own short links, as on the website (308 to the page). The golden visa page is
  // /golden-visa/ in every language (the old /golden-visa -> /uae-golden-visa rule made a loop with the site's
  // own /uae-golden-visa -> /golden-visa/ redirect).
  async redirects() {
    const L = ':lang(en|ar|ru|de|es|fr|tr|zh|hi|ur|fa|it|pt|nl|pl|id|ja|ko|bn|uk|kk)';
    return [
      { source: `/${L}/contacts`, destination: '/:lang/contact-us', permanent: true },
      { source: `/${L}/cost-calculator`, destination: '/:lang/business-setup-cost-calculator-dubai', permanent: false },
      { source: '/cost-calculator', destination: '/business-setup-cost-calculator-dubai/', permanent: false },
    ];
  },
  // Let's Encrypt SSL check files (free https certificate on xCloud / VPS)
  async rewrites() {
    return { beforeFiles: [{ source: '/.well-known/acme-challenge/:token', destination: '/api/acme-challenge/:token' }] };
  },
  serverExternalPackages: ['@prisma/client', 'bcryptjs', 'nodemailer', 'sharp'],
  experimental: {
    serverActions: { bodySizeLimit: '20mb' },
  },
};

export default withNextIntl(nextConfig);
