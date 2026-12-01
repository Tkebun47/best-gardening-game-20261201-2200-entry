// Debug probe: log world state after every play-test step.
import { chromium } from 'playwright-core';
const base = 'http://localhost:8080';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
page.on('pageerror', (e) => console.log('PAGEERROR', String(e)));
await page.goto(base + '/', { waitUntil: 'networkidle' });
await page.waitForTimeout(400);
const snap = async (label) => {
  const w = await page.evaluate(() => {
    const g = window.KEBUN_SENJA.getWorld();
    return { screen: g.screen, day: g.day, tool: g.tool, coins: g.coins, can: g.can, p0: { ...g.plots[0] }, seeds: [...g.seeds], harvest: [...g.harvest] };
  });
  console.log(label, JSON.stringify(w));
};
await page.keyboard.press('Enter'); await page.waitForTimeout(200);
await snap('after start');
await page.keyboard.press('1'); await page.mouse.click(334, 174); await page.waitForTimeout(200);
await snap('after plant');
await page.keyboard.press('c'); await page.mouse.click(334, 174); await page.waitForTimeout(200);
await snap('after water');
await page.keyboard.press('Enter'); await page.waitForTimeout(250);
await snap('after endday1');
await page.mouse.click(52, 668); await page.waitForTimeout(200);
await snap('after well');
await page.keyboard.press('c'); await page.waitForTimeout(100);
await snap('after c2');
await page.mouse.click(334, 174); await page.waitForTimeout(200);
await snap('after click plot (expect water or nothing)');
await page.keyboard.press('Enter'); await page.waitForTimeout(250);
await snap('after endday2');
await browser.close();
