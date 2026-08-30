#!/usr/bin/env node
/**
 * Submit URLs to IndexNow (Bing, Yandex, Seznam, Naver — one ping, all of them).
 *
 * Reads build/sitemap.xml, hashes every built page, and submits only the URLs
 * whose HTML actually changed since the last run. IndexNow asks that you submit
 * new and changed URLs, not your whole site on every deploy.
 *
 *   node scripts/indexnow.mjs             # submit changed pages
 *   node scripts/indexnow.mjs --all       # submit every URL in the sitemap
 *   node scripts/indexnow.mjs --dry-run   # show what would be submitted
 *
 * The key must be reachable at https://<host>/<key>.txt — that file lives in
 * static/ and is what proves ownership of the domain to the IndexNow API.
 */
import {createHash} from 'node:crypto';
import {readFileSync, writeFileSync, existsSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITEMAP = join(ROOT, 'build', 'sitemap.xml');
const STATE_FILE = join(ROOT, '.indexnow-state.json');
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const KEY = '01d47a36900a83c02c601507b065f254';

const args = process.argv.slice(2);
const submitAll = args.includes('--all');
const dryRun = args.includes('--dry-run');

if (!existsSync(SITEMAP)) {
  console.error('No build/sitemap.xml — run `npm run build` first.');
  process.exit(1);
}

const urls = [...readFileSync(SITEMAP, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(
  (m) => m[1],
);
if (urls.length === 0) {
  console.error('build/sitemap.xml contains no URLs.');
  process.exit(1);
}

const host = new URL(urls[0]).host;

/** Locate the built HTML file a sitemap URL was generated from. */
function pageFile(url) {
  const path = new URL(url).pathname.replace(/^\/|\/$/g, '');
  return path ? join(ROOT, 'build', path, 'index.html') : join(ROOT, 'build', 'index.html');
}

const hashes = {};
for (const url of urls) {
  const file = pageFile(url);
  hashes[url] = existsSync(file)
    ? createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 16)
    : null;
}

const previous = existsSync(STATE_FILE)
  ? JSON.parse(readFileSync(STATE_FILE, 'utf8')).hashes ?? {}
  : {};

const changed = submitAll
  ? urls
  : urls.filter((url) => hashes[url] === null || previous[url] !== hashes[url]);

if (changed.length === 0) {
  console.log('IndexNow: nothing changed since the last submission.');
  process.exit(0);
}

console.log(`IndexNow: ${changed.length} of ${urls.length} URL(s) to submit to ${host}`);
for (const url of changed) {
  console.log(`  ${url}`);
}

if (dryRun) {
  console.log('IndexNow: --dry-run, nothing submitted.');
  process.exit(0);
}

const response = await fetch(ENDPOINT, {
  method: 'POST',
  headers: {'Content-Type': 'application/json; charset=utf-8'},
  body: JSON.stringify({
    host,
    key: KEY,
    keyLocation: `https://${host}/${KEY}.txt`,
    urlList: changed,
  }),
});

// 200 = accepted, 202 = accepted but the key file has not been verified yet.
if (response.status === 200 || response.status === 202) {
  writeFileSync(STATE_FILE, `${JSON.stringify({host, hashes}, null, 2)}\n`);
  console.log(`IndexNow: submitted (HTTP ${response.status}).`);
} else {
  const body = await response.text();
  console.error(`IndexNow: submission failed (HTTP ${response.status}). ${body}`.trim());
  process.exit(1);
}
