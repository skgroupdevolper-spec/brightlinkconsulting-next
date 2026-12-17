// Edge-safe JWT helpers (used by middleware and server code)
import { SignJWT, jwtVerify } from 'jose';

export type SessionPayload = {
  sub: string;
  role: 'ADMIN' | 'EDITOR' | 'CUSTOMER' | 'PARTNER';
  name: string;
  email: string;
  pv?: string; // password version: a changed password ends the login
};

// one login for the website and the client dashboard address (app.<domain>): the cookie belongs to the whole domain
export const SESSION_COOKIE = 'dvp_session';
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

function secret() {
  // JWT_SECRET from the server's settings, else the random key made for this server at build time (next.config.mjs).
  // Never a key written in the code. ":r2" renews every login once (logins made before 16 Dec 2026 no longer work).
  const s = (process.env.JWT_SECRET && process.env.JWT_SECRET.length >= 32 ? process.env.JWT_SECRET : process.env.SESSION_KEY_BUILT || '') + ':r2';
  if (s.length < 40) throw new Error('No session key: set JWT_SECRET (32+ characters) in the server settings');
  return new TextEncoder().encode(s);
}

export async function signSession(payload: SessionPayload) {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secret());
}

export async function verifySession(token?: string | null): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

/** The domain the login cookie is shared on (COOKIE_DOMAIN, or the website's domain when the client
 * dashboard has its own address) — only when the request came in on that domain or one of its subdomains */
export function cookieDomainFor(host: string | null | undefined): string | undefined {
  let d = (process.env.COOKIE_DOMAIN || '').trim().toLowerCase().replace(/^\./, '');
  if (!d && process.env.PORTAL_ON_MAIN !== '1' && process.env.NEXT_PUBLIC_SITE_URL) {
    try {
      d = new URL(process.env.NEXT_PUBLIC_SITE_URL).hostname.toLowerCase().replace(/^www\./, '');
    } catch {
      d = '';
    }
  }
  if (!d || d === 'localhost' || /^[\d.]+$/.test(d)) return undefined;
  const h = String(host || '').split(',')[0].trim().toLowerCase().replace(/:\d+$/, '');
  return h === d || h.endsWith('.' + d) ? d : undefined;
}

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production' && (!!process.env.VERCEL || (process.env.NEXT_PUBLIC_SITE_URL || '').startsWith('https')),
  path: '/',
  maxAge: MAX_AGE,
};
