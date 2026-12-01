// main.js — wires everything together: canvas, input, audio, world and
// drawing, plus the click routing (plots, seed panel, well, tools, End Day)
// and the keyboard. One animation frame, one update, one draw.
import { VIEW, CROPS, CAN_CAPACITY } from './config.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import {
  newWorld, plotAt, clickPlot, endDay, continueAfterSeason, restart,
  selectSeed, buySeed, toggleTool, refillCan, say,
} from './world.js';
import { drawSky, drawBeds, drawCursorCan } from './render.js';
import {
  drawTopBar, drawSeedPanel, drawHarvestPanel, drawSeasonPanel,
  drawBottomBar, drawTitle, drawSeasonSummary, drawFinal, drawPaused,
  WELL_RECT, END_DAY_RECT, TOOL_RECTS,
} from './hud.js';
import { stageShot, shotFromUrl } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.w;
canvas.height = VIEW.h;

const input = createInput(canvas);
const audio = createAudio();
let world = newWorld(1);
let paused = false;

const staged = shotFromUrl();
if (staged) {
  world = stageShot(world, staged.shot, staged.seed);
  document.title = `KEBUN SENJA — shot ${staged.shot}`;
}

// Test hook: lets the automated play-test read the live state.
window.KEBUN_SENJA = { getWorld: () => world, getPaused: () => paused };

function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function seedPanelHit(x, y) {
  if (x < 26 || x > 206) return -1;
  for (let i = 0; i < CROPS.length; i++) {
    const top = 152 + i * 74 - 4;
    if (y >= top && y <= top + 66) {
      // The +1 button on the right edge buys a seed.
      if (x >= 168 && x <= 200 && y >= top + 34 && y <= top + 56) return 100 + i;
      return i;
    }
  }
  return -1;
}

function handleClick(p) {
  audio.ensure();
  if (world.screen === 'title') {
    world.screen = 'play';
    audio.day();
    return;
  }
  if (world.screen === 'season') {
    continueAfterSeason(world);
    audio.season();
    return;
  }
  if (world.screen === 'final') return; // R restarts from the final screen
  if (paused) return;
  // Well: refill the can.
  if (p.y >= 604 && p.x >= WELL_RECT.x - 30 && p.x <= WELL_RECT.x + 60) {
    if (refillCan(world)) audio.water();
    return;
  }
  // Tool buttons.
  if (inRect(p.x, p.y, TOOL_RECTS.water)) { world.tool = 'water'; audio.click(); return; }
  if (inRect(p.x, p.y, TOOL_RECTS.plant)) { world.tool = 'plant'; audio.click(); return; }
  // End Day button.
  if (inRect(p.x, p.y, END_DAY_RECT)) {
    const wasSeason = world.screen === 'play';
    endDay(world);
    if (world.screen === 'season') audio.season();
    else if (world.screen === 'final') audio.season();
    else if (wasSeason) audio.day();
    return;
  }
  // Seed panel: select or buy.
  const hit = seedPanelHit(p.x, p.y);
  if (hit >= 100) {
    if (buySeed(world, hit - 100)) audio.click();
    else audio.error();
    return;
  }
  if (hit >= 0) { selectSeed(world, hit); audio.click(); return; }
  // Beds.
  const plot = plotAt(world, p.x, p.y);
  if (plot >= 0) {
    const result = clickPlot(world, plot);
    if (result === 'plant') audio.plant();
    else if (result === 'water') audio.water();
    else if (result === 'harvest') audio.harvest();
    else if (result === 'weed') audio.click();
    else audio.error();
  }
}

function handleKeys() {
  for (const key of input.pressed) {
    if (key === 'enter' || key === ' ') {
      audio.ensure();
      if (world.screen === 'title') { world.screen = 'play'; audio.day(); }
      else if (world.screen === 'season') { continueAfterSeason(world); audio.season(); }
      else if (world.screen === 'play' && !paused) {
        endDay(world);
        if (world.screen === 'season' || world.screen === 'final') audio.season();
        else audio.day();
      }
    } else if (key === 'r') {
      restart(world);
      paused = false;
      audio.day();
      say(world, 'Kebun baru dimulai!');
    } else if (key === 'p' && world.screen === 'play') {
      paused = !paused;
      audio.click();
    } else if (key === 'm') {
      const muted = audio.toggleMute();
      say(world, muted ? 'Suara dimatikan.' : 'Suara dinyalakan.');
    } else if (key === 'c' && world.screen === 'play') {
      toggleTool(world);
      audio.click();
    } else if (key === 'b' && world.screen === 'play') {
      if (buySeed(world, world.selectedSeed)) audio.click();
      else audio.error();
    } else if (['1', '2', '3', '4'].includes(key) && world.screen === 'play') {
      selectSeed(world, Number(key) - 1);
      audio.click();
    }
  }
}

function frame(t) {
  world.now = t;
  handleKeys();
  if (input.clicked) handleClick(input.clicked);
  // Draw.
  drawSky(ctx, world);
  drawBeds(ctx, world, t);
  drawTopBar(ctx, world);
  const hoverSeed = input.mouseX >= 26 && input.mouseX <= 206
    ? seedPanelHit(input.mouseX, input.mouseY) : -1;
  drawSeedPanel(ctx, world, hoverSeed >= 0 && hoverSeed < 100 ? hoverSeed : -1);
  drawHarvestPanel(ctx, world);
  drawSeasonPanel(ctx, world);
  drawBottomBar(ctx, world, input, t);
  drawCursorCan(ctx, world, input);
  if (world.screen === 'title') drawTitle(ctx, world, t);
  else if (world.screen === 'season') drawSeasonSummary(ctx, world);
  else if (world.screen === 'final') drawFinal(ctx, world);
  else if (paused) drawPaused(ctx);
  input.endFrame();
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
