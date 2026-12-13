// Casting maths: power vs the spot's ideal, wind drift, landing quality.
import { clamp } from './rng.js';
import { SPOTS } from './data-species.js';
export function sweetHalfWidth(rodTier) { return [7, 11, 16][rodTier]; }
export function landingFor(state) {
  const spot = SPOTS[state.spot];
  const err = state.power - spot.ideal;               // -100..100
  const windPush = state.wind * 26;
  const x = clamp(spot.x + err * 4.2 + windPush, 400, 1225);
  const quality = Math.abs(err) <= sweetHalfWidth(state.gear.rod) ? 'perfect'
    : Math.abs(err) <= 22 ? 'good' : 'wild';
  return { x, quality, err };
}
export function biteDelay(state, phaseBite) {
  const lure = [1, 0.72, 0.5][state.gear.lure];
  const lantern = state.castsToday >= 9 ? [1.25, 0.85, 0.6][state.gear.lantern] : 1;
  const q = state.bobber?.quality === 'perfect' ? 0.55 : state.bobber?.quality === 'good' ? 0.85 : 1.3;
  return (2.2 + state.rng() * 4.5) * lure * lantern * q / phaseBite;
}
