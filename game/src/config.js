// config.js — every tunable number of KEBUN SENJA in one place: the
// canvas size, the four crops, the four seasons, the bed grid and the
// starting economy. Nothing here knows about drawing or input.
export const VIEW = { w: 1280, h: 720 };

export const CROPS = [
  { id: 'bayam', name: 'Bayam', en: 'Spinach', days: 2, price: 10, seedPrice: 4, color: '#4e9b47', fruit: '#8fd14f', fav: 'Semi', blurb: 'Cepat panen, murah' },
  { id: 'cabai', name: 'Cabai', en: 'Chili', days: 3, price: 20, seedPrice: 6, color: '#c0392b', fruit: '#e74c3c', fav: 'Panas', blurb: 'Pedas, panen 3 hari' },
  { id: 'stroberi', name: 'Stroberi', en: 'Strawberry', days: 4, price: 35, seedPrice: 8, color: '#d6336c', fruit: '#ff5c8a', fav: 'Hujan', blurb: 'Manis, panen 4 hari' },
  { id: 'labu', name: 'Labu', en: 'Pumpkin', days: 5, price: 48, seedPrice: 10, color: '#e67e22', fruit: '#f5a623', fav: 'Gugur', blurb: 'Besar, panen 5 hari' },
];

export const SEASONS = [
  { id: 'Semi', name: 'Semi', en: 'Spring', days: 5, fav: 'bayam', accent: '#7cbf5a', sky: '#f6e27a', tip: 'Bayam tumbuh cepat & panen +50%' },
  { id: 'Panas', name: 'Panas', en: 'Summer', days: 5, fav: 'cabai', accent: '#f2a541', sky: '#ffd27a', tip: 'Cabai tumbuh cepat & panen +50%' },
  { id: 'Gugur', name: 'Gugur', en: 'Autumn', days: 5, fav: 'labu', accent: '#c96f2e', sky: '#f7c489', tip: 'Labu tumbuh cepat & panen +50%' },
  { id: 'Hujan', name: 'Hujan', en: 'Rainy', days: 5, fav: 'stroberi', accent: '#5b8fd6', sky: '#a8c8e8', tip: 'Stroberi tumbuh cepat & panen +50%' },
];

export const GRID = { cols: 4, rows: 3, x: 232, y: 92, w: 816, h: 496 };
export const CAN_CAPACITY = 8;
export const START_COINS = 40;
export const START_SEEDS = 3;
export const TOTAL_DAYS = 20;
export const SEASON_BONUS = 0.5;
export const WEED_CHANCE = 0.14;
