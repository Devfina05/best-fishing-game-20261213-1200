// Last Light Lagoon — game loop and state machine.
// Cast with a power arc, read nibble vs bite, fight on tension, sell at the
// stall, upgrade gear, chase The Moonback across five days.
import { SPECIES, SPOTS, PHASES } from './data-species.js';
import { GEAR, CREEL_CAP } from './data-gear.js';
import { newGame, phaseIndex, say } from './state.js';
import { clamp, lerp, pickWeighted } from './rng.js';
import { landingFor, biteDelay, sweetHalfWidth } from './cast.js';
import { startFight, stepFight } from './fight.js';
import { drawSky, drawReeds, drawPetals, W, H, WATER_Y } from './render-sky.js';
import { drawWater, drawRipples, drawParticles, drawDockAndAngler } from './render-water.js';
import { drawFish } from './render-fish.js';
import { drawHud, drawHint, drawTitle, drawHelp, drawCatchCard, drawShop, drawSummary, drawPause, panel, text } from './ui-screens.js';
import { attachInput, holding, steerOf } from './input.js';
import { ensureAudio, toggleMute, isMuted, sfx } from './audio.js';

const canvas = document.getElementById('game');
const c = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = parseInt(params.get('seed') || '7', 10) || 7;
let s = newGame(seed);
const shot = params.get('shot');

function splash(x, y, n = 26, color = '#dff4ff', power = 1) {
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (s.rng() - 0.5) * 1.7, v = (120 + s.rng() * 260) * power;
    s.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 2 + s.rng() * 3.4, age: 0, life: 0.55 + s.rng() * 0.5, color });
  }
  s.ripples.push({ x, y: y + 4, age: 0, life: 1.6, speed: 90 * power });
}
function rollSpecies() {
  const ph = phaseIndex(s);
  const lureBoost = [1, 1.5, 2.2][s.gear.lure];
  const lanternBoost = ph === 3 ? [0.55, 1.5, 2.6][s.gear.lantern] : 1;
  return pickWeighted(s.rng, SPECIES, (sp) => {
    let w = sp.spots[s.spot] * sp.phases[ph];
    if (sp.rarity === 'Rare' || sp.rarity === 'Epic' || sp.rarity === 'Legendary') w *= lureBoost;
    if (sp.id === 'moonback' || sp.id === 'angler') w *= lanternBoost;
    if (s.bobber?.quality === 'perfect') w *= sp.rarity === 'Common' ? 0.7 : 1.8;
    return w;
  });
}
function makeCatch(sp) {
  const t = Math.pow(s.rng(), 0.8);
  const kg = lerp(sp.kg[0], sp.kg[1], t), cm = lerp(sp.cm[0], sp.cm[1], t);
  const value = sp.releaseBonus ? sp.releaseBonus : Math.max(1, Math.round(sp.value * (0.65 + t * 0.9)));
  return { species: sp, kg, cm, value, released: !!sp.releaseBonus, sold: false };
}
function startDay() {
  s.castsToday = 0; s.dayLog = []; s.mode = 'aim'; s.bobber = null; s.fight = null;
  say(s, `Day ${s.day} — dawn on the lagoon. Choose a spot.`, 3.4);
}
function endCast() {
  s.castsToday++;
  s.bobber = null; s.fight = null; s.fish = null;
  if (s.castsToday >= s.castsPerDay) openShop();
  else s.mode = 'aim';
}
function openShop() {
  // Sell the creel at the stall; day log keeps the record of what it was worth.
  let gained = 0;
  for (const f of s.creel) { f.sold = true; gained += f.value; }
  s.shells += gained; s.earnedTotal += gained; s.soldToday = gained;
  s.creel = []; s.mode = 'shop'; s.shopSel = 0;
  if (gained > 0) sfx.coin();
}
function landFish() {
  const f = makeCatch(s.fight.species);
  s.lastCatch = f; s.caughtTotal++; s.log.push(f); s.dayLog.push(f);
  if (f.species.id === 'moonback') s.moonback = true;
  if (f.released) { s.shells += f.value; s.earnedTotal += f.value; }
  else if (s.creel.length < CREEL_CAP[s.gear.creel]) s.creel.push(f);
  else { f.released = true; f.value = Math.ceil(f.value / 3); s.shells += f.value; s.earnedTotal += f.value;
    say(s, 'Creel full — released for a third of its worth in luck.', 3); }
  s.mode = 'catch';
  sfx.splash(true); sfx.catchJingle(f.species.rarity !== 'Common');
  splash(430, WATER_Y + 60, 60, '#eaf7ff', 1.5); s.shake = 7;
}
function loseFish(why) {
  const name = s.fight?.species.name || 'fish';
  say(s, why === 'snap' ? `The line snapped! The ${name} is gone.`
    : why === 'shook' ? `Too much slack — the ${name} shook free.`
    : why === 'snag' ? 'Snagged on the sunken cart! Line lost.'
    : `The ${name} slipped away…`, 3.2);
  if (why === 'snap' || why === 'snag') sfx.snap(); else sfx.splash();
  endCast();
}
function doCast() {
  const land = landingFor(s);
  s.castAnim = { t: 0, fromX: 488, fromY: 322, toX: land.x, toY: WATER_Y + 34 + s.spot * 26, quality: land.quality };
  s.mode = 'casting'; s.charging = false; sfx.cast();
}
function strike() {
  if (s.mode === 'bite') {
    const sp = rollSpecies();
    s.fight = startFight(sp, s.rng);
    s.fight.x = (s.bobber.x - 820) * 0.4;
    s.mode = 'fight'; sfx.strike(); sfx.splash();
    splash(s.bobber.x, WATER_Y + 40, 34);
    say(s, `Hooked! Something ${sp.rarity === 'Common' ? 'small' : 'serious'} is on…`, 2.2);
  } else if (s.mode === 'waiting') {
    say(s, 'Too early — you scared it off!', 2.4); sfx.splash(); endCast();
  }
}
function pressAction() {
  ensureAudio();
  if (s.paused) return;
  if (s.mode === 'title') { s.mode = 'aim'; say(s, 'Day 1 — dawn. ← → choose a spot, hold Space to cast.', 3.6); sfx.ui(); }
  else if (s.mode === 'aim') { s.charging = true; s.power = 0; s.powerDir = 1; s.mode = 'charging'; }
  else if (s.mode === 'waiting' || s.mode === 'bite') strike();
  else if (s.mode === 'catch') { s.lastCatch = null; endCast(); }
  else if (s.mode === 'shop') nextDay();
  else if (s.mode === 'summary') { const fresh = newGame(s.seed + 1); fresh.keys = s.keys; fresh.mouse = s.mouse; Object.assign(s, fresh); s.mode = 'aim'; startDay(); }
}
function releaseAction() {
  if (s.mode === 'charging') doCast();
}
function nextDay() {
  if (s.day >= 5) { s.mode = 'summary'; return; }
  s.day++; startDay(); sfx.ui();
}
function buySelected() {
  const g = GEAR[s.shopSel], tier = s.gear[g.id], next = g.tiers[tier + 1];
  if (!next) { say(s, 'Already the best in the lagoon.', 2); return; }
  if (s.shells < next.price) { say(s, `Need ${next.price} shells — you have ${s.shells}.`, 2.4); sfx.error(); return; }
  s.shells -= next.price; s.gear[g.id]++; sfx.buy();
  say(s, `Bought ${next.name}! ${next.note}.`, 3);
}
function onAction(kind, code) {
  if (kind === 'keydown') {
    ensureAudio();
    if (code === 'KeyM') { say(s, toggleMute() ? 'Muted' : 'Sound on', 1.4); return; }
    if (code === 'KeyH') {
      if (s.mode === 'help') s.mode = s.prevMode;
      else { s.prevMode = s.mode === 'title' ? 'title' : s.mode; s.mode = 'help'; }
      return;
    }
    if (code === 'Escape') {
      if (s.mode === 'help') s.mode = s.prevMode;
      else s.paused = !s.paused;
      return;
    }
    if (s.paused || s.mode === 'help') return;
    if (code === 'Digit1' || code === 'Digit2' || code === 'Digit3') {
      if (s.mode === 'aim') { s.spot = Number(code.slice(-1)) - 1; sfx.ui(); }
    }
    if ((code === 'ArrowLeft' || code === 'KeyA') && s.mode === 'aim') { s.spot = Math.max(0, s.spot - 1); sfx.ui(); }
    if ((code === 'ArrowRight' || code === 'KeyD') && s.mode === 'aim') { s.spot = Math.min(2, s.spot + 1); sfx.ui(); }
    if (s.mode === 'shop') {
      if (code === 'ArrowUp' || code === 'KeyW') s.shopSel = (s.shopSel + GEAR.length - 1) % GEAR.length;
      if (code === 'ArrowDown' || code === 'KeyS') s.shopSel = (s.shopSel + 1) % GEAR.length;
      if (code === 'Enter') { buySelected(); return; }
    }
    if (code === 'KeyL' || code === 'KeyB') {
      if (s.mode === 'aim') { say(s, 'The stall opens at day’s end — keep fishing!', 2.4); }
      return;
    }
    if (code === 'Space' || code === 'Enter') pressAction();
  } else if (kind === 'keyup' && code === 'Space') releaseAction();
  else if (kind === 'pointerdown') {
    if (s.mode === 'shop') {
      // click an upgrade row to buy it; click elsewhere to sleep
      const row = Math.floor((s.mouse.y - 184) / 80);
      if (s.mouse.x > 660 && row >= 0 && row < GEAR.length) { s.shopSel = row; buySelected(); }
      else if (s.mouse.y > 690) nextDay();
      return;
    }
    pressAction();
  } else if (kind === 'pointerup') releaseAction();
}
attachInput(canvas, s, onAction);

function update(dt) {
  s.time += dt;
  if (s.messageTimer > 0) s.messageTimer -= dt;
  s.shake = Math.max(0, s.shake - dt * 22);
  // wind gusts drift in and out; petals show direction
  s.windTimer -= dt;
  if (s.windTimer <= 0) { s.wind = (s.rng() * 2 - 1) * (s.rng() < 0.35 ? 1.6 : 0.7); s.windTimer = 5 + s.rng() * 6; }
  if (s.rng() < dt * 7) s.petals.push({ x: s.wind > 0 ? -10 : W + 10, y: 120 + s.rng() * 320, rot: s.rng() * 6, v: 40 + Math.abs(s.wind) * 70 });
  s.petals = s.petals.filter(p => p.x > -30 && p.x < W + 30);
  for (const p of s.petals) { p.x += Math.sign(s.wind || 1) * p.v * dt; p.y += Math.sin(s.time * 2 + p.rot) * 22 * dt + 9 * dt; p.rot += dt * 2.4; }
  for (const p of s.particles) { p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 620 * dt; }
  s.particles = s.particles.filter(p => p.age < p.life);
  for (const r of s.ripples) r.age += dt;
  s.ripples = s.ripples.filter(r => r.age < r.life);
  if (s.paused || s.mode === 'help' || s.mode === 'title' || s.mode === 'shop' || s.mode === 'summary' || s.mode === 'catch') return;

  if (s.mode === 'aim') {
    // mouse x picks nearest spot
    if (s.mouse.x > 400) {
      let best = 0, bd = 1e9;
      SPOTS.forEach((sp, i) => { const d = Math.abs(sp.x - s.mouse.x); if (d < bd) { bd = d; best = i; } });
      s.spot = best;
    }
  } else if (s.mode === 'charging') {
    const speed = [88, 76, 64][s.gear.rod];
    s.power += s.powerDir * speed * dt;
    if (s.power >= 100) { s.power = 100; s.powerDir = -1; }
    if (s.power <= 0) { s.power = 0; s.powerDir = 1; }
    if (!holding(s)) doCast();
  } else if (s.mode === 'casting') {
    s.castAnim.t += dt / 0.85;
    if (s.castAnim.t >= 1) {
      const spot = SPOTS[s.spot];
      if (s.rng() < spot.snag * (s.castAnim.quality === 'wild' ? 1.8 : 1) * [1, 1, 0.4][s.gear.line]) {
        splash(s.castAnim.toX, WATER_Y + 40, 20); loseFish('snag'); return;
      }
      s.bobber = { x: s.castAnim.toX, y: s.castAnim.toY, quality: s.castAnim.quality, dip: 0 };
      s.castAnim = null; s.mode = 'waiting';
      s.waitTimer = biteDelay(s, PHASES[phaseIndex(s)].bite);
      s.nibbleTimer = 0.9 + s.rng() * 1.6;
      sfx.plop(); splash(s.bobber.x, s.bobber.y, s.bobber.quality === 'perfect' ? 34 : 20);
      say(s, s.bobber.quality === 'perfect' ? 'Perfect cast — right in the sweet spot!'
        : s.bobber.quality === 'good' ? 'Good cast. Now wait for the real bite…' : 'Wild cast. Fish may be shy…', 2.4);
    }
  } else if (s.mode === 'waiting') {
    s.waitTimer -= dt; s.nibbleTimer -= dt;
    if (s.nibbleTimer <= 0 && s.waitTimer > 0.7) { // fake-out nibble
      s.bobber.dip = 1; s.nibbleTimer = 1.1 + s.rng() * 2.2; sfx.nibble();
      s.ripples.push({ x: s.bobber.x, y: s.bobber.y + 4, age: 0, life: 1.1, speed: 42 });
    }
    if (s.waitTimer <= 0) {
      s.mode = 'bite'; s.biteTimer = [0.95, 1.05, 1.2][s.gear.rod];
      s.bobber.dip = 3; sfx.bite(); splash(s.bobber.x, s.bobber.y, 30);
    }
  } else if (s.mode === 'bite') {
    s.biteTimer -= dt;
    if (s.biteTimer <= 0) { say(s, 'Too late — it spat the hook.', 2.4); endCast(); }
  } else if (s.mode === 'fight') {
    const wasJumping = s.fight.jumping > 0;
    stepFight(s.fight, dt, { reel: holding(s), steer: steerOf(s) }, s.gear, s.rng);
    const fx = 820 + s.fight.x, fy = WATER_Y + 92 - s.fight.jumpY * 128;
    if (!wasJumping && s.fight.jumping > 0) { sfx.splash(); splash(fx, WATER_Y + 46, 30); }
    if (wasJumping && s.fight.jumping <= 0) { sfx.splash(true); splash(fx, WATER_Y + 46, 44); }
    if (s.fight.tension > 88 && s.rng() < dt * 7) sfx.creak();
    if (s.rng() < dt * 5) s.ripples.push({ x: fx, y: WATER_Y + 52, age: 0, life: 1.2, speed: 60 });
    if (s.fight.landed) landFish();
    else if (s.fight.lost) loseFish(s.fight.lost);
  }
  if (s.bobber) s.bobber.dip = Math.max(0, s.bobber.dip - dt * 3.2);
}

function drawSpotMarkers() {
  SPOTS.forEach((sp, i) => {
    const sel = i === s.spot && (s.mode === 'aim' || s.mode === 'charging');
    const y = WATER_Y + 34 + i * 26;
    c.strokeStyle = sel ? 'rgba(255,209,102,0.95)' : 'rgba(255,255,255,0.35)';
    c.lineWidth = sel ? 3.4 : 2;
    c.beginPath(); c.ellipse(sp.x, y + 8, sel ? 92 : 74, 17, 0, 0, 7); c.stroke();
    if (sel) {
      panel(c, sp.x - 118, y - 78, 236, 56, 0.82);
      text(c, `${i + 1} · ${sp.name}`, sp.x, y - 60, 19, '#ffd166', 'center', '700');
      text(c, sp.hint, sp.x, y - 36, 13.5, '#d7e8de', 'center');
    } else text(c, sp.name, sp.x, y + 38, 15, 'rgba(240,248,242,0.85)', 'center');
  });
  // sunken cart silhouette
  c.save(); c.translate(820, WATER_Y + 96); c.rotate(-0.1);
  c.strokeStyle = 'rgba(12,30,44,0.55)'; c.lineWidth = 7;
  c.beginPath(); c.arc(-38, 16, 30, 0, 7); c.stroke();
  c.beginPath(); c.arc(48, 22, 22, 0, 7); c.stroke();
  c.fillStyle = 'rgba(12,30,44,0.45)'; c.fillRect(-72, -26, 150, 34);
  c.restore();
}
function drawPowerArc() {
  const spot = SPOTS[s.spot], cx = 430, cy = 470, R = 150;
  const a0 = Math.PI * 1.08, a1 = Math.PI * 1.92;
  const ang = (p) => a0 + (a1 - a0) * (p / 100);
  c.lineWidth = 17; c.lineCap = 'round';
  c.strokeStyle = 'rgba(10,24,38,0.65)';
  c.beginPath(); c.arc(cx, cy, R, a0, a1); c.stroke();
  const half = sweetHalfWidth(s.gear.rod);
  c.strokeStyle = '#ffd166';
  c.beginPath(); c.arc(cx, cy, R, ang(spot.ideal - half), ang(spot.ideal + half)); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 5;
  c.beginPath(); c.arc(cx, cy, R, ang(spot.ideal - 22), ang(spot.ideal + 22)); c.stroke();
  const pa = ang(s.power);
  const px = cx + Math.cos(pa) * R, py = cy + Math.sin(pa) * R;
  c.strokeStyle = '#fff3cf'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(cx, cy); c.lineTo(px, py); c.stroke();
  c.fillStyle = Math.abs(s.power - spot.ideal) <= half ? '#ffd166' : '#ffffff';
  c.beginPath(); c.arc(px, py, 13, 0, 7); c.fill();
  c.strokeStyle = '#8a5a2b'; c.lineWidth = 3; c.stroke();
  panel(c, cx - 128, cy - R - 74, 256, 46, 0.85);
  text(c, `Power ${Math.round(s.power)} — sweet spot ${spot.ideal}`, cx, cy - R - 51, 19, '#ffe9b0', 'center', '700');
  // predicted landing ghost
  const land = landingFor(s);
  c.strokeStyle = 'rgba(255,209,102,0.9)'; c.setLineDash([6, 7]); c.lineWidth = 2.6;
  c.beginPath(); c.ellipse(land.x, WATER_Y + 42 + s.spot * 26, 44, 11, 0, 0, 7); c.stroke();
  c.setLineDash([]);
}
function drawTension() {
  const f = s.fight, x = 390, y = 238, w = 500, h = 30;
  panel(c, x - 18, y - 54, w + 36, 126, 0.88);
  text(c, f.jumping > 0 ? '⚠ IT JUMPS — RELEASE THE LINE!' : f.surging > 0 ? 'It surges — steer with it, ease off!' : 'Keep the needle in the green',
    x + w / 2, y - 30, 20, f.jumping > 0 ? '#ff9d76' : '#ffe9b0', 'center', '700');
  c.fillStyle = 'rgba(255,255,255,0.16)'; c.beginPath(); c.roundRect(x, y, w, h, 9); c.fill();
  c.fillStyle = 'rgba(120,220,140,0.85)';
  c.beginPath(); c.roundRect(x + w * 0.32, y, w * 0.46, h, 6); c.fill();
  c.fillStyle = 'rgba(255,90,70,0.8)';
  c.beginPath(); c.roundRect(x + w * 0.88, y, w * 0.12, h, 6); c.fill();
  const nx = x + w * f.tension / 100;
  c.fillStyle = '#fff'; c.beginPath();
  c.moveTo(nx, y - 9); c.lineTo(nx - 9, y - 22); c.lineTo(nx + 9, y - 22); c.closePath(); c.fill();
  c.fillRect(nx - 2.4, y - 4, 4.8, h + 8);
  text(c, 'slack', x + 26, y + h + 17, 14, '#a9c4bb', 'center');
  text(c, 'SNAP!', x + w - 30, y + h + 17, 14, '#ff9d76', 'center', '700');
  // stamina
  c.fillStyle = 'rgba(255,255,255,0.16)'; c.beginPath(); c.roundRect(x, y + h + 26, w, 11, 6); c.fill();
  c.fillStyle = '#6fc3df'; c.beginPath();
  c.roundRect(x, y + h + 26, w * clamp(f.stamina / f.maxStamina, 0, 1), 11, 6); c.fill();
  text(c, 'fish stamina', x + w / 2, y + h + 32, 12.5, '#0b2233', 'center', '700');
  if (f.strain > 4) text(c, `line strain ${Math.round(f.strain)}`, x + w / 2, y - 58, 15, '#ff9d76', 'center', '700');
}
function drawLine(tip, tx, ty, tension = 0.25) {
  const sag = (1 - tension) * 90 + 12;
  const mx = (tip.tipX + tx) / 2, my = Math.max(tip.tipY, ty) + sag * 0.4;
  c.strokeStyle = tension > 0.82 ? 'rgba(255,110,85,0.95)' : 'rgba(255,252,235,0.92)';
  c.lineWidth = tension > 0.6 ? 2.6 : 1.9;
  c.beginPath(); c.moveTo(tip.tipX, tip.tipY);
  c.quadraticCurveTo(mx, my, tx, ty); c.stroke();
}
function drawBobber(x, y, dip, t) {
  const bob = Math.sin(t * 2.6 + x * 0.01) * 3 + dip * 13;
  c.fillStyle = '#e4572e'; c.beginPath(); c.arc(x, y + bob, 10, Math.PI, 7); c.fill();
  c.fillStyle = '#fff8ea'; c.beginPath(); c.arc(x, y + bob, 10, 0, Math.PI); c.fill();
  c.strokeStyle = 'rgba(20,32,43,0.4)'; c.lineWidth = 1.6;
  c.beginPath(); c.arc(x, y + bob, 10, 0, 7); c.stroke();
  c.fillStyle = '#ffd166'; c.fillRect(x - 1.6, y + bob - 22, 3.2, 13);
  return y + bob - 20;
}
function render() {
  const phase = PHASES[phaseIndex(s)];
  c.save();
  if (s.shake > 0) c.translate((s.rng() - 0.5) * s.shake, (s.rng() - 0.5) * s.shake);
  drawSky(c, phase, s.time);
  drawWater(c, phase, s.time);
  drawReeds(c, 500, s.time, phase.id === 'night', 11, 110);
  drawReeds(c, 1218, s.time, phase.id === 'night', 9, 90);
  drawReeds(c, 398, s.time, phase.id === 'night', 6, 56);
  if (['aim', 'charging', 'waiting', 'bite'].includes(s.mode)) drawSpotMarkers();
  // ambient fish shadows cruising
  for (let i = 0; i < 4; i++) {
    const fx = 480 + ((s.time * (16 + i * 7) + i * 290) % 760);
    const fy = WATER_Y + 84 + (i * 47) % 150;
    drawFish(c, fx, fy, 58 + i * 10, SPECIES[(i * 3 + phaseIndex(s)) % 9], 1, s.time * 5 + i, 0.16);
  }
  const bend = s.mode === 'fight' ? clamp(s.fight.tension / 115, 0.12, 0.92)
    : s.mode === 'charging' ? 0.34 : s.mode === 'bite' ? 0.42 : 0.14;
  const tip = drawDockAndAngler(c, s.time, bend, s.gear.lantern, phase.id === 'night' || phase.id === 'dusk');
  drawRipples(c, s.ripples);

  if (s.mode === 'casting' && s.castAnim) {
    const a = s.castAnim, t = clamp(a.t, 0, 1);
    const x = lerp(tip.tipX, a.toX, t), y = lerp(tip.tipY, a.toY, t) - Math.sin(t * Math.PI) * 190;
    drawLine(tip, x, y, 0.3);
    drawBobber(x, y, 0, s.time);
  } else if ((s.mode === 'waiting' || s.mode === 'bite') && s.bobber) {
    const by = drawBobber(s.bobber.x, s.bobber.y, s.bobber.dip, s.time);
    drawLine(tip, s.bobber.x, by, s.mode === 'bite' ? 0.75 : 0.22);
    // fish shadow circling the bobber, closer as bite nears
    const cir = s.time * 1.5;
    drawFish(c, s.bobber.x + Math.cos(cir) * 74, s.bobber.y + 52 + Math.sin(cir) * 14,
      96, SPECIES[(s.castsToday + s.spot * 3) % 10], Math.sin(cir) > 0 ? -1 : 1, s.time * 6, 0.34);
    if (s.mode === 'bite') {
      const pop = 1 + Math.sin(s.time * 16) * 0.12;
      c.save(); c.translate(s.bobber.x, s.bobber.y - 74); c.scale(pop, pop);
      c.fillStyle = '#ffd166'; c.beginPath(); c.arc(0, 0, 27, 0, 7); c.fill();
      c.strokeStyle = '#8a5a2b'; c.lineWidth = 3.4; c.stroke();
      text(c, '!', 0, 2, 40, '#7a3b12', 'center', '700'); c.restore();
      text(c, 'STRIKE!  Space / click', s.bobber.x, s.bobber.y - 122, 24, '#ffd166', 'center', '700');
    }
  } else if (s.mode === 'fight' && s.fight) {
    const f = s.fight;
    const fx = 820 + f.x, fy = WATER_Y + 92 - f.jumpY * 128;
    // underwater shadow + the fish itself when it jumps / nears surface
    drawFish(c, fx, WATER_Y + 108, 150 + f.species.strength * 26, f.species, f.dir, s.time * 9, 0.30);
    if (f.jumpY > 0.06) {
      c.save(); c.translate(fx, fy); c.rotate(f.dir * (0.5 - f.jumpY) * 0.9); c.translate(-fx, -fy);
      drawFish(c, fx, fy, 168 + f.species.strength * 30, f.species, f.dir, s.time * 14);
      c.restore();
    } else {
      drawFish(c, fx, WATER_Y + 62 + Math.sin(s.time * 7) * 5, 140 + f.species.strength * 24,
        f.species, f.dir, s.time * 11, 0.82);
    }
    drawLine(tip, fx + f.dir * 94, fy - 10, clamp(f.tension / 100, 0.08, 1));
    drawTension();
  } else if (['aim', 'charging', 'title'].includes(s.mode)) {
    // idle line dangles from rod tip with a lure
    const lx = tip.tipX + 8 + Math.sin(s.time * 1.8) * 7, ly = tip.tipY + 74;
    drawLine(tip, lx, ly, 0.06);
    c.fillStyle = '#e4572e'; c.beginPath(); c.arc(lx, ly + 5, 5.5, 0, 7); c.fill();
    c.fillStyle = '#ffd166'; c.beginPath(); c.arc(lx, ly + 13, 3.4, 0, 7); c.fill();
  }
  drawParticles(c, s.particles);
  drawPetals(c, s.petals);
  // wind indicator
  if (['aim', 'charging'].includes(s.mode)) {
    const arrows = Math.abs(s.wind) < 0.25 ? 'calm' : (s.wind > 0 ? '→'.repeat(Math.ceil(Math.abs(s.wind))) : '←'.repeat(Math.ceil(Math.abs(s.wind))));
    panel(c, 1036, 84, 226, 40, 0.65);
    text(c, `wind ${arrows}`, 1149, 104, 19, '#d7e8de', 'center');
  }
  c.restore();

  if (s.mode !== 'title') drawHud(c, s);
  if (s.mode === 'title') drawTitle(c, s, s.time);
  else if (s.mode === 'help') drawHelp(c);
  else if (s.mode === 'catch') drawCatchCard(c, s, s.time);
  else if (s.mode === 'shop') drawShop(c, s);
  else if (s.mode === 'summary') drawSummary(c, s);
  else if (s.mode === 'aim') drawHint(c, `← → / mouse choose spot · hold Space to charge the cast · ${SPOTS[s.spot].name}`);
  else if (s.mode === 'charging') { drawPowerArc(); drawHint(c, 'Release inside the golden ring!'); }
  else if (s.mode === 'waiting') drawHint(c, 'Nibbles lie. Wait for the plunge, the “!” and the chime…');
  else if (s.mode === 'fight') drawHint(c, 'Hold Space/click to reel · release for slack · ← → steer with the run');
  if (s.paused) drawPause(c);
  document.getElementById('status').textContent =
    `${s.mode}, day ${s.day}, ${PHASES[phaseIndex(s)].name}, caught ${s.caughtTotal}, shells ${s.shells}`;
}

// ---- screenshot staging: deterministic, real game state, real render ----
function stageShot(name) {
  const koi = SPECIES.find(sp => sp.id === 'koi');
  const mk = (sp, kg, cm, value) => ({ species: sp, kg, cm, value, released: false, sold: false });
  s.shells = 184; s.earnedTotal = 236; s.caughtTotal = 7; s.day = 2;
  if (name === 'title') { s.mode = 'title'; s.castsToday = 6; }
  else if (name === 'cover') {
    s.castsToday = 7; s.spot = 2; s.mode = 'fight';
    s.creel = [mk(SPECIES[2], 1.4, 33, 14), mk(SPECIES[4], 2.8, 58, 27), mk(SPECIES[3], 0.9, 28, 17),
      mk(SPECIES[5], 0.7, 66, 31), mk(SPECIES[1], 0.5, 21, 8)];
    s.fight = startFight(koi, s.rng);
    Object.assign(s.fight, { stamina: 34, tension: 58, x: 118, dir: 1, jumping: 0.55, jumpY: 0.92, surging: 0.4 });
    s.message = 'Velvet Koi on the line!'; s.messageTimer = 9;
    splash(938, WATER_Y + 46, 40, '#eaf7ff', 1.3);
  } else if (name === 'shop') {
    s.castsToday = 12; s.mode = 'shop'; s.shopSel = 0;
    s.gear = { rod: 1, line: 0, lure: 1, creel: 0, lantern: 0 };
    s.dayLog = [mk(SPECIES[1], 0.5, 21, 8), mk(SPECIES[2], 1.4, 33, 14), mk(SPECIES[3], 0.9, 28, 17),
      mk(SPECIES[4], 2.8, 58, 27), mk(SPECIES[5], 0.7, 66, 31), mk(koi, 2.1, 51, 63), mk(SPECIES[0], 0.2, 10, 4)];
    s.dayLog.forEach(f => { f.sold = true; });
    s.log = [...s.dayLog];
  } else if (name === 'catch') {
    s.castsToday = 10; s.mode = 'catch';
    s.creel = [mk(SPECIES[2], 1.4, 33, 14), mk(SPECIES[4], 2.8, 58, 27), mk(SPECIES[3], 0.9, 28, 17), mk(SPECIES[5], 0.7, 66, 31)];
    s.lastCatch = mk(koi, 2.42, 54, 68);
  }
  s.time = 4.2;
}
if (shot) stageShot(shot);

let last = performance.now();
function frame(now) {
  const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
  if (!shot) update(dt);
  else { // gentle idle animation for staged shots, state stays staged
    s.time += dt;
    for (const p of s.particles) { p.age += dt * 0.4; p.x += p.vx * dt * 0.4; p.y += p.vy * dt * 0.4; p.vy += 620 * dt * 0.4; }
    s.particles = s.particles.filter(p => p.age < p.life);
    for (const r of s.ripples) r.age += dt * 0.5;
  }
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__lagoon = { get state() { return s; }, pressAction, releaseAction };
