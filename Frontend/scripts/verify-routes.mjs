import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

console.log('=== Step 1: Checking Build Output Artifacts ===');
const indexHtml = path.join(distDir, 'index.html');
const sitemapXml = path.join(distDir, 'sitemap.xml');
const robotsTxt = path.join(distDir, 'robots.txt');

if (!fs.existsSync(indexHtml)) {
  console.error('FAIL: dist/index.html does not exist');
  process.exit(1);
}
if (!fs.existsSync(sitemapXml)) {
  console.error('FAIL: dist/sitemap.xml does not exist');
  process.exit(1);
}
if (!fs.existsSync(robotsTxt)) {
  console.error('FAIL: dist/robots.txt does not exist');
  process.exit(1);
}

const sitemapContent = fs.readFileSync(sitemapXml, 'utf-8');
const sitemapUrlCount = (sitemapContent.match(/<loc>/g) || []).length;
console.log(`PASS: dist/sitemap.xml exists with ${sitemapUrlCount} URLs.`);

const robotsContent = fs.readFileSync(robotsTxt, 'utf-8');
if (!robotsContent.includes('Sitemap: https://www.anstaxconsultancy.com/sitemap.xml')) {
  console.error('FAIL: robots.txt does not reference sitemap.xml');
  process.exit(1);
}
console.log('PASS: dist/robots.txt correctly references sitemap.xml.');

console.log('\n=== Step 2: Testing HTTP Status Codes via Vite Preview ===');
const previewPort = 4199;
const previewProcess = spawn('npx', ['vite', 'preview', '--port', String(previewPort), '--strictPort'], {
  cwd: rootDir,
  shell: true,
  stdio: ['ignore', 'pipe', 'pipe'],
});

function waitForServer(port, timeoutMs = 8000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const interval = setInterval(() => {
      if (Date.now() - start > timeoutMs) {
        clearInterval(interval);
        reject(new Error('Preview server start timed out'));
      }
      const req = http.get(`http://localhost:${port}/`, (res) => {
        clearInterval(interval);
        resolve();
      });
      req.on('error', () => {
        // Retry
      });
    }, 200);
  });
}

const routesToTest = [
  { path: '/', expectedStatus: 200, contentType: 'text/html' },
  { path: '/india', expectedStatus: 200, contentType: 'text/html' },
  { path: '/dubai', expectedStatus: 200, contentType: 'text/html' },
  { path: '/delhi', expectedStatus: 200, contentType: 'text/html' },
  { path: '/delhi/gst-registration', expectedStatus: 200, contentType: 'text/html' },
  { path: '/delhi/gst-return-filing', expectedStatus: 200, contentType: 'text/html' },
  { path: '/delhi/income-tax-return-filing', expectedStatus: 200, contentType: 'text/html' },
  { path: '/delhi/income-tax-consultant', expectedStatus: 200, contentType: 'text/html' },
  { path: '/dubai/corporate-tax', expectedStatus: 200, contentType: 'text/html' },
  { path: '/dubai/vat-registration', expectedStatus: 200, contentType: 'text/html' },
  { path: '/sitemap.xml', expectedStatus: 200, contentType: 'xml' },
  { path: '/robots.txt', expectedStatus: 200, contentType: 'text' },
];

async function runTests() {
  try {
    await waitForServer(previewPort);
    console.log(`Server listening on port ${previewPort}. Testing routes...\n`);

    let passed = 0;
    for (const test of routesToTest) {
      await new Promise((resolve, reject) => {
        http.get(`http://localhost:${previewPort}${test.path}`, (res) => {
          const statusMatch = res.statusCode === test.expectedStatus;
          const contentTypeMatch = (res.headers['content-type'] || '').toLowerCase().includes(test.contentType);
          
          if (statusMatch) {
            console.log(`  [200 OK] ${test.path} (content-type: ${res.headers['content-type'] || 'n/a'})`);
            passed++;
            resolve();
          } else {
            console.error(`  [FAIL] ${test.path} - expected status ${test.expectedStatus}, got ${res.statusCode}`);
            reject(new Error(`Failed on ${test.path}`));
          }
        }).on('error', (err) => {
          console.error(`  [ERROR] ${test.path}:`, err.message);
          reject(err);
        });
      });
    }

    console.log(`\nALL ${passed}/${routesToTest.length} ROUTES VERIFIED 200 OK.`);
  } catch (err) {
    console.error('Verification failed:', err.message);
    process.exitCode = 1;
  } finally {
    previewProcess.kill();
    // Allow process to close
    setTimeout(() => {
      process.exit(process.exitCode || 0);
    }, 500);
  }
}

runTests();
