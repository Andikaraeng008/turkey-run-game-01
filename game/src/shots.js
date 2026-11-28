// shots.js — deterministic ?shot= states for screenshots.
// One job: read the URL query and preset the game state. No rendering.
import { ESCAPE_DISTANCE_M } from './config.js';

// Builds a mid-game scene: turkey running, farmer chasing, corn on screen,
// full HUD, stage 4 (Garden) so the screenshot shows the game at its best:
// combo chain, acorn shield, falling apples and the stage-intro card.
function presetPlay(game) {
  game.mode = 'play';
  game.score = 2180;
  game.lives = 3;
  game.time = 42;
  game.world.distanceM = 1250; // stage 4, Garden
  game.world.speed = 300;
  game.world.combo = 3;
  game.world.comboTimer = 2.0;
  game.banner = { label: 'STAGE 4 — GARDEN', sub: 'The garden — watch the apples!', t: 1.2 };
  game.turkey.x = 320;
  game.turkey.y = 600 - 58;
  game.turkey.onGround = true;
  game.turkey.runCycle = 2.4;
  game.turkey.shield = true;
  game.farmer.x = 210;
  game.farmer.state = 'chase';
  game.farmer.walkCycle = 1.8;
  game.world.obstacles = [
    { kind: 'fence', x: 620, y: 600 - 72, w: 34, h: 72, angle: 0, swing: 0 },
    { kind: 'fence', x: 760, y: 600 - 78, w: 34, h: 78, angle: 0, swing: 0 },
    { kind: 'apple', x: 900, y: -60, w: 30, h: 30, angle: 0, swing: 0, state: 'warn', t: 0.7 },
    { kind: 'knife', x: 1010, y: 150, w: 26, h: 190, angle: 0.5, swing: 0.5 },
    { kind: 'apple', x: 1130, y: 300, w: 30, h: 30, angle: 0, swing: 0, state: 'fall', t: 0 },
  ];
  game.world.haystacks = [
    { x: 470, y: 600 - 92, w: 110, h: 92 },
    { x: 880, y: 600 - 92, w: 110, h: 92 },
  ];
  game.world.pickups = [
    { kind: 'corn', x: 430, y: 480, taken: false },
    { kind: 'corn', x: 486, y: 480, taken: false },
    { kind: 'corn', x: 542, y: 480, taken: false },
    { kind: 'corn', x: 660, y: 500, taken: false },
    { kind: 'corn', x: 716, y: 500, taken: false },
    { kind: 'corn', x: 772, y: 500, taken: false },
    { kind: 'acorn', x: 940, y: 440, taken: false },
    { kind: 'feather', x: 1080, y: 380, taken: false },
  ];
  game.world.spawnTimer = 99;
  game.world.cornTimer = 99;
  game.world.hayTimer = 99;
  game.world.featherTimer = 99;
  game.world.acornTimer = 99;
}

export function applyShot(game) {
  let params;
  try {
    params = new URLSearchParams(window.location.search);
  } catch {
    return false;
  }
  const shot = params.get('shot');
  if (!shot) return false;
  const seed = Number(params.get('seed') || '1') || 1;
  game.seed = seed;

  if (shot === 'start') {
    game.mode = 'title';
    game.time = 1.2; // steady blink phase, not mid-blink
  } else if (shot === 'play') {
    presetPlay(game);
  } else if (shot === 'caught') {
    presetPlay(game);
    game.mode = 'caught';
    game.score = 980;
    game.lives = 0;
    game.turkey.shield = false;
    game.world.combo = 0;
    game.banner = null;
    game.world.distanceM = 540;
  } else if (shot === 'escaped') {
    presetPlay(game);
    game.mode = 'escaped';
    game.score = 3420;
    game.lives = 2;
    game.turkey.shield = false;
    game.world.combo = 0;
    game.banner = null;
    game.world.distanceM = ESCAPE_DISTANCE_M;
    game.farmer.x = 60;
    game.farmer.state = 'search';
    game.world.obstacles = [];
  } else {
    return false;
  }
  return true;
}
