// seasons.js — the calendar: 4 seasons of 5 days each, day 1..20. Knows the
// current season, the day inside it, and the next season with its favourite.
import { SEASONS, TOTAL_DAYS } from './config.js';

export function seasonForDay(day) {
  const idx = Math.min(SEASONS.length - 1, Math.floor((day - 1) / SEASONS[0].days));
  return { season: SEASONS[idx], index: idx, dayInSeason: ((day - 1) % SEASONS[0].days) + 1 };
}

export function nextSeason(day) {
  const { index } = seasonForDay(day);
  return SEASONS[(index + 1) % SEASONS.length];
}

export function isLastDay(day) {
  return day >= TOTAL_DAYS;
}

export function seasonDayCount() {
  return SEASONS[0].days;
}
