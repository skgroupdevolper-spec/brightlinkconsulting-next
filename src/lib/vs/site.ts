// Brightlink: the website's own facts in one place (name, address, languages, where the articles live)
export const SITE_NAME = 'Brightlink';
export const SITE_DOMAIN = 'brightlinkconsulting.ae';
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://' + SITE_DOMAIN).replace(/\/+$/, '');
/** English pages are at the addresses of the WordPress site (/about-us/); other languages have a prefix (/ar/about-us/) */
export const DEFAULT_LANG = 'en';
/** languages with their own finished pages (site/public/<lang>/…), copied from the website */
export const OWN_LANGS = ['en'];
/** languages made by translation from the English pages (Admin → Translations) */
export const MORE_LANGS = ['ar', 'ru', 'de', 'es', 'fr', 'tr', 'zh', 'hi', 'ur', 'fa', 'it', 'pt', 'nl', 'pl', 'id', 'ja', 'ko', 'bn', 'uk', 'kk'];
/** every language of the website besides English (the admin and the language list use this) */
export const SITE_LANGS = [...OWN_LANGS.filter((l) => l !== 'en'), ...MORE_LANGS];
export const RTL_LANGS = ['ar', 'ur', 'fa'];
/** the articles: /<lang>/articles (index), /<lang>/articles/<slug> */
export const POSTS_BASE = '/articles';
// the articles' files (English folder; one folder per article with its index.html)
export const POSTS_DIR = 'en/articles';
export const POSTS_INDEX = 'en/articles/index.html';
export const WHATSAPP_NUMBER = '971566556645';
/** Brightlink sells services, not fixed-price visas: the website apply page has no price list */
export const VISAS: Record<string, { name: string; short: string; visaFee: number; serviceFee: number }> = {};
/** the contact email the website shows, or MAIL_CONTACT on the server */
export const SITE_EMAIL: string = process.env.MAIL_CONTACT || 'info@brightlinkconsulting.ae';
/** one sentence about the company (AI writer, assistant, translator) */
export const SITE_ABOUT =
  'Brightlink Consulting (brightlinkconsulting.ae), a Dubai company for business setup in the UAE (mainland, free zone and offshore companies, trade licences), UAE Golden Visas and other residence visas, PRO and corporate services';
/** the facts the website itself states (About, Contact, Terms) */
export const SITE_FACTS = [
  'Brightlink Management Consultancy LLC is based in Dubai: Crystal Tower, Business Bay, Office M08-27, M1 floor, Al Asayel St, Business Bay, Dubai, UAE.',
  'Office hours: Monday to Saturday 9:00 AM to 6:00 PM (Dubai time), Sunday closed.',
  'Services: business setup (mainland, free zone, offshore), trade, e-commerce, industrial, professional, commercial, general trading, tourism and holding company licences, licence renewals, UAE Golden Visa and other residence visas, PRO services and government approvals.',
  'Documents can be shared on WhatsApp; a rider collects an original document when one is needed.',
  'Contact: WhatsApp / phone +971 56 655 6645, email info@brightlinkconsulting.ae, Golden Visa enquiries visa@brightlinkconsulting.ae.',
];
/** the website's main pages, for links in articles and in the assistant's answers */
export const SITE_LINKS: { href: string; title: string }[] = [
  { href: '/business-setup/', title: 'Business setup in the UAE' },
  { href: '/business-setup/free-zone-company-formation/', title: 'Free zone company formation' },
  { href: '/business-setup/mainland-company-formation-in-uae/', title: 'Mainland company formation' },
  { href: '/services/', title: 'All services' },
  { href: '/golden-visa/', title: 'UAE Golden Visa' },
  { href: '/services/visa-services/', title: 'UAE visas' },
  { href: '/golden-visa-cost-calculator/', title: 'Golden Visa cost calculator' },
  { href: '/business-setup-cost-calculator-dubai/', title: 'Business setup cost calculator' },
  { href: '/articles/', title: 'Articles' },
  { href: '/about-us/', title: 'About Brightlink' },
  { href: '/contact-us/', title: 'Contact us' },
];
