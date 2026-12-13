// Canvas-drawn fish art: one painter, twelve species via colour/pattern/shape.
export function drawFish(c, x, y, len, sp, flip = 1, wiggle = 0, alpha = 1) {
  c.save(); c.translate(x, y); c.scale(flip, 1); c.globalAlpha = alpha;
  const h = len * (sp.id === 'eel' ? 0.16 : sp.id === 'bream' || sp.id === 'turtle' ? 0.52 : 0.34);
  const bend = Math.sin(wiggle) * len * 0.05;
  c.fillStyle = sp.fin; // tail
  c.beginPath();
  c.moveTo(-len * 0.38, 0);
  c.quadraticCurveTo(-len * 0.62, -h * 0.9 + bend, -len * 0.66, -h * 0.75 + bend);
  c.quadraticCurveTo(-len * 0.55, bend, -len * 0.66, h * 0.75 + bend);
  c.quadraticCurveTo(-len * 0.62, h * 0.9 + bend, -len * 0.38, 0);
  c.fill();
  const g = c.createLinearGradient(0, -h, 0, h); // body
  g.addColorStop(0, sp.body); g.addColorStop(0.62, sp.body); g.addColorStop(1, sp.fin);
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(-len * 0.42, bend * 0.4);
  c.quadraticCurveTo(-len * 0.1, -h, len * 0.28, -h * 0.62);
  c.quadraticCurveTo(len * 0.52, -h * 0.15, len * 0.52, 0);
  c.quadraticCurveTo(len * 0.52, h * 0.15, len * 0.28, h * 0.62);
  c.quadraticCurveTo(-len * 0.1, h, -len * 0.42, bend * 0.4);
  c.fill();
  c.fillStyle = sp.fin; // dorsal + pectoral fins
  c.beginPath(); c.moveTo(-len * 0.12, -h * 0.78);
  c.quadraticCurveTo(len * 0.05, -h * 1.35, len * 0.22, -h * 0.6);
  c.quadraticCurveTo(len * 0.02, -h * 0.55, -len * 0.12, -h * 0.78); c.fill();
  c.beginPath(); c.moveTo(len * 0.12, h * 0.25);
  c.quadraticCurveTo(len * 0.02, h * 0.95, -len * 0.14, h * 0.8);
  c.quadraticCurveTo(len * 0.02, h * 0.35, len * 0.12, h * 0.25); c.fill();
  // markings per species
  c.strokeStyle = sp.stripe; c.fillStyle = sp.stripe; c.lineWidth = Math.max(2, len * 0.03);
  if (['perch', 'darter', 'pike'].includes(sp.id)) {
    for (let i = 0; i < 4; i++) { const bx = -len * 0.2 + i * len * 0.16;
      c.beginPath(); c.moveTo(bx, -h * 0.7); c.quadraticCurveTo(bx + len * 0.05, 0, bx, h * 0.7); c.stroke(); }
  } else if (sp.id === 'koi' || sp.id === 'moonback') {
    [[-0.15, -0.2, 0.09], [0.1, 0.22, 0.075], [0.3, -0.28, 0.06]].forEach(([px, py, r]) => {
      c.beginPath(); c.ellipse(px * len, py * h * 2, r * len, r * len * 0.7, 0.4, 0, 7); c.fill(); });
  } else if (sp.id === 'turtle') {
    c.beginPath(); c.ellipse(-len * 0.02, 0, len * 0.34, h * 0.92, 0, 0, 7);
    c.fillStyle = sp.body; c.fill(); c.stroke();
    c.beginPath(); c.ellipse(-len * 0.02, 0, len * 0.2, h * 0.55, 0, 0, 7); c.stroke();
    c.fillStyle = sp.fin; c.beginPath(); c.arc(len * 0.5, 0, len * 0.11, 0, 7); c.fill();
  } else if (sp.id === 'catfish') {
    c.lineWidth = Math.max(1.5, len * 0.018);
    [-1, 1].forEach(sgn => { c.beginPath(); c.moveTo(len * 0.48, sgn * h * 0.15);
      c.quadraticCurveTo(len * 0.72, sgn * h * 0.5, len * 0.66, sgn * h * 0.95); c.stroke(); });
  } else if (sp.id === 'angler') {
    c.strokeStyle = sp.stripe; c.beginPath(); c.moveTo(len * 0.3, -h * 0.6);
    c.quadraticCurveTo(len * 0.55, -h * 1.5, len * 0.72, -h * 1.1); c.stroke();
    const glow = c.createRadialGradient(len * 0.72, -h * 1.1, 0, len * 0.72, -h * 1.1, len * 0.22);
    glow.addColorStop(0, 'rgba(255,209,102,0.95)'); glow.addColorStop(1, 'rgba(255,209,102,0)');
    c.fillStyle = glow; c.beginPath(); c.arc(len * 0.72, -h * 1.1, len * 0.22, 0, 7); c.fill();
  } else if (sp.id === 'mudking') {
    c.fillStyle = '#ffd166';
    c.beginPath(); const cx = len * 0.3, cy = -h * 0.95, w = len * 0.16;
    c.moveTo(cx - w, cy); c.lineTo(cx - w, cy - w * 0.8); c.lineTo(cx - w * 0.3, cy - w * 0.25);
    c.lineTo(cx, cy - w); c.lineTo(cx + w * 0.3, cy - w * 0.25); c.lineTo(cx + w, cy - w * 0.8);
    c.lineTo(cx + w, cy); c.closePath(); c.fill();
    c.fillStyle = sp.body; // stalk eyes
    [-0.06, 0.14].forEach(off => { c.beginPath(); c.arc(len * (0.32 + off), -h * 0.85, len * 0.055, 0, 7); c.fill(); });
  }
  // eye + gill + mouth
  c.fillStyle = '#fff'; c.beginPath(); c.arc(len * 0.36, -h * 0.22, Math.max(2.5, len * 0.045), 0, 7); c.fill();
  c.fillStyle = '#14202b'; c.beginPath(); c.arc(len * 0.375, -h * 0.22, Math.max(1.4, len * 0.026), 0, 7); c.fill();
  c.strokeStyle = 'rgba(20,32,43,0.35)'; c.lineWidth = Math.max(1.5, len * 0.016);
  c.beginPath(); c.arc(len * 0.24, 0, h * 0.55, -1.1, 1.1); c.stroke();
  c.beginPath(); c.arc(len * 0.5, h * 0.08, len * 0.045, 0.3, 2.4); c.stroke();
  // scales sheen
  c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = 1.2;
  for (let i = 0; i < 3; i++) { c.beginPath();
    c.arc(-len * 0.05 + i * len * 0.13, h * 0.05, len * 0.09, -0.9, 0.9); c.stroke(); }
  c.restore();
}
