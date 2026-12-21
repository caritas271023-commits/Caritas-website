// Makes the files that search engines and AI agents read. Everything comes from src/data/seo.ts and src/data/siteData.ts,
// so the web address and the licence numbers are written in one place only.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { absolute, ROUTES, SHARE_IMAGE, SITE_NAME, SITE_URL } from '../src/data/seo.ts';
import { CERTIFICATIONS, COMPANY_INFO, PRODUCT_CATEGORIES } from '../src/data/siteData.ts';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const page = (path) => ROUTES.find((r) => r.path === path);

const robots = () => `User-agent: *\nAllow: /\n\nSitemap: ${absolute('/sitemap.xml')}\n`;

const sitemap = () =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${ROUTES.map(
    (r) => `  <url><loc>${esc(absolute(r.path))}</loc></url>`,
  ).join('\n')}\n</urlset>\n`;

const llms = () => `# ${COMPANY_INFO.name}

> Manufacturer of sterile latex surgical gloves and latex examination gloves in Mehsana, Gujarat, India. Brands: Carisafe and Onsafe.

Commercial manufacturing started in ${COMPANY_INFO.commencementDate}. Production capacity: ${COMPANY_INFO.annualCapacity.toLowerCase()} gloves a year.

## Pages

${ROUTES.map((r) => `- [${r.path === '/' ? 'Home' : r.title.split(' | ')[0]}](${absolute(r.path)}): ${r.description}`).join('\n')}

## Products

${PRODUCT_CATEGORIES.map((p) => `- [${p.name}](${absolute(`/products#${p.id}`)}): ${p.shortDesc}`).join('\n')}
- [Technical data](${absolute('/products#specs')}): Dimensions, thickness, physical properties, safety limits and packing.
- [Brochure (PDF)](${absolute('/docs/Caritas-Brochure.pdf')}): Company and product brochure.

## Certifications

${CERTIFICATIONS.map((c) => `- [${c.title}](${absolute(c.pdfUrl)}): ${c.subtitle}. Licence / certificate number ${c.certNumber}, issued by ${c.issuer}. Validity: ${c.validUntil}.`).join('\n')}

## Manufacturing

- [Quality and manufacturing](${absolute('/quality')}): Every stage from raw material to sterile, sealed gloves, with the tests done on each batch.
- [Our factory](${absolute('/about')}): ${COMPANY_INFO.factoryAddress}

## Contact

- [Request a quote](${absolute('/contact#enquiry-form')}): Enquiry form for hospitals, distributors, dental practices and laboratories.
- [Email](mailto:${COMPANY_INFO.email}): ${COMPANY_INFO.email}
${COMPANY_INFO.phones.map((p) => `- [Phone, ${p.label.replace(/^Phone 1$/, 'sales')}](tel:+${p.raw}): ${p.number}`).join('\n')}
`;

// Agentic Resource Discovery manifest (https://agenticresourcediscovery.org/spec/). We have no AI agent or API, so it lists
// the one downloadable resource we do have. ARD readers look at both addresses, so the same file is served at both.
const ard = () => {
  const host = new URL(SITE_URL).hostname;
  return `${JSON.stringify(
    {
      specVersion: '0.9',
      host: { displayName: COMPANY_INFO.name, identifier: SITE_URL, documentationUrl: absolute('/llms.txt') },
      entries: [
        {
          identifier: `urn:air:${host}:product-brochure`,
          displayName: `${SITE_NAME} brochure`,
          type: 'application/pdf',
          url: absolute('/docs/Caritas-Brochure.pdf'),
          description: 'Brochure of our latex surgical and examination gloves, manufacturing stages and certifications.',
          representativeQueries: [
            'Which latex surgical gloves does Caritas Safety Products make?',
            'How does Caritas Safety Products manufacture its gloves?',
            'Latex glove manufacturer in Gujarat, India with ISO 13485 and BIS licence',
          ],
          tags: ['latex gloves', 'surgical gloves', 'examination gloves', 'medical devices', 'India'],
        },
      ],
    },
    null,
    2,
  )}\n`;
};

const FILES = {
  'robots.txt': [robots, 'text/plain'],
  'sitemap.xml': [sitemap, 'application/xml'],
  'llms.txt': [llms, 'text/plain'],
  '.well-known/ard.json': [ard, 'application/json'],
  '.well-known/ai-catalog.json': [ard, 'application/json'],
};

/** the big photo at the top of each page is asked for first; `sizes` is the same as on the page (src/components/PageBanner.tsx) */
// "?v=2" must be the same here and in src/pages/HomePage.tsx: raise it when these pictures change, so browsers fetch the new ones at once
const TOP_PHOTO = {
  '/': ['/renders/theatre/wide.webp?v=2'],
  '/about': ['/images/cover-page-photo.jpeg', '(min-width: 1024px) 40vw, 92vw'],
  '/products': ['/renders/glove-surgical.webp', '(min-width: 1024px) 25vw, 55vw'],
  '/quality': ['/images/machine-1.jpeg', '(min-width: 1024px) 40vw, 92vw'],
  '/certificates': ['/images/machine-3.jpeg', '(min-width: 1024px) 40vw, 92vw'],
};
function preload(route, files) {
  const [src, sizes] = TOP_PHOTO[route] ?? [];
  // upright screens show their own picture of the operating theatre (src/components/OrScene.tsx)
  const upright = route === '/' ? '\n    <link rel="preload" as="image" href="/renders/theatre/tall.webp?v=2" media="(max-aspect-ratio: 1/1)" fetchpriority="high" />' : '';
  if (!src) return '';
  // a photo changed in the page editor is not on the page any more
  const edits = JSON.parse(readFileSync(new URL('../src/data/siteEdits.json', import.meta.url), 'utf8'));
  if (Object.values(edits[route]?.images ?? {}).some((e) => e.from === src && e.to !== src)) return '';
  const small = new RegExp(`^assets/photos/${path.parse(src).name}-(\\d+)-[0-9a-f]{8}\\.webp$`);
  const set = sizes ? files.map((f) => small.exec(f)).filter(Boolean).map((m) => `/${m[0]} ${m[1]}w`) : [];
  return `<link rel="preload" as="image" href="${src}"${set.length ? ` imagesrcset="${set.join(', ')}" imagesizes="${sizes}"` : ''} fetchpriority="high" />${upright}`;
}

const head = (r, chunk, files = []) => `<title>${esc(r.title)}</title>
    <meta name="description" content="${esc(r.description)}" />
    <link rel="canonical" href="${esc(absolute(r.path))}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${esc(SITE_NAME)}" />
    <meta property="og:title" content="${esc(r.title)}" />
    <meta property="og:description" content="${esc(r.description)}" />
    <meta property="og:url" content="${esc(absolute(r.path))}" />
    <meta property="og:image" content="${esc(absolute(SHARE_IMAGE.path))}" />
    <meta property="og:image:width" content="${SHARE_IMAGE.width}" />
    <meta property="og:image:height" content="${SHARE_IMAGE.height}" />
    <meta name="twitter:card" content="summary_large_image" />
    ${preload(r.path, files)}${chunk ? `\n    <link rel="modulepreload" crossorigin href="/${chunk}" />` : ''}`;

/** source file of each page, to load it together with the main script */
const PAGE_FILES = { '/': 'HomePage', '/about': 'AboutPage', '/products': 'ProductsPage', '/quality': 'QualityPage', '/certificates': 'CertificatesPage', '/contact': 'ContactPage' };

export function seoFiles() {
  let shell = '';
  return {
    name: 'caritas-seo-files',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const f = FILES[(req.url ?? '').split('?')[0].slice(1)];
        if (!f) return next();
        res.setHeader('Content-Type', `${f[1]}; charset=utf-8`);
        res.end(f[0]());
      });
    },
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (ctx.server) {
          const r = page((ctx.originalUrl ?? '/').split(/[?#]/)[0]) ?? page('/');
          return html.replace('<!--seo-->', head(r));
        }
        shell = html;
        return html;
      },
    },
    // one real HTML file per page, so each address has its own title, description and canonical link without JavaScript
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const chunkOf = (name) => Object.values(bundle).find((c) => c.type === 'chunk' && c.facadeModuleId?.endsWith(`/pages/${name}.tsx`))?.fileName;
        const index = bundle['index.html'];
        shell = String(index?.source ?? shell);
        for (const r of ROUTES) {
          const source = shell.replace('<!--seo-->', head(r, chunkOf(PAGE_FILES[r.path]), Object.keys(bundle)));
          if (r.path === '/') index.source = source;
          else this.emitFile({ type: 'asset', fileName: `${r.path.slice(1)}/index.html`, source });
        }
        for (const [fileName, [make]] of Object.entries(FILES)) this.emitFile({ type: 'asset', fileName, source: make() });
      },
    },
  };
}
