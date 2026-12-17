/* ==========================================================================
   RANJANA RESIDENT — static site audit
   Checks pages, local links/assets, anchors, shared navigation/footer content
   and page-specific hooks before browser testing. Run: npm run audit
   ========================================================================== */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const PAGES = {
  'index.html': {
    page: 'home',
    title: /Find your quiet/i,
    hooks: ['data-hero-video', 'data-nav-toggle', 'data-calc-house', 'data-calc-dp', 'data-calc-tenor']
  },
  'residences.html': {
    page: 'residences',
    title: /Residences/i,
    hooks: ['residence-detail.html?type=the-grove', 'residence-detail.html?type=the-mist', 'residence-detail.html?type=the-summit']
  },
  'residence-detail.html': {
    page: 'detail',
    title: /Residence/i,
    hooks: ['data-detail-root', 'js/residences.js', 'js/data/houses.js', 'js/data/units.js']
  },
  'availability.html': {
    page: 'availability',
    title: /Availability/i,
    hooks: ['data-unit-list', 'data-unit-filter', 'data-unit-count', 'data-unit-reset', 'data-unit-live', 'js/availability.js']
  },
  'financing.html': {
    page: 'financing',
    title: /Plan your home financing/i,
    hooks: ['data-calculator', 'data-calc-mount', 'js/mortgage.js', 'js/lib/amortization.js']
  },
  'about.html': {
    page: 'about',
    title: /Our Story/i,
    hooks: ['id="location"', 'id="architecture"', 'id="disclaimer"']
  },
  'contact.html': {
    page: 'contact',
    title: /Contact/i,
    hooks: [
      'data-contact-form', 'id="contact-name"', 'id="contact-email"', 'id="contact-topic"',
      'id="contact-message"', 'id="contact-consent"', 'data-contact-draft', 'data-contact-heading',
      'data-contact-preview', 'data-contact-open', 'data-contact-copy', 'data-copy-email',
      'data-copy-feedback', 'js/contact.js'
    ]
  },
  'reservation.html': {
    page: 'reservation',
    title: /Reserve a Visit/i,
    hooks: [
      'data-reservation-form', 'id="res-name"', 'id="res-whatsapp"', 'id="res-email"',
      'id="res-type"', 'id="res-unit"', 'id="res-message"', 'id="res-consent"',
      'data-res-summary', 'data-res-notice', 'data-res-draft', 'data-draft-heading',
      'data-draft-preview', 'data-draft-open', 'data-draft-copy', 'data-draft-reopen',
      'js/reservation.js'
    ]
  }
};

const errors = [];
const info = [];
const rel = (p) => path.relative(ROOT, p).replace(/\\/g, '/');
const fail = (file, message) => errors.push(`${file}: ${message}`);
const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');

const cached = new Map();
for (const file of Object.keys(PAGES)) {
  if (!fs.existsSync(path.join(ROOT, file))) {
    errors.push(`${file}: missing page`);
    continue;
  }
  cached.set(file, read(file));
}

/* ------------------------------------------------------------- per page -- */
for (const [file, spec] of Object.entries(PAGES)) {
  const html = cached.get(file);
  if (!html) continue;

  if (!/<html lang="en">/.test(html)) fail(file, 'missing lang="en"');
  if (!/<meta charset="utf-8">/i.test(html)) fail(file, 'missing UTF-8 meta');
  if (!/<meta name="viewport"/.test(html)) fail(file, 'missing viewport meta');
  if (!/<title>[^<]+<\/title>/.test(html)) fail(file, 'missing title');
  if (!/<meta name="description" content="[^"]+"/.test(html)) fail(file, 'missing description meta');
  if (!/<link rel="canonical" href="https:\/\/ranjana-resident\.example\//.test(html)) fail(file, 'missing canonical link');
  if (!/<meta property="og:title" content="[^"]+"/.test(html)) fail(file, 'missing og:title');
  if (!/<meta property="og:image" content="[^"]+"/.test(html)) fail(file, 'missing og:image');
  if (!/<link rel="icon" href="assets\/icons\/favicon\.svg"/.test(html)) fail(file, 'missing favicon');
  if (!/<link rel="stylesheet" href="css\/tailwind\.css">/.test(html)) fail(file, 'missing tailwind.css link');
  if (!/<link rel="stylesheet" href="css\/styles\.css">/.test(html)) fail(file, 'missing styles.css link');
  if (!/class="skip-link" href="#main"/.test(html)) fail(file, 'missing skip link');
  if (!/<main id="main">/.test(html)) fail(file, 'missing main landmark');

  const pageMatch = html.match(/<body data-page="([^"]+)">/);
  if (!pageMatch) fail(file, 'missing body[data-page]');
  else if (pageMatch[1] !== spec.page) fail(file, `body[data-page] is "${pageMatch[1]}", expected "${spec.page}"`);

  if (!spec.title.test(html)) fail(file, `title does not match ${spec.title}`);

  for (const hook of spec.hooks) {
    if (!html.includes(hook)) fail(file, `missing required hook: ${hook}`);
  }

  /* Shared navigation ---------------------------------------------------- */
  if (!/class="nav nav--(?:over|solid)"/.test(html)) fail(file, 'missing header nav');
  if (!/class="brand" href="index\.html" aria-label="Ranjana Resident — home"/.test(html)) fail(file, 'missing home brand link');
  const desktopLinks = [
    ['residences', 'residences.html'],
    ['availability', 'availability.html'],
    ['about', 'about.html'],
    ['location', 'about.html#location']
  ];
  for (const [key, href] of desktopLinks) {
    const re = new RegExp(`class="nav__link" href="${href.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}" data-nav-link="${key}"`);
    if (!re.test(html)) fail(file, `desktop nav link missing or changed: ${key}`);
  }
  if (!/class="btn btn--nav nav__cta" href="reservation\.html" data-nav-link="reservation"/.test(html)) {
    fail(file, 'missing Reserve a Visit nav CTA');
  }
  if (!/class="nav__toggle" type="button" aria-expanded="false" aria-controls="nav-panel" aria-label="Open menu" data-nav-toggle/.test(html)) {
    fail(file, 'missing mobile nav toggle');
  }
  if (!/<div class="nav-panel" id="nav-panel" hidden data-nav-panel>/.test(html)) fail(file, 'missing mobile nav panel');
  const mobileLinks = [
    ['residences', 'residences.html'],
    ['availability', 'availability.html'],
    ['financing', 'financing.html'],
    ['about', 'about.html'],
    ['location', 'about.html#location'],
    ['contact', 'contact.html']
  ];
  for (const [key, href] of mobileLinks) {
    if (!html.includes(`href="${href}" data-nav-link="${key}"`)) fail(file, `mobile nav link missing: ${key}`);
  }
  if (!html.includes('href="reservation.html" data-nav-link="reservation">Reserve a Visit</a>')) {
    fail(file, 'mobile panel missing Reserve a Visit CTA');
  }
  if (!html.includes('href="mailto:reservations@ranjana-resident.example"')) {
    fail(file, 'mobile panel missing reservation email');
  }

  /* Shared footer -------------------------------------------------------- */
  const footerLinks = [
    'index.html', 'availability.html', 'financing.html',
    'reservation.html', 'contact.html', 'about.html', 'about.html#location',
    'about.html#architecture', 'about.html#disclaimer', 'assets/IMAGE-CREDITS.md',
    'residence-detail.html?type=the-grove', 'residence-detail.html?type=the-mist',
    'residence-detail.html?type=the-summit'
  ];
  const footer = (html.match(/<footer class="footer">[\s\S]*?<\/footer>/) || [''])[0];
  if (!footer) fail(file, 'missing footer');
  for (const href of footerLinks) {
    if (!footer.includes(`href="${href}"`)) fail(file, `footer link missing: ${href}`);
  }
  if (!/fictional/i.test(footer) || !/\.example/.test(footer)) fail(file, 'footer disclaimer missing fictional/.example notice');

  /* IDs ---------------------------------------------------------------- */
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dup.length) fail(file, `duplicate id(s): ${[...new Set(dup)].join(', ')}`);

  /* No placeholder or empty links ------------------------------------- */
  for (const m of html.matchAll(/<a\b[^>]*href="([^"]*)"[^>]*>/g)) {
    const href = m[1].trim();
    if (!href) fail(file, 'anchor with empty href');
    if (href === '#') fail(file, 'anchor with dead href="#"');
    if (/^javascript:/i.test(href)) fail(file, `javascript: link found: ${href}`);
  }
  for (const m of html.matchAll(/<button\b[^>]*>/g)) {
    if (!/\btype="(button|submit|reset)"/.test(m[0])) fail(file, `button missing explicit type: ${m[0].slice(0, 80)}`);
  }

  /* Local links, assets, anchors -------------------------------------- */
  const refs = [];
  const collect = (re, attrIndex) => {
    for (const m of html.matchAll(re)) refs.push({ value: m[attrIndex.multiline ? 1 : 1], raw: m[0] });
  };

  for (const m of html.matchAll(/\bhref="([^"]+)"/g)) refs.push({ value: m[1] });
  for (const m of html.matchAll(/\bsrc="([^"]+)"/g)) refs.push({ value: m[1] });
  for (const m of html.matchAll(/\bposter="([^"]+)"/g)) refs.push({ value: m[1] });
  for (const m of html.matchAll(/\bsrcset="([^"]+)"/g)) {
    for (const part of m[1].split(',')) {
      const token = part.trim().split(/\s+/)[0];
      if (token) refs.push({ value: token });
    }
  }

  for (const ref of refs) {
    const value = ref.value;
    if (!value) continue;
    if (/^(?:mailto:|tel:|https?:|\/\/|data:)/i.test(value)) continue;

    let target = value;
    let hash = '';
    const hashIndex = target.indexOf('#');
    if (hashIndex >= 0) {
      hash = target.slice(hashIndex + 1);
      target = target.slice(0, hashIndex);
    }
    const queryIndex = target.indexOf('?');
    if (queryIndex >= 0) target = target.slice(0, queryIndex);

    const basePage = target === '' ? file : target;
    const abs = path.resolve(ROOT, basePage);
    if (!abs.startsWith(ROOT)) {
      fail(file, `local reference escapes project root: ${value}`);
      continue;
    }
    if (!fs.existsSync(abs) || !fs.statSync(abs).isFile()) {
      fail(file, `broken local reference: ${value}`);
      continue;
    }

    if (hash && basePage.endsWith('.html')) {
      const targetHtml = cached.get(basePage) || (fs.existsSync(abs) ? fs.readFileSync(abs, 'utf8') : '');
      if (!targetHtml.includes(`id="${hash}"`) && !targetHtml.includes(`name="${hash}"`)) {
        fail(file, `anchor target not found: ${value}`);
      }
    }
  }
}

/* ------------------------------------------------------- extra checks -- */
const index = cached.get('index.html') || '';
if (/<button[^>]*(?:play|pause)[^>]*>/i.test(index) || /data-hero-(?:play|pause|toggle)/.test(index)) {
  fail('index.html', 'hero playback controls must not be present');
}
if (!index.includes('assets/Video/hero-forest-1800-video.mp4')) {
  fail('index.html', 'local hero video source missing');
}
if (!index.includes('assets/images/hero-forest-1800.jpg')) {
  fail('index.html', 'hero poster fallback missing');
}
if (!/class="hero__video"[^>]*data-hero-video/.test(index) && !/data-hero-video[^>]*class="hero__video"/.test(index)) {
  fail('index.html', 'hero video element missing');
}

const css = fs.existsSync(path.join(ROOT, 'css/styles.css')) ? read('css/styles.css') : '';
for (const pattern of ['assets/patterns/paper-grain.svg', 'assets/patterns/contour-study.svg', 'assets/patterns/elevation-study.svg', 'assets/patterns/pine-study.svg']) {
  if (!css.includes(pattern) && !css.includes(pattern.replace('assets/', '../assets/'))) {
    fail('css/styles.css', `decoration pattern not referenced: ${pattern}`);
  }
}
if (!fs.existsSync(path.join(ROOT, 'README.md'))) errors.push('README.md: missing');
if (!fs.existsSync(path.join(ROOT, 'assets/IMAGE-CREDITS.md'))) errors.push('assets/IMAGE-CREDITS.md: missing');

/* Required data / assets ------------------------------------------------ */
for (const file of [
  'assets/icons/favicon.svg',
  'assets/images/hero-forest-1800.jpg',
  'assets/images/hero-forest-900.jpg',
  'assets/Video/hero-forest-1800-video.mp4',
  'assets/plans/the-grove-ground.svg',
  'assets/plans/the-mist-ground.svg',
  'assets/plans/the-mist-upper.svg',
  'assets/plans/the-summit-ground.svg',
  'assets/plans/the-summit-upper.svg',
  'js/data/houses.js',
  'js/data/units.js',
  'js/core.js',
  'js/hero-video.js',
  'js/mortgage.js',
  'js/availability.js',
  'js/residences.js',
  'js/reservation.js',
  'js/contact.js',
  'js/app.js',
  'js/lib/amortization.js'
]) {
  if (!fs.existsSync(path.join(ROOT, file))) errors.push(`${file}: required asset missing`);
}

if (!fs.existsSync(path.join(ROOT, 'assets/og-card.jpg'))) {
  fail('index.html', 'og:image asset missing: assets/og-card.jpg');
}

/* ---------------------------------------------------------------- output -- */
info.push(`${Object.keys(PAGES).length} pages checked`);
info.push(`${cached.size} HTML files parsed`);

if (errors.length) {
  console.error('Static audit failed:\n');
  for (const e of errors) console.error(`  - ${e}`);
  console.error(`\n${errors.length} issue(s) found.`);
  process.exit(1);
}

console.log('Static audit passed — no issues found.');
for (const line of info) console.log(`  ${line}`);
