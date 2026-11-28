// config.js — all tuning constants for Turkey Run: Escape Thanksgiving.
// One job: numbers only. No drawing, no input, no logic lives here.
export const CANVAS_W = 1280;
export const CANVAS_H = 720;
export const GROUND_Y = 600;
export const GRAVITY = 1900;
export const JUMP_VY = -660;
export const DASH_SPEED = 520;
export const DASH_TIME = 0.22;
export const TURKEY_X = 320;
export const TURKEY_W = 64;
export const TURKEY_H = 58;
export const MAX_LIVES = 3;
export const CORN_POINTS = 100;
export const FEATHER_POINTS = 500;
export const ESCAPE_DISTANCE_M = 1400;
export const HIDE_SECONDS = 3.5;
export const INVULN_SECONDS = 2.0;
export const FARMER_SIGHT_PX = 540;
export const FARMER_CATCH_PX = 46;
export const FARMER_CHASE_LEAD_S = 0.45; // chase runs at where the turkey is heading
export const FARMER_CORNER_X = 220; // turkey pinned nearer the left edge than this
export const FARMER_CORNER_BOOST = 1.15; // speed multiplier while cornering it
export const DROP_KNIFE_WARN_S = 0.8; // flashing telegraph before the blade drops
export const DROP_KNIFE_FALL_SPEED = 1500; // px/s of the falling blade
export const DROP_KNIFE_STUCK_S = 1.4; // how long the stuck blade stays a hazard
export const COMBO_WINDOW_S = 2.5; // seconds between corn pickups to keep the combo
export const COMBO_MAX = 5; // corn points multiply up to x5
export const APPLE_WARN_S = 0.7; // flashing telegraph before the apple falls
export const APPLE_FALL_SPEED = 950; // px/s of the falling apple
export const APPLE_STUCK_S = 0.9; // how long a fallen apple stays a hazard
export const ACORN_TIMER_S = 18; // seconds between acorn (shield) spawns

// Stage table: distance bands, names, palette keys, farmer speed bonus.
export const STAGES = [
  {
    id: 1, name: 'Farmyard', untilM: 350, farmerBonus: 0.0,
    sky: '#F7C873', skyTop: '#F2A65A', ground: '#8A5A2B', groundTop: '#A9743F',
    accent: '#2F6B2F', label: 'STAGE 1 — FARMYARD',
  },
  {
    id: 2, name: 'Barn', untilM: 750, farmerBonus: 0.2,
    sky: '#C98A4B', skyTop: '#8A5A2B', ground: '#6B4423', groundTop: '#8A5A2B',
    accent: '#D9A441', label: 'STAGE 2 — BARN',
  },
  {
    id: 3, name: 'Kitchen', untilM: 1100, farmerBonus: 0.4,
    sky: '#E8B04B', skyTop: '#B4552D', ground: '#7A3B2E', groundTop: '#9C4A2F',
    accent: '#E8E0C8', label: 'STAGE 3 — KITCHEN',
  },
  {
    id: 4, name: 'Garden', untilM: 1400, farmerBonus: 0.6,
    sky: '#B7E4A8', skyTop: '#7FB069', ground: '#4E7A2E', groundTop: '#6B9E3F',
    accent: '#D97B29', label: 'STAGE 4 — GARDEN',
  },
];

export function stageFor(distanceM) {
  for (const s of STAGES) if (distanceM < s.untilM) return s;
  return STAGES[STAGES.length - 1];
}

// Deterministic RNG (mulberry32) so ?shot= states reproduce exactly.
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function rng() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
