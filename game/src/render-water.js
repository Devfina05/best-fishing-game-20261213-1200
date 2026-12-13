// Water body, sun glitter, caustic waves, ripples, dock and the angler.
import { W, H, WATER_Y } from './render-sky.js';
export function drawWater(c, phase, t) {
  const g = c.createLinearGradient(0, WATER_Y, 0, H);
  g.addColorStop(0, phase.water[0]); g.addColorStop(1, phase.water[1]);
  c.fillStyle = g; c.fillRect(0, WATER_Y, W, H - WATER_Y);
  // sun/moon glitter path
  const sx = phase.sun[0] * W;
  for (let i = 0; i < 46; i++) {
    const y = WATER_Y + 8 + i * 7;
    const wob = Math.sin(t * 2.2 + i * 1.9) * (10 + i * 0.7);
    const w = 26 + i * 2.4 + Math.sin(i * 3.1 + t * 3) * 14;
    c.fillStyle = phase.id === 'night' ? 'rgba(220,232,255,0.20)' : 'rgba(255,220,150,0.28)';
    c.beginPath(); c.ellipse(sx + wob, y, Math.max(6, w), 2.2, 0, 0, 7); c.fill();
  }
  // caustic wave lines
  c.lineWidth = 2;
  for (let row = 0; row < 9; row++) {
    const y = WATER_Y + 22 + row * 36;
    c.strokeStyle = `rgba(255,255,255,${0.13 - row * 0.011})`;
    c.beginPath();
    for (let x = 0; x <= W; x += 26) {
      const yy = y + Math.sin(x * 0.018 + t * 1.6 + row * 1.4) * 3.4;
      x === 0 ? c.moveTo(x, yy) : c.lineTo(x, yy);
    }
    c.stroke();
  }
  // surface highlight
  c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(0, WATER_Y, W, 2.5);
  // lily pads
  for (let i = 0; i < 8; i++) {
    const x = 430 + i * 105 + Math.sin(i * 9.1) * 26, y = WATER_Y + 42 + (i * 53) % 190;
    const bob = Math.sin(t * 1.4 + i * 2.1) * 2;
    c.fillStyle = phase.id === 'night' ? '#1e4636' : '#3e8f5f';
    c.beginPath(); c.ellipse(x, y + bob, 26, 8, 0, 0.25, 6.0); c.fill();
    if (i % 3 === 0) { c.fillStyle = '#f6b8c9';
      c.beginPath(); c.ellipse(x + 8, y + bob - 5, 7, 5, 0, 0, 7); c.fill();
      c.fillStyle = '#ffd166'; c.beginPath(); c.arc(x + 8, y + bob - 6, 2.6, 0, 7); c.fill(); }
  }
}
export function drawRipples(c, ripples) {
  for (const r of ripples) {
    c.strokeStyle = `rgba(255,255,255,${Math.max(0, 0.55 * (1 - r.age / r.life))})`;
    c.lineWidth = 2;
    const rr = Math.max(0.1, r.age * r.speed);
    c.beginPath(); c.ellipse(r.x, r.y, rr, rr * 0.32, 0, 0, 7); c.stroke();
  }
}
export function drawParticles(c, parts) {
  for (const p of parts) {
    c.fillStyle = p.color; c.globalAlpha = Math.max(0, 1 - p.age / p.life);
    c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill();
  }
  c.globalAlpha = 1;
}
export function drawDockAndAngler(c, t, rodBend, lanternTier, night) {
  const deckY = 512;
  // posts + planks
  c.fillStyle = '#4a3520';
  [46, 150, 252, 330].forEach(x => c.fillRect(x, deckY, 16, 190));
  for (let i = 0; i < 9; i++) {
    c.fillStyle = i % 2 ? '#8a6238' : '#7a5430';
    c.fillRect(i * 44 - 6, deckY - 14, 42, 16);
    c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(i * 44 - 6, deckY + 0, 42, 2);
  }
  c.fillStyle = '#5d4023'; c.fillRect(0, deckY + 2, 392, 10);
  // stall crate + bucket + lantern post
  c.fillStyle = '#6e4f2a'; c.fillRect(28, deckY - 58, 64, 44);
  c.strokeStyle = '#4a3520'; c.lineWidth = 3; c.strokeRect(28, deckY - 58, 64, 44);
  c.beginPath(); c.moveTo(28, deckY - 58); c.lineTo(92, deckY - 14); c.moveTo(92, deckY - 58); c.lineTo(28, deckY - 14); c.stroke();
  c.fillStyle = '#3d6b7a'; c.beginPath();
  c.moveTo(112, deckY - 40); c.lineTo(148, deckY - 40); c.lineTo(142, deckY - 14); c.lineTo(118, deckY - 14); c.closePath(); c.fill();
  c.fillStyle = '#9fd8e8'; c.beginPath(); c.ellipse(130, deckY - 40, 18, 4, 0, 0, 7); c.fill();
  c.strokeStyle = '#3a2a18'; c.lineWidth = 6;
  c.beginPath(); c.moveTo(356, deckY - 12); c.lineTo(356, deckY - 168); c.quadraticCurveTo(356, deckY - 186, 382, deckY - 182); c.stroke();
  const lx = 384, ly = deckY - 158;
  if (night || lanternTier > 0) {
    const glow = c.createRadialGradient(lx, ly, 0, lx, ly, 120 + lanternTier * 45);
    glow.addColorStop(0, 'rgba(255,196,96,0.55)'); glow.addColorStop(1, 'rgba(255,196,96,0)');
    c.fillStyle = glow; c.fillRect(lx - 190, ly - 190, 380, 380);
  }
  c.fillStyle = '#ffcf7a'; c.fillRect(lx - 10, ly - 16, 20, 28);
  c.strokeStyle = '#2e2a24'; c.lineWidth = 3.4; c.strokeRect(lx - 12, ly - 19, 24, 34);
  c.beginPath(); c.moveTo(lx, ly - 19); c.lineTo(lx, ly + 15); c.stroke();
  c.fillStyle = '#fff3cf'; c.beginPath(); c.ellipse(lx, ly - 2, 4.5, 8 + Math.sin(t * 11) * 1.2, 0, 0, 7); c.fill();
  // angler: seated silhouette with straw hat, rod bends with tension
  const ax = 258, ay = deckY - 14;
  c.fillStyle = '#31435c'; // legs
  c.beginPath(); c.moveTo(ax - 8, ay); c.lineTo(ax + 34, ay - 6); c.lineTo(ax + 40, ay + 16); c.lineTo(ax + 30, ay + 18); c.lineTo(ax + 22, ay + 4); c.lineTo(ax - 2, ay + 2); c.closePath(); c.fill();
  c.fillStyle = '#b3543e'; // torso (rust sweater)
  c.beginPath(); c.moveTo(ax - 20, ay); c.quadraticCurveTo(ax - 26, ay - 58, ax - 6, ay - 74);
  c.quadraticCurveTo(ax + 14, ay - 78, ax + 18, ay - 52); c.quadraticCurveTo(ax + 20, ay - 22, ax + 14, ay); c.closePath(); c.fill();
  c.fillStyle = '#e8b48c'; c.beginPath(); c.arc(ax + 2, ay - 88, 15, 0, 7); c.fill(); // head
  c.fillStyle = '#e3c878'; c.beginPath(); c.ellipse(ax + 2, ay - 98, 27, 7, -0.06, 0, 7); c.fill(); // hat brim
  c.beginPath(); c.ellipse(ax + 2, ay - 104, 15, 9, 0, Math.PI, 7); c.fill();
  c.fillStyle = '#8a5a2b'; c.fillRect(ax - 13, ay - 101, 30, 5);
  const handX = ax + 34, handY = ay - 52;
  c.strokeStyle = '#a34a34'; c.lineWidth = 11; c.lineCap = 'round';
  c.beginPath(); c.moveTo(ax + 10, ay - 62); c.quadraticCurveTo(ax + 26, ay - 58, handX, handY); c.stroke();
  // rod: quadratic curve, tip pulled down by bend (0..1)
  const tipX = handX + 196 - rodBend * 58, tipY = handY - 138 + rodBend * 86;
  c.strokeStyle = '#5d4023'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(handX - 26, handY + 16);
  c.quadraticCurveTo(handX + 92, handY - 96 + rodBend * 34, tipX, tipY); c.stroke();
  c.strokeStyle = '#8a6238'; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(handX, handY);
  c.quadraticCurveTo(handX + 92, handY - 96 + rodBend * 34, tipX, tipY); c.stroke();
  c.fillStyle = '#c9a227'; c.beginPath(); c.arc(handX + 8, handY + 9, 8, 0, 7); c.fill(); // reel
  c.fillStyle = '#7a5c14'; c.beginPath(); c.arc(handX + 8, handY + 9, 3.4, 0, 7); c.fill();
  return { tipX, tipY, deckY };
}
