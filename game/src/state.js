// Whole game state in one object; main.js drives it, renderers only read it.
import { makeRng } from './rng.js';
export function newGame(seed) {
  return {
    rng: makeRng(seed), seed, time: 0,
    mode: 'title', prevMode: 'aim', paused: false,
    day: 1, castsToday: 0, castsPerDay: 12,
    shells: 20, earnedTotal: 0, caughtTotal: 0, moonback: false,
    creel: [], log: [], dayLog: [],
    gear: { rod: 0, line: 0, lure: 0, creel: 0, lantern: 0 },
    spot: 1, wind: 0, windTimer: 0,
    power: 0, powerDir: 1, charging: false,
    bobber: null, castAnim: null,
    waitTimer: 0, nibbleTimer: 0, biteTimer: 0, fish: null, fight: null,
    lastCatch: null, message: '', messageTimer: 0,
    particles: [], ripples: [], petals: [],
    shopSel: 0, soldToday: 0, dayWorth: 0, result: null,
    mouse: { x: 640, y: 400, down: false },
    keys: {}, shake: 0,
  };
}
export const phaseIndex = (s) => Math.min(3, Math.floor(s.castsToday / 3));
export function say(s, text, secs = 2.6) { s.message = text; s.messageTimer = secs; }
