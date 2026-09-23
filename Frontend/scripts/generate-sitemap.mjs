import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const BASE_URL = 'https://www.anstaxconsultancy.com';
const TODAY = new Date().toISOString().split('T')[0];

// 1. Static Core Public Pages
const staticPages = [
  { path: '', priority: '1.0', changefreq: 'daily' },
  { path: '/india', priority: '0.95', changefreq: 'daily' },
  { path: '/dubai', priority: '0.95', changefreq: 'daily' },
  { path: '/delhi', priority: '0.90', changefreq: 'weekly' },
  { path: '/services', priority: '0.85', changefreq: 'weekly' },
  { path: '/pricing', priority: '0.85', changefreq: 'weekly' },
  { path: '/about', priority: '0.80', changefreq: 'monthly' },
  { path: '/calculator', priority: '0.80', changefreq: 'monthly' },
  { path: '/contact', priority: '0.85', changefreq: 'monthly' },
  { path: '/track', priority: '0.70', changefreq: 'monthly' },
];

// Helper to extract service slugs from data files
function extractSlugs(filePath, objectIdentifier) {
  try {
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    const startIdx = fileContent.indexOf(objectIdentifier);
    if (startIdx === -1) return [];

    const section = fileContent.slice(startIdx);
    const slugRegex = /'([a-z0-9-]+)':\s*\{/g;
    const slugs = [];
    let match;
    while ((match = slugRegex.exec(section)) !== null) {
      if (!slugs.includes(match[1])) {
        slugs.push(match[1]);
      }
    }
    return slugs;
  } catch (err) {
    console.warn(`Warning: Could not read slugs from ${filePath}:`, err.message);
    return [];
  }
}

// 2. Extract Delhi and Dubai service slugs
const delhiDataPath = path.join(rootDir, 'src', 'data', 'delhiServicesData.ts');
const dubaiDataPath = path.join(rootDir, 'src', 'data', 'dubaiServicesData.ts');

const delhiSlugs = extractSlugs(delhiDataPath, 'DELHI_SERVICES_DATA');
const dubaiSlugs = extractSlugs(dubaiDataPath, 'DUBAI_SERVICES_DATA');

const allUrls = [
  ...staticPages.map((p) => ({
    loc: `${BASE_URL}${p.path === '' ? '/' : p.path}`,
    priority: p.priority,
    changefreq: p.changefreq,
    lastmod: TODAY,
  })),
  ...delhiSlugs.map((slug) => ({
    loc: `${BASE_URL}/delhi/${slug}`,
    priority: '0.85',
    changefreq: 'weekly',
    lastmod: TODAY,
  })),
  ...dubaiSlugs.map((slug) => ({
    loc: `${BASE_URL}/dubai/${slug}`,
    priority: ['corporate-tax', 'vat-registration', 'company-formation'].includes(slug) ? '0.90' : '0.85',
    changefreq: 'weekly',
    lastmod: TODAY,
  })),
];

// 3. Generate XML
const xmlLines = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
];

for (const item of allUrls) {
  xmlLines.push('  <url>');
  xmlLines.push(`    <loc>${item.loc}</loc>`);
  xmlLines.push(`    <lastmod>${item.lastmod}</lastmod>`);
  xmlLines.push(`    <changefreq>${item.changefreq}</changefreq>`);
  xmlLines.push(`    <priority>${item.priority}</priority>`);
  xmlLines.push('  </url>');
}

xmlLines.push('</urlset>');
xmlLines.push('');

const xmlContent = xmlLines.join('\n');

// 4. Output to public/sitemap.xml
const publicDir = path.join(rootDir, 'public');
const publicSitemapPath = path.join(publicDir, 'sitemap.xml');
fs.writeFileSync(publicSitemapPath, xmlContent, 'utf-8');

// 5. Output to dist/sitemap.xml if dist exists
const distDir = path.join(rootDir, 'dist');
if (fs.existsSync(distDir)) {
  const distSitemapPath = path.join(distDir, 'sitemap.xml');
  fs.writeFileSync(distSitemapPath, xmlContent, 'utf-8');
}

// 6. Clean up obsolete conflicting fragmented sitemaps
const obsoleteFiles = [
  'location-sitemap.xml',
  'service-sitemap.xml',
  'resource-sitemap.xml',
];

for (const obsolete of obsoleteFiles) {
  const pubFile = path.join(publicDir, obsolete);
  if (fs.existsSync(pubFile)) {
    fs.unlinkSync(pubFile);
  }
  const distFile = path.join(distDir, obsolete);
  if (fs.existsSync(distFile)) {
    fs.unlinkSync(distFile);
  }
}

console.log(`[sitemap-generator] Successfully generated unified sitemap.xml with ${allUrls.length} canonical URLs.`);
console.log(`[sitemap-generator] - Core Pages: ${staticPages.length}`);
console.log(`[sitemap-generator] - Delhi Services: ${delhiSlugs.length}`);
console.log(`[sitemap-generator] - Dubai Services: ${dubaiSlugs.length}`);
