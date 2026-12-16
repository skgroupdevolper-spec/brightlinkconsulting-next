// The website footer. The website is built with the default below; when the admin turns on and saves
// Admin → Footer, every page shows the saved footer instead (same design, the admin's words and links).
import DEF from './sitefooter-default.json';
// @ts-ignore plain JS module shared with the build script
import { footerHtml as render, applyFooter as apply } from './sitefooter-render.js';

export type FLink = { label: string; href: string };
export type FContact = { kicker: string; value: string; href: string; icon: string };
export type FSocial = { label: string; href: string; svg?: string };
export type SiteFooter = {
  custom: boolean;
  ctaTitle: string;
  ctaText: string;
  ctaButton: FLink;
  ctaButton2: FLink;
  newsTitle: string;
  newsText: string;
  about: string;
  rating: string;
  ratingText: string;
  licence: string;
  logo: string;
  socials: FSocial[];
  columns: { title: string; links: FLink[] }[];
  contacts: FContact[];
  portals: string[];
  payments: string[];
  copyright: string;
  legal: FLink[];
  disclaimer: string;
  /** extra boxes with a title, any text and an optional button (Admin → Footer → Content → Text boxes) */
  texts?: { title: string; text: string; button?: FLink }[];
  /** show the newsletter sign-up */
  news?: boolean;
};

export const FOOTER_ICONS: Record<string, string> = (DEF as any).icons;
export const defaultSiteFooter: SiteFooter = (DEF as any).footer;
export const FOOTER_ICON_NAMES = Object.keys(FOOTER_ICONS);
export const footerHtml = (f: SiteFooter): string => render({ ...defaultSiteFooter, ...f }, FOOTER_ICONS);
export const applyFooter = (html: string, f: SiteFooter): string => apply(html, footerHtml(f));
