// shots.js — stages the game for screenshots: ?shot=start|planting|growth|harvest
// &seed=1 puts the garden in a fixed, readable state so the four screenshots
// each show beds with crops at several stages, the watering can in hand, the
// seed and harvest inventories, and the season calendar.
import { CROPS } from './config.js';
import { newWorld, currentSeason } from './world.js';

function setPlot(world, i, cropId, progress, moisture, weed = false) {
  world.plots[i] = { crop: cropId, progress, moisture, weed };
}

export function stageShot(world, shot, seed) {
  const w = newWorld(seed);
  w.screen = 'play';
  w.tool = 'water'; // the watering can is always in hand in screenshots
  w.can = 6;
  if (shot === 'start') {
    w.screen = 'title';
    setPlot(w, 0, 'bayam', 0.2, 80);
    setPlot(w, 1, 'bayam', 1.4, 90);
    setPlot(w, 5, 'cabai', 0.6, 70);
    setPlot(w, 6, 'cabai', 2.2, 85);
    setPlot(w, 10, 'labu', 3.4, 60);
    w.seeds = [3, 3, 3, 3];
    w.harvest = [0, 0, 0, 0];
    return w;
  }
  if (shot === 'planting') {
    w.day = 2;
    setPlot(w, 0, 'bayam', 0.1, 100);
    setPlot(w, 1, 'bayam', 0.1, 100);
    setPlot(w, 4, 'cabai', 0.3, 100);
    setPlot(w, 5, 'stroberi', 0.2, 90);
    setPlot(w, 8, 'labu', 0.1, 100);
    w.seeds = [2, 2, 2, 2];
    w.harvest = [1, 0, 0, 0];
    w.coins = 52;
    w.earned = 12;
    w.harvestedCount = 1;
    return w;
  }
  if (shot === 'growth') {
    w.day = 7; // Musim Panas, day 2 of the season
    setPlot(w, 0, 'bayam', 2, 85);      // ready
    setPlot(w, 1, 'cabai', 2.4, 70);    // mature
    setPlot(w, 2, 'cabai', 1.2, 90);    // growing
    setPlot(w, 3, 'stroberi', 0.4, 60); // sprout
    setPlot(w, 4, 'labu', 4.6, 55);     // mature
    setPlot(w, 5, 'labu', 1.0, 80);     // growing
    setPlot(w, 6, 'stroberi', 3.2, 75); // mature
    setPlot(w, 7, 'bayam', 0.6, 95);    // sprout
    setPlot(w, 8, 'cabai', 3, 65);      // ready
    setPlot(w, 9, 'stroberi', 2.0, 88); // growing
    setPlot(w, 10, 'labu', 0.2, 100);   // seed
    setPlot(w, 11, 'bayam', 1.6, 45, true); // weed on a sprout
    w.seeds = [1, 2, 1, 2];
    w.harvest = [3, 2, 1, 0];
    w.coins = 96;
    w.earned = 74;
    w.harvestedCount = 6;
    w.plantedCount = 12;
    return w;
  }
  if (shot === 'harvest') {
    w.day = 14; // Musim Gugur, day 4
    setPlot(w, 0, 'labu', 5, 70);       // ready
    setPlot(w, 1, 'labu', 5, 80);       // ready
    setPlot(w, 2, 'cabai', 3, 60);      // ready
    setPlot(w, 3, 'stroberi', 4, 75);   // ready
    setPlot(w, 4, 'bayam', 2, 90);      // ready
    setPlot(w, 5, 'cabai', 2.0, 85);    // growing
    setPlot(w, 6, 'stroberi', 2.6, 65); // growing
    setPlot(w, 9, 'labu', 3.4, 55);     // mature
    setPlot(w, 10, 'bayam', 1.2, 95);   // growing
    w.seeds = [0, 1, 2, 1];
    w.harvest = [6, 4, 3, 2];
    w.coins = 184;
    w.earned = 156;
    w.harvestedCount = 15;
    w.plantedCount = 24;
    return w;
  }
  return w;
}

export function shotFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seed = Number(params.get('seed') || '1') || 1;
  if (!shot) return null;
  return { shot, seed };
}
