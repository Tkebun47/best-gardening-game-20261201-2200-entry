// hud.js — everything around the beds: the top bar (coins, day, season
// calendar), the seed inventory, the harvest inventory, the season panel,
// the bottom bar with the gardener, the tools and the End Day button, plus
// the title, season-summary and final screens.
import { VIEW, GRID, CROPS, SEASONS, CAN_CAPACITY, TOTAL_DAYS } from './config.js';
import { cropById, sellPrice, stageName } from './plants.js';
import { seasonForDay, nextSeason, seasonDayCount } from './seasons.js';
import { currentSeason, score } from './world.js';
import { drawWell, drawGardener } from './render.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h, fill = 'rgba(255, 250, 235, 0.94)') {
  ctx.fillStyle = fill;
  rr(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(90, 60, 20, 0.35)'; ctx.lineWidth = 1.5;
  rr(ctx, x, y, w, h, 12); ctx.stroke();
}

function cropDot(ctx, crop, x, y, r) {
  ctx.fillStyle = crop.color;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = crop.fruit;
  ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.55, 0, Math.PI * 2); ctx.fill();
}

export const WELL_RECT = { x: 40, y: 470, w: 90, h: 90 };
export const END_DAY_RECT = { x: 1064, y: 648, w: 190, h: 52 };
export const TOOL_RECTS = {
  water: { x: 300, y: 648, w: 150, h: 52 },
  plant: { x: 460, y: 648, w: 150, h: 52 },
};

export function drawTopBar(ctx, world) {
  const { season, dayInSeason } = seasonForDay(world.day);
  const next = nextSeason(world.day);
  const nextCrop = cropById(next.fav);
  ctx.fillStyle = 'rgba(46, 36, 18, 0.92)';
  ctx.fillRect(0, 0, VIEW.w, 76);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 26px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('🌻 KEBUN SENJA', 18, 34);
  ctx.fillStyle = '#fff3cf';
  ctx.font = '13px sans-serif';
  ctx.fillText('Tanam · Siram · Panen — 20 hari, 4 musim', 18, 56);
  // Coins.
  ctx.fillStyle = '#ffd65a';
  ctx.beginPath(); ctx.arc(420, 34, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a6d00';
  ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('₵', 420, 39);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 24px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(`${world.coins}`, 442, 42);
  ctx.fillStyle = '#ffe9a8'; ctx.font = '12px sans-serif';
  ctx.fillText('koin', 442, 60);
  // Season calendar: the current season's 5 days as dots, then the next season.
  const calX = 560;
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(`Hari ${world.day}/${TOTAL_DAYS} · Musim ${season.name}`, calX, 30);
  for (let d = 0; d < seasonDayCount(); d++) {
    const cx = calX + 14 + d * 26;
    ctx.beginPath(); ctx.arc(cx, 52, 8, 0, Math.PI * 2);
    ctx.fillStyle = d < dayInSeason ? season.accent : 'rgba(255,255,255,0.25)';
    ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
  }
  ctx.fillStyle = '#fff3cf'; ctx.font = '13px sans-serif';
  ctx.fillText(`→ ${next.name}: favorit ${nextCrop.name} (+50%)`, calX + 150, 56);
  // Score.
  ctx.fillStyle = '#fff'; ctx.textAlign = 'right';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`Skor ${score(world)}`, VIEW.w - 18, 34);
  ctx.fillStyle = '#ffe9a8'; ctx.font = '12px sans-serif';
  ctx.fillText(`panen ${world.harvestedCount} · tanam ${world.plantedCount}`, VIEW.w - 18, 56);
  ctx.textAlign = 'left';
}

export function drawSeedPanel(ctx, world, hoverIdx) {
  panel(ctx, 16, 92, 200, 372);
  ctx.fillStyle = '#4a3220';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('🌱 BENIH (1–4)', 30, 118);
  ctx.font = '12px sans-serif';
  ctx.fillStyle = '#7a5c3e';
  ctx.fillText('Klik benih, lalu klik bedeng.', 30, 136);
  const season = currentSeason(world);
  CROPS.forEach((crop, i) => {
    const y = 152 + i * 74;
    const selected = world.tool === 'plant' && world.selectedSeed === i;
    if (selected || hoverIdx === i) {
      ctx.fillStyle = selected ? 'rgba(124, 191, 90, 0.35)' : 'rgba(0,0,0,0.06)';
      rr(ctx, 26, y - 4, 180, 66, 9); ctx.fill();
    }
    cropDot(ctx, crop, 44, y + 22, 14);
    ctx.fillStyle = '#3d2b18';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(`${i + 1} · ${crop.name}`, 66, y + 16);
    ctx.font = '12px sans-serif';
    ctx.fillStyle = '#7a5c3e';
    ctx.fillText(`${crop.days} hari · jual ${sellPrice(crop, season)} koin`, 66, y + 34);
    ctx.fillStyle = crop.fav === season.id ? '#2e7d32' : '#7a5c3e';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(crop.fav === season.id ? '★ FAVORIT MUSIM' : `favorit ${crop.fav}`, 66, y + 52);
    ctx.fillStyle = '#3d2b18';
    ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'right';
    ctx.fillText(`×${world.seeds[i]}`, 198, y + 22);
    ctx.textAlign = 'left';
    // Buy button zone on the right edge.
    ctx.fillStyle = 'rgba(124,191,90,0.25)';
    rr(ctx, 168, y + 34, 32, 22, 6); ctx.fill();
    ctx.fillStyle = '#2e7d32'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('+1', 184, y + 49);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = '#7a5c3e'; ctx.font = '12px sans-serif';
  ctx.fillText('Beli: klik +1, atau tekan B.', 30, 452);
}

export function drawHarvestPanel(ctx, world) {
  panel(ctx, 1064, 92, 200, 250);
  ctx.fillStyle = '#4a3220';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('🧺 HASIL PANEN', 1078, 118);
  const season = currentSeason(world);
  CROPS.forEach((crop, i) => {
    const y = 138 + i * 44;
    cropDot(ctx, crop, 1094, y + 8, 11);
    ctx.fillStyle = '#3d2b18'; ctx.font = 'bold 14px sans-serif';
    ctx.fillText(crop.name, 1114, y + 13);
    ctx.fillStyle = '#7a5c3e'; ctx.font = '12px sans-serif';
    ctx.fillText(`jual ${sellPrice(crop, season)}₵`, 1114, y + 30);
    ctx.fillStyle = '#3d2b18'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'right';
    ctx.fillText(`×${world.harvest[i]}`, 1248, y + 13);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = '#7a5c3e'; ctx.font = '12px sans-serif';
  ctx.fillText(`Total panen: ${world.harvestedCount}`, 1078, 322);
  ctx.fillText(`Total koin panen: ${world.earned}₵`, 1078, 338);
}

export function drawSeasonPanel(ctx, world) {
  const season = currentSeason(world);
  const next = nextSeason(world.day);
  const fav = cropById(season.fav);
  const nextFav = cropById(next.fav);
  panel(ctx, 1064, 356, 200, 180);
  ctx.fillStyle = '#4a3220';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('📅 KALENDER MUSIM', 1078, 382);
  ctx.fillStyle = season.accent;
  rr(ctx, 1078, 394, 172, 34, 8); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 15px sans-serif';
  ctx.fillText(`${season.name} — hari ${seasonForDay(world.day).dayInSeason}/5`, 1088, 416);
  ctx.fillStyle = '#3d2b18'; ctx.font = '13px sans-serif';
  ctx.fillText(`★ ${fav.name}: tumbuh +50%,`, 1078, 448);
  ctx.fillText(`panen +50% koin`, 1078, 466);
  ctx.fillStyle = '#7a5c3e';
  ctx.fillText(`Berikutnya: ${next.name}`, 1078, 494);
  ctx.fillText(`★ ${nextFav.name} — tanam nanti`, 1078, 512);
  ctx.fillText('atau sekarang?', 1078, 530);
}

export function drawBottomBar(ctx, world, input, t) {
  ctx.fillStyle = 'rgba(46, 36, 18, 0.92)';
  ctx.fillRect(0, 604, VIEW.w, 116);
  // The well sits at the left of the bottom bar.
  const overWell = input.mouseX >= WELL_RECT.x - 30 && input.mouseX <= WELL_RECT.x + 60
    && input.mouseY >= 604 && input.mouseY <= 720;
  drawWell(ctx, world, WELL_RECT.x + 12, 668, overWell);
  ctx.fillStyle = '#ffe9a8'; ctx.font = '12px sans-serif';
  ctx.fillText('Klik sumur: isi gayung', 16, 620);
  // The gardener, watering can in hand.
  drawGardener(ctx, world, 150, 668, t);
  // Tool buttons.
  for (const [tool, rect] of Object.entries(TOOL_RECTS)) {
    const active = world.tool === tool;
    ctx.fillStyle = active ? '#7cbf5a' : 'rgba(255,255,255,0.16)';
    rr(ctx, rect.x, rect.y, rect.w, rect.h, 10); ctx.fill();
    ctx.strokeStyle = active ? '#fff' : 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2;
    rr(ctx, rect.x, rect.y, rect.w, rect.h, 10); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(tool === 'water' ? '💧 Siram [C]' : '🌱 Tanam [C]', rect.x + rect.w / 2, rect.y + 32);
    ctx.textAlign = 'left';
  }
  // Hint line.
  ctx.fillStyle = '#ffe9a8'; ctx.font = '13px sans-serif';
  ctx.fillText('Klik bedeng: tanam / siram / panen · Klik gulma (!) untuk mencabut · P jeda · M suara · R mulai lagi', 300, 632);
  // End Day button.
  const overEnd = input.mouseX >= END_DAY_RECT.x && input.mouseX <= END_DAY_RECT.x + END_DAY_RECT.w
    && input.mouseY >= END_DAY_RECT.y && input.mouseY <= END_DAY_RECT.y + END_DAY_RECT.h;
  ctx.fillStyle = overEnd ? '#f2a541' : '#e08a1e';
  rr(ctx, END_DAY_RECT.x, END_DAY_RECT.y, END_DAY_RECT.w, END_DAY_RECT.h, 10); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
  rr(ctx, END_DAY_RECT.x, END_DAY_RECT.y, END_DAY_RECT.w, END_DAY_RECT.h, 10); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 17px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('🌙 Akhiri Hari [Enter]', END_DAY_RECT.x + END_DAY_RECT.w / 2, END_DAY_RECT.y + 33);
  ctx.textAlign = 'left';
  // Toast message.
  if (world.message && world.now < world.messageUntil) {
    ctx.font = 'bold 15px sans-serif';
    const w = ctx.measureText(world.message).width + 28;
    ctx.fillStyle = 'rgba(46, 36, 18, 0.95)';
    rr(ctx, VIEW.w / 2 - w / 2, 596 - 34, w, 30, 8); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.textAlign = 'center';
    ctx.fillText(world.message, VIEW.w / 2, 596 - 14);
    ctx.textAlign = 'left';
  }
}

export function drawTitle(ctx, world, t) {
  ctx.fillStyle = 'rgba(30, 24, 10, 0.55)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  panel(ctx, 340, 150, 600, 400, 'rgba(255, 250, 235, 0.97)');
  ctx.fillStyle = '#4a3220'; ctx.textAlign = 'center';
  ctx.font = 'bold 54px sans-serif';
  ctx.fillText('🌻 KEBUN SENJA', 640, 230);
  ctx.font = '18px sans-serif'; ctx.fillStyle = '#7a5c3e';
  ctx.fillText('Kebun kecil di ujung senja — tanam, siram, panen.', 640, 264);
  ctx.fillText('20 hari, 4 musim. Tiap musim punya tanaman favoritnya.', 640, 290);
  ctx.fillStyle = '#3d2b18'; ctx.font = 'bold 16px sans-serif';
  ctx.fillText('1–4 pilih benih · C ganti alat · Klik bedeng untuk tanam / siram', 640, 330);
  ctx.fillText('Klik tanaman matang untuk panen · Enter akhiri hari', 640, 356);
  const pulse = 0.75 + Math.sin(t / 300) * 0.25;
  ctx.fillStyle = `rgba(46, 125, 50, ${pulse})`;
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('Tekan ENTER atau klik untuk mulai', 640, 420);
  ctx.fillStyle = '#7a5c3e'; ctx.font = '13px sans-serif';
  ctx.fillText('Skor = koin panen + 10 per panen + sisa koin', 640, 480);
  ctx.fillText('Tanam favorit musim: tumbuh lebih cepat, panen +50% koin', 640, 504);
  ctx.textAlign = 'left';
}

export function drawSeasonSummary(ctx, world) {
  const s = world.summary;
  ctx.fillStyle = 'rgba(30, 24, 10, 0.55)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  panel(ctx, 380, 170, 520, 360, 'rgba(255, 250, 235, 0.97)');
  ctx.fillStyle = '#4a3220'; ctx.textAlign = 'center';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(`Musim ${s.season.name} selesai!`, 640, 240);
  ctx.font = '18px sans-serif'; ctx.fillStyle = '#3d2b18';
  ctx.fillText(`Panen musim ini: ${s.harvested} tanaman`, 640, 290);
  ctx.fillText(`Koin dari panen: ${s.earned}₵`, 640, 320);
  ctx.fillText(`Total koin: ${s.coins}₵ · Total panen: ${s.totalHarvested}`, 640, 350);
  ctx.fillStyle = '#7a5c3e'; ctx.font = '15px sans-serif';
  ctx.fillText(`Musim berikutnya: ${s.next.name} — favorit ${cropById(s.next.fav).name}`, 640, 396);
  ctx.fillText('Siapkan benih favoritnya sebelum musim berganti!', 640, 420);
  const pulse = 0.75 + Math.sin(world.now / 300) * 0.25;
  ctx.fillStyle = `rgba(46, 125, 50, ${pulse})`;
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('Tekan ENTER untuk lanjut', 640, 480);
  ctx.textAlign = 'left';
}

export function drawFinal(ctx, world) {
  ctx.fillStyle = 'rgba(30, 24, 10, 0.6)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  panel(ctx, 340, 130, 600, 440, 'rgba(255, 250, 235, 0.97)');
  ctx.fillStyle = '#4a3220'; ctx.textAlign = 'center';
  ctx.font = 'bold 44px sans-serif';
  ctx.fillText('🌻 Panen Raya!', 640, 210);
  ctx.font = '18px sans-serif'; ctx.fillStyle = '#3d2b18';
  ctx.fillText('20 hari berlalu — empat musim sudah kau lewati.', 640, 250);
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(`Skor akhir: ${score(world)}`, 640, 310);
  ctx.font = '18px sans-serif';
  ctx.fillText(`Total panen: ${world.harvestedCount} tanaman`, 640, 350);
  ctx.fillText(`Total koin dari panen: ${world.earned}₵`, 640, 380);
  ctx.fillText(`Koin tersisa: ${world.coins}₵ · Benih ditanam: ${world.plantedCount}`, 640, 410);
  const pulse = 0.75 + Math.sin(world.now / 300) * 0.25;
  ctx.fillStyle = `rgba(46, 125, 50, ${pulse})`;
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('Tekan R untuk berkebun lagi', 640, 480);
  ctx.textAlign = 'left';
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(30, 24, 10, 0.5)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
  ctx.font = 'bold 40px sans-serif';
  ctx.fillText('JEDA — tekan P untuk lanjut', 640, 360);
  ctx.textAlign = 'left';
}
