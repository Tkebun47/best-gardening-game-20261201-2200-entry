// world.js — the whole game state and its rules: planting, watering,
// harvesting, weeds, the well, ending the day, and season summaries.
// Moisture and weeds carry between days, so what you do today shapes tomorrow.
import { CROPS, GRID, CAN_CAPACITY, START_COINS, START_SEEDS, TOTAL_DAYS, WEED_CHANCE } from './config.js';
import { cropById, growthPerDay, isReady, sellPrice } from './plants.js';
import { seasonForDay, nextSeason, isLastDay } from './seasons.js';
import { makeRng, chance } from './random.js';

export function newWorld(seed = 1) {
  const plots = [];
  for (let i = 0; i < GRID.cols * GRID.rows; i++) {
    plots.push({ crop: null, progress: 0, moisture: 55, weed: false });
  }
  return {
    seed,
    screen: 'title', // title | play | season | final
    day: 1,
    coins: START_COINS,
    can: CAN_CAPACITY,
    tool: 'water', // 'water' | 'plant'
    selectedSeed: 0,
    seeds: CROPS.map(() => START_SEEDS),
    harvest: CROPS.map(() => 0),
    earned: 0,
    harvestedCount: 0,
    plantedCount: 0,
    plots,
    message: '',
    messageUntil: 0,
    dayEarned: 0,
    dayHarvested: 0,
    seasonEarned: 0,
    seasonHarvested: 0,
    summary: null,
    now: 0,
  };
}

export function currentSeason(world) {
  return seasonForDay(world.day).season;
}

export function plotRect(i) {
  const cw = GRID.w / GRID.cols;
  const ch = GRID.h / GRID.rows;
  const col = i % GRID.cols;
  const row = Math.floor(i / GRID.cols);
  return { x: GRID.x + col * cw + 7, y: GRID.y + row * ch + 7, w: cw - 14, h: ch - 14 };
}

export function plotAt(world, x, y) {
  for (let i = 0; i < world.plots.length; i++) {
    const r = plotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

export function say(world, text) {
  world.message = text;
  world.messageUntil = world.now + 2600;
}

export function selectSeed(world, idx) {
  if (idx < 0 || idx >= CROPS.length) return false;
  world.selectedSeed = idx;
  world.tool = 'plant';
  return true;
}

export function toggleTool(world) {
  world.tool = world.tool === 'water' ? 'plant' : 'water';
}

export function refillCan(world) {
  if (world.can >= CAN_CAPACITY) { say(world, 'Gayung sudah penuh!'); return false; }
  world.can = CAN_CAPACITY;
  say(world, 'Gayung diisi penuh di sumur.');
  return true;
}

export function plantSeed(world, i) {
  const plot = world.plots[i];
  if (!plot) return false;
  if (plot.weed) { plot.weed = false; say(world, 'Gulma dicabut!'); return true; }
  if (plot.crop) return false;
  const crop = CROPS[world.selectedSeed];
  if (world.seeds[world.selectedSeed] <= 0) {
    say(world, `Benih ${crop.name} habis — beli dulu! (toko benih)`);
    return false;
  }
  world.seeds[world.selectedSeed]--;
  plot.crop = crop.id;
  plot.progress = 0;
  world.plantedCount++;
  say(world, `${crop.name} ditanam. Siram agar tumbuh!`);
  return true;
}

export function buySeed(world, idx) {
  const crop = CROPS[idx];
  if (world.coins < crop.seedPrice) { say(world, `Koin kurang untuk benih ${crop.name}.`); return false; }
  world.coins -= crop.seedPrice;
  world.seeds[idx]++;
  say(world, `Beli 1 benih ${crop.name} (${crop.seedPrice} koin).`);
  return true;
}

export function waterPlot(world, i) {
  const plot = world.plots[i];
  if (!plot) return false;
  if (plot.weed) { plot.weed = false; say(world, 'Gulma dicabut!'); return true; }
  if (world.can <= 0) { say(world, 'Gayung kosong! Klik sumur untuk isi ulang.'); return false; }
  world.can--;
  plot.moisture = 100;
  return true;
}

export function harvestPlot(world, i) {
  const plot = world.plots[i];
  if (!plot || !plot.crop || !isReady(plot)) return false;
  const crop = cropById(plot.crop);
  const season = currentSeason(world);
  const price = sellPrice(crop, season);
  world.coins += price;
  world.earned += price;
  world.dayEarned += price;
  world.seasonEarned += price;
  world.harvest[CROPS.indexOf(crop)]++;
  world.harvestedCount++;
  world.dayHarvested++;
  world.seasonHarvested++;
  plot.crop = null;
  plot.progress = 0;
  plot.moisture = Math.max(20, plot.moisture - 10);
  say(world, `Panen ${crop.name}! +${price} koin${crop.fav === season.id ? ' (bonus musim!)' : ''}`);
  return true;
}

// Click a plot: harvest if ready, else weed, else plant/water by active tool.
export function clickPlot(world, i) {
  const plot = world.plots[i];
  if (!plot) return 'none';
  if (plot.crop && isReady(plot)) return harvestPlot(world, i) ? 'harvest' : 'none';
  if (plot.weed) { plot.weed = false; say(world, 'Gulma dicabut!'); return 'weed'; }
  if (world.tool === 'plant') return plantSeed(world, i) ? 'plant' : 'none';
  return waterPlot(world, i) ? 'water' : 'none';
}

export function endDay(world) {
  if (world.screen !== 'play') return;
  const season = currentSeason(world);
  const rng = makeRng(world.seed * 1000 + world.day * 7 + 3);
  for (const plot of world.plots) {
    if (plot.crop) {
      plot.progress += growthPerDay(plot, season);
      plot.moisture = Math.max(0, plot.moisture - 40);
    } else {
      plot.moisture = Math.max(0, plot.moisture - 15);
      if (!plot.weed && chance(rng, WEED_CHANCE)) plot.weed = true;
    }
  }
  world.dayEarned = 0;
  world.dayHarvested = 0;
  const { dayInSeason } = seasonForDay(world.day);
  if (dayInSeason === season.days) {
    // Season ends: show the season summary, then roll into the next season.
    const finished = season;
    const next = nextSeason(world.day);
    world.day++;
    world.summary = {
      kind: isLastDay(world.day - 1) ? 'final' : 'season',
      season: finished,
      next,
      earned: world.seasonEarned,
      harvested: world.seasonHarvested,
      coins: world.coins,
      totalEarned: world.earned,
      totalHarvested: world.harvestedCount,
    };
    world.seasonEarned = 0;
    world.seasonHarvested = 0;
    world.screen = world.summary.kind === 'final' ? 'final' : 'season';
  } else {
    world.day++;
  }
}

export function continueAfterSeason(world) {
  if (world.screen === 'season') {
    world.screen = 'play';
    world.summary = null;
  }
}

export function restart(world) {
  const fresh = newWorld(world.seed);
  Object.assign(world, fresh);
  world.screen = 'play';
}

export function score(world) {
  return world.earned + world.harvestedCount * 10 + world.coins;
}

export { TOTAL_DAYS };
