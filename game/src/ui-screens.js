// HUD, panels and full screens: title, help, catch card, shop/log, summary.
import { W, H } from './render-sky.js';
import { drawFish } from './render-fish.js';
import { PHASES, RARITY_COLORS } from './data-species.js';
import { GEAR, CREEL_CAP } from './data-gear.js';
import { phaseIndex } from './state.js';

export function panel(c, x, y, w, h, alpha = 0.88) {
  c.fillStyle = `rgba(10,24,38,${alpha})`;
  c.beginPath(); c.roundRect(x, y, w, h, 18); c.fill();
  c.strokeStyle = 'rgba(255,209,102,0.55)'; c.lineWidth = 2;
  c.beginPath(); c.roundRect(x, y, w, h, 18); c.stroke();
}
export function text(c, str, x, y, size = 20, color = '#f4ead2', align = 'left', weight = '600') {
  c.fillStyle = color; c.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  c.textAlign = align; c.textBaseline = 'middle';
  c.fillText(str, x, y);
}
export function drawHud(c, s) {
  const phase = PHASES[phaseIndex(s)];
  panel(c, 18, 16, 620, 58, 0.72);
  text(c, `Day ${s.day} / 5`, 38, 45, 24, '#ffd166', 'left', '700');
  text(c, `${phase.name}  ·  cast ${Math.min(s.castsToday + 1, s.castsPerDay)}/${s.castsPerDay}`, 150, 45, 20);
  // phase pips
  for (let i = 0; i < 4; i++) {
    c.fillStyle = i === phaseIndex(s) ? '#ffd166' : 'rgba(255,255,255,0.28)';
    c.beginPath(); c.arc(430 + i * 26, 45, 8, 0, 7); c.fill();
  }
  panel(c, 664, 16, 598, 58, 0.72);
  text(c, `${s.shells} shells`, 688, 45, 22, '#ffd166', 'left', '700');
  text(c, `caught ${s.caughtTotal}`, 880, 45, 21);
  text(c, `creel ${s.creel.length}/${CREEL_CAP[s.gear.creel]}`, 1052, 45, 21);
  // goal bar
  panel(c, 18, 84, 430, 34, 0.6);
  text(c, `Goal: 500 shells or the Moonback — earned ${s.earnedTotal}`, 34, 101, 16, '#cfe3dd');
  c.fillStyle = 'rgba(255,255,255,0.18)'; c.beginPath(); c.roundRect(34, 112, 398, 5, 3); c.fill();
  c.fillStyle = '#ffd166'; c.beginPath();
  c.roundRect(34, 112, Math.min(398, 398 * s.earnedTotal / 500), 5, 3); c.fill();
  if (s.messageTimer > 0 && s.message) {
    c.font = "600 21px Georgia, serif";
    const w = c.measureText(s.message).width + 44;
    panel(c, W / 2 - w / 2, 128, w, 44, 0.8);
    text(c, s.message, W / 2, 151, 21, '#ffe9b0', 'center');
  }
}
export function drawHint(c, str) {
  c.font = "600 19px Georgia, serif";
  const w = c.measureText(str).width + 40;
  panel(c, W / 2 - w / 2, H - 56, w, 42, 0.72);
  text(c, str, W / 2, H - 34, 19, '#e8f2ec', 'center');
}
export function drawTitle(c, s, t) {
  c.fillStyle = 'rgba(8,18,32,0.34)'; c.fillRect(0, 0, W, H);
  text(c, 'LAST LIGHT', W / 2, 168, 92, '#fff3cf', 'center', '700');
  text(c, 'L A G O O N', W / 2, 252, 92, '#ffd166', 'center', '700');
  text(c, 'Five days on a quiet dock. Sell the catch, mend the gear,', W / 2, 322, 24, '#eaf4ee', 'center');
  text(c, 'and listen for the pale back that breaks the night water.', W / 2, 356, 24, '#eaf4ee', 'center');
  const pulse = 0.75 + 0.25 * Math.sin(t * 3);
  c.globalAlpha = pulse;
  panel(c, W / 2 - 230, 404, 460, 62, 0.85);
  text(c, 'Press ENTER or click to fish', W / 2, 436, 27, '#ffd166', 'center', '700');
  c.globalAlpha = 1;
  panel(c, W / 2 - 360, 484, 720, 86, 0.62);
  text(c, 'Goal: earn 500 shells in 5 days — or land The Moonback', W / 2, 510, 21, '#cfe3dd', 'center');
  text(c, 'H  how to play      M  mute      Space / mouse  cast · strike · reel', W / 2, 548, 19, '#a9c4bb', 'center');
}
export function drawHelp(c) {
  c.fillStyle = 'rgba(8,18,32,0.55)'; c.fillRect(0, 0, W, H);
  panel(c, 240, 92, 800, 616);
  text(c, 'How to fish the lagoon', W / 2, 140, 36, '#ffd166', 'center', '700');
  const lines = [
    ['1 · Choose a spot', '← → or 1/2/3: Reed Shallows, Sunken Cart, Deep Channel.'],
    ['', 'Spots and time of day change which species bite.'],
    ['2 · Cast', 'Hold Space / mouse: the power arc sweeps. Release inside'],
    ['', 'the golden sweet-spot ring. Wind (petals) drifts the cast.'],
    ['3 · Read the bite', 'Nibbles are fake-outs — bobber dips, soft tick. A real bite'],
    ['', 'plunges with a “!” and a chime. Strike then, not before.'],
    ['4 · Fight', 'Hold to reel, release to give line. Keep tension in the'],
    ['', 'green. Steer ← → with the fish’s run. Jumping fish need'],
    ['', 'slack — reeling through a jump strains the line toward a snap.'],
    ['5 · Sell & upgrade', 'At day’s end the stall buys your creel. Better rod, line,'],
    ['', 'lure, creel and lantern all change the next day’s fishing.'],
    ['', ''],
    ['Keys', 'Space cast/strike/reel · L log & shop · B shop · H help · Esc pause · M mute'],
  ];
  lines.forEach(([a, b], i) => {
    if (a) text(c, a, 300, 196 + i * 36, 21, '#ffd166', 'left', '700');
    text(c, b, 492, 196 + i * 36, 20, '#eef4ea');
  });
  text(c, 'Press H or Esc to return', W / 2, 672, 19, '#a9c4bb', 'center');
}
export function drawCatchCard(c, s, t) {
  const f = s.lastCatch; if (!f) return;
  c.fillStyle = 'rgba(8,18,32,0.45)'; c.fillRect(0, 0, W, H);
  panel(c, 340, 104, 600, 566, 0.94);
  text(c, f.released ? 'CAUGHT & RELEASED' : 'CAUGHT!', W / 2, 152, 30, '#ffd166', 'center', '700');
  // pond disc behind fish
  const g = c.createRadialGradient(W / 2, 330, 10, W / 2, 330, 215);
  g.addColorStop(0, 'rgba(120,200,210,0.5)'); g.addColorStop(1, 'rgba(40,90,120,0.08)');
  c.fillStyle = g; c.beginPath(); c.ellipse(W / 2, 330, 235, 118, 0, 0, 7); c.fill();
  drawFish(c, W / 2, 330 + Math.sin(t * 2.4) * 5, Math.min(380, 190 + f.cm * 2.2), f.species, 1, t * 6);
  text(c, f.species.name, W / 2, 478, 40, '#fff3cf', 'center', '700');
  text(c, f.species.rarity, W / 2, 516, 21, RARITY_COLORS[f.species.rarity], 'center', '700');
  text(c, `${f.kg.toFixed(2)} kg   ·   ${Math.round(f.cm)} cm   ·   ${f.released ? `+${f.value} shells of luck` : `worth ${f.value} shells`}`,
    W / 2, 552, 23, '#e8f2ec', 'center');
  text(c, f.species.desc, W / 2, 588, 19, '#a9c4bb', 'center');
  text(c, `Creel ${s.creel.length}/${CREEL_CAP[s.gear.creel]} · caught so far: ${s.caughtTotal}`, W / 2, 616, 18, '#cfe3dd', 'center');
  text(c, 'Space / click to cast again', W / 2, 646, 18, '#ffd166', 'center');
}
export function drawShop(c, s) {
  c.fillStyle = 'rgba(8,18,32,0.62)'; c.fillRect(0, 0, W, H);
  panel(c, 92, 66, 1096, 668, 0.96);
  text(c, `Dockside Stall — end of Day ${s.day}`, 140, 112, 34, '#ffd166', 'left', '700');
  text(c, `${s.shells} shells`, 1140, 112, 26, '#ffd166', 'right', '700');
  // left: catch log
  text(c, 'Today’s catch log', 140, 162, 23, '#fff3cf', 'left', '700');
  const rows = s.dayLog.slice(-11);
  if (!rows.length) text(c, 'Nothing caught today. The lagoon keeps its secrets.', 140, 204, 19, '#a9c4bb');
  rows.forEach((f, i) => {
    const y = 200 + i * 34;
    drawFish(c, 182, y, 64, f.species, 1, i * 2);
    text(c, f.species.name, 232, y, 20, RARITY_COLORS[f.species.rarity]);
    text(c, `${f.kg.toFixed(2)} kg`, 470, y, 18, '#cfe3dd');
    text(c, f.sold ? `sold ${f.value}` : f.released ? `released +${f.value}` : `${f.value} shells`, 612, y, 18, '#ffd166', 'right');
  });
  const worth = s.dayLog.reduce((a, f) => a + f.value, 0);
  c.strokeStyle = 'rgba(255,209,102,0.4)'; c.beginPath(); c.moveTo(140, 596); c.lineTo(612, 596); c.stroke();
  text(c, `Day ${s.day} was worth`, 140, 630, 24, '#fff3cf', 'left', '700');
  text(c, `${worth} shells`, 612, 630, 28, '#ffd166', 'right', '700');
  text(c, `Season earned: ${s.earnedTotal} / 500 · caught ${s.caughtTotal} fish${s.moonback ? ' · 🌕 Moonback landed!' : ''}`, 140, 668, 18, '#a9c4bb');
  // right: upgrades
  text(c, 'Upgrades  (↑ ↓ choose · Enter buy)', 676, 156, 23, '#fff3cf', 'left', '700');
  GEAR.forEach((g, i) => {
    const y = 214 + i * 80, tier = s.gear[g.id], next = g.tiers[tier + 1];
    if (i === s.shopSel) { c.fillStyle = 'rgba(255,209,102,0.14)';
      c.beginPath(); c.roundRect(660, y - 30, 492, 72, 12); c.fill();
      c.strokeStyle = '#ffd166'; c.lineWidth = 2; c.beginPath(); c.roundRect(660, y - 30, 492, 72, 12); c.stroke(); }
    text(c, `${g.name}: ${g.tiers[tier].name}`, 684, y - 8, 21, '#eef4ea', 'left', '700');
    if (next) {
      text(c, `→ ${next.name} · ${next.note}`, 684, y + 20, 16.5, '#a9c4bb');
      text(c, `${next.price}`, 1132, y - 8, 21, s.shells >= next.price ? '#ffd166' : '#e07a5f', 'right', '700');
    } else text(c, '★ Best in the lagoon', 684, y + 20, 16.5, '#ffd166');
  });
  text(c, s.day >= 5 ? 'Enter / Space: finish the season' : `Space: sleep, then fish Day ${s.day + 1}`, W / 2, 712, 20, '#ffd166', 'center', '700');
}
export function drawSummary(c, s) {
  c.fillStyle = 'rgba(8,18,32,0.66)'; c.fillRect(0, 0, W, H);
  panel(c, 300, 130, 680, 520, 0.96);
  const win = s.earnedTotal >= 500 || s.moonback;
  text(c, win ? '🌕 A season to sing about' : '🌅 The lagoon keeps the rest', W / 2, 200, 38, '#ffd166', 'center', '700');
  text(c, s.moonback ? 'You landed The Moonback under lantern light.'
    : win ? 'Five hundred shells, earned one cast at a time.'
    : 'Five days gone. The fish are still out there, unbothered.', W / 2, 252, 21, '#e8f2ec', 'center');
  const stats = [
    ['Shells earned', `${s.earnedTotal} / 500`],
    ['Fish caught', `${s.caughtTotal}`],
    ['Best catch', s.log.length ? [...s.log].sort((a, b) => b.value - a.value)[0].species.name : '—'],
    ['Moonback', s.moonback ? 'Landed 🌕' : 'Still swimming'],
  ];
  stats.forEach(([a, b], i) => {
    text(c, a, 420, 330 + i * 52, 23, '#a9c4bb');
    text(c, b, 860, 330 + i * 52, 23, '#fff3cf', 'right', '700');
  });
  text(c, 'Press Enter to fish a new season', W / 2, 586, 21, '#ffd166', 'center', '700');
}
export function drawPause(c) {
  c.fillStyle = 'rgba(8,18,32,0.55)'; c.fillRect(0, 0, W, H);
  panel(c, 440, 300, 400, 190);
  text(c, 'Paused', W / 2, 362, 40, '#ffd166', 'center', '700');
  text(c, 'Esc to resume · H help · M mute', W / 2, 424, 19, '#cfe3dd', 'center');
}
