// Sky, sun/moon, parallax hills, reeds and drifting wind petals.
export const W = 1280, H = 800, WATER_Y = 468;
export function drawSky(c, phase, t) {
  const g = c.createLinearGradient(0, 0, 0, WATER_Y);
  g.addColorStop(0, phase.sky[0]); g.addColorStop(0.62, phase.sky[1]); g.addColorStop(1, phase.sky[2]);
  c.fillStyle = g; c.fillRect(0, 0, W, WATER_Y);
  const night = phase.id === 'night';
  if (night || phase.id === 'dusk') { // stars fade in
    c.fillStyle = 'rgba(255,255,255,0.8)';
    for (let i = 0; i < 90; i++) {
      const x = (i * 173.3) % W, y = (i * 97.7) % 300;
      c.globalAlpha = (night ? 0.85 : 0.3) * (0.5 + 0.5 * Math.sin(t * 1.7 + i));
      c.fillRect(x, y, 2, 2);
    }
    c.globalAlpha = 1;
  }
  const sx = phase.sun[0] * W, sy = phase.sun[1] * H;
  const glow = c.createRadialGradient(sx, sy, 0, sx, sy, night ? 130 : 210);
  glow.addColorStop(0, night ? 'rgba(240,244,255,0.55)' : 'rgba(255,214,140,0.75)');
  glow.addColorStop(1, 'rgba(255,214,140,0)');
  c.fillStyle = glow; c.fillRect(sx - 220, sy - 220, 440, 440);
  c.fillStyle = night ? '#eef2fb' : '#ffd98a';
  c.beginPath(); c.arc(sx, sy, night ? 34 : 44, 0, 7); c.fill();
  if (night) { c.fillStyle = 'rgba(180,195,220,0.5)';
    [[-12, -6, 8], [10, 10, 6], [14, -14, 5]].forEach(([dx, dy, r]) => { c.beginPath(); c.arc(sx + dx, sy + dy, r, 0, 7); c.fill(); }); }
  // clouds
  c.fillStyle = night ? 'rgba(40,55,90,0.55)' : 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 260 + t * (4 + i)) % (W + 300)) - 150, cy = 55 + (i * 47) % 150;
    c.beginPath();
    c.ellipse(cx, cy, 74, 20, 0, 0, 7); c.ellipse(cx + 44, cy + 6, 52, 16, 0, 0, 7);
    c.ellipse(cx - 48, cy + 8, 46, 14, 0, 0, 7); c.fill();
  }
  // hills, two parallax layers
  const hill = (base, amp, col, seed) => {
    c.fillStyle = col; c.beginPath(); c.moveTo(0, WATER_Y);
    for (let x = 0; x <= W; x += 32) {
      const y = base - Math.abs(Math.sin(x * 0.004 + seed)) * amp - Math.sin(x * 0.011 + seed * 2) * amp * 0.3;
      c.lineTo(x, y);
    }
    c.lineTo(W, WATER_Y); c.closePath(); c.fill();
  };
  hill(WATER_Y - 42, 120, night ? '#16283f' : phase.id === 'dusk' ? '#5a4a72' : '#7fae9b', 1.7);
  hill(WATER_Y - 6, 74, night ? '#0f2033' : phase.id === 'dusk' ? '#3e3a5c' : '#4e7d68', 4.2);
  // distant tree silhouettes
  c.fillStyle = night ? '#0a1826' : phase.id === 'dusk' ? '#2f2c4a' : '#3c6450';
  for (let i = 0; i < 26; i++) {
    const x = 30 + i * 50 + Math.sin(i * 7.3) * 14, th = 34 + (i * 29) % 42;
    const gy = WATER_Y - 14 - Math.abs(Math.sin(x * 0.004 + 4.2)) * 60;
    c.beginPath(); c.moveTo(x - 13, gy); c.lineTo(x, gy - th); c.lineTo(x + 13, gy); c.closePath(); c.fill();
  }
  // birds at dawn/dusk
  if (phase.id === 'dawn' || phase.id === 'dusk') {
    c.strokeStyle = 'rgba(40,35,60,0.75)'; c.lineWidth = 2.4;
    for (let i = 0; i < 5; i++) {
      const bx = ((i * 210 + t * 26) % (W + 120)) - 60, by = 110 + i * 26 + Math.sin(t * 2 + i) * 6;
      const flap = Math.sin(t * 9 + i * 1.7) * 5;
      c.beginPath(); c.moveTo(bx - 11, by + flap); c.quadraticCurveTo(bx, by - 4, bx + 1, by);
      c.quadraticCurveTo(bx + 3, by - 4, bx + 13, by + flap); c.stroke();
    }
  }
}
export function drawReeds(c, x, t, night, count = 9, spread = 70) {
  for (let i = 0; i < count; i++) {
    const rx = x + (i - count / 2) * (spread / count) + Math.sin(i * 12.9) * 6;
    const rh = 74 + ((i * 37) % 58);
    const sway = Math.sin(t * 1.3 + i * 0.9) * 7;
    c.strokeStyle = night ? '#1d3a2e' : '#3f7a4a'; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(rx, WATER_Y + 26);
    c.quadraticCurveTo(rx + sway * 0.4, WATER_Y - rh * 0.55, rx + sway, WATER_Y - rh); c.stroke();
    if (i % 3 === 0) { c.fillStyle = night ? '#4a3520' : '#7a5230';
      c.beginPath(); c.ellipse(rx + sway, WATER_Y - rh - 8, 5, 15, sway * 0.02, 0, 7); c.fill(); }
  }
}
export function drawPetals(c, petals) {
  c.fillStyle = 'rgba(255,205,220,0.9)';
  for (const p of petals) {
    c.save(); c.translate(p.x, p.y); c.rotate(p.rot);
    c.beginPath(); c.ellipse(0, 0, 6, 3.4, 0, 0, 7); c.fill(); c.restore();
  }
}
