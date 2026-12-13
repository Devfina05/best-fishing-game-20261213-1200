// The reel fight: tension needle, stamina, strain and slack. Reading the fish
// (surges, dives, jumps) matters more than holding the button down.
import { clamp } from './rng.js';
export function startFight(species, rng) {
  return {
    species, stamina: species.stamina, maxStamina: species.stamina,
    tension: 45, strain: 0, slack: 0, x: 0, dir: rng() < 0.5 ? -1 : 1,
    surgeTimer: 1.2 + rng() * 1.6, surging: 0, jumpTimer: 3 + rng() * 3,
    jumping: 0, jumpY: 0, t: 0, landed: false, lost: null,
  };
}
export function stepFight(f, dt, input, gear, rng) {
  f.t += dt;
  const s = f.species;
  // Fish behaviour by pattern.
  f.surgeTimer -= dt;
  if (f.surgeTimer <= 0) {
    f.surging = s.pattern === 'bulldog' ? 1.1 : 0.65;
    f.dir = rng() < 0.55 ? -f.dir : f.dir;
    f.surgeTimer = (s.pattern === 'darter' ? 0.9 : 1.7) + rng() * 1.5;
  }
  if (f.surging > 0) f.surging -= dt;
  if (s.pattern === 'jumper') {
    f.jumpTimer -= dt;
    if (f.jumpTimer <= 0 && f.jumping <= 0) { f.jumping = 0.85; f.jumpTimer = 3.2 + rng() * 3; }
  }
  if (f.jumping > 0) { f.jumping -= dt; f.jumpY = Math.sin((0.85 - Math.max(0, f.jumping)) / 0.85 * Math.PI); }
  else f.jumpY = 0;
  f.x = clamp(f.x + f.dir * dt * (f.surging > 0 ? 150 : 45) * s.strength * 0.55, -190, 190);
  if (Math.abs(f.x) >= 189) f.dir = -Math.sign(f.x);

  // Tension: reeling + surges raise it; steering toward the fish's run calms it.
  const rodCalm = [1, 0.85, 0.68][gear.rod];
  let dT = -26 * dt;                                        // line naturally relaxes
  if (input.reel) dT += 62 * dt;
  if (f.surging > 0) dT += 30 * s.strength * rodCalm * dt;
  if (input.steer !== 0) dT += (Math.sign(input.steer) === f.dir ? -22 : 14) * dt;
  if (f.jumping > 0 && input.reel) dT += 55 * dt;           // jumps demand slack!
  f.tension = clamp(f.tension + dT, 0, 100);

  const inGreen = f.tension >= 32 && f.tension <= 78;
  if (input.reel && inGreen) f.stamina -= dt * (7 + f.tension * 0.11);
  else if (inGreen) f.stamina -= dt * 2.2;
  if (f.tension > 88) f.strain += dt * (f.tension - 88) * 0.16;
  else f.strain = Math.max(0, f.strain - dt * 6);
  if (f.tension < 14) f.slack += dt; else f.slack = Math.max(0, f.slack - dt * 2);

  const strainLimit = [26, 48, 85][gear.line];
  if (f.strain > strainLimit) f.lost = 'snap';
  else if (f.slack > 1.6) f.lost = 'shook';
  else if (f.stamina <= 0) f.landed = true;
  return f;
}
