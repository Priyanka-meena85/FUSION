const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..', '..');

const requiredFiles = [
  'api/index.js',
  'vercel.json',
  'public/llms.txt',
  'public/sitemap.xml',
  'public/robots.txt',
  'public/manifest.webmanifest',
  'public/sw.js',
  'public/icons/icon-192.png',
  'public/icons/icon-512.png',
  'public/icons/apple-touch-icon.png',
  'prisma/migrations/supabase_rls.sql',
  'dist/index.html',
  'public/images/bride-red.jpg',
  'public/images/bride-pastel.jpg',
  'public/images/engagement.jpg',
  'public/images/groom.jpg',
  'public/images/nails.jpg',
  'public/images/salon-interior.jpg',
  'public/images/artist-riya.jpg',
  'public/images/artist-neha.jpg',
  'public/images/artist-mini.jpg',
  'public/images/artist-arjun.jpg',
  'public/images/mirror-bride.jpg',
  'public/images/bride-glam-2.jpg',
];

for (const rel of requiredFiles) {
  const full = path.join(root, rel);
  assert.ok(fs.existsSync(full), `Missing required launch file: ${rel}`);
  assert.ok(fs.statSync(full).size > 0, `Launch file is empty: ${rel}`);
}

const distAssets = path.join(root, 'dist', 'assets');
const maps = fs.readdirSync(distAssets).filter((f) => f.endsWith('.map'));
assert.equal(maps.length, 0, `Source maps must be disabled in dist/assets: found ${maps.join(', ')}`);

const indexHtml = fs.readFileSync(path.join(root, 'dist', 'index.html'), 'utf8');
assert.equal(indexHtml.includes('REPLACE_WITH_'), false, 'Placeholder verification tokens must not exist in dist/index.html');

const serverlessApp = require('../../api/index');
assert.equal(typeof serverlessApp, 'function', 'api/index.js must export an Express app handler');

console.log('ALL_LAUNCH_PREFLIGHT_CHECKS_PASSED');
