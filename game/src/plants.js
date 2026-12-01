// plants.js — what a crop is and how it grows: stage from progress, the
// season favourite's faster growth and +50% harvest bonus, and the sell price.
import { CROPS, SEASON_BONUS } from './config.js';

export function cropById(id) {
  return CROPS.find((c) => c.id === id) || null;
}

export function cropIndex(id) {
  return CROPS.findIndex((c) => c.id === id);
}

// Growth stage 0..4: 0 seed, 1 sprout, 2 growing, 3 mature, 4 ready to harvest.
export function stageOf(plot) {
  if (!plot.crop) return -1;
  const crop = cropById(plot.crop);
  const frac = Math.min(1, plot.progress / crop.days);
  return Math.min(4, Math.floor(frac * 4.99));
}

export function isReady(plot) {
  if (!plot.crop) return false;
  return plot.progress >= cropById(plot.crop).days;
}

export function growthPerDay(plot, season) {
  if (!plot.crop || plot.weed) return 0;
  if (plot.moisture < 30) return 0; // thirsty soil: no growth today
  const crop = cropById(plot.crop);
  return crop.fav === season.id ? 1.5 : 1;
}

export function sellPrice(crop, season) {
  const bonus = crop.fav === season.id ? 1 + SEASON_BONUS : 1;
  return Math.round(crop.price * bonus);
}

export function stageName(stage) {
  return ['Benih', 'Tunas', 'Tumbuh', 'Dewasa', 'Siap panen'][stage] || '';
}
