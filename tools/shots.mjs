// Take KEBUN SENJA's screenshots with a real headless Chromium: reads
// shots.json, serves game/ on localhost, opens each staged view at
// 1280x720 and saves a JPEG. Usage:
//   node serve.ts & node tools/shots.mjs http://localhost:8080 screenshots
import { chromium } from 'playwright-core';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const base = process.argv[2] || 'http://localhost:8080';
const outDir = process.argv[3] || 'screenshots';
const shots = JSON.parse(readFileSync(new URL('../shots.json', import.meta.url), 'utf8'));

mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch();
for (const shot of shots) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(base + '/' + shot.query, { waitUntil: 'networkidle' });
  await page.waitForTimeout(700);
  const buf = await page.screenshot({ type: 'jpeg', quality: 82 });
  writeFileSync(`${outDir}/${shot.name}`, buf);
  console.log(shot.name, buf.length, 'bytes', errors.length ? `ERRORS: ${errors.join(' | ')}` : 'no errors');
  await page.close();
}
await browser.close();
console.log('done');
