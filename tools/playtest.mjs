// Play-test KEBUN SENJA in a real headless Chromium with real keyboard and
// mouse: title -> start -> plant -> water -> end day -> growth -> harvest ->
// season summary -> final -> R restart. Fails loudly on any assertion or
// any console/page error. Usage: node tools/playtest.mjs http://localhost:8080
import { chromium } from 'playwright-core';

const base = process.argv[2] || 'http://localhost:8080';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + String(e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });

let failures = 0;
function check(name, cond, extra = '') {
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? ' — ' + extra : ''}`);
  if (!cond) failures++;
}
const world = () => page.evaluate(() => window.KEBUN_SENJA.getWorld());

await page.goto(base + '/', { waitUntil: 'networkidle' });
await page.waitForTimeout(400);
let w = await world();
check('title screen shows', w.screen === 'title', w.screen);

await page.keyboard.press('Enter');
await page.waitForTimeout(200);
w = await world();
check('Enter starts the game', w.screen === 'play', w.screen);

// Plant bayam (seed 1) on plot 0 (centre 334,174).
await page.keyboard.press('1');
await page.mouse.click(334, 174);
await page.waitForTimeout(150);
w = await world();
check('bayam planted on plot 0', w.plots[0].crop === 'bayam', w.plots[0].crop);
check('seed count decreased', w.seeds[0] === 2, `seeds=${w.seeds[0]}`);

// Water it with the can (tool is plant now; switch to water with C).
await page.keyboard.press('c');
await page.mouse.click(334, 174);
await page.waitForTimeout(150);
w = await world();
check('plot watered to full moisture', w.plots[0].moisture === 100, `moisture=${w.plots[0].moisture}`);
check('can lost one water', w.can === 7, `can=${w.can}`);

// End the day: growth must advance (bayam is the Semi favourite: +1.5/day).
await page.keyboard.press('Enter');
await page.waitForTimeout(200);
w = await world();
check('day advanced to 2', w.day === 2, `day=${w.day}`);
check('plant grew', w.plots[0].progress > 0, `progress=${w.plots[0].progress}`);

// Refill the can at the well.
await page.mouse.click(52, 668);
await page.waitForTimeout(150);
w = await world();
check('well refills the can', w.can === 8, `can=${w.can}`);

// Water again and end another day: bayam (2 days) must be ready.
// (Wait after the click so the click and the Enter never land in one frame.)
await page.keyboard.press('c');
await page.mouse.click(334, 174);
await page.waitForTimeout(250);
await page.keyboard.press('Enter');
await page.waitForTimeout(250);
w = await world();
check('day advanced to 3', w.day === 3, `day=${w.day}`);
check('bayam ready to harvest', w.plots[0].progress >= 2, `progress=${w.plots[0].progress}`);
const coinsBefore = w.coins;

// Harvest by clicking the ready crop.
await page.mouse.click(334, 174);
await page.waitForTimeout(150);
w = await world();
check('harvest cleared the plot', w.plots[0].crop === null);
check('coins increased on harvest', w.coins > coinsBefore, `${coinsBefore} -> ${w.coins}`);
check('harvest inventory grew', w.harvest[0] === 1, `harvest=${w.harvest[0]}`);

// Fast-forward to the end of season 1: keep ending days until the summary.
for (let i = 0; i < 5; i++) {
  await page.keyboard.press('Enter');
  await page.waitForTimeout(250);
  w = await world();
  if (w.screen === 'season') break;
}
check('season summary shows after day 5', w.screen === 'season', `screen=${w.screen} day=${w.day}`);
check('summary names the finished season', w.summary && w.summary.season.id === 'Semi', w.summary?.season?.id);
await page.screenshot({ path: '/tmp/garden-season-summary.jpg', type: 'jpeg', quality: 80 });

await page.keyboard.press('Enter');
await page.waitForTimeout(250);
w = await world();
check('continues into season 2', w.screen === 'play' && w.day === 6, `screen=${w.screen} day=${w.day}`);

// Fast-forward to the final day: end days until the final screen, stepping
// through each season summary on the way.
for (let i = 0; i < 25; i++) {
  await page.keyboard.press('Enter');
  await page.waitForTimeout(250);
  w = await world();
  if (w.screen === 'season') { await page.keyboard.press('Enter'); await page.waitForTimeout(250); w = await world(); }
  if (w.screen === 'final') break;
}
w = await world();
check('final screen after day 20', w.screen === 'final', `screen=${w.screen} day=${w.day}`);
check('final score is positive', w.earned >= 0);

// R restarts instantly.
await page.keyboard.press('r');
await page.waitForTimeout(200);
w = await world();
check('R restarts a fresh garden', w.screen === 'play' && w.day === 1 && w.coins === 40, `screen=${w.screen} day=${w.day} coins=${w.coins}`);

check('zero console/page errors', errors.length === 0, errors.join(' | '));
await browser.close();
console.log(failures === 0 && errors.length === 0 ? 'PLAY-TEST: ALL PASS' : `PLAY-TEST: ${failures} FAILURES`);
process.exit(failures === 0 && errors.length === 0 ? 0 : 1);
