// render.js — draws the garden itself: sky, beds, soil, plants at each of
// the five growth stages, weeds, water drops, the well and the gardener
// holding the watering can. Pure canvas 2D, no images.
import { VIEW, GRID, CROPS, CAN_CAPACITY } from './config.js';
import { cropById, stageOf, isReady } from './plants.js';
import { plotRect } from './world.js';
import { seasonForDay } from './seasons.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawSky(ctx, world) {
  const { season } = seasonForDay(world.day);
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  g.addColorStop(0, season.sky);
  g.addColorStop(0.55, '#cfe8a8');
  g.addColorStop(1, '#8fbf6f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  // Sun with soft rays, low in the dusk sky — the "senja" of KEBUN SENJA.
  ctx.save();
  ctx.translate(1120, 78);
  ctx.fillStyle = 'rgba(255, 214, 90, 0.25)';
  ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd65a';
  ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Distant hills.
  ctx.fillStyle = '#7fae62';
  ctx.beginPath();
  ctx.moveTo(0, 620);
  ctx.quadraticCurveTo(320, 560, 640, 610);
  ctx.quadraticCurveTo(960, 655, 1280, 590);
  ctx.lineTo(1280, 720); ctx.lineTo(0, 720);
  ctx.closePath(); ctx.fill();
}

export function drawWell(ctx, world, x, y, hover) {
  // The well refills the watering can: click it when the can runs dry.
  ctx.save();
  ctx.translate(x, y);
  if (hover) { ctx.fillStyle = 'rgba(255,255,255,0.35)'; rr(ctx, -34, -46, 68, 96, 10); ctx.fill(); }
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(-26, -8, 52, 40);
  ctx.fillStyle = '#6e4525';
  ctx.fillRect(-26, -8, 52, 8);
  ctx.fillStyle = '#5d3a1e';
  ctx.beginPath(); ctx.arc(0, -8, 26, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#3f6ea5';
  ctx.beginPath(); ctx.ellipse(0, -8, 20, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7fb3e0';
  ctx.beginPath(); ctx.ellipse(-4, -9, 12, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5d3a1e'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-26, -8); ctx.lineTo(-20, -44); ctx.moveTo(26, -8); ctx.lineTo(20, -44); ctx.stroke();
  ctx.fillStyle = '#a5713f';
  ctx.beginPath(); ctx.moveTo(-30, -52); ctx.lineTo(30, -52); ctx.lineTo(22, -40); ctx.lineTo(-22, -40); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawPlant(ctx, crop, stage, cx, baseY, s, ready, t) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(s, s);
  if (stage === 0) {
    // Seeds: three dots in the soil.
    ctx.fillStyle = crop.color;
    ctx.beginPath(); ctx.arc(-10, -4, 4, 0, Math.PI * 2); ctx.arc(0, -7, 4, 0, Math.PI * 2); ctx.arc(10, -4, 4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    return;
  }
  const sway = Math.sin(t / 700 + cx / 90) * (stage >= 2 ? 2.5 : 1.2);
  ctx.translate(sway, 0);
  // Stem.
  ctx.strokeStyle = '#3e7d32';
  ctx.lineWidth = stage >= 3 ? 6 : 4;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(4, -22, 0, stage === 1 ? -18 : stage === 2 ? -34 : -46); ctx.stroke();
  // Leaves.
  const leaf = (dx, dy, len, ang) => {
    ctx.save(); ctx.translate(dx, dy); ctx.rotate(ang);
    ctx.fillStyle = '#4e9b47';
    ctx.beginPath(); ctx.ellipse(0, 0, len, len * 0.42, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  };
  if (stage === 1) { leaf(-8, -10, 10, -0.6); leaf(9, -12, 10, 0.6); }
  if (stage === 2) { leaf(-12, -18, 13, -0.7); leaf(13, -22, 13, 0.7); leaf(-7, -30, 10, -0.4); }
  if (stage >= 3) {
    leaf(-15, -24, 15, -0.7); leaf(16, -28, 15, 0.7); leaf(-9, -40, 12, -0.4); leaf(10, -42, 12, 0.4);
    // Buds / flowers.
    ctx.fillStyle = '#fff8e1';
    ctx.beginPath(); ctx.arc(-4, -48, 4, 0, Math.PI * 2); ctx.arc(6, -50, 4, 0, Math.PI * 2); ctx.fill();
  }
  if (stage === 4) {
    // Fruit: the crop's own colour, plus a ready glow.
    if (ready) {
      ctx.fillStyle = 'rgba(255, 235, 120, 0.5)';
      ctx.beginPath(); ctx.arc(0, -34, 30 + Math.sin(t / 300) * 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = crop.fruit;
    const fruit = crop.id === 'labu'
      ? () => { ctx.beginPath(); ctx.arc(-8, -26, 13, 0, Math.PI * 2); ctx.arc(9, -24, 13, 0, Math.PI * 2); ctx.fill(); }
      : crop.id === 'cabai'
      ? () => { ctx.beginPath(); ctx.ellipse(-8, -28, 5, 11, 0.5, 0, Math.PI * 2); ctx.ellipse(8, -30, 5, 11, -0.5, 0, Math.PI * 2); ctx.fill(); }
      : crop.id === 'stroberi'
      ? () => { ctx.beginPath(); ctx.arc(-8, -26, 8, 0, Math.PI * 2); ctx.arc(8, -28, 8, 0, Math.PI * 2); ctx.arc(0, -18, 8, 0, Math.PI * 2); ctx.fill(); }
      : () => { ctx.beginPath(); ctx.arc(-9, -26, 9, 0, Math.PI * 2); ctx.arc(9, -28, 9, 0, Math.PI * 2); ctx.arc(0, -16, 9, 0, Math.PI * 2); ctx.fill(); };
    fruit();
  }
  ctx.restore();
}

function drawWeed(ctx, cx, baseY, t) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.strokeStyle = '#2f6b2a'; ctx.lineWidth = 3;
  for (const [dx, h, lean] of [[-12, 26, -0.5], [0, 32, 0], [12, 24, 0.5]]) {
    ctx.beginPath(); ctx.moveTo(dx, 0);
    ctx.quadraticCurveTo(dx + lean * 12, -h * 0.6, dx + lean * 18, -h); ctx.stroke();
  }
  ctx.fillStyle = '#c0392b';
  ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('!', 0, -38);
  ctx.restore();
}

export function drawBeds(ctx, world, t) {
  const cw = GRID.w / GRID.cols;
  const ch = GRID.h / GRID.rows;
  for (let i = 0; i < world.plots.length; i++) {
    const r = plotRect(i);
    const plot = world.plots[i];
    const col = i % GRID.cols;
    const row = Math.floor(i / GRID.cols);
    // Wooden bed frame.
    ctx.fillStyle = '#8a5a33';
    rr(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 10); ctx.fill();
    ctx.fillStyle = '#a5713f';
    rr(ctx, r.x - 4, r.y - 4, r.w + 8, 10, 6); ctx.fill();
    // Soil: darker when wet, dry and cracked when thirsty.
    const wet = plot.moisture / 100;
    const soilR = Math.round(74 + (1 - wet) * 40);
    const soilG = Math.round(52 + (1 - wet) * 26);
    const soilB = Math.round(32 + (1 - wet) * 14);
    ctx.fillStyle = `rgb(${soilR},${soilG},${soilB})`;
    rr(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill();
    // Furrows.
    ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 2;
    for (let f = 1; f < 4; f++) {
      ctx.beginPath(); ctx.moveTo(r.x + 8, r.y + (r.h / 4) * f); ctx.lineTo(r.x + r.w - 8, r.y + (r.h / 4) * f); ctx.stroke();
    }
    // Moisture bar at the bottom of the plot.
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    rr(ctx, r.x + 10, r.y + r.h - 16, r.w - 20, 7, 3); ctx.fill();
    ctx.fillStyle = wet > 0.3 ? '#4aa3df' : '#d8a03c';
    rr(ctx, r.x + 10, r.y + r.h - 16, Math.max(4, (r.w - 20) * wet), 7, 3); ctx.fill();
    if (plot.crop) {
      const crop = cropById(plot.crop);
      const stage = stageOf(plot);
      const ready = isReady(plot);
      drawPlant(ctx, crop, stage, r.x + r.w / 2, r.y + r.h - 34, 1.15, ready, t);
      if (ready) {
        ctx.fillStyle = '#2e7d32';
        ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('SIAP PANEN!', r.x + r.w / 2, r.y + 20);
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.font = '12px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(`${crop.name} · ${['Benih', 'Tunas', 'Tumbuh', 'Dewasa', 'Siap'][stage]}`, r.x + r.w / 2, r.y + 18);
      }
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.font = '12px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(`Bedeng ${row * GRID.cols + col + 1} — kosong`, r.x + r.w / 2, r.y + 18);
    }
    if (plot.weed) drawWeed(ctx, r.x + r.w - 26, r.y + r.h - 30, t);
  }
}

// The gardener stands at the bottom bar, watering can in hand. The can
// tilts and drips when the water tool is active.
export function drawGardener(ctx, world, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  const watering = world.tool === 'water';
  // Legs + body.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(-14, 22, 10, 18); ctx.fillRect(4, 22, 10, 18);
  ctx.fillStyle = '#7a5c3e';
  rr(ctx, -18, -8, 36, 34, 9); ctx.fill();
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath(); ctx.arc(0, -20, 12, 0, Math.PI * 2); ctx.fill();
  // Straw hat.
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath(); ctx.ellipse(0, -28, 20, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -30, 10, Math.PI, 0); ctx.fill();
  // Arm + watering can.
  const tilt = watering ? -0.5 : -0.15;
  ctx.save();
  ctx.translate(20, 2); ctx.rotate(tilt);
  ctx.strokeStyle = '#e8b98a'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-4, -2); ctx.lineTo(12, 2); ctx.stroke();
  ctx.fillStyle = '#3f7d4e';
  rr(ctx, 8, -12, 26, 24, 6); ctx.fill();
  ctx.fillStyle = '#2f5d3a';
  ctx.fillRect(8, -12, 26, 5);
  ctx.strokeStyle = '#3f7d4e'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(34, -4); ctx.lineTo(48, 4); ctx.stroke();
  ctx.fillStyle = '#6fae7d';
  ctx.beginPath(); ctx.arc(49, 5, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (watering) {
    // Drips from the spout.
    ctx.fillStyle = '#7fc4f0';
    const dy = (t / 14) % 26;
    ctx.beginPath(); ctx.arc(62, 14 + dy, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(66, 2 + ((t / 14 + 13) % 26), 2.4, 0, Math.PI * 2); ctx.fill();
  }
  // Water level in the can.
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(`Air ${world.can}/${CAN_CAPACITY}`, 78, 8);
  ctx.restore();
}

export function drawCursorCan(ctx, world, input) {
  if (world.tool !== 'water' || input.mouseX < 0) return;
  if (input.mouseX < GRID.x || input.mouseX > GRID.x + GRID.w) return;
  if (input.mouseY < GRID.y || input.mouseY > GRID.y + GRID.h) return;
  ctx.save();
  ctx.translate(input.mouseX, input.mouseY - 14);
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = '#3f7d4e';
  rr(ctx, -14, -10, 28, 22, 6); ctx.fill();
  ctx.strokeStyle = '#3f7d4e'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(14, -2); ctx.lineTo(26, 6); ctx.stroke();
  ctx.fillStyle = '#7fc4f0';
  ctx.beginPath(); ctx.arc(27, 8, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
