// world.js — stages, obstacles, pickups, haystacks and spawning.
// One job: everything the turkey runs through. No drawing, no input.
import {
  GROUND_Y, CORN_POINTS, FEATHER_POINTS, makeRng,
  DROP_KNIFE_WARN_S, DROP_KNIFE_FALL_SPEED, DROP_KNIFE_STUCK_S,
} from './config.js';

export function createWorld(seed) {
  return {
    rng: makeRng(seed || 1),
    speed: 260, // px/s of world scroll
    distanceM: 0,
    obstacles: [], // {kind:'fence'|'oven'|'knife', x, y, w, h, angle, swing}
    pickups: [], // {kind:'corn'|'feather', x, y, taken}
    haystacks: [], // {x, y, w, h}
    spawnTimer: 0.6,
    cornTimer: 0.4,
    hayTimer: 3.0,
    featherTimer: 14,
    time: 0,
  };
}

function spawnObstacle(w, stageId) {
  const r = w.rng;
  const roll = r();
  const x = 1320;
  if (stageId >= 3 && roll < 0.16) {
    // Kitchen: a carving knife drops from above — telegraphed first.
    w.obstacles.push({
      kind: 'dropknife', x, y: -170, w: 26, h: 130,
      angle: 0, swing: 0, state: 'warn', t: DROP_KNIFE_WARN_S,
    });
  } else if (stageId >= 3 && roll < 0.3) {
    // Kitchen: hot oven zone on the ground.
    w.obstacles.push({ kind: 'oven', x, y: GROUND_Y - 74, w: 130, h: 74, angle: 0, swing: 0 });
  } else if (stageId >= 2 && roll < 0.55) {
    // Barn and kitchen: swinging carving knife hanging from a post.
    w.obstacles.push({ kind: 'knife', x, y: 150, w: 26, h: 190, angle: 0, swing: r() * 6.28 });
  } else {
    // Every stage: fence to jump over.
    const h = 64 + Math.floor(r() * 30);
    w.obstacles.push({ kind: 'fence', x, y: GROUND_Y - h, w: 34, h, angle: 0, swing: 0 });
  }
}

function spawnCornRow(w) {
  const r = w.rng;
  const n = 3 + Math.floor(r() * 3);
  const baseY = GROUND_Y - 90 - Math.floor(r() * 130);
  for (let i = 0; i < n; i++) {
    w.pickups.push({ kind: 'corn', x: 1320 + i * 56, y: baseY, taken: false });
  }
}

// dt in seconds. Returns points earned from pickups this frame (0 if none).
export function updateWorld(w, dt, stageId, turkey) {
  w.time += dt;
  const pxPerM = 52;
  w.distanceM += (w.speed * dt) / pxPerM;

  // World scrolls left; obstacles, pickups and haystacks move with it.
  const dx = w.speed * dt;
  for (const o of w.obstacles) o.x -= dx;
  for (const p of w.pickups) p.x -= dx;
  for (const h of w.haystacks) h.x -= dx;
  w.obstacles = w.obstacles.filter((o) => o.x > -220 && !o.gone);
  w.pickups = w.pickups.filter((p) => p.x > -80 && !p.taken);
  w.haystacks = w.haystacks.filter((h) => h.x > -160);

  // Knife blades swing.
  for (const o of w.obstacles) {
    if (o.kind === 'knife') {
      o.swing += dt * 2.4;
      o.angle = Math.sin(o.swing) * 0.85;
    } else if (o.kind === 'dropknife') {
      // Telegraph, then drop, then stick in the ground as a hazard.
      if (o.state === 'warn') {
        o.t -= dt;
        if (o.t <= 0) { o.state = 'fall'; }
      } else if (o.state === 'fall') {
        o.y += DROP_KNIFE_FALL_SPEED * dt;
        if (o.y >= GROUND_Y - 130) { o.y = GROUND_Y - 130; o.state = 'stuck'; o.t = DROP_KNIFE_STUCK_S; }
      } else if (o.state === 'stuck') {
        o.t -= dt;
        if (o.t <= 0) o.gone = true;
      }
    }
  }

  // Spawning, paced a little faster in later stages.
  const pace = stageId === 1 ? 1.15 : stageId === 2 ? 0.95 : 0.8;
  w.spawnTimer -= dt;
  if (w.spawnTimer <= 0) { spawnObstacle(w, stageId); w.spawnTimer = pace + w.rng() * 0.7; }
  w.cornTimer -= dt;
  if (w.cornTimer <= 0) { spawnCornRow(w); w.cornTimer = 1.6 + w.rng() * 1.4; }
  w.hayTimer -= dt;
  if (w.hayTimer <= 0) {
    w.haystacks.push({ x: 1340, y: GROUND_Y - 92, w: 110, h: 92 });
    w.hayTimer = 6 + w.rng() * 4;
  }
  w.featherTimer -= dt;
  if (w.featherTimer <= 0) {
    w.pickups.push({ kind: 'feather', x: 1340, y: GROUND_Y - 230, taken: false });
    w.featherTimer = 16 + w.rng() * 8;
  }

  // Pickup collection.
  let points = 0;
  const tcx = turkey.x + turkey.w / 2;
  const tcy = turkey.y + turkey.h / 2;
  for (const p of w.pickups) {
    if (p.taken) continue;
    const dxp = p.x + 18 - tcx;
    const dyp = p.y + 18 - tcy;
    if (dxp * dxp + dyp * dyp < 52 * 52) {
      p.taken = true;
      points += p.kind === 'feather' ? FEATHER_POINTS : CORN_POINTS;
    }
  }
  return points;
}

// Hazard rectangles the turkey can touch: fences, oven heat, knife blade tip.
export function hazardRects(w) {
  const rects = [];
  for (const o of w.obstacles) {
    if (o.kind === 'fence') {
      rects.push({ x: o.x, y: o.y, w: o.w, h: o.h, kind: 'fence' });
    } else if (o.kind === 'oven') {
      rects.push({ x: o.x + 8, y: o.y + 18, w: o.w - 16, h: o.h - 18, kind: 'oven' });
    } else if (o.kind === 'knife') {
      // Blade tip swings with the pendulum.
      const tipX = o.x + Math.sin(o.angle) * 150;
      const tipY = o.y + 150 + Math.cos(o.angle) * 60;
      rects.push({ x: tipX - 16, y: tipY - 60, w: 32, h: 120, kind: 'knife' });
    } else if (o.kind === 'dropknife' && o.state !== 'warn') {
      // Falling or stuck blade: the whole blade is dangerous.
      rects.push({ x: o.x - 14, y: o.y, w: 28, h: 130, kind: 'dropknife' });
    }
  }
  return rects;
}
